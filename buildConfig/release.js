//Stages every package whose build differs from what npm has, after bumping its patch version. Staged versions go
//live once a maintainer approves them, with two-factor authentication: `npm stage approve <stage-id>`.
//
//  npm run release                 build, then stage what changed
//  npm run release -- --dry-run    build, then say what would be bumped and staged, changing nothing
//  npm run release -- --tag=next   any other option is handed to `npm stage publish`
//
//A package is compared with its own version on npm: if npm doesn't have that version, it is staged as it is;
//if npm has it with the same files, it is skipped; otherwise its patch version is bumped, then it is staged. A
//version already staged and waiting for approval is not staged again.
//Versions live in packages/<folder>/package.json, and gradum-kit's in the root package.json. Each package's
//dependencies are read from what its build imports.
//
//Staging needs npm 11.15.0 and Node 22.14.0, or later.

import {execFileSync} from "child_process";
import {promises as fs, existsSync} from "fs";
import * as os from "os";
import * as path from "path";
import {kitUnion, packageBuilds} from "./packages.config.js";

const dryRun = process.argv.includes("--dry-run");
const publishOptions = process.argv.slice(2).filter(argument => argument !== "--dry-run");

const readJson = async file => JSON.parse(await fs.readFile(file, "utf8"));
const writeJson = (file, value) => fs.writeFile(file, JSON.stringify(value, null, 2) + "\n");
const npm = (...args) => execFileSync("npm", args, {encoding: "utf8", stdio: ["ignore", "pipe", "pipe"]});

const atLeast = (version, minimum) => {
    const [a, b] = [version, minimum].map(value => value.replace(/^v/, "").split(".").map(Number));
    for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
    return true;
};
for (const [tool, version, minimum] of [["npm", npm("--version").trim(), "11.15.0"], ["Node", process.version, "22.14.0"]]) {
    if (!atLeast(version, minimum)) {
        console.error(`Staging needs ${tool} ${minimum} or later, and this is ${version}.`
            + (tool === "npm" ? " Update it with `npm install -g npm@latest`." : ""));
        process.exit(1);
    }
}

const root = await readJson("package.json");
//Copied into every package's manifest.
const sharedFields = ["author", "license", "repository", "bugs", "homepage"];

//Where each package's version is kept, and where it is built.
const packages = [
    ...packageBuilds.map(build => ({
        source: path.join(path.dirname(build.input), "package.json"),
        readme: path.join(path.dirname(build.input), "README.md"),
        outDir: build.outDir, outName: build.outName
    })),
    {source: "package.json", readme: "README.md", outDir: kitUnion.outDir, outName: kitUnion.outName}
];
for (const entry of packages) entry.manifest = await readJson(entry.source);
const byName = new Map(packages.map(entry => [entry.manifest.name, entry]));

