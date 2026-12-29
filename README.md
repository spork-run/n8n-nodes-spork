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

## Usage Examples

### Example 1: Take a Website Screenshot

Capture a clean desktop screenshot of a live webpage and receive a signed PNG URL you can send to Slack, email, or an HTTP Request node.

1. Add a **Spork** node to your workflow and select your **Spork API** credential.
2. Set the node parameters:
   - **Resource:** `Web`
   - **Operation:** `Take Screenshot`
   - **URL:** `https://example.com`
   - **Additional Options → Add Option:**
     - **Viewport Preset:** `Desktop`
     - **Image Type:** `PNG`
     - **Block Banners:** `true`
3. Click **Execute step**. The node outputs JSON containing a signed 24-hour image URL and credit telemetry:

```json
{
  "job_id": "job_01j9x7k2p4m8n3q5r6s8t0vw",
  "status": "succeeded",
  "url": "https://cdn.sporkrun.com/d/job_01j9x7k2p4m8n3q5r6s8t0vw.png?exp=1798556400&sig=...",
  "expires_at": "2026-12-29T15:00:00.000Z",
  "content_type": "image/png",
  "output_bytes": 99659,
  "credits_used": 1,
  "balance_remaining": 999,
  "latency_ms": 1446
}
```

4. In downstream nodes, reference `{{ $json.url }}` to download the binary image (with an **HTTP Request** node set to **Response Format: File**) or embed the link directly.

### Example 2: Estimate Cost → Extract Markdown (Preflight Budget Check)

Check that your balance covers a batch before running paid operations, then convert a webpage or document URL into clean Markdown for an LLM or knowledge base.

1. **Preflight check (0 credits):** Add a **Spork** node with:
   - **Resource:** `Account`
   - **Operation:** `Estimate Cost`
   - **Tool:** `URL to Markdown`
   - **Quantity:** `25`
   - **Sample output:**

```json
{
  "tool": "url_to_markdown",
  "variant": "standard",
  "quantity": 25,
  "unit_credits": 1,
  "credits": 25,
  "usd": 0.125,
  "covered_by_current_balance": true,
  "balance_credits": 999
}
```

2. **Gate the batch:** Add an **IF** node checking that `{{ $json.covered_by_current_balance }}` equals `true`.
3. **Run the conversion:** On the `true` branch, add a second **Spork** node with:
   - **Resource:** `Web`
   - **Operation:** `Extract Markdown`
   - **URL:** `https://spork.run/about`
   - **Additional Options → Add Option:**
     - **Only Main Content:** `true`
   - **Sample output:**

```json
{
  "job_id": "job_01j9x8a1b2c3d4e5f6g7h8ij",
  "status": "succeeded",
  "markdown": "# About Spork\n\nOne API and MCP server for screenshots, PDFs, Markdown, images, and audio...",
  "url": "https://cdn.sporkrun.com/d/job_01j9x8a1b2c3d4e5f6g7h8ij.md?exp=1798556400&sig=...",
  "expires_at": "2026-12-29T15:00:00.000Z",
  "content_type": "text/markdown; charset=utf-8",
  "output_bytes": 3380,
  "credits_used": 1,
  "balance_remaining": 998,
  "latency_ms": 1120
}
```

4. Pass `{{ $json.markdown }}` directly into an **AI Agent**, **Basic LLM Chain**, or vector store node.

### Example 3: Use Spork as an AI Agent Tool

Because `usableAsTool: true` is enabled on the node, you can attach **Spork** directly to an **AI Agent** node's **Tool** input, choose a resource/operation (such as `Web → Extract Markdown` or `Web → Take Screenshot`), and let the model fill the `URL` parameter dynamically via `$fromAI()`.

## Links

- Setup guide: https://spork.run/automations/n8n
- API docs: https://spork.run/docs
- OpenAPI spec: https://api.spork.run/openapi.json
- Support: support@spork.run
