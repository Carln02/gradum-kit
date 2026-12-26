import {PhysicsSubstrateConstrainer} from "../../../../demoPackages/physics/physics.substrateConstrainer";
import {StickyLine} from "../../../../demoPackages/stickyLines/stickyLine";

//Physics for the shapes. The sticky lines share the canvas with them, and are neither pushed nor pushers.
export class CanvasPhysicsConstrainer extends PhysicsSubstrateConstrainer {
    public isPhysical(object: object): boolean {
        return !(object instanceof StickyLine) && super.isPhysical(object);
    }
}
