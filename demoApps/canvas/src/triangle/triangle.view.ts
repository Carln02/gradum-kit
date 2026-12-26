import {SquareView} from "../square/square.view";

//Paints the triangle: the square's drawing, with a triangle pointing up for an outline.
export class TriangleView extends SquareView {
    protected drawShape(context: CanvasRenderingContext2D, width: number, height: number) {
        context.beginPath();
        context.moveTo(0, -height / 2);
        context.lineTo(width / 2, height / 2);
        context.lineTo(-width / 2, height / 2);
        context.closePath();
        context.fill();
    }
}
