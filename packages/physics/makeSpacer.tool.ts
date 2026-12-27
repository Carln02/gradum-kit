import {behavior, gradum, GradumEvent, GradumTool, Propagation} from "@gradum-kit/core";
import {toggleIsSpacer} from "./physics.roles";
import {PhysicsSubstrateConstrainer} from "./physics.substrateConstrainer";

class MakeSpacerTool extends GradumTool {
    public toolName: string = "makeSpacer"; //Define tool name

    @behavior() public click(e: GradumEvent, target: object) {
        //The substrate decides what can take a role. Nothing here means the press was on something
        //the canvas does not hold, so let it carry on to whatever is behind.
        const object = gradum(target).closestPiece(PhysicsSubstrateConstrainer)?.physicalObjectOf(target);
        if (!object) return;
        toggleIsSpacer(object);
        //Answered, or the press would reach the parent and this would undo itself on the way up.
        return Propagation.stopPropagation;
    }
}

export {MakeSpacerTool};
