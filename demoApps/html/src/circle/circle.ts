import {css, define, Point, stylesheet} from "gradum-kit";
import {Square} from "../square/square";

//A square with its corners rounded all the way, which moves against the drag.
export class Circle extends Square {
    public move(delta: Point) {
        this.model.position = this.model.position.sub(delta);
    }
}

define(Circle, "demo-circle");

//Added once, when the circle is first imported, so the whole component lives in this file.
stylesheet(css`
.demo-circle {
    border-radius: 100%;
}
`);
