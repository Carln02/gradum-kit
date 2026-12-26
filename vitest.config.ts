import {defineConfig} from "vitest/config";
import {fileURLToPath} from "node:url";

export default defineConfig({
    resolve: {
        //Demo packages import the kit by its name, as they would in an application, and get the build.
        alias: [{find: /^gradum-kit$/, replacement: fileURLToPath(new URL("./build/gradum-kit.esm.js", import.meta.url))}],
    },
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ["./src/setup.vitest.ts"],
    },
    esbuild: {
        keepNames: true,
    },
});