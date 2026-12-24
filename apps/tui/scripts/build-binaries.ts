import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import process from "node:process";
import { buildVersion } from "./build-version";
import { buildWithNativePlatform, TARGETS } from "./native-platform";

const root = resolve(import.meta.dir, "..");
const out = join(root, "out");
const version = buildVersion(process.env);

mkdirSync(out, { recursive: true });
for (const { target, file, addon } of TARGETS) {
  await buildWithNativePlatform(
    {
      entrypoints: [join(root, "src", "main.ts")],
      compile: { target, outfile: join(out, file) },
      define: { ETA_TUI_VERSION: JSON.stringify(version) },
    },
    addon,
  ).catch((error: unknown) => {
    console.error(`${file}:`, error);
    process.exit(1);
  });
}
console.log(`eta ${version}: ${TARGETS.map((t) => t.file).join(", ")}`);
