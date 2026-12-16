"use strict";

const {spawnSync} = require("node:child_process");
const {mkdtempSync, writeFileSync} = require("node:fs");
const {tmpdir} = require("node:os");
const {join} = require("node:path");

const [suite = "full", ...extra] = process.argv.slice(2);
const suites = ["full", "unit", "progression", "story", "browser"];
if (!suites.includes(suite) || extra.length) {
  console.error(`Usage: npm run -s test:quiet -- [${suites.join("|")}]`);
  process.exit(2);
}

// Use the regular npm scripts so quiet runs always cover the same tests as CI.
const script = suite === "full" ? "test" : `test:${suite}`;
const result = spawnSync(process.execPath, [process.env.npm_execpath, "run", "-s", script], {
  encoding: "utf8"
});
if (result.status === 0) {
  console.log(`PASS ${suite}`);
} else {
  const log = join(mkdtempSync(join(tmpdir(), "skyway-")), "test.log");
  const output = [result.error, result.stderr, result.stdout].filter(Boolean).join("\n");
  writeFileSync(log, output);
  // Node's spec reporter repeats failed assertions after the list of passing tests.
  const failure = result.error?.message || result.stderr?.trim() ||
    output.split("failing tests:").at(-1).trim() || `Stopped with ${result.signal || result.status}`;
  console.error(`FAIL ${suite} (log: ${log})`);
  console.error(failure.split("\n").slice(0, 12).join("\n").slice(0, 900));
  process.exitCode = result.status || 1;
}
