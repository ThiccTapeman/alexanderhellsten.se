export function newResult(columnCount = 2) {
  return { id: crypto.randomUUID(), label: "", extra: Array(columnCount - 2).fill(""), value: "", featured: false, cardLabel: "", modrinth: null };
}

export function modrinthKey(input) {
  const match = input.trim().match(/^(?:https:\/\/(?:www\.)?modrinth\.com\/mod\/)?([\w-]{1,64})\/?(?:[?#].*)?$/i);
  return match?.[1] || "";
}

export function cardResults(sections = []) {
  const links = [];
  for (const section of sections) {
    if (section.type !== "results") continue;
    for (const row of section.rows) {
      if (!row.featured || !row.value) continue;
      links.push({
        sectionId: section.id, id: row.id, icon: section.icon, date: section.date,
        label: row.cardLabel || row.label, value: row.value,
      });
    }
  }
  return links.slice(0, 2);
}
