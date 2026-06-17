import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  CIRCULARS,
  searchCirculars,
  getCircularByNumber,
  getCircularsByApplicability,
  getCircularsBySubject,
  SUBJECT_LABELS,
  type AdvisoryCircular,
  type SubjectArea,
  type Applicability,
} from "./database/circulars.js";
import { fetchAcDetails, searchFaaRecentAcs } from "./utils/faa-fetch.js";
import {
  getProfile,
  saveProfile,
  getBookmarks,
  addBookmark,
  removeBookmark,
  saveTextToFolder,
  type AirportProfile,
} from "./utils/storage.js";

const server = new McpServer({
  name: "faa-advisory-circular-mcp",
  version: "1.0.0",
});

// ─── Helpers ──────────────────────────────────────────────────────────────

function formatAC(ac: AdvisoryCircular, verbose = false): string {
  const appLabels = ac.applicability.map((a) =>
    a === "part139" ? "Part 139 (Commercial Service)" : "General Aviation"
  );
  const lines = [
    `**AC ${ac.number}** — ${ac.title}`,
    `Status: ${ac.status.toUpperCase()}${ac.superseded_by ? ` (superseded by AC ${ac.superseded_by})` : ""}`,
    `Applicability: ${appLabels.join(", ")}`,
    `Subject Area: ${SUBJECT_LABELS[ac.subject_area]}`,
    `Issued: ${ac.issue_date}`,
  ];
  if (ac.regulatory_ref) lines.push(`Regulatory Reference: ${ac.regulatory_ref}`);
  if (verbose) {
    lines.push(``, `**Summary:**`, ac.summary);
    lines.push(``, `**What It Adds / Key Provisions:**`, ac.what_it_adds);
    if (ac.supersedes?.length) {
      lines.push(``, `Supersedes: ${ac.supersedes.join(", ")}`);
    }
    if (ac.related_acs?.length) {
      lines.push(`Related ACs: ${ac.related_acs.join(", ")}`);
    }
  }
  lines.push(`FAA Page: ${ac.faa_url}`);
  if (ac.pdf_url) lines.push(`PDF Download: ${ac.pdf_url}`);
  return lines.join("\n");
}