//The modules a build imports by name, such as "yjs" or "@gradum-kit/core".
async function importsOf(entry) {
    const code = await fs.readFile(`${entry.outDir}/${entry.outName}.esm.js`, "utf8");
    const modules = new Set();
    const statements = /^(?:import|export)\b[^;'"]*?(?:\bfrom\s*)?["']([^"'./][^"']*)["']/gm;
    for (const match of code.matchAll(statements)) modules.add(match[1]);
    return [...modules];
}

//What it says about its dependencies. Another of these packages: a peer, so that an application gets one copy,
//except for gradum-kit, which is made of them and depends on exactly the versions released with it. Anything
//else: a peer, with the range the root package gives it.
function dependenciesOf(entry, imports) {
    const dependencies = {}, peerDependencies = {};
    for (const module of imports) {
        const other = byName.get(module);
        if (other) {
            const [major, minor] = other.manifest.version.split(".");
            if (entry.source === "package.json") dependencies[module] = other.manifest.version;
            else peerDependencies[module] = `^${major}.${minor}.0`;
            continue;
        }
        const range = root.peerDependencies?.[module] ?? root.dependencies?.[module] ?? root.devDependencies?.[module];
        if (!range) throw new Error(`${entry.manifest.name} imports ${module}, which the root package.json doesn't list.`);
        peerDependencies[module] = range;
    }
    return {
        ...(Object.keys(dependencies).length ? {dependencies} : {}),
        ...(Object.keys(peerDependencies).length ? {peerDependencies} : {})
    };
}

//The package.json it is published with.
function manifestOf(entry, imports) {
    const {name, version, description, keywords} = entry.manifest;
    const file = suffix => `${entry.outName}${suffix}`;
    return {
        name, version, description,
        ...Object.fromEntries(sharedFields.filter(field => root[field]).map(field => [field, root[field]])),
        keywords: keywords ?? root.keywords,
        type: "module",
        main: file(".cjs.js"), module: file(".esm.js"), browser: file(".js"), types: file(".d.ts"),
        exports: {".": {types: "./" + file(".d.ts"), import: "./" + file(".esm.js"), require: "./" + file(".cjs.js")}},
        files: [file(".*")],
        ...dependenciesOf(entry, imports)
    };
}

//Writes its manifest, readme and license into its build folder, which is what gets published.
async function preparePublication(entry, imports) {
    await writeJson(`${entry.outDir}/package.json`, manifestOf(entry, imports));
    for (const [from, to] of [[entry.readme, "README.md"], ["LICENSE", "LICENSE"]]) {
        if (existsSync(from)) await fs.copyFile(from, `${entry.outDir}/${to}`);
    }
}

//The versions npm has of it, none if it was never published. Staging a new package publishes a placeholder,
//0.0.0-stage, which doesn't count.
function publishedVersions(name) {
    try {
        const versions = JSON.parse(npm("view", name, "versions", "--json"));
        return (Array.isArray(versions) ? versions : [versions]).filter(version => version !== "0.0.0-stage");
    } catch (error) {
        if (String(error.stderr).includes("E404")) return [];
        throw error;
    }
}

//The files npm would publish from a folder, by their path in it.
function packedFiles(folder) {
    //An absolute path, which npm can't take for a GitHub shorthand like "build/core".
    const [{files}] = JSON.parse(npm("pack", path.resolve(folder), "--dry-run", "--json"));
    return files.map(file => file.path).sort();
}

//Whether its build folder holds what npm has for this version. package.json is compared without its version.
async function matchesPublished(entry) {
    const {name, version} = entry.manifest;
    const temporary = await fs.mkdtemp(path.join(os.tmpdir(), "gradum-release-"));
    try {
        const [{filename}] = JSON.parse(npm("pack", `${name}@${version}`, "--pack-destination", temporary, "--json"));
        execFileSync("tar", ["-xzf", path.join(temporary, filename), "-C", temporary]);
        const published = path.join(temporary, "package");

        const local = packedFiles(entry.outDir);
        if (JSON.stringify(local) !== JSON.stringify(packedFiles(published))) return false;
        for (const file of local) {
            const [mine, theirs] = await Promise.all([entry.outDir, published]
                .map(folder => fs.readFile(path.join(folder, file))));
            if (file === "package.json") {
                const normalized = contents => JSON.stringify({...JSON.parse(contents), version: undefined});
                if (normalized(mine) !== normalized(theirs)) return false;
            } else if (!mine.equals(theirs)) return false;
        }
        return true;
    } finally {
        await fs.rm(temporary, {recursive: true, force: true});
    }
}

//Whether this version of it is staged, waiting to be approved or rejected. npm doesn't document the shape of
//`npm stage list --json`, so any entry naming the version counts, unless it says it was settled.
function isStaged(name, version) {
    let list;
    try {
        list = JSON.parse(npm("stage", "list", name, "--json") || "[]");
    } catch (error) {
        if (String(error.stderr).includes("E404")) return false;
        throw error;
    }
    const settled = /approv|reject|publish|expire|cancel/i;
    const entries = [];
    const collect = value => {
        if (Array.isArray(value)) value.forEach(collect);
        else if (value && typeof value === "object") {
            entries.push(value);
            Object.values(value).forEach(collect);
        }
    };
    collect(list);
    return entries.some(entry => entry.version === version && !settled.test(String(entry.status ?? entry.state ?? "")));
}

const bumpPatch = version => version.replace(/^(\d+)\.(\d+)\.(\d+).*$/, (all, major, minor, patch) =>
    `${major}.${minor}.${Number(patch) + 1}`);

//A package comes after the packages it imports, so that it is published with their new versions.
const imports = new Map();
for (const entry of packages) imports.set(entry, await importsOf(entry));
const ordered = [];
const visit = entry => {
    if (ordered.includes(entry)) return;
    for (const module of imports.get(entry)) if (byName.has(module)) visit(byName.get(module));
    ordered.push(entry);
};
packages.forEach(visit);

const staged = [], waiting = [];
for (const entry of ordered) {
    const {name} = entry.manifest;
    const versions = publishedVersions(name);
    let reason = versions.length === 0 ? "never published" : undefined;

    if (!reason && !versions.includes(entry.manifest.version)) reason = "a new version";
    if (!reason) {
        await preparePublication(entry, imports.get(entry));
        if (await matchesPublished(entry)) {
            console.log(`${name}@${entry.manifest.version}: unchanged`);
            continue;
        }
        const version = bumpPatch(entry.manifest.version);
        reason = `changed since ${entry.manifest.version}`;
        entry.manifest.version = version;
        if (!dryRun) {
            const source = await readJson(entry.source);
            await writeJson(entry.source, {...source, version});
        }
    }

    const spec = `${name}@${entry.manifest.version}`;
    if (isStaged(name, entry.manifest.version)) {
        console.log(`${spec}: ${reason}, already staged. Approve it, or reject it to stage it again.`);
        waiting.push(spec);
        continue;
    }

    await preparePublication(entry, imports.get(entry));
    console.log(`${spec}: ${reason}, ${dryRun ? "would stage" : "staging"}`);
    //It stages the folder it runs in.
    execFileSync("npm", ["stage", "publish", "--access", "public", ...(dryRun ? ["--dry-run"] : []), ...publishOptions],
        {stdio: "inherit", cwd: path.resolve(entry.outDir)});
    staged.push(spec);
}

if (staged.length) console.log(`\n${dryRun ? "Would stage" : "Staged"}: ${staged.join(", ")}`);
if (waiting.length) console.log(`\nAlready staged: ${waiting.join(", ")}`);
if (!staged.length && !waiting.length) console.log("\nNothing to stage.");
//The ones that depend on others name versions that are only installable once those are live.
else if (!dryRun) console.log("\nApprove them in this order, with `npm stage list` for their ids, then "
    + "`npm stage approve <stage-id>`.");
