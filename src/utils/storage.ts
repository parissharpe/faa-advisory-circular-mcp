import { readFile, writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(__dirname, "../../data");

async function ensureDataDir(): Promise<void> {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
}

async function readJson<T>(filename: string, defaultValue: T): Promise<T> {
  await ensureDataDir();
  const path = join(DATA_DIR, filename);
  try {
    const raw = await readFile(path, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return defaultValue;
  }
}

async function writeJson<T>(filename: string, data: T): Promise<void> {
  await ensureDataDir();
  const path = join(DATA_DIR, filename);
  await writeFile(path, JSON.stringify(data, null, 2), "utf-8");
}

// ─── Airport Profile ──────────────────────────────────────────────────────

export interface AirportProfile {
  name: string;
  icao_code?: string;
  faa_id?: string;
  airport_type: "part139" | "general_aviation" | "both";
  save_folder?: string;
  created_at: string;
  updated_at: string;
}

export async function getProfile(): Promise<AirportProfile | null> {
  const p = await readJson<AirportProfile | null>("profile.json", null);
  return p;
}

export async function saveProfile(profile: AirportProfile): Promise<void> {
  await writeJson("profile.json", profile);
}

// ─── Bookmarks ────────────────────────────────────────────────────────────

export interface Bookmark {
  ac_number: string;
  title: string;
  subject_area: string;
  applicability: string[];
  status: string;
  notes?: string;
  faa_url: string;
  pdf_url?: string;
  bookmarked_at: string;
}

export interface BookmarkStore {
  bookmarks: Bookmark[];
}

export async function getBookmarks(): Promise<Bookmark[]> {
  const store = await readJson<BookmarkStore>("bookmarks.json", { bookmarks: [] });
  return store.bookmarks;
}

export async function addBookmark(bookmark: Bookmark): Promise<void> {
  const bookmarks = await getBookmarks();
  const idx = bookmarks.findIndex((b) => b.ac_number === bookmark.ac_number);
  if (idx >= 0) {
    bookmarks[idx] = bookmark;
  } else {
    bookmarks.push(bookmark);
  }
  await writeJson("bookmarks.json", { bookmarks });
}

export async function removeBookmark(acNumber: string): Promise<boolean> {
  const bookmarks = await getBookmarks();
  const before = bookmarks.length;
  const filtered = bookmarks.filter((b) => b.ac_number !== acNumber);
  if (filtered.length === before) return false;
  await writeJson("bookmarks.json", { bookmarks: filtered });
  return true;
}

// ─── Save to folder (CoWork mode) ─────────────────────────────────────────

export async function saveTextToFolder(
  folder: string,
  filename: string,
  content: string
): Promise<string> {
  const safeName = filename.replace(/[<>:"/\\|?*]/g, "_");
  const fullPath = join(folder, safeName);
  await mkdir(folder, { recursive: true });
  await writeFile(fullPath, content, "utf-8");
  return fullPath;
}
