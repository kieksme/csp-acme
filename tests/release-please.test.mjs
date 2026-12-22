import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const text = (path) => readFileSync(path, "utf8");
const config = read("release-please-config.json");
const manifest = read(".release-please-manifest.json");

test("Manifest-Version entspricht der package.json", () => {
  assert.equal(manifest["."], read("package.json").version);
});

test("Konfiguration: Node-Release, Tags ohne Komponente, Startpunkt gesetzt", () => {
  assert.equal(config["release-type"], "node");
  assert.equal(config["include-component-in-tag"], false);
  assert.match(config["bootstrap-sha"], /^[0-9a-f]{40}$/);
  assert.ok(config.packages["."]);
});

test("Release-Workflow nutzt RELEASE_PLEASE_TOKEN mit Fallback GITHUB_TOKEN", () => {
  const workflow = text(".github/workflows/release.yml");
  assert.match(workflow, /googleapis\/release-please-action@v4/);
  assert.match(
    workflow,
    /secrets\.RELEASE_PLEASE_TOKEN \|\| secrets\.GITHUB_TOKEN/,
  );
});

test("PR-Titel wird auf Conventional Commits geprüft", () => {
  assert.match(
    text(".github/workflows/pr-title.yml"),
    /amannn\/action-semantic-pull-request@v6/,
  );
});
