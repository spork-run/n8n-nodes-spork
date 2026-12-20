import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';

export class Spork implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Spork',
		name: 'spork',
		icon: { light: 'file:spork.svg', dark: 'file:spork.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'More tools than you can shake a fork or spoon at',
		defaults: {
			name: 'Spork',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'sporkApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: '={{$credentials.baseUrl}}',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Account',
						value: 'account',
					},
					{
						name: 'Media',
						value: 'media',
					},
					{
						name: 'Web',
						value: 'web',
					},
				],
				default: 'web',
			},
			// Account operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['account'],
					},
				},
				options: [
					{
						name: 'Estimate Cost',
						value: 'estimateCost',
						action: 'Estimate credit cost for a workload',
						description: 'Estimate credits needed before running a batch (0 credits)',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/estimate',
							},
						},
					},
					{
						name: 'Get Balance',
						value: 'getBalance',
						action: 'Get account credit balance',
						description: 'Check current Spork credit balance and active limits (0 credits)',
						routing: {
							request: {
								method: 'GET',
								url: '/v1/balance',
							},
						},
					},
				],
				default: 'getBalance',
			},
			// Media operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['media'],
					},
				},
				options: [
					{
						name: 'Generate Image',
						value: 'generateImage',
						action: 'Generate or edit an image',
						description: 'Generate an image from a text prompt with FLUX.2',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/image-generate',
							},
						},
					},
					{
						name: 'Remove Background',
						value: 'removeBackground',
						action: 'Remove background from an image',
						description: 'Create a transparent cutout from an image URL',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/bg-remove',
							},
						},
					},
					{
						name: 'Transcribe Audio',
						value: 'transcribeAudio',
						action: 'Transcribe an audio file',
						description: 'Zero-retention Whisper audio transcription from an audio URL',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/transcribe',
							},
						},
					},
					{
						name: 'Transform Image',
						value: 'transformImage',
						action: 'Transform an image',
						description: 'Resize, convert, compress, upscale, or watermark an image URL',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/image',
							},
						},
					},
				],
				default: 'removeBackground',
			},
			// Web operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['web'],
					},
				},
				options: [
					{
						name: 'Extract JSON',
						value: 'extractJson',
						action: 'Extract structured JSON from a URL',
						description: 'Extract schema-validated JSON from a rendered webpage',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/extract',
							},
						},
					},
					{
						name: 'Extract Markdown',
						value: 'extractMarkdown',
						action: 'Extract clean markdown from a url',
						description: 'Convert a rendered webpage or document URL to clean Markdown',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/markdown',
							},
						},
					},
					{
						name: 'Render PDF',
						value: 'renderPdf',
						action: 'Render a webpage or html to pdf',
						description: 'Render HTML markup or a public webpage URL to a print-ready PDF',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/pdf',
							},
						},
					},
					{
						name: 'Take Screenshot',
						value: 'takeScreenshot',
						action: 'Take a website screenshot',
						description: 'Capture a desktop, mobile, or full-page screenshot with optional banner blocking',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/screenshot',
							},
						},
					},
				],
				default: 'takeScreenshot',
			},

			// --- Account: Estimate Cost ---
			{
				displayName: 'Tool',
				name: 'estimateTool',
				type: 'options',
				required: true,
				displayOptions: {
					show: {
						resource: ['account'],
						operation: ['estimateCost'],
					},
				},
				options: [
					{ name: 'Audio Transcription', value: 'transcribe' },
					{ name: 'Background Removal', value: 'bg_remove' },
					{ name: 'HTML to PDF', value: 'html_to_pdf' },
					{ name: 'Image Generation', value: 'image_generate' },
					{ name: 'Image Transform', value: 'image_transform' },
					{ name: 'URL to JSON', value: 'url_to_json' },
					{ name: 'URL to Markdown', value: 'url_to_markdown' },
					{ name: 'Website Screenshot', value: 'screenshot' },
				],
				default: 'screenshot',
				description: 'Tool slug to estimate credits for',
				routing: {
					send: {
						type: 'body',
						property: 'tool',
					},
				},
			},
			{
				displayName: 'Quantity',
				name: 'estimateQuantity',
				type: 'number',
				required: true,
				typeOptions: { minValue: 1 },
				default: 1,
				displayOptions: {
					show: {
						resource: ['account'],
						operation: ['estimateCost'],
					},
				},
				description: 'Number of calls to estimate',
				routing: {
					send: {
						type: 'body',
						property: 'quantity',
					},
				},
			},

			// --- Web: Screenshot ---
			{
				displayName: 'URL',
				name: 'screenshotUrl',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://example.com',
				displayOptions: {
					show: {
						resource: ['web'],
						operation: ['takeScreenshot'],
					},
				},
				description: 'Public webpage URL to capture',
				routing: {
					send: {
						type: 'body',
						property: 'url',
					},
				},
			},
			{
				displayName: 'Additional Options',
				name: 'screenshotOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['web'],
						operation: ['takeScreenshot'],
					},
				},
				options: [
					{
						displayName: 'Block Banners',
						name: 'block_banners',
						type: 'boolean',
						default: true,
						description: 'Whether to hide cookie consent banners before capturing',
						routing: { send: { type: 'body', property: 'block_banners' } },
					},
					{
						displayName: 'Full Page',
						name: 'full_page',
						type: 'boolean',
						default: false,
						description: 'Whether to capture the full scrollable page height (2 credits)',
						routing: { send: { type: 'body', property: 'full_page' } },
					},
					{
						displayName: 'Image Type',
						name: 'type',
						type: 'options',
						options: [
							{ name: 'JPEG', value: 'jpeg' },
							{ name: 'PNG', value: 'png' },
							{ name: 'WebP', value: 'webp' },
						],
						default: 'png',
						description: 'Output image format',
						routing: { send: { type: 'body', property: 'type' } },
					},
					{
						displayName: 'Viewport Preset',
						name: 'viewport_preset',
						type: 'options',
						options: [
							{ name: 'Desktop', value: 'desktop' },
							{ name: 'Mobile', value: 'mobile' },
							{ name: 'OG Image (1200x630)', value: 'og' },
							{ name: 'Tablet', value: 'tablet' },
						],
						default: 'desktop',
						description: 'Preset browser viewport size',
						routing: { send: { type: 'body', property: 'viewport_preset' } },
					},
				],
			},

			// --- Web: Extract Markdown ---
			{
				displayName: 'URL',
				name: 'markdownUrl',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://example.com/article',
				displayOptions: {
					show: {
						resource: ['web'],
						operation: ['extractMarkdown'],
					},
				},
				description: 'Public webpage or document URL (HTML, PDF, DOCX, XLSX, CSV) to convert',
				routing: {
					send: {
						type: 'body',
						property: 'url',
					},
				},
			},
			{
				displayName: 'Additional Options',
				name: 'markdownOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['web'],
						operation: ['extractMarkdown'],
					},
				},
				options: [
					{
						displayName: 'Only Main Content',
						name: 'only_main_content',
						type: 'boolean',
						default: true,
						description: 'Whether to strip navigation bars, footers, and chrome',
						routing: {
							send: {
								type: 'body',
								property: 'only_main_content',
							},
						},
					},
				],
			},

			// --- Web: Extract JSON ---
			{
				displayName: 'URL',
				name: 'extractUrl',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://example.com/pricing',
				displayOptions: {
					show: {
						resource: ['web'],
						operation: ['extractJson'],
					},
				},
				description: 'Public webpage URL to extract structured data from',
				routing: {
					send: {
						type: 'body',
						property: 'url',
					},
				},
			},
			{
				displayName: 'JSON Schema',
				name: 'extractSchema',
				type: 'json',
				required: true,
				default: '{\n  "type": "object",\n  "properties": {\n    "title": { "type": "string" }\n  }\n}',
				displayOptions: {
					show: {
						resource: ['web'],
						operation: ['extractJson'],
					},
				},
				description: 'JSON Schema defining the exact structured output shape',
				routing: {
					send: {
						type: 'body',
						property: 'schema',
						value: '={{typeof $value === "string" ? JSON.parse($value) : $value}}',
					},
				},
			},
			{
				displayName: 'Additional Options',
				name: 'extractOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['web'],
						operation: ['extractJson'],
					},
				},
				options: [
					{
						displayName: 'Instructions',
						name: 'instructions',
						type: 'string',
						default: '',
						description: 'Optional extraction guidance for the model',
						routing: {
							send: {
								type: 'body',
								property: 'instructions',
								value: '={{$value || undefined}}',
							},
						},
					},
				],
			},

			// --- Web: Render PDF ---
			{
				displayName: 'Input Source',
				name: 'pdfSource',
				type: 'options',
				required: true,
				options: [
					{ name: 'HTML', value: 'html' },
					{ name: 'URL', value: 'url' },
				],
				default: 'html',
				displayOptions: {
					show: {
						resource: ['web'],
						operation: ['renderPdf'],
					},
				},
				description: 'Whether to render raw HTML markup or a public webpage URL',
			},
			{
				displayName: 'HTML',
				name: 'pdfHtml',
				type: 'string',
				typeOptions: { rows: 6 },
				required: true,
				default: '<h1>Invoice #1001</h1><p>Total: $10.00</p>',
				displayOptions: {
					show: {
						resource: ['web'],
						operation: ['renderPdf'],
						pdfSource: ['html'],
					},
				},
				description: 'HTML document markup to convert to PDF',
				routing: {
					send: {
						type: 'body',
						property: 'html',
					},
				},
			},
			{
				displayName: 'URL',
				name: 'pdfUrl',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://example.com',
				displayOptions: {
					show: {
						resource: ['web'],
						operation: ['renderPdf'],
						pdfSource: ['url'],
					},
				},
				description: 'Public webpage URL to render as PDF',
				routing: {
					send: {
						type: 'body',
						property: 'url',
					},
				},
			},
			{
				displayName: 'Additional Options',
				name: 'pdfOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['web'],
						operation: ['renderPdf'],
					},
				},
				options: [
					{
						displayName: 'Format',
						name: 'format',
						type: 'options',
						options: [
							{ name: 'A4', value: 'A4' },
							{ name: 'Legal', value: 'Legal' },
							{ name: 'Letter', value: 'Letter' },
						],
						default: 'A4',
						description: 'Page paper size',
						routing: { send: { type: 'body', property: 'format' } },
					},
					{
						displayName: 'Landscape',
						name: 'landscape',
						type: 'boolean',
						default: false,
						description: 'Whether to render pages in landscape orientation',
						routing: { send: { type: 'body', property: 'landscape' } },
					},
					{
						displayName: 'Print Background',
						name: 'print_background',
						type: 'boolean',
						default: true,
						description: 'Whether to include CSS background colors and images',
						routing: { send: { type: 'body', property: 'print_background' } },
					},
				],
			},

			// --- Media: Remove Background ---
			{
				displayName: 'Image URL',
				name: 'bgRemoveImageUrl',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://spork.run/samples/lamp.jpg',
				displayOptions: {
					show: {
						resource: ['media'],
						operation: ['removeBackground'],
					},
				},
				description: 'Public image URL to cut out',
				routing: {
					send: {
						type: 'body',
						property: 'image_url',
					},
				},
			},
			{
				displayName: 'Additional Options',
				name: 'bgRemoveOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['media'],
						operation: ['removeBackground'],
					},
				},
				options: [
					{
						displayName: 'Background Color',
						name: 'bg_color',
						type: 'color',
						default: '',
						placeholder: '#ffffff',
						description: 'Optional solid hex background color',
						routing: { send: { type: 'body', property: 'bg_color', value: '={{$value || undefined}}' } },
					},
					{
						displayName: 'Crop',
						name: 'crop',
						type: 'boolean',
						default: false,
						description: 'Whether to trim empty transparent margin around the subject',
						routing: { send: { type: 'body', property: 'crop' } },
					},
					{
						displayName: 'Format',
						name: 'format',
						type: 'options',
						options: [
							{ name: 'JPEG', value: 'jpeg' },
							{ name: 'PNG', value: 'png' },
							{ name: 'WebP', value: 'webp' },
						],
						default: 'png',
						description: 'Output image format',
						routing: { send: { type: 'body', property: 'format' } },
					},
				],
			},

			// --- Media: Transform Image ---
			{
				displayName: 'Image URL',
				name: 'transformImageUrl',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://spork.run/samples/lamp.jpg',
				displayOptions: {
					show: {
						resource: ['media'],
						operation: ['transformImage'],
					},
				},
				description: 'Public image URL to resize, convert, compress, or watermark',
				routing: {
					send: {
						type: 'body',
						property: 'image_url',
					},
				},
			},
			{
				displayName: 'Additional Options',
				name: 'transformOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['media'],
						operation: ['transformImage'],
					},
				},
				options: [
					{
						displayName: 'Format',
						name: 'format',
						type: 'options',
						options: [
							{ name: 'AVIF', value: 'avif' },
							{ name: 'JPEG', value: 'jpeg' },
							{ name: 'PNG', value: 'png' },
							{ name: 'WebP', value: 'webp' },
						],
						default: 'webp',
						description: 'Target image format',
						routing: { send: { type: 'body', property: 'format' } },
					},
					{
						displayName: 'Height',
						name: 'height',
						type: 'number',
						default: 0,
						description: 'Target height in pixels (0 leaves unset)',
						routing: { send: { type: 'body', property: 'height', value: '={{$value > 0 ? $value : undefined}}' } },
					},
					{
						displayName: 'Quality',
						name: 'quality',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 100 },
						default: 85,
						description: 'Output compression quality (1-100)',
						routing: { send: { type: 'body', property: 'quality' } },
					},
					{
						displayName: 'Width',
						name: 'width',
						type: 'number',
						default: 0,
						description: 'Target width in pixels (0 leaves unset)',
						routing: { send: { type: 'body', property: 'width', value: '={{$value > 0 ? $value : undefined}}' } },
					},
				],
			},

			// --- Media: Transcribe Audio ---
			{
				displayName: 'Audio URL',
				name: 'audioUrl',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://example.com/clip.mp3',
				displayOptions: {
					show: {
						resource: ['media'],
						operation: ['transcribeAudio'],
					},
				},
				description: 'Public audio file URL (MP3, WAV, M4A, OGG, FLAC, WebM)',
				routing: {
					send: {
						type: 'body',
						property: 'audio_url',
					},
				},
			},
			{
				displayName: 'Additional Options',
				name: 'transcribeOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['media'],
						operation: ['transcribeAudio'],
					},
				},
				options: [
					{
						displayName: 'Language',
						name: 'language',
						type: 'string',
						default: '',
						placeholder: 'en',
						description: 'Optional ISO-639-1 language code',
						routing: { send: { type: 'body', property: 'language', value: '={{$value || undefined}}' } },
					},
					{
						displayName: 'Response Format',
						name: 'response_format',
						type: 'options',
						options: [
							{ name: 'JSON', value: 'json' },
							{ name: 'SRT', value: 'srt' },
							{ name: 'Text', value: 'text' },
							{ name: 'VTT', value: 'vtt' },
						],
						default: 'json',
						description: 'Transcript output format',
						routing: { send: { type: 'body', property: 'response_format' } },
					},
				],
			},

			// --- Media: Generate Image ---
			{
				displayName: 'Prompt',
				name: 'imagePrompt',
				type: 'string',
				typeOptions: { rows: 3 },
				required: true,
				default: '',
				placeholder: 'Minimalist ceramic mug on warm travertine stone, natural studio light',
				displayOptions: {
					show: {
						resource: ['media'],
						operation: ['generateImage'],
					},
				},
				description: 'Text prompt describing the image to generate',
				routing: {
					send: {
						type: 'body',
						property: 'prompt',
					},
				},
			},
			{
				displayName: 'Additional Options',
				name: 'generateImageOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['media'],
						operation: ['generateImage'],
					},
				},
				options: [
					{
						displayName: 'Aspect Ratio',
						name: 'aspect_ratio',
						type: 'options',
						options: [
							{ name: '1:1', value: '1:1' },
							{ name: '16:9', value: '16:9' },
							{ name: '3:2', value: '3:2' },
							{ name: '4:3', value: '4:3' },
							{ name: '9:16', value: '9:16' },
						],
						default: '1:1',
						description: 'Output image aspect ratio',
						routing: { send: { type: 'body', property: 'aspect_ratio' } },
					},
					{
						displayName: 'Model',
						name: 'model',
						type: 'options',
						options: [
							{ name: 'FLUX.2 Dev (20 Credits)', value: 'dev' },
							{ name: 'FLUX.2 Klein 4B (2 Credits)', value: 'klein-4b' },
							{ name: 'FLUX.2 Klein 9B (10 Credits)', value: 'klein-9b' },
						],
						default: 'klein-4b',
						description: 'Image generation model tier',
						routing: { send: { type: 'body', property: 'model' } },
					},
					{
						displayName: 'Transparent Background',
						name: 'transparent_background',
						type: 'boolean',
						default: false,
						description: 'Whether to remove the background automatically (+1 credit)',
						routing: { send: { type: 'body', property: 'transparent_background' } },
					},
				],
			},
		],
	};
}
