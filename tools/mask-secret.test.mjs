// Tests for mask-secret.mjs (audit L4: whole-value YAML masking, not per-line).
// Run: node --test mask-secret.test.mjs
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { maskYaml } from "./mask-secret.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tool = join(here, "mask-secret.mjs");
const mask = (t, o) => maskYaml(t, o).text;
const tmp = mkdtempSync(join(tmpdir(), "mask-secret-test-"));
after(() => rmSync(tmp, { recursive: true, force: true }));
const M = "\"[REDACTED]\"";

test("inline plain value masked, key kept", () => {
  assert.equal(mask("api_key: sk-abc123\n"), "api_key: " + M + "\n");
});

test("literal block scalar masked as ONE unit; continuation lines gone", () => {
  const src = "api_key: |\n  PART1\n  PART2\nnext: ok\n";
  const out = mask(src);
  assert.equal(out, "api_key: " + M + "\nnext: " + M + "\n");
  assert.ok(!out.includes("PART1") && !out.includes("PART2"));
});

test("folded >- with interior blank line", () => {
  const src = "desc: >-\n  fold one\n\n  fold two\nafter: x\n";
  assert.equal(mask(src), "desc: " + M + "\nafter: " + M + "\n");
});

test("blank line between entries is preserved", () => {
  const src = "a: |\n  x\n\nb: y\n";
  assert.equal(mask(src), "a: " + M + "\n\nb: " + M + "\n");
});

test("block indent indicator |2", () => {
  const src = "key: |2\n    indented content\nnext: v\n";
  assert.equal(mask(src), "key: " + M + "\nnext: " + M + "\n");
});

test("block content with key-like and comment-like lines stays consumed", () => {
  const src = "api_key: |\n  -----BEGIN KEY-----\n  part2: looksLikeKey\n  # not a comment\n  -----END KEY-----\nnext: ok\n";
  const out = mask(src);
  assert.equal(out, "api_key: " + M + "\nnext: " + M + "\n");
  assert.ok(!out.includes("part2") && !out.includes("BEGIN"));
});

test("multi-line plain scalar continuation masked whole", () => {
  const src = "token: abc\n  def\n  ghi\nother: 1\n";
  const out = mask(src);
  assert.equal(out, "token: " + M + "\nother: " + M + "\n");
  assert.ok(!out.includes("def") && !out.includes("ghi"));
});

test("multi-line double-quoted scalar", () => {
  const src = "key: \"line one\n  line two\"\nnext: v\n";
  assert.equal(mask(src), "key: " + M + "\nnext: " + M + "\n");
});

test("double-quoted with escaped quote on one line", () => {
  const src = `key: "a\\"b secret"\n`;
  assert.equal(mask(src), "key: " + M + "\n");
});

test("multi-line single-quoted scalar with '' escape", () => {
  const src = "key: 'line one\n  it''s two'\nnext: v\n";
  const out = mask(src);
  assert.equal(out, "key: " + M + "\nnext: " + M + "\n");
  assert.ok(!out.includes("one") && !out.includes("two"));
});

test("nested mapping: structure and indent kept, values masked", () => {
  const src = "service:\n  name: brave\n  api_key: |\n    AAA\n    BBB\n  region: us\n";
  assert.equal(mask(src), "service:\n  name: " + M + "\n  api_key: " + M + "\n  region: " + M + "\n");
});

test("sequence items incl. block-scalar item", () => {
  const src = "tokens:\n  - tok1\n  - tok2\n  - |\n    blockA\n    blockB\n";
  const r = maskYaml(src);
  assert.equal(r.text, "tokens:\n  - " + M + "\n  - " + M + "\n  - " + M + "\n");
  assert.equal(r.masked, 3);
});

test("keys-only: non-matching multi-line value preserved intact", () => {
  const src = "note: |\n  hello\n  world\napi_key: sk-x\n";
  const r = maskYaml(src, { keysOnly: "api_key" });
  assert.equal(r.text, "note: |\n  hello\n  world\napi_key: " + M + "\n");
  assert.equal(r.masked, 1);
});

test("keys-only: ancestor key match masks descendants", () => {
  const src = "service:\n  api_key: |\n    a\n    b\n  region: us\n";
  const byParent = maskYaml(src, { keysOnly: "service" });
  assert.equal(byParent.masked, 2);
  const byKey = maskYaml(src, { keysOnly: "api_key" });
  assert.equal(byKey.text, "service:\n  api_key: " + M + "\n  region: us\n");
  assert.equal(byKey.masked, 1);
});

