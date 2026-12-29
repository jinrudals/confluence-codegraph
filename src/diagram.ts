interface AdfNode {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  content?: AdfNode[];
}

function isAdfNode(value: unknown): value is AdfNode {
  return typeof value === "object" && value !== null;
}

function collectCodeBlocks(value: unknown, blocks: AdfNode[]): void {
  if (!isAdfNode(value)) {
    return;
  }

  if (value.type === "codeBlock") {
    blocks.push(value);
  }

  if (Array.isArray(value.content)) {
    for (const child of value.content) {
      collectCodeBlocks(child, blocks);
    }
  }
}

function collectText(value: unknown): string {
  if (!isAdfNode(value)) {
    return "";
  }

  if (value.type === "text") {
    return value.text ?? "";
  }

  if (value.type === "hardBreak") {
    return "\n";
  }

  return Array.isArray(value.content)
    ? value.content.map(collectText).join("")
    : "";
}

function getLanguage(block: AdfNode): string | undefined {
  const language = block.attrs?.language;
  return typeof language === "string" ? language.toLowerCase() : undefined;
}

export function extractDiagramSource(body: unknown): string | undefined {
  const blocks: AdfNode[] = [];
  const document = isAdfNode(body) && "body" in body ? body.body : body;
  collectCodeBlocks(document, blocks);

  const diagramBlock = blocks.find((block) =>
    ["plantuml", "mermaid", "dbml"].includes(getLanguage(block) ?? ""),
  );
  const selectedBlock =
    diagramBlock ?? (blocks.length === 1 ? blocks[0] : undefined);
  const source = selectedBlock ? collectText(selectedBlock).trim() : "";

  return source || undefined;
}

export async function detectDiagramType(
  source: string,
): Promise<"plantuml" | "mermaid" | "dbml"> {
  if (/^\s*@start[a-z0-9_]+(?:\s|$)/im.test(source)) {
    return "plantuml";
  }

  const { default: mermaid, MermaidError } = await import("mermaid");
  try {
    mermaid.detectType(source);
    return "mermaid";
  } catch (error) {
    if (error instanceof MermaidError && error.code === "UNSUPPORTED_DIAGRAM") {
      if (/^\s*(?:(?:table|tablepartial|tablegroup|project|enum)\s+\S+|ref\b[^\n]*:)/im.test(source)) {
        return "dbml";
      }
      return "plantuml";
    }
    throw error;
  }
}

export async function renderMermaidSource(source: string): Promise<string> {
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "stricter",
    suppressErrorRendering: true,
    output: { cssVariables: false },
  });
  const { svg } = await mermaid.render("diagram-svg", source);
  return svg;
}