function formatACMarkdown(ac: AdvisoryCircular, notes?: string): string {
  const appLabels = ac.applicability.map((a) =>
    a === "part139" ? "Part 139 (Commercial Service)" : "General Aviation"
  );
  return `# FAA Advisory Circular ${ac.number}
## ${ac.title}

| Field | Detail |
|-------|--------|
| **AC Number** | ${ac.number} |
| **Status** | ${ac.status.toUpperCase()}${ac.superseded_by ? ` — superseded by AC ${ac.superseded_by}` : ""} |
| **Applicability** | ${appLabels.join(", ")} |
| **Subject Area** | ${SUBJECT_LABELS[ac.subject_area]} |
| **Issue Date** | ${ac.issue_date} |
${ac.regulatory_ref ? `| **Regulatory Ref** | ${ac.regulatory_ref} |\n` : ""}${ac.supersedes?.length ? `| **Supersedes** | ${ac.supersedes.join(", ")} |\n` : ""}| **FAA Page** | ${ac.faa_url} |
${ac.pdf_url ? `| **PDF Download** | ${ac.pdf_url} |\n` : ""}
---

## Summary

${ac.summary}

---

## What It Adds / Key Provisions

${ac.what_it_adds}

${ac.related_acs?.length ? `---\n\n## Related Advisory Circulars\n\n${ac.related_acs.join(", ")}\n` : ""}
${notes ? `---\n\n## My Notes\n\n${notes}\n` : ""}
---

*Source: Federal Aviation Administration — Airports Advisory Circulars*
*FAA Search: https://www.faa.gov/regulations_policies/advisory_circulars/*
`;
}

// ─── Tools ────────────────────────────────────────────────────────────────

server.tool(
  "set_airport_profile",
  "Set or update your airport profile. Stores your airport name, identifier, type (Part 139 commercial service or general aviation), and optionally a folder path for saving exported files.",
  {
    name: z.string().describe("Airport name (e.g., 'Montaukett Regional Airport')"),
    airport_type: z
      .enum(["part139", "general_aviation", "both"])
      .describe(
        "part139 = FAA-certificated commercial service airport | general_aviation = GA airport | both = serves both"
      ),
    icao_code: z.string().optional().describe("ICAO airport code (e.g., 'KMTK')"),
    faa_id: z.string().optional().describe("FAA airport identifier (e.g., 'MTK')"),
    save_folder: z
      .string()
      .optional()
      .describe(
        "Absolute folder path where exported AC summaries and bookmark reports should be saved (e.g., 'C:/Users/paris/Desktop/my-airport-acs'). Leave blank for chat-only mode."
      ),
  },
  async ({ name, airport_type, icao_code, faa_id, save_folder }) => {
    const existing = await getProfile();
    const now = new Date().toISOString();
    const profile: AirportProfile = {
      name,
      icao_code,
      faa_id,
      airport_type,
      save_folder,
      created_at: existing?.created_at ?? now,
      updated_at: now,
    };
    await saveProfile(profile);

    const typeLabel =
      airport_type === "part139"
        ? "Part 139 Certificated (Commercial Service)"
        : airport_type === "general_aviation"
        ? "General Aviation"
        : "Part 139 + General Aviation";

    let msg = `Airport profile saved.\n\n**${name}**\nType: ${typeLabel}`;
    if (icao_code) msg += `\nICAO: ${icao_code}`;
    if (faa_id) msg += `\nFAA ID: ${faa_id}`;
    if (save_folder) {
      msg += `\nSave Folder: ${save_folder}\n\nExported files will be written to that folder.`;
    } else {
      msg += `\n\nNo save folder set — exports will be returned as text in the chat.`;
    }
    return { content: [{ type: "text", text: msg }] };
  }
);

server.tool(
  "get_airport_profile",
  "View the current airport profile including name, type, and save folder configuration.",
  {},
  async () => {
    const profile = await getProfile();
    if (!profile) {
      return {
        content: [
          {
            type: "text",
            text: "No airport profile set. Use set_airport_profile to configure your airport first.",
          },
        ],
      };
    }
    const typeLabel =
      profile.airport_type === "part139"
        ? "Part 139 Certificated (Commercial Service)"
        : profile.airport_type === "general_aviation"
        ? "General Aviation"
        : "Part 139 + General Aviation";

    const lines = [
      `**${profile.name}**`,
      `Type: ${typeLabel}`,
    ];
    if (profile.icao_code) lines.push(`ICAO: ${profile.icao_code}`);
    if (profile.faa_id) lines.push(`FAA ID: ${profile.faa_id}`);
    lines.push(
      `Save Folder: ${profile.save_folder ?? "(not set — chat-only mode)"}`,
      `Last Updated: ${profile.updated_at}`
    );
    return { content: [{ type: "text", text: lines.join("\n") }] };
  }
);

server.tool(
  "search_circulars",
  "Search FAA Advisory Circulars by keyword, AC number, or topic. Returns matching circulars with their titles, applicability, and FAA links.",
  {
    query: z
      .string()
      .describe(
        "Search term — an AC number (e.g., '150/5200-28'), a keyword (e.g., 'wildlife'), or a topic (e.g., 'winter operations', 'runway markings', 'arff')"
      ),
    applicability: z
      .enum(["part139", "general_aviation", "all"])
      .optional()
      .default("all")
      .describe("Filter results by airport type applicability"),
    date_after: z
      .string()
      .optional()
      .describe(
        "Only return ACs issued on or after this date. Format: YYYY-MM-DD (e.g., '2024-01-01' for the last ~2 years, '2025-06-17' for the last year)."
      ),
    date_before: z
      .string()
      .optional()
      .describe("Only return ACs issued on or before this date. Format: YYYY-MM-DD."),
  },
  async ({ query, applicability, date_after, date_before }) => {
    let results = searchCirculars(query);

    if (applicability && applicability !== "all") {
      results = results.filter((ac) =>
        ac.applicability.includes(applicability as Applicability)
      );
    }

    if (date_after) {
      const after = new Date(date_after);
      results = results.filter((ac) => new Date(ac.issue_date) >= after);
    }

    if (date_before) {
      const before = new Date(date_before);
      results = results.filter((ac) => new Date(ac.issue_date) <= before);
    }

    if (results.length === 0) {
      let msg = `No advisory circulars found matching "${query}"`;
      if (date_after) msg += ` issued after ${date_after}`;
      if (date_before) msg += ` issued before ${date_before}`;
      msg +=
        ".\n\nThe local database covers ACs through 2022. For more recent ACs, use search_faa_recent_acs to query the FAA website directly.";
      return { content: [{ type: "text", text: msg }] };
    }

    let header = `Found ${results.length} advisory circular${results.length !== 1 ? "s" : ""} matching "${query}"`;
    if (date_after) header += ` issued after ${date_after}`;
    header += ":\n";
    const items = results.map((ac) => formatAC(ac, false)).join("\n\n---\n\n");
    return { content: [{ type: "text", text: header + "\n" + items }] };
  }
);

server.tool(
  "list_circulars_by_subject",
  "List FAA Advisory Circulars grouped by subject area, optionally filtered to your airport type.",
  {
    subject: z
      .enum([
        "safety",
        "arff",
        "equipment",
        "fueling",
        "design",
        "pavement",
        "markings",
        "lighting",
        "terminals",
        "construction",
        "maintenance",
        "heliports",
        "wildlife",
        "winter_ops",
        "sms",
      ] as const)
      .optional()
      .describe("Filter to a specific subject area. Omit to see all subjects."),
    applicability: z
      .enum(["part139", "general_aviation", "all"])
      .optional()
      .default("all")
      .describe("Filter to a specific airport type"),
  },
  async ({ subject, applicability }) => {
    const profile = await getProfile();

    let acs = CIRCULARS;

    if (subject) {
      acs = getCircularsBySubject(subject as SubjectArea);
    }

    if (applicability === "all" && profile && profile.airport_type !== "both") {
      // auto-filter to the user's airport type if profile is set
    } else if (applicability && applicability !== "all") {
      acs = acs.filter((ac) =>
        ac.applicability.includes(applicability as Applicability)
      );
    }

    if (acs.length === 0) {
      return {
        content: [{ type: "text", text: "No advisory circulars found for the specified filters." }],
      };
    }

    if (subject) {
      const items = acs.map((ac) => formatAC(ac, false)).join("\n\n---\n\n");
      return {
        content: [
          {
            type: "text",
            text: `**${SUBJECT_LABELS[subject as SubjectArea]}** — ${acs.length} circular${acs.length !== 1 ? "s" : ""}:\n\n${items}`,
          },
        ],
      };
    }

    // Group by subject area
    const grouped = new Map<string, AdvisoryCircular[]>();
    for (const ac of acs) {
      const label = SUBJECT_LABELS[ac.subject_area];
      if (!grouped.has(label)) grouped.set(label, []);
      grouped.get(label)!.push(ac);
    }

    const sections: string[] = [];
    for (const [label, group] of grouped) {
      const items = group.map((ac) => `• AC ${ac.number} — ${ac.title}`).join("\n");
      sections.push(`### ${label}\n${items}`);
    }

    return {
      content: [
        {
          type: "text",
          text:
            `**FAA Advisory Circulars — Airport Operations**\n${acs.length} total circulars in database.\n\n` +
            sections.join("\n\n"),
        },
      ],
    };
  }
);

