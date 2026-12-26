import {Point} from "gradum-kit";
import {Square} from "../square/square";
import {TriangleView} from "./triangle.view";

//A triangle painted on the canvas, which moves twice as far as the drag.
export class Triangle extends Square {
    public static defaultProperties = {
        ...super.defaultProperties,
        view: TriangleView
    };

    public move(delta: Point) {
        this.model.position = this.model.position.add(delta.mul(2));
    }
}
