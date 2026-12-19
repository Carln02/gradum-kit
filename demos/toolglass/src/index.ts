import {Toolbar} from "./toolbar/toolbar";
import {GradumButton, GradumIcon, div} from "../../../build/gradum-kit.esm";
import {SelectTool} from "./tools/select.tool";
import {ResizeTool} from "./tools/resize.tool";
import {RotateTool} from "./tools/rotate.tool";
import {BucketTool} from "./tools/bucket.tool";
import {AddSquareTool} from "./tools/addSquare.tool";
import {Canvas} from "./canvas/canvas";
import {AddCircleTool} from "./tools/addCircle.tool";
import {AddTriangleTool} from "./tools/addTriangle.tool";
import {DeleteTool} from "./tools/delete.tool";
import {Toolglass} from "./toolglass/toolglass";

GradumIcon.defaultProperties.directory = "assets";
GradumButton.defaultProperties.classes = "demo-button";

Canvas.create({parent: document.body});
Toolglass.create({parent: document.body});
Toolbar.create({
    parent: document.body,
    entries: [
        GradumButton.create({leftIcon: "cursor", tools: SelectTool}),
        GradumButton.create({leftIcon: "resize", tools: ResizeTool}),
        GradumButton.create({leftIcon: "rotate", tools: RotateTool}),

        GradumButton.create({leftIcon: "addSquare", tools: AddSquareTool}),
        GradumButton.create({leftIcon: "addCircle", tools: AddCircleTool}),
        GradumButton.create({leftIcon: "addTriangle", tools: AddTriangleTool}),

        GradumButton.create({leftIcon: "bucket", tools: BucketTool}),
        GradumButton.create({leftIcon: "trash", tools: DeleteTool})
    ]
});