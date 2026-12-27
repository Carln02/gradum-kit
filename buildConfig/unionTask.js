import gulp from "gulp";
import terser from "@rollup/plugin-terser";
import dts from "rollup-plugin-dts";
import {promises as fs} from "fs";
import * as path from "path";
import {createBuildTask} from "./buildTask.js";

/**
 * @typedef {Object} UnionOptions
 * @description A library made of other packages, in the same formats as a build. Its modules (ESM, CJS) and
 * declarations re-export the packages, so that an application importing it or them gets them once. Its browser
 * script joins their browser builds into one file, which also defines each member's global.
 * @property {string} outDir - Where its files are written.
 * @property {string} outName - Their base name, as for a build: `<outName>.esm.js`, `<outName>.cjs.js`...
 * @property {string} globalName - The global its browser script defines.
 * @property {{module: string, build: string, global: string}[]} members - The packages it is made of: the name they
 * are imported by, their build's path without its suffix, such as `"build/core/core"`, and the global their own
 * browser script defines.
 * @property {string[]} [external=[]] - Modules the members leave out, which the browser script leaves out too.
 * @property {Object<string, string>} [globals={}] - For the browser script, the global each of those is found at.
 */

/**
 * @description The gulp task writing a union's files, once its members are built. Only its browser script bundles
 * anything: their already built code, compiled nothing again.
 * @param {UnionOptions} options - What to write.
 * @returns {Function} The task, for `gulp.task`.
 */
export function createUnionTask({outDir, outName, globalName, members, external = [], globals = {}}) {
    const file = suffix => `${outDir}/${outName}${suffix}`;
    //The joined entries live with the intermediate declarations, which the build deletes at the end.
    const entry = suffix => `${outDir}/types/index${suffix}`;
    const relative = (from, to) => "./" + path.relative(path.dirname(from), to).replace(/\\/g, "/");

    const esm = members.map(member => `export * from ${JSON.stringify(member.module)};`).join("\n") + "\n";
    //Getters rather than copies, so that what a member changes later still shows.
    const cjs = `"use strict";\n`
        + `[${members.map(member => `require(${JSON.stringify(member.module)})`).join(", ")}].forEach(member => {\n`
        + `    for (const key of Object.keys(member)) {\n`
        + `        if (key !== "default" && !Object.prototype.hasOwnProperty.call(exports, key))\n`
        + `            Object.defineProperty(exports, key, {enumerable: true, get: () => member[key]});\n`
        + `    }\n});\n`;
    const modules = {".esm.js": esm, ".esm.min.js": esm, ".cjs.js": cjs, ".cjs.min.js": cjs};
    const declarations = {".d.ts": esm, ".esm.d.ts": esm};

    const writeFiles = (name, files) => {
        const task = () => Promise.all(Object.entries(files)
            .map(([suffix, contents]) => fs.writeFile(file(suffix), contents)));
        task.displayName = name;
        return task;
    };

    //Joined, the members import one another from inside the bundle.
    const joinMembers = suffix => ({
        name: "join-members",
        resolveId(importee) {
            const member = members.find(entry => entry.module === importee);
            if (member) return path.resolve(member.build + suffix);
        }
    });

    const writeEntries = async () => {
        await fs.mkdir(`${outDir}/types`, {recursive: true});
        for (const suffix of [".js", ".d.ts"]) {
            const builds = members.map(member => member.build + (suffix === ".js" ? ".esm.js" : ".d.ts"));
            await fs.writeFile(entry(suffix), builds.map(build => `export * from "${relative(entry(suffix), build)}";`)
                .join("\n") + "\n");
        }
    };
    writeEntries.displayName = "writeUnionEntries";

    //Packages loaded after the browser script find each member at its own global.
    const browser = {
        format: "iife", name: globalName, globals,
        footer: members.map(member => `var ${member.global} = ${globalName};`).join("\n")
    };
    const configs = [
        {input: entry(".js"), output: [{file: file(".js"), ...browser}], external, plugins: [joinMembers(".esm.js")]},
        {input: entry(".js"), output: [{file: file(".min.js"), ...browser}], external,
            plugins: [joinMembers(".esm.js"), terser()]},
        //The joined declarations hold the members' doc blocks, which the browser script gets as typedefs.
        {input: entry(".d.ts"), output: [{file: file(".d.ts"), format: "es"}], external,
            plugins: [joinMembers(".d.ts"), dts()]}
    ];

    return gulp.series(writeEntries, writeFiles("writeUnionModules", modules),
        createBuildTask({outDir, outName}, {configs, bundledModules: members.map(member => member.module)}),
        //After the typedefs: the modules and declarations are re-exports only.
        writeFiles("writeUnionReexports", {...modules, ...declarations}));
}
