import {GradumTool, GradumEvent, behavior, Propagation, gradum} from "gradum-kit";
import {Triangle} from "../triangle/triangle";

//Add triangle tool
export class AddTriangleTool extends GradumTool {
    public toolName: string = "addTriangle"; //Define the tool name

    //Equivalent to gradum(tool).addToolBehavior("click", "addTriangle", (e, target) => {...});
    @behavior() public click(e: GradumEvent, target: Node) {
        if (!gradum(target).metadata.get("substrate")) return Propagation.propagate;
        gradum(target).addChild(Triangle.create({position: e.position, size: 60}));
        return Propagation.stopPropagation;
    }
}
