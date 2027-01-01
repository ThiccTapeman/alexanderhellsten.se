import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { HttpError } from "./admin-http.mjs";
import { cardResults, modrinthKey } from "./results.mjs";

async function getMod(key) {
  const response = await fetch("https://api.modrinth.com/v2/project/" + key, {
    headers: { "User-Agent": "ThiccTapeman/alexanderhellsten.se (https://alexanderhellsten.se)" },
    signal: AbortSignal.timeout(3500), redirect: "error", cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not load the mod.");

  const mod = await response.json();
  if (mod.project_type !== "mod" || !/^[a-zA-Z0-9]{8}$/.test(mod.id) ||
      !Number.isSafeInteger(mod.downloads) || mod.downloads < 0) {
    throw new Error("Invalid Modrinth project.");
  }
  return { id: mod.id, downloads: mod.downloads };
}

const readMod = cache(unstable_cache(getMod, ["modrinth-downloads"], { revalidate: 43200 }));

// Keep the ID even if the author changes the slug later.
export async function resolveMods(sections) {
  const rows = sections.filter(section => section.type === "results").flatMap(section => section.rows);
  await Promise.all(rows.filter(row => row.modrinth).map(async row => {
    try {
      const mod = await readMod(modrinthKey(row.modrinth));
      row.modrinth = mod.id;
    } catch {
      throw new HttpError(400, "Couldn't verify the mod. Check the Modrinth link or try again later.");
    }
  }));
}

export async function withDownloads(sections, cardsOnly = false) {
  return Promise.all(sections.map(async section => {
    if (section.type !== "results") return section;
    const rows = await Promise.all(section.rows.map(async row => {
      if (!row.modrinth || (cardsOnly && !row.featured)) return row;
      try {
        const mod = await readMod(modrinthKey(row.modrinth));
        return { ...row, value: mod.downloads.toLocaleString("en-US") };
      } catch {
        return { ...row, value: "" };
      }
    }));
    return { ...section, rows };
  }));
}

export async function withCardResults(projects) {
  return Promise.all(projects.map(async project => {
    if (!project.sections?.some(section => section.type === "results")) return project;
    const sections = await withDownloads(project.sections, true);
    return { ...project, results: cardResults(sections) };
  }));
}
