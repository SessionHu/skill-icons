import assert from "node:assert/strict";
import test from "node:test";
import worker from "./index.js";

async function request(path) {
  return worker.fetch(new Request(`https://example.test${path}`));
}

test("renders icons and resolves short names", async () => {
  const response = await request("/api/icons?i=js&titles=true&perline=1");
  const svg = await response.text();

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Content-Type"), "image/svg+xml");
  assert.match(svg, /<title>javascript<\/title>/);
  assert.match(svg, /#F0DB4F/);
});

test("selects themed variants and supports alignment", async () => {
  const response = await request("/api/icons?i=react&theme=light&align=center");
  const svg = await response.text();

  assert.equal(response.status, 200);
  assert.match(svg, /width="100%"/);
  assert.match(svg, /#F4F2ED/);
});

test("lists each icon once when all is requested", async () => {
  const response = await request("/api/icons?i=all&perline=50");
  const svg = await response.text();

  assert.equal(response.status, 200);
  assert.equal((svg.match(/<title>/g) ?? []).length, 0);
  assert.equal((svg.match(/id="react"/g) ?? []).length, 1);
});

test("returns validation errors and a 404 for unsupported routes", async () => {
  const missingIcons = await request("/api/icons");
  const invalidTheme = await request("/api/icons?i=js&theme=sepia");
  const invalidPerLine = await request("/api/icons?i=js&perline=51");
  const notFound = await request("/api/unknown");

  assert.equal(missingIcons.status, 400);
  assert.equal(await missingIcons.text(), "You didn't specify any icons!");
  assert.equal(invalidTheme.status, 400);
  assert.equal(invalidPerLine.status, 400);
  assert.equal(notFound.status, 404);
});
