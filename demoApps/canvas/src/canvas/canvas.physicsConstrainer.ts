import {gradum, GradumNodeList} from "gradum-kit";
import {PhysicsSubstrateConstrainer} from "../../../../demoPackages/physics/physics.substrateConstrainer";

//Physics for the painted shapes. The sticky lines are elements over the canvas, and physics leaves them be.
export class CanvasPhysicsConstrainer extends PhysicsSubstrateConstrainer {
    protected createObjectList(): GradumNodeList {
        return new GradumNodeList(gradum(this.element, true).virtualChildren);
    }
}
