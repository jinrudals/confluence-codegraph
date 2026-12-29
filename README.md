# Confluence PlantUML macro

A Forge app prototype for Confluence Cloud. Add one PlantUML code block to the
macro body; Confluence keeps that source in the page, and the macro renders it
as an SVG when the page is viewed.

The renderer runs in the browser using `@plantuml/core`; diagram source is not
sent to a public PlantUML server. The first prototype supports one code block
per macro and does not configure remote `!include` libraries.

## Local checks

```sh
npm install
npm test
npm run typecheck
npm run build
```

## Forge setup

Register the app with Forge CLI to generate its app ID, then deploy and install
it on a Confluence Cloud development site. Forge CLI currently requires Node.js
22.23.4+ or 24.22.1+; check the current Forge getting-started guide before
installing the CLI.

To try the macro, edit a Confluence page, insert **PlantUML diagram**, add one
code block inside its body, and put the PlantUML source in that block. Publish
the page to see the rendered diagram.
