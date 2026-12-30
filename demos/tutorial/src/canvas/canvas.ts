import {define, GradumElement} from "../../../../build/gradum-kit/gradum-kit.esm";
import {CanvasPusherSubstrate} from "./canvas.pusherSubstrate";
import "./canvas.css";
import {CanvasSubstrate} from "./canvas.mainSubstrate";
import {CanvasSpacerSubstrate} from "./canvas.spacerSubstrate";

export class Canvas extends GradumElement {
    public static defaultProperties = {
        substrates: [CanvasPusherSubstrate, CanvasSubstrate, CanvasSpacerSubstrate],
    }
}

define(Canvas, "my-canvas");