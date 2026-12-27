import {defineConfig, Plugin} from "vitest/config";
import {fileURLToPath} from "node:url";

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));

//The core and the components test their own source. Everything else (the other packages, the demo apps and demos)
//imports the kit as an application would, and gets its build.
const sources = [file("./packages/core/"), file("./packages/components/")];
const modules: Record<string, {source?: string, build: string}> = {
    "gradum-kit": {build: file("./build/gradum-kit/gradum-kit.esm.js")},
    "@gradum-kit/core": {source: file("./packages/core/index.ts"), build: file("./build/core/core.esm.js")},
    "@gradum-kit/components": {source: file("./packages/components/index.ts"), build: file("./build/components/components.esm.js")},
    //Packages importing one another get each other's source.
    "@gradum-kit/basic-tools": {build: file("./packages/basicTools/index.ts")}
};

const gradumPackages: Plugin = {
    name: "gradum-packages",
    enforce: "pre",
    resolveId(source, importer) {
        const entry = modules[source];
        if (!entry) return null;
        const fromSource = entry.source && sources.some(folder => importer?.startsWith(folder));
        return fromSource ? entry.source : entry.build;
    }
};

export default defineConfig({
    plugins: [gradumPackages],
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ["./packages/core/setup.vitest.ts"],
    },
    esbuild: {
        keepNames: true,
    },
});
