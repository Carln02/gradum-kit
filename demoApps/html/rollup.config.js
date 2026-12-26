import typescript from "@rollup/plugin-typescript";
import postcss from "rollup-plugin-postcss";
import autoprefixer from "autoprefixer";
import cssnano from "cssnano";
import nodeResolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import {fileURLToPath} from "node:url";

//The app and the packages it uses (demoPackages/basicTools, toolglass, stickyLines, physics, toolbar, objectList) import
//the kit by its name, as any application would. Here, that name is the kit's build.
const gradumKit = fileURLToPath(new URL("../../build/gradum-kit.esm.js", import.meta.url));
const gradumKitAlias = {
    name: "gradum-kit-alias",
    resolveId: source => source === "gradum-kit" ? gradumKit : null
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
                include: ["src/**/*.ts", "../../demoPackages/basicTools/**/*.ts", "../../demoPackages/toolglass/**/*.ts",
                    "../../demoPackages/stickyLines/**/*.ts", "../../demoPackages/physics/**/*.ts", "../../demoPackages/toolbar/**/*.ts",
                    "../../demoPackages/objectList/**/*.ts"],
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
                    "paths": {"gradum-kit": ["../../build/gradum-kit.esm"]},
                }
            }),
            postcss({
                plugins: [autoprefixer(), cssnano()]
            })
        ]
    },
];
