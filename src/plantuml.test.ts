import assert from "node:assert/strict";
import test from "node:test";
import { extractPlantUmlSource } from "./plantuml";

function codeBlock(text: string, language?: string) {
  return {
    type: "codeBlock",
    attrs: language ? { language } : {},
    content: [{ type: "text", text }],
  };
}

test("extracts source from a single code block", () => {
  const body = {
    type: "doc",
    content: [codeBlock("@startuml\nAlice -> Bob\n@enduml")],
  };

  assert.equal(
    extractPlantUmlSource(body),
    "@startuml\nAlice -> Bob\n@enduml",
  );
});

test("prefers a PlantUML code block when the macro body has several", () => {
  const body = {
    type: "doc",
    content: [
      codeBlock("not a diagram", "java"),
      codeBlock("@startuml\nAlice -> Bob\n@enduml", "PlantUML"),
    ],
  };

  assert.equal(
    extractPlantUmlSource(body),
    "@startuml\nAlice -> Bob\n@enduml",
  );
});

test("returns no source for a missing or ambiguous code block", () => {
  assert.equal(extractPlantUmlSource(undefined), undefined);
  assert.equal(
    extractPlantUmlSource({
      type: "doc",
      content: [codeBlock("one"), codeBlock("two")],
    }),
    undefined,
  );
});
