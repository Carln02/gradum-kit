import {
    GradumTool,
    GradumDragEvent,
    GradumEvent,
    gradum,
    Propagation,
    behavior,
    Anchor,
    Point,
    ToolBehaviorOptions
} from "@gradum-kit/core";

/**
 * @description Rotate tool. Applies to any `"modifiable"` target that has a `rotate(angle, anchor, position)`
 * method, or else a numerical `rotation` it can turn.
 *
 * The angle, in radians, is measured around the anchor of the object the pointer has hold of. It is
 * `undefined` when that object has no box to measure around, which is why the pointer's `position` is
 * given as well: a target can work its own turn out from it.
 *
 * A target that needs to know when a drag begins or ends can also have `startRotate(position)` and
 * `endRotate(position)`.
 */
class RotateTool extends GradumTool {
    public toolName = "rotate"; //Define the tool name
    public activeClasses = "rotating"; //Marks the page while this tool is out
    public anchor: Anchor | Point = Anchor.Center;

    @behavior() public dragStart(e: GradumEvent, el: Node) {
        if (!gradum(el).metadata?.get("modifiable")) return Propagation.propagate;
        if ("startRotate" in el && typeof el.startRotate === "function") el.startRotate(e.position);
        else return Propagation.propagate;
        return Propagation.stopPropagation;
    }

    //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "rotate", (e, el) => {...});
    @behavior() public drag(e: GradumDragEvent, el: Node, {originalTarget}: ToolBehaviorOptions) {
        try {
            if (!gradum(el).metadata?.get("modifiable")) return Propagation.propagate;
            //Measured around the object the pointer has hold of, so that a whole selection turns by the same angle.
            //On the screen, where the pointer is.
            const rect = gradum(originalTarget, true).getRect();
            const angle = rect?.pointAt(this.anchor).angleBetween(e.position.sub(e.deltaPosition), e.position);
            //No turn to make: the pointer moved straight towards or away from the pivot.
            if (rect && !angle) return Propagation.stopPropagation;

            if ("rotate" in el && typeof el.rotate === "function") el.rotate(angle, this.anchor, e.position);
            else if ("rotation" in el && typeof el.rotation === "number" && angle) this.turn(el, angle);
            else return Propagation.propagate;
            return Propagation.stopPropagation;
        } catch (e) {return Propagation.stopPropagation}
    }

    @behavior() public dragEnd(e: GradumDragEvent, el: Node) {
        if (!gradum(el).metadata?.get("modifiable")) return Propagation.propagate;
        if ("endRotate" in el && typeof el.endRotate === "function") el.endRotate(e.position);
        else return Propagation.propagate;
        return Propagation.stopPropagation;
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
        //In the space of the target's own position, which is what gets written back.
        const pivot = gradum(el, true).getRect({space: "scaled"})?.pointAt(this.anchor);
        if (!pivot) return;
        el.rotation += angle;

        const position = Point.from(el.position);
        if (position) el.position = pivot.add(position.sub(pivot).rotate(angle));
    }
}

export {RotateTool};
