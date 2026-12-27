import typescript from "@rollup/plugin-typescript";
import postcss from "rollup-plugin-postcss";
import autoprefixer from "autoprefixer";
import cssnano from "cssnano";
import nodeResolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import {fileURLToPath} from "node:url";

//The app and the packages it uses (packages/basicTools, toolglass, stickyLines, physics, toolbar, objectList) import
//the kit by its name, as any application would. Here, that name is the kit's build.
//The kit comes from the build; one package importing another gets its source, compiled along with the app.
const modules = {
    "gradum-kit": "../../build/gradum-kit/gradum-kit.esm.js",
    "@gradum-kit/core": "../../build/core/core.esm.js",
    "@gradum-kit/components": "../../build/components/components.esm.js",
    "@gradum-kit/basic-tools": "../../packages/basicTools/index.ts"
};
const gradumKitAlias = {
    name: "gradum-kit-alias",
    resolveId: source => source in modules ? fileURLToPath(new URL(modules[source], import.meta.url)) : null
};

export default [
    {
        input: "src/index.ts",
        output: [
            {file: "dist.js", format: "iife", name: "Gradum"}
        ],
        plugins: [
            gradumKitAlias,
            nodeResolve(),
            commonjs(),
            typescript({
                //The packages live outside this folder, so they are compiled as part of it.
                include: ["src/**/*.ts", "../../packages/basicTools/**/*.ts", "../../packages/toolglass/**/*.ts",
                    "../../packages/stickyLines/**/*.ts", "../../packages/physics/**/*.ts", "../../packages/toolbar/**/*.ts",
                    "../../packages/objectList/**/*.ts"],
                exclude: ["**/_tests/**", "**/*.spec.ts"],
                compilerOptions: {
                    "target": "ES2022",
                    "module": "ESNext",
                    "moduleResolution": "node",
                    "esModuleInterop": true,
                    "experimentalDecorators": false,
                    "emitDecoratorMetadata": false,
                    "useDefineForClassFields": true,
                    "forceConsistentCasingInFileNames": true,
                    "skipLibCheck": true,
                    "removeComments": false,
                    "baseUrl": ".",
                    "paths": {
                        "gradum-kit": ["../../build/gradum-kit/gradum-kit.d.ts"],
                        "@gradum-kit/core": ["../../build/core/core.d.ts"],
                        "@gradum-kit/components": ["../../build/components/components.d.ts"],
                        "@gradum-kit/basic-tools": ["../../packages/basicTools/index.ts"]
                    },
                }
            }),
            postcss({
                plugins: [autoprefixer(), cssnano()]
            })
        ]
    },
];
