//What each package is built from, as @gradum-kit/<name>, into build/<name>, and what gradum-kit is made of. Paths are
//from the repository's root, where the build runs.

//Modules the packages leave to the application, and the globals the browser scripts find them at.
const shared = {
    "gradum-kit": "Gradum",
    "@gradum-kit/core": "GradumCore",
    "@gradum-kit/components": "GradumComponents",
    "@gradum-kit/basic-tools": "GradumBasicTools"
};

/**
 * @description The build options of one package.
 * @param {string} folder - Its folder in packages/.
 * @param {string} name - Its name after @gradum-kit/, which is also its folder in build/.
 * @param {Object} [options] - What differs from the defaults: `external` modules and the `tsconfig`.
 * @returns {import("./rollupConfig.js").BuildOptions} The options.
 */
function packageBuild(folder, name, {external = [], tsconfig = "./buildConfig/tsconfig.packages.json"} = {}) {
    const modules = [...Object.keys(shared), ...external];
    return {
        input: `packages/${folder}/index.ts`,
        rootDir: "packages",
        indexDirs: [`packages/${folder}`],
        outDir: `build/${name}`,
        outName: name,
        globalName: "Gradum" + name.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(""),
        tsconfig,
        external: modules,
        globals: Object.fromEntries(modules.filter(module => module in shared).map(module => [module, shared[module]]))
    };
}

const kitExternal = ["yjs", "@ungap/structured-clone"];

/** @type {import("./rollupConfig.js").BuildOptions[]} */
export const packageBuilds = [
    packageBuild("core", "core", {external: kitExternal, tsconfig: "./tsconfig.json"}),
    packageBuild("components", "components", {tsconfig: "./tsconfig.json"}),
    //packages/grid is left out until it is done.
    packageBuild("basicTools", "basic-tools"),
    packageBuild("objectList", "object-list"),
    packageBuild("physics", "physics"),
    packageBuild("stickyLines", "sticky-lines"),
    packageBuild("toolbar", "toolbar"),
    packageBuild("toolglass", "toolglass")
];

/**
 * @description gradum-kit: the core and the components, re-exported, and joined into one browser script. Written once
 * they are built.
 * @type {import("./unionTask.js").UnionOptions}
 */
export const kitUnion = {
    outDir: "build/gradum-kit",
    outName: "gradum-kit",
    globalName: "Gradum",
    members: [
        {module: "@gradum-kit/core", build: "build/core/core", global: shared["@gradum-kit/core"]},
        {module: "@gradum-kit/components", build: "build/components/components", global: shared["@gradum-kit/components"]}
    ],
    external: kitExternal
};
