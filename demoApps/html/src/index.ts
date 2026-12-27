import {div, GradumButton, GradumIcon} from "gradum-kit";
import {Canvas} from "./canvas/canvas";
import {AddSquareTool} from "./tools/addSquare.tool";
import {AddCircleTool} from "./tools/addCircle.tool";
import {AddTriangleTool} from "./tools/addTriangle.tool";
import {PushModeTool, SpaceModeTool} from "./tools/physicsMode.tool";
import {Toolglass} from "../../../packages/toolglass/toolglass";
import {Toolbar} from "../../../packages/toolbar/toolbar";
import {SelectTool} from "../../../packages/basicTools/select.tool";
import {ResizeTool} from "../../../packages/basicTools/resize.tool";
import {RotateTool} from "../../../packages/basicTools/rotate.tool";
import {BucketTool} from "../../../packages/basicTools/bucket.tool";
import {DeleteTool} from "../../../packages/basicTools/delete.tool";
import {AddStickyLineTool} from "../../../packages/stickyLines/addStickyLine.tool";
import {AddObjectListTool} from "../../../packages/objectList/addObjectList.tool";
import {Square} from "./square/square";
import {MakePusherTool} from "../../../packages/physics/makePusher.tool";
import {MakeSpacerTool} from "../../../packages/physics/makeSpacer.tool";

//A row of squares between two ends, drawn by dragging. The list's package takes the kind of object from here.
class AddSquareListTool extends AddObjectListTool {
    public toolName = "addSquareList";
    public objectType = Square;
}

//Set before anything is created, so that they hold for every button and icon the app creates, the toolglass's included.
GradumIcon.defaultProperties.directory = "assets";
GradumButton.defaultProperties.classes = "demo-button";

//Shapes as HTML elements, with every package: basic tools, toolglass, sticky lines and physics.
Canvas.create({parent: document.body});
Toolglass.create({parent: document.body});

//With the select tool, the toolbar's tools can be dragged into a new order.
const toolbar = Toolbar.create({
    parent: document.body,
    entries: [
        GradumButton.create({leftIcon: "cursor", tools: SelectTool}),
        GradumButton.create({leftIcon: "resize", tools: ResizeTool}),
        GradumButton.create({leftIcon: "rotate", tools: RotateTool}),
        GradumButton.create({leftIcon: "addSquare", tools: AddSquareTool}),
        GradumButton.create({leftIcon: "addCircle", tools: AddCircleTool}),
        GradumButton.create({leftIcon: "addTriangle", tools: AddTriangleTool}),
        GradumButton.create({leftIcon: "bucket", tools: BucketTool}),
        GradumButton.create({leftIcon: "trash", tools: DeleteTool}),

        div({classes: "toolbar-divider"}),
        GradumButton.create({text: "Sticky line", tools: AddStickyLineTool}),
        GradumButton.create({text: "Square list", tools: AddSquareListTool}),

        div({classes: "toolbar-divider"}),
        GradumButton.create({text: "Make pusher", tools: MakePusherTool}),
        GradumButton.create({text: "Make spacer", tools: MakeSpacerTool}),
        GradumButton.create({text: "All push", tools: PushModeTool}),
        GradumButton.create({text: "All space", tools: SpaceModeTool}),
    ]
}) as Toolbar;

toolbar.addTool(div({classes: "toolbar-divider"}));
toolbar.addTool(GradumButton.create({
    text: "Turn toolbar",
    onClick: () => toolbar.orientation = toolbar.orientation === "horizontal" ? "vertical" : "horizontal"
}));
