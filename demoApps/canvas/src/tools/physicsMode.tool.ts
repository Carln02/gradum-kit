import {gradum} from "gradum-kit";
import {SelectTool} from "../../../../demoPackages/basicTools/select.tool";
import {PhysicsSubstrateConstrainer} from "../../../../demoPackages/physics/physics.substrateConstrainer";
import {PhysicsMode, PhysicsSubstrateName} from "../../../../demoPackages/physics/physics.types";

//Selects and drags like the select tool, while every physics substrate on the page is in one mode: every object
//pushes, or every object spaces. Each object's own role is back when another tool is picked.
abstract class PhysicsModeTool extends SelectTool {
    protected abstract mode: PhysicsMode;

    protected get substrates(): PhysicsSubstrateConstrainer[] {
        return Array.from(document.body.children)
            .map(el => gradum(el).getConstrainer(PhysicsSubstrateName) as PhysicsSubstrateConstrainer)
            .filter(substrate => substrate);
    }

    public onActivate() {
        for (const substrate of this.substrates) substrate.mode = this.mode;
    }

    public onDeactivate() {
        for (const substrate of this.substrates) substrate.mode = "roles";
    }
}

export class PushModeTool extends PhysicsModeTool {
    public toolName = "pushMode";
    protected mode: PhysicsMode = "push";
}

export class SpaceModeTool extends PhysicsModeTool {
    public toolName = "spaceMode";
    protected mode: PhysicsMode = "space";
}
