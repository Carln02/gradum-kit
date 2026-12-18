import {define, GradumElement, gradum} from "../../../../build/gradum-kit.esm";
import "./canvas.css";
import {CanvasConstrainer} from "./canvas.mainConstrainer";
import {GroupInteractor} from "../tools/select/group.interactor";

export class Canvas extends GradumElement {
    public static defaultProperties: any = {
        constrainers: [CanvasConstrainer],
        interactors: GroupInteractor
    };

    public initialize() {
        super.initialize();
        gradum(this).metadata.set(true, "substrate");
    }
}

define(Canvas, "my-canvas");