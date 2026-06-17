export interface FetchedAc {
  number: string;
  title?: string;
  issue_date?: string;
  status?: string;
  faa_url: string;
  pdf_url: string;
  fetch_success: boolean;
  note?: string;
}

function buildAcUrl(acNumber: string): string {
  const slug = acNumber.trim().replace(/\//g, "-");
  return `https://www.faa.gov/airports/resources/advisory_circulars/index.cfm/go/document.information/documentNumber/${slug}`;
}

function buildPdfUrl(acNumber: string): string {
  const slug = acNumber.replace("/", "_").replace("/", "_");
  return `https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_${slug}.pdf`;
}

async function safeFetch(url: string): Promise<{ ok: boolean; text: string; status: number }> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; FAA-AC-MCP/1.0; airport operations research tool)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(12000),
    });
    const text = res.ok ? await res.text() : "";
    return { ok: res.ok, text, status: res.status };
  } catch (err) {
    return { ok: false, text: "", status: 0 };
  }
}

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

export async function fetchAcDetails(acNumber: string): Promise<FetchedAc> {
  const faa_url = buildAcUrl(acNumber);
  const pdf_url = buildPdfUrl(acNumber);

  const { ok, text, status } = await safeFetch(faa_url);

  if (!ok) {
    const note =
      status === 404
        ? "AC not found on FAA website — verify the AC number is correct."
        : status === 0
        ? "Could not connect to FAA website. Check your internet connection."
        : `FAA website returned HTTP ${status}.`;
    return { number: acNumber, faa_url, pdf_url, fetch_success: false, note };
  }

  // Title: look in h1, or near the document title tag
  let title: string | undefined;
  const h1 = text.match(/<h1[^>]*>(.*?)<\/h1>/is);
  if (h1) {
    title = stripTags(h1[1]).replace(/^AC\s+[\d/][\d/-]*[A-Z]?\s*[-–]\s*/i, "").trim();
  }
  if (!title || title.length < 5) {
    const pageTitle = text.match(/<title[^>]*>(.*?)<\/title>/is);
    if (pageTitle) {
      title = stripTags(pageTitle[1])
        .replace(/\s*[-|]\s*FAA.*/i, "")
        .replace(/^AC\s+[\d/][\d/-]*[A-Z]?\s*[-–]\s*/i, "")
        .trim();
    }
  }

  // Issue date — look for labeled date fields first, then any date pattern
  let issue_date: string | undefined;
  const labeledDate =
    text.match(/(?:Issued|Issue\s+Date|Date\s+Issued|Effective)[:\s]*(\d{1,2}\/\d{1,2}\/\d{4})/i) ||
    text.match(/(?:Issued|Issue\s+Date|Date\s+Issued|Effective)[:\s]*([A-Z][a-z]+\s+\d{1,2},?\s+\d{4})/i);
  if (labeledDate) {
    issue_date = labeledDate[1].trim();
  } else {
    const anyDate = text.match(/(\d{1,2}\/\d{1,2}\/\d{4})/);
    if (anyDate) issue_date = anyDate[1];
  }

  // Status
  let status_str: string | undefined;
  if (/class="[^"]*cancelled[^"]*"|>Cancelled</i.test(text)) status_str = "cancelled";
  else if (/class="[^"]*superseded[^"]*"|>Superseded</i.test(text)) status_str = "superseded";
  else if (/class="[^"]*current[^"]*"|>Current</i.test(text)) status_str = "current";

  return {
    number: acNumber,
    title: title || undefined,
    issue_date,
    status: status_str,
    faa_url,
    pdf_url,
    fetch_success: true,
  };
}

export interface RecentAcEntry {
  number: string;
  title?: string;
  issue_date?: string;
  faa_url: string;
  pdf_url: string;
}

export async function searchFaaRecentAcs(
  dateAfter: Date,
  keyword?: string
): Promise<{ results: RecentAcEntry[]; note: string }> {
  // Try the FAA airport advisory circulars listing page (server-rendered)
  const url = "https://www.faa.gov/airports/resources/advisory_circulars/";
  const { ok, text } = await safeFetch(url);

  if (!ok || text.length < 500) {
    return {
      results: [],
      note:
        "Could not reach the FAA advisory circulars listing page. Visit the FAA directly:\nhttps://www.faa.gov/airports/resources/advisory_circulars/",
    };
  }

  const found: RecentAcEntry[] = [];
  const seen = new Set<string>();

  // The FAA airport AC page lists ACs in table rows containing the number, title, date
  // Pattern: look for AC numbers in the 150 series adjacent to date strings
  const rowPattern = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  const rows = [...text.matchAll(rowPattern)];

  for (const rowMatch of rows) {
    const row = rowMatch[1];

    // Extract AC number (100-199 series/4-digit-subpart-variant)
    const acMatch = row.match(/\b(1\d{2}\/\d{4}-\d+[A-Z]?)\b/);
    if (!acMatch || seen.has(acMatch[1])) continue;

    const num = acMatch[1];

    // Extract date
    const dateMatch = row.match(/(\d{1,2}\/\d{1,2}\/\d{4})/);
    let rowDate: Date | undefined;
    if (dateMatch) {
      rowDate = new Date(dateMatch[1]);
      if (isNaN(rowDate.getTime())) rowDate = undefined;
    }

    // Skip if older than dateAfter (only filter if we found a date)
    if (rowDate && rowDate < dateAfter) continue;

    // Optional keyword filter
    const rowText = stripTags(row).toLowerCase();
    if (keyword && !rowText.includes(keyword.toLowerCase())) continue;

    seen.add(num);
    const slug = num.replace(/\//g, "-");
    found.push({
      number: num,
      title: extractFirstLinkText(row),
      issue_date: dateMatch ? dateMatch[1] : undefined,
      faa_url: `https://www.faa.gov/airports/resources/advisory_circulars/index.cfm/go/document.information/documentNumber/${slug}`,
      pdf_url: buildPdfUrl(num),
    });

    if (found.length >= 25) break;
  }

  if (found.length === 0 && text.length > 1000) {
    // Page loaded but pattern didn't match — FAA may have changed their layout
    return {
      results: [],
      note:
        "The FAA advisory circulars page was reached but the table structure could not be parsed (FAA may have updated their page layout).\n" +
        "Visit the FAA directly to see recent ACs:\nhttps://www.faa.gov/airports/resources/advisory_circulars/",
    };
  }

  const since = dateAfter.toISOString().split("T")[0];
  const note =
    found.length > 0
      ? `Found ${found.length} AC(s) issued after ${since} on the FAA website.`
      : `No ACs issued after ${since} found in the FAA listing${keyword ? ` matching "${keyword}"` : ""}.`;

  return { results: found, note };
}

function extractFirstLinkText(html: string): string | undefined {
  const m = html.match(/<a[^>]*>(.*?)<\/a>/is);
  if (!m) return undefined;
  const t = stripTags(m[1]).trim();
  return t.length > 3 ? t : undefined;
}