server.tool(
  "get_circular_details",
  "Get full details for a specific FAA Advisory Circular, including what it covers, what it adds or amends, regulatory references, and direct FAA links.",
  {
    ac_number: z
      .string()
      .describe(
        "AC number, e.g. '150/5200-28F' or '150/5200-28' (revision letter optional). Also accepts the base number."
      ),
  },
  async ({ ac_number }) => {
    const ac = getCircularByNumber(ac_number);
    if (!ac) {
      const suggestions = searchCirculars(ac_number).slice(0, 3);
      let msg = `Advisory Circular "${ac_number}" not found in the database.`;
      if (suggestions.length > 0) {
        msg +=
          "\n\nDid you mean one of these?\n" +
          suggestions.map((s) => `• AC ${s.number} — ${s.title}`).join("\n");
      }
      msg +=
        "\n\nFor circulars not in this database, search the FAA Regulatory Guidance Library:\nhttps://rgl.faa.gov/Regulatory_and_Guidance_Library/rgAdvisoryCircular.nsf/";
      return { content: [{ type: "text", text: msg }] };
    }

    return { content: [{ type: "text", text: formatAC(ac, true) }] };
  }
);

server.tool(
  "bookmark_circular",
  "Bookmark an FAA Advisory Circular to your airport's tracking list. Optionally add notes (e.g., 'need to review for upcoming inspection', 'already implemented').",
  {
    ac_number: z.string().describe("AC number to bookmark, e.g. '150/5200-28F'"),
    notes: z
      .string()
      .optional()
      .describe("Optional notes about why you're tracking this AC or your implementation status"),
  },
  async ({ ac_number, notes }) => {
    const ac = getCircularByNumber(ac_number);
    if (!ac) {
      return {
        content: [
          {
            type: "text",
            text: `AC "${ac_number}" not found. Use search_circulars or list_circulars_by_subject to find the correct number.`,
          },
        ],
      };
    }

    await addBookmark({
      ac_number: ac.number,
      title: ac.title,
      subject_area: SUBJECT_LABELS[ac.subject_area],
      applicability: ac.applicability.map((a) =>
        a === "part139" ? "Part 139" : "General Aviation"
      ),
      status: ac.status,
      notes,
      faa_url: ac.faa_url,
      pdf_url: ac.pdf_url,
      bookmarked_at: new Date().toISOString(),
    });

    return {
      content: [
        {
          type: "text",
          text:
            `Bookmarked AC ${ac.number} — ${ac.title}\n` +
            (notes ? `Notes: ${notes}` : "No notes added.") +
            "\n\nUse list_bookmarks to view all tracked circulars, or export_bookmarks to save a summary report.",
        },
      ],
    };
  }
);

