import {
    GradumTool,
    GradumDragEvent,
    GradumEvent,
    gradum,
    Propagation,
    behavior,
    Anchor,
    Point,
    ToolBehaviorOptions,
    GradumEmitter,
    GradumModel,
    GradumView,
    Space, MetadataKey
} from "@gradum-kit/core";
import {hasTrait} from "./basicTools.utils";

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Rotate tool. Applies to any target that is `rotatable`, or failing that `modifiable` (see
 * {@link hasTrait}), and has a `rotate(angle, anchor, position)` method, or else a numerical `rotation` it
 * can turn.
 *
 * The angle, in radians, is measured around the anchor of the object the pointer has hold of. It is
 * `undefined` when that object has no box to measure around, which is why the pointer's `position` is
 * given as well: a target can work its own turn out from it.
 *
 * A target that needs to know when a drag begins or ends can also have `startRotate(position)` and
 * `endRotate(position)`.
 */
class RotateTool<
    ElementType extends object = object,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    public toolName = "rotate"; //Define the tool name
    public activeClasses = "rotating"; //Marks the page while this tool is out
    /**
     * @description The point of the target held still while it is turned. Each element carrying the tool has its
     * own.
     */
    public anchor: Anchor | Point = Anchor.Center;

    /**
     * @description The space of the deltas and positions handed to the target: `Space.scaled` (the default) or
     * `Space.screen`. See {@link Space}. Each element carrying the tool has its own.
     */
    public space: Space = Space.scaled;

    /**
     * @description Whether the tool may turn an object: its `rotatable` if set, and otherwise its `modifiable`
     * (see {@link hasTrait}).
     * @param {Node} el - The object the tool is applied to.
     * @param {GradumEvent} [e] - The event the tool is applied with, to leave the object alone when the press began
     * on a part of it that prevents modification.
     * @param {object} [carrier] - The element carrying the tool, whose own parts never prevent it.
     * @returns {boolean} Whether the tool applies.
     */
    public static isRotatable(el: Node, e?: GradumEvent, carrier?: object): boolean {
        return hasTrait(el, MetadataKey.rotatable, e, carrier);
    }

    @behavior() public dragStart(e: GradumEvent, el: Node) {
        if (!RotateTool.isRotatable(el, e, this.element)) return Propagation.propagate;
        if ("startRotate" in el && typeof el.startRotate === "function") el.startRotate(this.positionOf(e));
        else return Propagation.propagate;
        return Propagation.stopPropagation;
    }

    //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "rotate", (e, el) => {...});
    @behavior() public drag(e: GradumDragEvent, el: Node, {originalTarget}: ToolBehaviorOptions) {
        try {
            if (!RotateTool.isRotatable(el, e, this.element)) return Propagation.propagate;
            const position = this.positionOf(e);
            const delta = this.deltaOf(e);
            const oldPosition = position.sub(delta);

            if ("rotateBetween" in el && typeof el.rotateBetween === "function") el.rotateBetween(oldPosition, position, this.anchor);
            //Measured around the object the pointer has hold of, so that a whole selection turns by the same angle.
            //On the screen, where the pointer is.
            const rect = gradum(originalTarget, true).getRect();
            const angle = rect?.pointAt(this.anchor).angleBetween(oldPosition, position);
            //No turn to make: the pointer moved straight towards or away from the pivot.
            if (rect && !angle) return Propagation.stopPropagation;

            if ("rotate" in el && typeof el.rotate === "function") el.rotate(angle, this.anchor, position);
            else if ("rotation" in el && typeof el.rotation === "number" && angle) this.turn(el, angle);
            else return Propagation.propagate;
            return Propagation.stopPropagation;
        } catch (e) {return Propagation.stopPropagation}
    }

    @behavior() public dragEnd(e: GradumDragEvent, el: Node) {
        if (!RotateTool.isRotatable(el, e, this.element)) return Propagation.propagate;
        if ("endRotate" in el && typeof el.endRotate === "function") el.endRotate(this.positionOf(e));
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
        const pivot = gradum(el, true).getRect({space: Space.scaled})?.pointAt(this.anchor);
        if (!pivot) return;
        el.rotation += angle;

        const position = Point.from(el.position);
        if (position) el.position = pivot.add(position.sub(pivot).rotate(angle));
    }

    /**
     * @protected
     * @description Where the pointer is, in the tool's {@link space}.
     * @param {GradumEvent} e - The event.
     * @returns {Point} The pointer's position.
     */
    protected positionOf(e: GradumEvent): Point {
        return this.space === Space.screen ? e.position : e.scaledPosition;
    }

    /**
     * @protected
     * @description Where the pointer is, in the tool's {@link space}.
     * @param {GradumDragEvent} e - The event.
     * @returns {Point} The pointer's delta position.
     */
    protected deltaOf(e: GradumDragEvent): Point {
        return this.space === Space.screen ? e.deltaPosition : e.scaledDeltaPosition;
    }
}

export {RotateTool};
