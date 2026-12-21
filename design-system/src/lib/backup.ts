import { getSection, type ProjectData } from "../content";

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function invalid(where: string): never {
  throw new Error("Invalid workbook backup at " + where + ". Export a fresh project JSON file.");
}

export function parseBackup(text: string): { name: string; data: ProjectData } {
  const file: unknown = JSON.parse(text);
  if (!record(file) || file.format !== "design-system-workbook/v1") {
    throw new Error("Choose a Design System Workbook v1 project backup. Other versions require conversion.");
  }
  if (typeof file.name !== "string" || !file.name.trim() || !record(file.data)) return invalid("project");
  for (const [id, entry] of Object.entries(file.data)) {
    const section = getSection(id);
    if (!section || !record(entry) || entry.sectionId !== id ||
        !record(entry.worksheets) || !record(entry.checklists) ||
        (entry.notes !== undefined && typeof entry.notes !== "string")) return invalid(id);
    for (const [key, rows] of Object.entries(entry.worksheets)) {
      const sheet = section.worksheets.find(w => w.key === key);
      if (!sheet || !Array.isArray(rows) || (sheet.mode === "single" && rows.length > 1)) return invalid(key);
      const ids = new Set<string>();
      for (const row of rows) {
        if (!record(row) || typeof row.id !== "string" || !row.id || ids.has(row.id) || !record(row.values)) return invalid(key);
        ids.add(row.id);
        for (const [field, value] of Object.entries(row.values)) {
          const spec = sheet.fields.find(f => f.key === field);
          if (!spec) return invalid(key + "." + field);
          if (value === null) continue;
          const valid = spec.type === "multiselect" ? Array.isArray(value) && value.every(v => typeof v === "string")
            : spec.type === "number" ? Number.isFinite(value)
            : spec.type === "boolean" ? typeof value === "boolean"
            : typeof value === "string";
          if (!valid) return invalid(key + "." + field);
        }
      }
    }
    for (const [key, items] of Object.entries(entry.checklists)) {
      const list = section.checklists?.find(c => c.key === key);
      if (!list || !record(items) || Object.entries(items).some(([k,v]) =>
        typeof v !== "boolean" || !list.items.some(item => item.key === k))) return invalid(key);
    }
  }
  return { name: file.name, data: file.data as ProjectData };
}