server.tool(
  "list_bookmarks",
  "List all bookmarked FAA Advisory Circulars for your airport, with notes and status.",
  {
    subject: z
      .string()
      .optional()
      .describe("Optional: filter bookmarks by subject area keyword (e.g., 'arff', 'markings')"),
  },
  async ({ subject }) => {
    const bookmarks = await getBookmarks();

    if (bookmarks.length === 0) {
      return {
        content: [
          {
            type: "text",
            text: "No bookmarks yet. Use bookmark_circular to start tracking advisory circulars.",
          },
        ],
      };
    }

    let filtered = bookmarks;
    if (subject) {
      const q = subject.toLowerCase();
      filtered = bookmarks.filter(
        (b) =>
          b.subject_area.toLowerCase().includes(q) ||
          b.ac_number.toLowerCase().includes(q) ||
          b.title.toLowerCase().includes(q)
      );
    }

    if (filtered.length === 0) {
      return {
        content: [{ type: "text", text: `No bookmarks match "${subject}".` }],
      };
    }

    const profile = await getProfile();
    const header = profile
      ? `**${profile.name} — Tracked Advisory Circulars**\n${filtered.length} bookmarked:\n`
      : `**Bookmarked Advisory Circulars** (${filtered.length} total):\n`;

    const items = filtered
      .map((b) => {
        const lines = [
          `**AC ${b.ac_number}** — ${b.title}`,
          `Status: ${b.status.toUpperCase()} | Subject: ${b.subject_area}`,
          `Applicability: ${b.applicability.join(", ")}`,
          `FAA Page: ${b.faa_url}`,
        ];
        if (b.pdf_url) lines.push(`PDF: ${b.pdf_url}`);
        if (b.notes) lines.push(`Notes: ${b.notes}`);
        lines.push(`Bookmarked: ${b.bookmarked_at.split("T")[0]}`);
        return lines.join("\n");
      })
      .join("\n\n---\n\n");

    return { content: [{ type: "text", text: header + "\n" + items }] };
  }
);

server.tool(
  "remove_bookmark",
  "Remove an FAA Advisory Circular from your bookmarks.",
  {
    ac_number: z.string().describe("AC number to remove from bookmarks"),
  },
  async ({ ac_number }) => {
    const removed = await removeBookmark(ac_number);
    if (!removed) {
      return {
        content: [{ type: "text", text: `AC "${ac_number}" was not found in your bookmarks.` }],
      };
    }
    return {
      content: [{ type: "text", text: `Removed AC ${ac_number} from bookmarks.` }],
    };
  }
);