test("full-line comment kept; trailing comment on masked line dropped", () => {
  const src = "# full line comment\nkey: secret # trailing echo secret\n";
  assert.equal(mask(src), "# full line comment\nkey: " + M + "\n");
});

test("anchor prefix kept; alias untouched", () => {
  const src = "base: &base secretvalue\ncopy: *base\n";
  assert.equal(mask(src), "base: &base " + M + "\ncopy: *base\n");
});

test("flow collections masked whole, single and multi-line", () => {
  const src = "list: [a, b]\nmap: {x: 1, y: 2}\nmulti: [\n  aa,\n  bb\n]\n";
  const r = maskYaml(src);
  assert.equal(r.text, "list: " + M + "\nmap: " + M + "\nmulti: " + M + "\n");
  assert.equal(r.masked, 3);
});

test("CRLF line endings preserved", () => {
  const src = "a: 1\r\nb: |\r\n  x\r\n  y\r\n";
  assert.equal(mask(src), "a: " + M + "\r\nb: " + M + "\r\n");
});

test("final newline presence preserved", () => {
  assert.equal(mask("a: 1\n"), "a: " + M + "\n");
  assert.equal(mask("a: 1"), "a: " + M);
});

test("idempotent", () => {
  const src = "k: |\n  a\n  b\nj: v\n";
  const once = mask(src);
  assert.equal(mask(once), once);
});

test("unrecognized content line masked whole (fail-closed)", () => {
  const src = "key: v\nstray line at root\n";
  assert.equal(mask(src), "key: " + M + "\n" + M + "\n");
});

test("custom marker", () => {
  assert.equal(mask("a: 1\n", { marker: "XXX" }), "a: \"XXX\"\n");
});

test("document markers and directives kept", () => {
  const src = "%YAML 1.2\n---\na: 1\n...\n";
  assert.equal(mask(src), "%YAML 1.2\n---\na: " + M + "\n...\n");
});

test("credential-shaped fixture: no secret fragment survives", () => {
  const src = [
    "# credentials shape",
    "brave:",
    "  api_key: |",
    "    BSAnotreal000",
    "    continuationnotreal111",
    "openai:",
    "  api_key: sk-notreal-222",
    "  org: org-notreal",
    "passwords:",
    "  - pw-notreal-333",
    "  - |",
    "    multi",
    "    pw-notreal-444",
    "",
  ].join("\n");
  const r = maskYaml(src);
  for (const frag of ["BSAnotreal000", "continuationnotreal111", "sk-notreal-222", "org-notreal", "pw-notreal-333", "pw-notreal-444"]) {
    assert.ok(!r.text.includes(frag), "leaked: " + frag);
  }
  assert.equal(r.masked, 5);
  assert.ok(r.text.includes("brave:") && r.text.includes("openai:") && r.text.includes("passwords:"));
});

test("CLI: file arg masks to stdout and leaves the file untouched", () => {
  const f = join(tmp, "creds.yaml");
  const src = "api_key: |\n  SECRETLINE1\n  SECRETLINE2\n";
  writeFileSync(f, src);
  const p = spawnSync(process.execPath, [tool, f], { encoding: "utf8" });
  assert.equal(p.status, 0);
  assert.equal(p.stdout, "api_key: " + M + "\n");
  assert.ok(!p.stdout.includes("SECRETLINE"));
  assert.match(p.stderr, /masked 1 value/);
  assert.equal(readFileSync(f, "utf8"), src);
});

test("CLI: stdin mode and --keys-only", () => {
  const src = "note: keepme\napi_key: hideme\n";
  const p = spawnSync(process.execPath, [tool, "-", "--keys-only", "api_key"], { input: src, encoding: "utf8" });
  assert.equal(p.status, 0);
  assert.equal(p.stdout, "note: keepme\napi_key: " + M + "\n");
});

test("CLI: missing file exits 1; --help exits 0", () => {
  const bad = spawnSync(process.execPath, [tool, join(tmp, "nope.yaml")], { encoding: "utf8" });
  assert.equal(bad.status, 1);
  const help = spawnSync(process.execPath, [tool, "--help"], { encoding: "utf8" });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /usage:/);
});
