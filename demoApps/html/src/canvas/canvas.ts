import {define, GradumElement, gradum} from "gradum-kit";
import "./canvas.css";
import {GroupInteractor} from "../../../../demoPackages/basicTools/group.interactor";
import {StickyLinesSubstrateConstrainer} from "../../../../demoPackages/stickyLines/stickyLines.substrateConstrainer";
import {CanvasPhysicsConstrainer} from "./canvas.physicsConstrainer";

//The surface the shapes and sticky lines are placed on, as its own children.
export class Canvas extends GradumElement {
    public static defaultProperties: any = {
        constrainers: [CanvasPhysicsConstrainer, StickyLinesSubstrateConstrainer],
        interactors: GroupInteractor
    };

    public initialize() {
        super.initialize();
        gradum(this).metadata.set(true, "substrate");
    }
}

define(Canvas, "my-canvas");
