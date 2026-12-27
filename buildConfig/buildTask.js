import gulp from "gulp";
import insert from "gulp-insert";
import through from "through2";
import {rollup} from "rollup";
import {deleteAsync} from "del";
import {promises as fs} from "fs";
import {Project, Node} from "ts-morph";
import rename from "gulp-rename";
import {createRollupConfig} from "./rollupConfig.js";
import {createIndexFile} from "./indexFile.js";

/**
 * @description Name a step, so that gulp logs it by name.
 */
function step(name, fn) {
    fn.displayName = name;
    return fn;
}

/**
 * @description The gulp task building one library, the kit or a package, from its {@link BuildOptions}:
 * - write the `index.ts` of the folders asked;
 * - bundle it as ESM, CJS and a browser script, each minified too, and bundle its declarations;
 * - hoist the declarations' relative module augmentations to the top level;
 * - copy every `@type` doc block into the bundles as a `@typedef`, for editors reading plain JavaScript;
 * - copy the declarations to `<outName>.esm.d.ts`, and delete the intermediate ones.
 * @param {import("./rollupConfig.js").BuildOptions} options - What to build.
 * @param {Object} [bundling] - For a library made of others' builds: the rollup configurations to run instead, and
 * the `bundledModules` whose augmentations its declarations hoist as well, since they now augment itself.
 * @returns {Function} The task, for `gulp.task`.
 */
export function createBuildTask(options, {configs = createRollupConfig(options), bundledModules = []} = {}) {
    const {indexDirs = [], outDir = "build", outName} = options;
    const bundledNames = bundledModules.map(name => `"${name}"`);
    const file = suffix => `${outDir}/${outName}${suffix}`;
    let typedefs = "";

    const indexFiles = step("createIndexFile", () => Promise.all(indexDirs.map(dir => createIndexFile(dir))));

    const rollupBuild = step("rollupBuild", async () => {
        for (const config of configs) {
            const bundle = await rollup(config);
            await Promise.all(config.output.map(output => bundle.write(output)));
        }
    });

    const flattenDts = step("flattenDts", async () => {
        const dtsPath = file(".d.ts");
        try { await fs.access(dtsPath); } catch { return; }

        const project = new Project({useInMemoryFileSystem: false});
        const sf = project.addSourceFileAtPath(dtsPath);

        const hoisted = [];
        const toRemove = [];

        for (const stmt of sf.getStatements()) {
            if (!Node.isModuleDeclaration(stmt)) continue;

            const name = stmt.getName(); // includes quotes
            if (!(name.startsWith('"./') || name.startsWith('"../') || bundledNames.includes(name))) continue;

            const body = stmt.getBody();
            // Only flatten simple `module { ... }` blocks
            if (!body || !Node.isModuleBlock(body)) continue;

            // If the augmentation uses imports/re-exports, skip flattening to avoid breaking refs
            const hasImportsOrReexports = body.getStatements().some(
                s =>
                    Node.isImportDeclaration(s) ||
                    (Node.isExportDeclaration(s) && s.getModuleSpecifier() !== undefined) // export ... from "x"
            );
            if (hasImportsOrReexports) continue;

            // Hoist declarations
            for (const inner of body.getStatements()) {
                // Skip import/export declarations entirely
                if (Node.isImportDeclaration(inner) || Node.isExportDeclaration(inner)) continue;

                let text = inner.getText();

                // 1) Drop a leading 'declare' if present (redundant at top-level in .d.ts)
                text = text.replace(/^\s*declare\s+/, "");

                // 2) DO NOT remove 'export'. Preserve original export-ness.
                //    If it wasn't exported in the augmentation, keep it non-exported.

                hoisted.push(text);
            }

            toRemove.push(stmt);
        }

        if (hoisted.length) {
            // Insert before a trailing 'export {}' if present to keep the module marker at the end
            const stmts = sf.getStatements();
            const emptyExportIndex = stmts.findIndex(
                s => Node.isExportDeclaration(s) && s.getText().trim() === "export {};"
            );
            const insertIndex = emptyExportIndex === -1 ? stmts.length : emptyExportIndex;

            sf.insertStatements(
                insertIndex,
                "\n// Flattened from relative module augmentations\n" + hoisted.join("\n")
            );

            toRemove.forEach(m => m.remove());
            await sf.save();
        }
    });

    const getTypedefs = step("getTypedefs", () => {
        typedefs = "";
        return gulp.src(file(".d.ts"))
            .pipe(through.obj((source, enc, cb) => {
                const contents = source.contents.toString();
                const typeDocRegex = /\/\*\*\s+\*\s+@type {[^}]+}[\s\S]+?\*\//gm;
                let match;
                while ((match = typeDocRegex.exec(contents)) !== null) {
                    let docEntry = match[0];
                    docEntry = docEntry.replace(/@type {([^}]+)}/, "@typedef {Object} $1");
                    typedefs += docEntry + "\n\n";
                }
                cb(null, source);
            }));
    });

    //Prepends the typedefs, read when the step runs rather than when it is made.
    const addTypedefs = (name, suffix) => step(name, () => gulp.src(file(suffix))
        .pipe(insert.transform(contents => typedefs + contents))
        .pipe(gulp.dest(outDir)));

    const dupWithRename = step("dupWithRename", () => gulp.src(file(".d.ts"))
        .pipe(gulp.dest(outDir))
        .pipe(rename({basename: outName + ".esm.d"}))
        .pipe(gulp.dest(outDir)));

    //Delete the intermediate declarations
    const clean = step("clean", () => deleteAsync([`${outDir}/types`]));

    return gulp.series(indexFiles, rollupBuild, flattenDts, getTypedefs,
        addTypedefs("addTypedefsEsm", ".esm.js"), addTypedefs("addTypedefsCjs", ".cjs.js"),
        addTypedefs("addTypedefsUmd", ".js"), dupWithRename, clean);
}
