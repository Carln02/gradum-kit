import {GradumTool, GradumDragEvent, gradum, Propagation, behavior, Anchor, Point, ToolBehaviorOptions} from "../../../../build/gradum-kit.esm";
import {getRect} from "../utils/getRect";

//Rotate tool
export class RotateTool extends GradumTool {
    public toolName = "rotate"; //Define the tool name
    public anchor: Anchor | Point = Anchor.Center;

    //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "rotate", (e, el) => {...});
    @behavior() public drag(e: GradumDragEvent, el: Node, {originalTarget}: ToolBehaviorOptions) {
        try {
            if (!gradum(el).metadata?.get("modifiable")) return Propagation.propagate;
            //Measured around the object the pointer has hold of, so that a whole selection turns by the same angle.
            const angle = getRect(originalTarget)?.pointAt(this.anchor)
                .angleBetween(e.position.sub(e.deltaPosition), e.position);
            if (!angle) return Propagation.stopPropagation;

            if ("rotate" in el && typeof el.rotate === "function") el.rotate(angle, this.anchor);
            else if ("rotation" in el && typeof el.rotation === "number") this.turn(el, angle);
            else return Propagation.propagate;
            return Propagation.stopPropagation;
        } catch (e) {return Propagation.stopPropagation}
    }

    /**
     * @description Turn a target that only exposes a `rotation`, working the pivot out from its box. Doing
     * here what a target with its own `rotate` does for itself: turn about the anchor, and carry the target
     * round that point when it is not the one the target is positioned from.
     * @param {object} el - The target to turn.
     * @param {number} angle - The angle to turn it by, in radians.
     * @protected
     */
    protected turn(el: any, angle: number) {
        const pivot = getRect(el)?.pointAt(this.anchor);
        if (!pivot) return;
        el.rotation += angle;

        const position = Point.from(el.position);
        if (position) el.position = pivot.add(position.sub(pivot).rotate(angle));
    }
}
