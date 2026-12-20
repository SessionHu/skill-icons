import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const assetsDirectory = fileURLToPath(new URL("../assets/", import.meta.url));
const outputFile = fileURLToPath(new URL("../worker/icons.json", import.meta.url));

const assetNames = (await readdir(assetsDirectory, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && /\.svg$/i.test(entry.name))
  .map((entry) => entry.name)
  .sort();

if (assetNames.length === 0) {
  throw new Error(`No SVG assets found in ${assetsDirectory}`);
}

const icons = {};
for (const assetName of assetNames) {
  const iconName = assetName.replace(/\.svg$/i, "").toLowerCase();
  if (Object.hasOwn(icons, iconName)) {
    throw new Error(`Multiple SVG files resolve to the icon name "${iconName}"`);
  }

  icons[iconName] = await readFile(join(assetsDirectory, assetName), "utf8");
}

await writeFile(outputFile, `${JSON.stringify(icons)}\n`);
console.log(`Generated ${assetNames.length} icons in ${outputFile}`);
