import {GradumTool, GradumEvent, behavior, Propagation, gradum} from "gradum-kit";
import {Circle} from "../circle/circle";

//Add circle tool
export class AddCircleTool extends GradumTool {
    public toolName: string = "addCircle"; //Define the tool name

    //Equivalent to gradum(tool).addToolBehavior("click", "addCircle", (e, target) => {...});
    @behavior() public click(e: GradumEvent, target: Node) {
        if (!gradum(target).metadata.get("substrate")) return Propagation.propagate;
        gradum(target).addChild(Circle.create({position: e.position, size: 80}));
        return Propagation.stopPropagation;
    }
}
