import DOMPurify from "dompurify";
import {
  detectDiagramType,
  extractDiagramSource,
  renderMermaidSource,
} from "./diagram";
import "./styles.css";

const appElement = document.querySelector<HTMLElement>("#app");
const statusElement = document.querySelector<HTMLParagraphElement>("#status");
const diagramElement = document.querySelector<HTMLDivElement>("#diagram");

if (!appElement || !statusElement || !diagramElement) {
  throw new Error("The diagram macro page is missing required elements.");
}

const app = appElement;
const status = statusElement;
const diagram = diagramElement;

function showMessage(message: string): void {
  status.textContent = message;
  status.hidden = false;
  diagram.replaceChildren();
  app.setAttribute("aria-busy", "false");
}

async function loadDiagram(): Promise<void> {
  let source =
    import.meta.env.DEV
      ? new URLSearchParams(window.location.search).get("source")?.trim()
      : undefined;

  if (!source) {
    try {
      const { view } = await import("@forge/bridge");
      const context = await view.getContext();
      source = extractDiagramSource(context.extension?.macro?.body);
    } catch (error) {
      showMessage(
        `Could not read the Confluence macro content: ${error instanceof Error ? error.message : String(error)}`,
      );
      return;
    }
  }

  if (!source) {
    showMessage(
      "Add one code block with PlantUML, Mermaid, or DBML source inside this macro.",
    );
    return;
  }

  try {
    const type = await detectDiagramType(source);
    let svg: string;

    if (type === "mermaid" || type === "dbml") {
      const mermaidSource = type === "dbml"
        ? (await import("./dbml")).dbmlToMermaid(source)
        : source;
      svg = await renderMermaidSource(mermaidSource);
    } else {
      const { renderToString } = await import("@plantuml/core");
      svg = await new Promise<string>((resolve, reject) => {
        renderToString(
          source.split(/\r?\n/),
          resolve,
          (message: string) => reject(new Error(message)),
        );
      });
    }

    diagram.innerHTML = DOMPurify.sanitize(svg, {
      USE_PROFILES: { svg: true, svgFilters: true },
    });
    status.hidden = true;
    app.setAttribute("aria-busy", "false");
  } catch (error) {
    showMessage(
      `Could not render this diagram: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

void loadDiagram();
