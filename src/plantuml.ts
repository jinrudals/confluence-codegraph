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

export function extractPlantUmlSource(body: unknown): string | undefined {
  const blocks: AdfNode[] = [];
  collectCodeBlocks(body, blocks);

  const plantUmlBlock = blocks.find((block) => getLanguage(block) === "plantuml");
  const selectedBlock =
    plantUmlBlock ?? (blocks.length === 1 ? blocks[0] : undefined);
  const source = selectedBlock ? collectText(selectedBlock).trim() : "";

  return source || undefined;
}
