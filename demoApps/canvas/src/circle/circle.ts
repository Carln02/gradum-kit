import {Point} from "gradum-kit";
import {Square} from "../square/square";
import {SquareView} from "../square/square.view";

//Paints the circle: the square's drawing, with an ellipse for an outline.
export class CircleView extends SquareView {
    protected drawShape(context: CanvasRenderingContext2D, width: number, height: number) {
        context.beginPath();
        context.ellipse(0, 0, width / 2, height / 2, 0, 0, Math.PI * 2);
        context.fill();
    }
}

//A circle painted on the canvas, which moves against the drag.
export class Circle extends Square {
    public static defaultProperties = {
        ...super.defaultProperties,
        view: CircleView
    };

    public move(delta: Point) {
        this.model.position = this.model.position.sub(delta);
    }
}
