import {div, GradumButton, GradumIcon} from "gradum-kit";
import {Toolbar} from "../../../demoPackages/toolbar/toolbar";
import {DeleteTool} from "../../../demoPackages/basicTools/delete.tool";
import {RotateTool} from "../../../demoPackages/basicTools/rotate.tool";
import {ResizeTool} from "../../../demoPackages/basicTools/resize.tool";
import {TextEditor} from "./textEditor/textEditor";
import {TextTool} from "./tools/text.tool";
import {BudgetTool} from "./tools/budget.tool";

GradumIcon.defaultProperties.directory = "assets";
GradumButton.defaultProperties.classes = "demo-button";

//The text tool takes the place of the select tool, so the toolbar's tools are not dragged into a new order.
Toolbar.create({
    parent: document.body,
    reorderable: false,
    entries: [
        GradumButton.create({leftIcon: "cursor", tools: TextTool}),
        GradumButton.create({leftIcon: "rotate", tools: RotateTool}),
        GradumButton.create({leftIcon: "resize", tools: ResizeTool}),
        GradumButton.create({leftIcon: "trash", tools: DeleteTool}),
        div({classes: "toolbar-divider"}),
        GradumButton.create({text: "Word Budget", tools: BudgetTool}),
    ]
});
TextEditor.create({parent: document.body});
