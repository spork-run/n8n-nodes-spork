# n8n-nodes-spork

More tools than you can shake a fork or spoon at.

Official [n8n](https://n8n.io/) community node for **[Spork](https://spork.run)** — 8 everyday web and media utility APIs behind one scoped API key and prepaid balance, with `usableAsTool: true` for n8n AI Agents and zero runtime dependencies.

## Operations

- **Web**
  - **Take Screenshot** (`POST /v1/screenshot`): Desktop, mobile, tablet, OG, or full-page captures with cookie banner blocking.
  - **Extract Markdown** (`POST /v1/markdown`): Convert live webpages or documents (PDF, DOCX, XLSX, CSV) to clean Markdown.
  - **Extract JSON** (`POST /v1/extract`): Extract schema-validated structured JSON from any public webpage.
  - **Render PDF** (`POST /v1/pdf`): Render HTML markup or a public URL to print-ready A4, Letter, or Legal PDF.
- **Media**
  - **Remove Background** (`POST /v1/bg-remove`): Transparent PNG/WebP cutouts with optional crop and background color.
  - **Transform Image** (`POST /v1/image`): Resize, convert (AVIF/WebP/PNG/JPEG), and compress image URLs.
  - **Transcribe Audio** (`POST /v1/transcribe`): Zero-retention Whisper transcription returning JSON, text, SRT, or VTT.
  - **Generate Image** (`POST /v1/image-generate`): FLUX.2 image generation with optional automatic transparent cutout.
- **Account (0 credits)**
  - **Get Balance** (`GET /v1/balance`): Inspect remaining credits and active limits.
  - **Estimate Cost** (`POST /v1/estimate`): Preflight credit cost estimation before running batches.

## Installation

Install directly from **Settings → Community Nodes** in n8n:

```
n8n-nodes-spork
```

## Credentials

1. Sign up free at [spork.run](https://spork.run) (1,000 free trial credits, no card required).
2. Create a scoped API key at [spork.run/app/keys](https://spork.run/app/keys) (optionally restricted to specific tools and daily credit caps).
3. Add a **Spork API** credential in n8n and paste your `spork_live_...` key.

## Links

- Setup guide: https://spork.run/automations/n8n
- API docs: https://spork.run/docs
- OpenAPI spec: https://api.spork.run/openapi.json
- Support: support@spork.run
