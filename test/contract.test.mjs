import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('compiled dist artifacts match package.json n8n manifest', () => {
	for (const relPath of [...pkg.n8n.nodes, ...pkg.n8n.credentials]) {
		const full = path.join(root, relPath);
		assert.ok(fs.existsSync(full), `Missing compiled file: ${relPath}`);
	}
	assert.ok(
		fs.existsSync(path.join(root, 'dist/nodes/Spork/spork.svg')),
		'Missing dist/nodes/Spork/spork.svg',
	);
	assert.ok(
		fs.existsSync(path.join(root, 'dist/nodes/Spork/Spork.node.json')),
		'Missing dist/nodes/Spork/Spork.node.json',
	);
});

test('SporkApi credential class exports valid bearer auth and /v1/balance test', () => {
	const { SporkApi } = require(path.join(root, 'dist/credentials/SporkApi.credentials.js'));
	const cred = new SporkApi();
	assert.equal(cred.name, 'sporkApi');
	assert.equal(cred.authenticate.type, 'generic');
	assert.equal(cred.authenticate.properties.headers.Authorization, '=Bearer {{$credentials.apiKey}}');
	assert.equal(cred.test.request.url, '/v1/balance');
	assert.equal(cred.test.request.method, 'GET');
});

test('Spork node exports all 10 operations and matches live OpenAPI spec', async () => {
	const { Spork } = require(path.join(root, 'dist/nodes/Spork/Spork.node.js'));
	const node = new Spork();
	const desc = node.description;

	assert.equal(desc.name, 'spork');
	assert.equal(desc.usableAsTool, true);

	// Collect all operations and their routes
	const opRoutes = new Map();
	for (const prop of desc.properties) {
		if (prop.name === 'operation' && Array.isArray(prop.options)) {
			for (const opt of prop.options) {
				assert.ok(opt.routing?.request?.url, `Operation ${opt.value} missing routing.request.url`);
				assert.ok(opt.routing?.request?.method, `Operation ${opt.value} missing routing.request.method`);
				opRoutes.set(opt.value, {
					method: opt.routing.request.method.toLowerCase(),
					url: opt.routing.request.url,
				});
			}
		}
	}
	assert.equal(opRoutes.size, 10, `Expected 10 operations, found ${opRoutes.size}`);

	// Fetch live OpenAPI spec and validate every route, body property, and enum value
	const res = await fetch('https://api.spork.run/openapi.json');
	assert.equal(res.status, 200, 'Failed to fetch https://api.spork.run/openapi.json');
	const spec = await res.json();

	const getSchemaForOp = (opName) => {
		const route = opRoutes.get(opName);
		assert.ok(route, `Unknown operation ${opName}`);
		const pathItem = spec.paths[route.url];
		assert.ok(pathItem, `Path ${route.url} missing from OpenAPI spec`);
		const opSpec = pathItem[route.method];
		assert.ok(opSpec, `Method ${route.method.toUpperCase()} ${route.url} missing from OpenAPI spec`);
		let schema = opSpec.requestBody?.content?.['application/json']?.schema;
		if (schema?.$ref) {
			const refName = schema.$ref.replace('#/components/schemas/', '');
			schema = spec.components.schemas[refName];
		}
		return schema;
	};

	const validateField = (field, opName) => {
		const send = field.routing?.send;
		if (!send || send.type !== 'body') return;
		const schema = getSchemaForOp(opName);
		assert.ok(schema?.properties, `No JSON body schema for ${opName}`);
		const propSchema = schema.properties[send.property];
		assert.ok(
			propSchema,
			`Body property "${send.property}" on operation "${opName}" does not exist in OpenAPI spec`,
		);
		if (Array.isArray(propSchema.enum) && Array.isArray(field.options)) {
			for (const opt of field.options) {
				assert.ok(
					propSchema.enum.includes(opt.value),
					`Enum value "${opt.value}" for "${send.property}" on "${opName}" is not in OpenAPI enum [${propSchema.enum.join(', ')}]`,
				);
			}
		}
	};

	for (const prop of desc.properties) {
		const ops = prop.displayOptions?.show?.operation;
		if (!Array.isArray(ops)) continue;
		for (const opName of ops) {
			validateField(prop, opName);
			if (prop.type === 'collection' && Array.isArray(prop.options)) {
				for (const sub of prop.options) {
					validateField(sub, opName);
				}
			}
		}
	}
});

test('live /v1/balance credential check rejects invalid token cleanly with 401', async () => {
	const res = await fetch('https://api.spork.run/v1/balance', {
		headers: {
			Authorization: 'Bearer spork_invalid_test_key',
			Accept: 'application/json',
		},
	});
	assert.equal(res.status, 401);
	const body = await res.json();
	assert.ok(body.error, 'Expected structured JSON error from /v1/balance');
});
