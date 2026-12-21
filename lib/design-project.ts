import type { AnswerValue } from "./types";
import type { EntryRow, ProjectData } from "@design/content/types";

// Copy only the palette and typefaces. Other answers stay in the brand workbook.
export function designProject(answers: Record<string, Record<number, AnswerValue>>) {
  const data: ProjectData = {};
  const colors: EntryRow[] = [];
  const families: EntryRow[] = [];
  for (const [index, card] of Object.entries(answers["5.1"] ?? {})) {
    if (!card || typeof card !== "object" || Array.isArray(card)) continue;
    const hex = card.HEX?.trim().replace(/^#/, "");
    if (!hex || !/^[a-f0-9]{6}$/i.test(hex)) continue;
    colors.push({
      id: "palette-" + index,
      values: { name: card.Name?.trim() || "Color " + (Number(index) + 1), light_value: "#" + hex },
    });
  }
  for (const [index, role] of ["Display", "Body", "Accent"].entries()) {
    const family = answers["6.1"]?.[3 * index + 1];
    if (typeof family === "string" && family.trim()) {
      families.push({ id: "font-" + index, values: { family: family.trim(), role } });
    }
  }
  if (colors.length) data.color = { sectionId: "color", worksheets: { colors }, checklists: {} };
  if (families.length) data.typography = { sectionId: "typography", worksheets: { families }, checklists: {} };
  return { data, colors: colors.length, fonts: families.length };
}
