import gulp from "gulp";
import {createBuildTask} from "./buildTask.js";
import {createUnionTask} from "./unionTask.js";
import {kitUnion, packageBuilds} from "./packages.config.js";

//Every package in build/<name>, each with its own index, then gradum-kit, which re-exports the core and the components.
gulp.task("build", gulp.series(...packageBuilds.map(createBuildTask), createUnionTask(kitUnion)));