server.tool(
  "export_circular_summary",
  "Generate a printable markdown summary for a specific advisory circular. If a save folder is configured in your airport profile, the file is also written to disk.",
  {
    ac_number: z.string().describe("AC number to export, e.g. '150/5370-2G'"),
    filename: z
      .string()
      .optional()
      .describe("Optional filename (without extension). Defaults to the AC number."),
  },
  async ({ ac_number, filename }) => {
    const ac = getCircularByNumber(ac_number);
    if (!ac) {
      return {
        content: [{ type: "text", text: `AC "${ac_number}" not found in the database.` }],
      };
    }

    // Check if this AC has a note in bookmarks
    const bookmarks = await getBookmarks();
    const bookmark = bookmarks.find((b) => b.ac_number === ac.number);

    const markdown = formatACMarkdown(ac, bookmark?.notes);
    const safeName = (filename ?? `AC_${ac.number.replace(/\//g, "_").replace(/\s+/g, "_")}_Summary`) + ".md";

    const profile = await getProfile();
    const folder = profile?.save_folder;

    let msg = markdown;

    if (folder) {
      try {
        const savedPath = await saveTextToFolder(folder, safeName, markdown);
        msg += `\n\n---\n*File saved to: ${savedPath}*`;
      } catch (err) {
        msg += `\n\n---\n*Note: Could not save to folder "${folder}": ${err}*`;
      }
    } else {
      msg +=
        "\n\n---\n*Tip: Set a save_folder in your airport profile to automatically write exports to disk.*";
    }

    return { content: [{ type: "text", text: msg }] };
  }
);

server.tool(
  "export_bookmarks",
  "Generate a full report of all your bookmarked advisory circulars as a printable markdown document. If a save folder is configured, the file is also written to disk.",
  {
    filename: z
      .string()
      .optional()
      .describe("Optional filename (without extension). Defaults to 'FAA_AC_Bookmarks'."),
  },
  async ({ filename }) => {
    const bookmarks = await getBookmarks();

    if (bookmarks.length === 0) {
      return {
        content: [{ type: "text", text: "No bookmarks to export." }],
      };
    }

    const profile = await getProfile();
    const airportName = profile?.name ?? "Airport";
    const exportDate = new Date().toISOString().split("T")[0];

    let doc = `# FAA Advisory Circular Tracking Report\n`;
    doc += `## ${airportName}\n`;
    if (profile?.icao_code) doc += `ICAO: ${profile.icao_code}  `;
    if (profile?.faa_id) doc += `FAA ID: ${profile.faa_id}  `;
    doc += `\nExported: ${exportDate}\n\n`;
    doc += `---\n\n`;
    doc += `## Summary\n\n`;
    doc += `**Total Tracked:** ${bookmarks.length} advisory circulars\n\n`;

    // Group by subject
    const grouped = new Map<string, typeof bookmarks>();
    for (const b of bookmarks) {
      if (!grouped.has(b.subject_area)) grouped.set(b.subject_area, []);
      grouped.get(b.subject_area)!.push(b);
    }

    doc += `**By Subject Area:**\n`;
    for (const [subject, group] of grouped) {
      doc += `- ${subject}: ${group.length}\n`;
    }
    doc += `\n---\n\n`;

    for (const [subject, group] of grouped) {
      doc += `## ${subject}\n\n`;
      for (const b of group) {
        doc += `### AC ${b.ac_number} — ${b.title}\n`;
        doc += `| | |\n|---|---|\n`;
        doc += `| **Status** | ${b.status.toUpperCase()} |\n`;
        doc += `| **Applicability** | ${b.applicability.join(", ")} |\n`;
        doc += `| **Bookmarked** | ${b.bookmarked_at.split("T")[0]} |\n`;
        doc += `| **FAA Page** | ${b.faa_url} |\n`;
        if (b.pdf_url) doc += `| **PDF** | ${b.pdf_url} |\n`;
        doc += `\n`;
        if (b.notes) {
          doc += `**Notes:** ${b.notes}\n\n`;
        }
        doc += `---\n\n`;
      }
    }

    doc += `*Report generated by FAA Advisory Circular MCP*\n`;
    doc += `*FAA Advisory Circulars: https://www.faa.gov/regulations_policies/advisory_circulars/*\n`;

    const safeName = (filename ?? "FAA_AC_Bookmarks") + ".md";
    const folder = profile?.save_folder;
    let msg = doc;

    if (folder) {
      try {
        const savedPath = await saveTextToFolder(folder, safeName, doc);
        msg += `\n\n---\n*File saved to: ${savedPath}*`;
      } catch (err) {
        msg += `\n\n---\n*Note: Could not save to folder "${folder}": ${err}*`;
      }
    } else {
      msg +=
        "\n---\n*Tip: Set a save_folder in your airport profile to automatically write this report to disk.*";
    }

    return { content: [{ type: "text", text: msg }] };
  }
);

