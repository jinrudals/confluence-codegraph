# Privacy Policy Draft

> Replace all `[PUBLISHER ...]` placeholders before publication. This draft
> describes the current app implementation and should be reviewed for legal,
> GDPR, and Atlassian Marketplace requirements.

**Publisher:** [PUBLISHER LEGAL NAME]

**Effective date:** [EFFECTIVE DATE]
**Support:** [SUPPORT EMAIL OR URL]

## Overview

CodeGraph for Confluence is a Forge app that reads the source in a CodeGraph
Confluence macro and renders it as an SVG diagram in the user's browser.

## Data processed

The app processes the diagram source contained in the macro body. The source
may include technical or business information chosen by the Confluence user,
including names, architecture details, or database metadata.

The app does not currently require account, content, or API permissions in the
Forge manifest.

## Data storage

Diagram source is stored by Confluence as part of the page macro body according
to the customer's normal Confluence storage and retention controls.

The app's browser implementation does not currently use local storage, session
storage, cookies, analytics, or an application database.

## Data transmission

Rendering and DBML conversion run in the user's browser. PlantUML rendering does
not send source to a public PlantUML rendering server. The app does not currently
configure remote PlantUML `!include` libraries.

The app uses Atlassian Forge and Confluence services to display the macro and
receive the macro body. Atlassian processes data according to its applicable
terms and policies.

## Third parties

The app does not intentionally send customer diagram source to a third-party
data processor. Future third-party integrations must be disclosed before release.

## Data retention and deletion

The app does not maintain a separate copy of diagram source. Source remains in
Confluence and is deleted or retained according to the customer's Confluence
page lifecycle, including page deletion and retention policies.

## Security

PlantUML, Mermaid, and DBML input is processed locally in the browser. Mermaid
uses a restricted security configuration and generated SVG output is sanitized
before insertion into the page.

## Your choices

Customers decide what source is entered into a macro. Do not enter secrets,
credentials, personal data, or information that should not appear on the
Confluence page.

## Data rights requests

Send privacy, access, correction, or deletion requests to
[PUBLISHER PRIVACY EMAIL OR URL]. The publisher will coordinate with the
customer and Atlassian as required.

## Changes

The effective date will be updated when this policy materially changes.

## Legal review

[PUBLISHER LEGAL COUNSEL REVIEW STATEMENT]
