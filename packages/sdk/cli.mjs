#!/usr/bin/env node
import { diffManifests, loadManifest, validatePlugin } from "./index.mjs";

const [cmd, first, second] = process.argv.slice(2);

if (cmd === "validate") {
  const result = validatePlugin(await loadManifest(first));
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.valid ? 0 : 1);
}

if (cmd === "diff") {
  console.log(JSON.stringify(diffManifests(await loadManifest(first), await loadManifest(second)), null, 2));
  process.exit(0);
}

console.log("Usage: node packages/sdk/cli.mjs <validate manifest|diff old new>");
process.exit(2);