server.tool(
  "fetch_ac_from_faa",
  "Fetch details for a specific FAA Advisory Circular directly from the FAA website. Use this for ACs that may be too recent for the local database, or to verify current status of any AC.",
  {
    ac_number: z
      .string()
      .describe("AC number to look up on the FAA website, e.g. '150/5370-10H' or '150/5200-28F'"),
  },
  async ({ ac_number }) => {
    // Check local DB first
    const local = getCircularByNumber(ac_number);

    const fetched = await fetchAcDetails(ac_number);

    if (!fetched.fetch_success) {
      let msg = `Could not retrieve AC ${ac_number} from the FAA website.\n${fetched.note ?? ""}`;
      if (local) {
        msg +=
          `\n\nFound in local database:\n\n` + formatAC(local, true);
      } else {
        msg += `\n\nFAA page (may work in browser): ${fetched.faa_url}`;
        msg += `\nEstimated PDF URL: ${fetched.pdf_url}`;
      }
      return { content: [{ type: "text", text: msg }] };
    }

    const lines: string[] = [];

    if (local) {
      lines.push(`**AC ${local.number}** (from local database + FAA verification)\n`);
      lines.push(formatAC(local, true));
      if (fetched.issue_date && fetched.issue_date !== local.issue_date) {
        lines.push(`\nNote: FAA website shows issue date as ${fetched.issue_date} — local database has ${local.issue_date}.`);
      }
      if (fetched.status && fetched.status !== local.status) {
        lines.push(`Note: FAA website shows status as "${fetched.status}" — local database has "${local.status}". The FAA data takes precedence.`);
      }
    } else {
      // Not in local DB — show what we got from FAA
      lines.push(`**AC ${ac_number}** — fetched live from FAA\n`);
      if (fetched.title) lines.push(`Title: ${fetched.title}`);
      if (fetched.issue_date) lines.push(`Issued: ${fetched.issue_date}`);
      if (fetched.status) lines.push(`Status: ${fetched.status.toUpperCase()}`);
      lines.push(`FAA Page: ${fetched.faa_url}`);
      lines.push(`PDF Download: ${fetched.pdf_url}`);
      lines.push(
        `\nThis AC is not in the local database. Use bookmark_circular after searching for it, or note it manually.`
      );
    }

    return { content: [{ type: "text", text: lines.join("\n") }] };
  }
);

server.tool(
  "search_faa_recent_acs",
  "Search the FAA website directly for advisory circulars issued after a given date. Use this to find ACs that may be too recent for the local database (which covers through 2022).",
  {
    date_after: z
      .string()
      .describe(
        "Find ACs issued after this date. Format: YYYY-MM-DD. Example: '2025-01-01' for ACs issued in the last ~18 months."
      ),
    keyword: z
      .string()
      .optional()
      .describe("Optional keyword to filter results (e.g., 'construction', 'arff', 'markings')"),
  },
  async ({ date_after, keyword }) => {
    const after = new Date(date_after);
    if (isNaN(after.getTime())) {
      return {
        content: [{ type: "text", text: `Invalid date "${date_after}". Use format YYYY-MM-DD, e.g. "2025-01-01".` }],
      };
    }

    const { results, note } = await searchFaaRecentAcs(after, keyword);

    if (results.length === 0) {
      const msg =
        `${note}\n\n` +
        `You can also browse recent ACs manually at:\n` +
        `https://www.faa.gov/airports/resources/advisory_circulars/\n\n` +
        `To look up a specific recent AC number you already know, use fetch_ac_from_faa.`;
      return { content: [{ type: "text", text: msg }] };
    }

    const header = `${note}\n\n`;
    const items = results
      .map((r) => {
        const lines = [`**AC ${r.number}**${r.title ? ` — ${r.title}` : ""}`];
        if (r.issue_date) lines.push(`Issued: ${r.issue_date}`);
        lines.push(`FAA Page: ${r.faa_url}`);
        lines.push(`PDF: ${r.pdf_url}`);
        return lines.join("\n");
      })
      .join("\n\n---\n\n");

    const footer =
      `\n\n---\n` +
      `To get full details on any of these, use get_circular_details (if in local DB) or fetch_ac_from_faa.\n` +
      `To track one, use bookmark_circular with the AC number.`;

    return { content: [{ type: "text", text: header + items + footer }] };
  }
);

// ─── Start server ─────────────────────────────────────────────────────────

const transport = new StdioServerTransport();
await server.connect(transport);
