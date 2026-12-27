import {promises as fs} from "fs";
import * as path from "path";

/**
 * @description The `import`/`export` lines re-exporting every `export {...}` list found in a folder's TypeScript
 * files, its subfolders included. A file with an empty `export {}` is imported for its side effects only.
 * @param {string} dirPath - The folder to read.
 * @param {string} srcDir - The folder the paths are made relative to.
 * @returns {Promise<string>} The lines.
 */
async function processDirectory(dirPath, srcDir) {
    let indexContent = "";
    const files = await fs.readdir(dirPath);

    for (const file of files) {
        const fullPath = path.join(dirPath, file);
        const relativePath = path.relative(srcDir, fullPath).replace(/\.ts$/, "")
            .replace(/\\/g, "/");

        if ((await fs.stat(fullPath)).isDirectory()) {
            indexContent += await processDirectory(fullPath, srcDir);
        } else if (file.endsWith(".ts") && !file.endsWith(".d.ts") && file !== "index.ts") {
            const fileContent = await fs.readFile(fullPath, "utf8");
            const lines = fileContent.split("\n");
            let exportLines = [];
            let capturing = false;
            let buffer = "";

            for (const line of lines) {
                const trimmedLine = line.trim();
                if (trimmedLine.startsWith("export {")) capturing = true;

                if (capturing) {
                    buffer += trimmedLine;
                    if (trimmedLine.endsWith("}") || trimmedLine.endsWith("};")) {
                        exportLines.push(buffer);
                        buffer = "";
                        capturing = false;
                    }
                }
            }

            for (const exportLine of exportLines) {
                const match = exportLine.match(/export\s*{\s*([^}]*)\s*}/);
                if (match) {
                    const exportContent = match[1];
                    if (exportContent) {
                        indexContent += `import {${exportContent}} from "./${relativePath}";\n`;
                        indexContent += `export {${exportContent}};\n`;
                    } else {
                        indexContent += `import "./${relativePath}";\n`;
                    }
                } else {
                    console.error(`Failed to match export line: ${exportLine}`);
                }
            }
        }
    }

    return indexContent;
}

/**
 * @description Write `<srcDir>/index.ts`, re-exporting what every file in the folder lists in its `export {...}`.
 * @param {string} srcDir - The source folder.
 */
export async function createIndexFile(srcDir) {
    const indexContent = await processDirectory(srcDir, srcDir);
    await fs.writeFile(path.join(srcDir, "index.ts"), indexContent.trim());
}
