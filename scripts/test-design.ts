import test from "node:test";
import assert from "node:assert/strict";
import { designProject } from "../lib/design-project";
import { parseBackup } from "@design/lib/backup";
import { toProjectJson, EXPORT_FORMATS } from "@design/lib/export/formats";
import { SECTIONS } from "@design/content";
import { namedProject } from "@design/lib/repository";
import { resolveTokens } from "@design/lib/tokens";
import book from "../content/book_data.json";

test("the brand field mapping matches the source workbook", () => {
  const sections = book.parts.flatMap(part => part.sections);
  const palette = sections.find(s => s.num === "5.1")!;
  assert.equal(palette.fields[0].type, "colorcard");
  const type = sections.find(s => s.num === "6.1")!;
  for (const n of [1,4,7]) assert.equal(type.fields[n].label, "Font name");
});

test("copy only valid colors and font names into a restorable project", () => {
  const { data } = designProject({
    "1.1": { 0: "private notes" },
    "5.1": { 0: { Name: "Forest", HEX: "035A30" }, 1: { HEX: "oops" } },
    "6.1": { 1: "Display font", 4: "Body font", 5: "private license" },
  });
  assert.equal(data.color.worksheets.colors.length, 1);
  assert.equal(data.color.worksheets.colors[0].values.light_value, "#035A30");
  assert.equal(data.typography.worksheets.families[1].values.role, "Body");
  assert.equal(SECTIONS.length, 17);
  const checklist = SECTIONS.find(s => s.id === "color")!.checklists![0];
  data.color.checklists[checklist.key] = { [checklist.items[0].key]: true };
  assert.deepEqual(parseBackup(toProjectJson("Demo",data)), { name:"Demo",data });
  for (const format of EXPORT_FORMATS) {
    const result = format.build(data,"Demo");
    assert.ok(result.length);
    assert.doesNotMatch(result,/private notes|private license/);
  }
});

test("reject invalid backups before any project is created", () => {
  const file = JSON.parse(toProjectJson("Demo",{}));
  for (const data of [[], {bad:{}}, {color:{ sectionId:"color", worksheets:{colors:[{}]}, checklists:{} }}]) {
    assert.throws(() => parseBackup(JSON.stringify({...file,data})));
  }
  assert.throws(() => parseBackup(JSON.stringify({...file,format:"v2"})));
});


test("a new project title reaches its printable cover and exports", () => {
  const { data } = designProject({ "6.1": { 1: "Inter" } });
  const project = { ...namedProject("Forest"), ...data };
  assert.equal(resolveTokens(project).systemName, "Forest");
  assert.deepEqual(parseBackup(toProjectJson("Forest", project)).data, project);
});
