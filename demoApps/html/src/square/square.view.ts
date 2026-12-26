import {gradum, effect, GradumView} from "gradum-kit";
import {SquareModel} from "./square.model";
import {Square} from "./square";

//View of the square element
export class SquareView extends GradumView<Square, SquareModel> {
    //@effect methods will be called when the values of the signals they use change
    @effect protected updatePosition() {
        const rect = this.element.getBoundingClientRect();
        gradum(this).setStyle("transform", `
            translate(${rect.topLeft.x}px, ${rect.topLeft.y}px)
            rotate(${this.model.rotation}rad)
        `);
    }

    @effect protected updateColor() {
        gradum(this).setStyle("backgroundColor", this.model.color.toString());
    }

    @effect protected updateSize() {
        gradum(this).setStyles({width: this.model.size.x + "px", height: this.model.size.y + "px"});
    }

}