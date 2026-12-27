import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";
import dts from "rollup-plugin-dts";
import postcss from "rollup-plugin-postcss";
import autoprefixer from "autoprefixer";
import cssnano from "cssnano";
import nodeResolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import * as path from "path";

/**
 * @typedef {Object} BuildOptions
 * @description What to build, and where. Shared by the kit and every package, so they all come out in the same
 * formats: ESM, CJS and a browser script (IIFE), each also minified, and one bundled `.d.ts`.
 * @property {string} input - The entry file, such as `"packages/core/src/index.ts"`.
 * @property {string} rootDir - The folder the TypeScript configuration's `rootDir` names: the declarations are
 * emitted under `<outDir>/types` with the same layout, which is where the entry's are found. They are deleted once
 * bundled.
 * @property {string[]} [indexDirs=[]] - Folders to write an `index.ts` for before building, re-exporting what
 * their files list in `export {...}`.
 * @property {string} [outDir="build"] - Where the bundles are written.
 * @property {string} outName - The bundles' base name: `<outName>.esm.js`, `<outName>.cjs.js`, `<outName>.js`...
 * @property {string} globalName - The global the browser script defines, such as `"Gradum"`.
 * @property {string} [tsconfig="./tsconfig.json"] - The TypeScript configuration, whose `rootDir` must be the
 * `rootDir` above. Its `declarationDir` is replaced with `<outDir>/types`.
 * @property {string[]} [external=[]] - Modules left out of the bundles and imported at run time. A package lists the
 * kit here, so an application never holds two copies of it.
 * @property {Object<string, string>} [globals={}] - For the browser script, the global each external module is
 * found at, such as `{"gradum-kit": "Gradum"}`.
 */

/**
 * @description The rollup configurations for one library: the bundles, their minified copies, and the bundled
 * declarations.
 * @param {BuildOptions} options - What to build.
 * @returns {Object[]} The configurations, to run in order.
 */
export function createRollupConfig(options) {
    const {input, rootDir, outDir = "build", outName, globalName, tsconfig = "./tsconfig.json",
        external = [], globals = {}} = options;
    const file = suffix => `${outDir}/${outName}${suffix}`;
    //Where tsc writes the declarations of a source file.
    const declarationDir = `${outDir}/types`;
    const declarationOf = source => path.join(declarationDir, path.relative(rootDir, source)).replace(/\.ts$/, ".d.ts");
    const browser = {format: "iife", name: globalName, globals};

    return [
        {
            input,
            output: [
                {file: file(".esm.js"), format: "esm"},
                {file: file(".cjs.js"), format: "cjs"},
                {file: file(".js"), ...browser}
            ],
            external,
            plugins: [
                nodeResolve(), // Resolves modules from node_modules
                commonjs(), // Converts CommonJS modules to ES6
                typescript({tsconfig, declarationDir}),
                postcss({
                    plugins: [autoprefixer(), cssnano()]
                })
            ]
        },
        {
            input: file(".esm.js"),
            output: [
                {file: file(".esm.min.js"), format: "esm"},
                {file: file(".cjs.min.js"), format: "cjs"},
                {file: file(".min.js"), ...browser}
            ],
            external,
            plugins: terser()
        },
        {
            input: declarationOf(input),
            output: [
                {file: file(".d.ts"), format: "es"}
            ],
            external,
            plugins: [dts(), ignoreFiles([".scss", ".css"])]
        }
    ];
}

function ignoreFiles(extensions = []) {
    return {
        name: "ignore-files",
        resolveId(importee) {
            if (extensions.some(ext => importee.endsWith(ext))) {
                return {id: importee, external: true};
            }
        }
    };
}
