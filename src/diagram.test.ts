import assert from "node:assert/strict";
import test from "node:test";
import {
  detectDiagramType,
  extractDiagramSource,
  renderMermaidSource,
} from "./diagram";
import { dbmlToMermaid } from "./dbml";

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
    extractDiagramSource(body),
    "@startuml\nAlice -> Bob\n@enduml",
  );
});

test("extracts source from the Confluence macro body wrapper", () => {
  const body = {
    body: {
      type: "doc",
      version: 1,
      content: [codeBlock("@startuml\nAlice -> Bob\n@enduml")],
    },
  };

  assert.equal(
    extractDiagramSource(body),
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
    extractDiagramSource(body),
    "@startuml\nAlice -> Bob\n@enduml",
  );
});

test("returns no source for a missing or ambiguous code block", () => {
  assert.equal(extractDiagramSource(undefined), undefined);
  assert.equal(
    extractDiagramSource({
      type: "doc",
      content: [codeBlock("one"), codeBlock("two")],
    }),
    undefined,
  );
});

test("selects a Mermaid code block among other code blocks", () => {
  assert.equal(
    extractDiagramSource({
      type: "doc",
      content: [
        codeBlock("not a diagram", "java"),
        codeBlock("flowchart LR\nA --> B", "Mermaid"),
      ],
    }),
    "flowchart LR\nA --> B",
  );
});

test("recognizes Mermaid diagrams, including front matter and comments", async () => {
  assert.equal(await detectDiagramType("flowchart LR\nA --> B"), "mermaid");
  assert.equal(
    await detectDiagramType("%% comment\nsequenceDiagram\nAlice->>Bob: Hello"),
    "mermaid",
  );
  assert.equal(
    await detectDiagramType("---\ntitle: Test\n---\ngraph TD\nA-->B"),
    "mermaid",
  );
});

test("continues to use PlantUML for existing source without a Mermaid type", async () => {
  assert.equal(
    await detectDiagramType("@startuml\nAlice -> Bob\n@enduml"),
    "plantuml",
  );
  assert.equal(await detectDiagramType("Alice -> Bob: Hello"), "plantuml");
});

test("renders Mermaid colors without inline CSS variables", async () => {
  const svg = await renderMermaidSource(
    "flowchart LR\nA[Start] --> B{Check}\nB -->|Yes| C[Done]",
  );

  assert.doesNotMatch(svg, /var\(--/);
  assert.match(svg, /fill="#[a-fA-F0-9]{6}"/);
  assert.match(svg, /stroke="#[a-fA-F0-9]{6}"/);
});

test("detects and renders DBML tables and inline relationships", async () => {
  const source = `Table users {
  id int [pk]
  email varchar(255) [unique]
}
Table posts {
  id int [pk]
  user_id int [ref: > users.id]
}`;
  assert.equal(await detectDiagramType(source), "dbml");
  const diagram = dbmlToMermaid(source);
  assert.match(diagram, /T0\["users"\]/);
  assert.match(diagram, /int id PK/);
  assert.match(diagram, /varchar\(255\) email UK/);
  assert.match(diagram, /T0 \|\|--\|\{ T1 : "id - user_id"/);
  const svg = await renderMermaidSource(diagram);
  assert.match(svg, /users/);
  assert.match(svg, /posts/);
  assert.doesNotMatch(svg, /var\(--/);
});

test("preserves qualified names and composite primary keys", () => {
  const source = `Table sales.users as U {
  id int [pk]
}
Table sales.orders {
  user_id int
  seq int
  indexes {
    (user_id, seq) [pk]
  }
}
Ref: sales.orders.user_id > U.id`;
  const diagram = dbmlToMermaid(source);
  assert.match(diagram, /T0\["sales.users"\]/);
  assert.match(diagram, /int user_id PK/);
  assert.match(diagram, /int seq PK/);
  assert.match(diagram, /T1 \}\|--\|\| T0 : "user_id - id"/);
});

test("reports invalid or unsupported DBML instead of hiding it", () => {
  assert.throws(() => dbmlToMermaid("Table users {\n id\n}"), /Invalid DBML/);
  assert.throws(
    () => dbmlToMermaid("TablePartial audit {\n created_at timestamp\n}\nTable users {\n id int\n ~audit\n}"),
    /TablePartial injection is not supported/,
  );
});
