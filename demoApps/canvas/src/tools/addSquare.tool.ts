import {GradumTool, GradumEvent, behavior, Propagation, gradum} from "gradum-kit";
import {Square} from "../square/square";

//Add square tool
export class AddSquareTool extends GradumTool {
    public toolName: string = "addSquare"; //Define the tool name

    //Equivalent to gradum(tool).addToolBehavior("click", "addSquare", (e, target) => {...});
    @behavior() public click(e: GradumEvent, target: Node) {
        if (!gradum(target).metadata.get("substrate")) return Propagation.propagate;
        gradum(target).addChild(Square.create({position: e.position}));
        return Propagation.stopPropagation;
    }
}