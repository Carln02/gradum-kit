import {
    GradumTool,
    GradumDragEvent,
    GradumEvent,
    Coordinate,
    Point,
    Propagation,
    behavior,
    Anchor,
    Axis,
    GradumEmitter,
    GradumModel,
    GradumView,
    Space
} from "@gradum-kit/core";
import {resizeAxis} from "./basicTools.utils";

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Resize tool. Applies to any target that is `resizable`, or failing that `modifiable` (see
 * {@link resizeAxis}), and has a `resize(delta, anchor, keepRatio)` method, or else a `size` it can add the
 * drag's movement to. A target `resizable` along one axis only is resized along that axis.
 *
 * A target that needs to know when a drag begins or ends can also have `startResize(position)` and
 * `endResize(position)`. Deltas and positions are in the tool's {@link space}, scaled by default: the space the
 * target's own geometry is in, on a canvas that pans or zooms.
 */
class ResizeTool<
    ElementType extends object = object,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    public toolName = "resize"; //Define the tool name
    public activeClasses = "resizing"; //Marks the page while this tool is out
    /**
     * @description The point of the target held still while it is resized. Each element carrying the tool has its
     * own.
     */
    public anchor: Anchor | Point = Anchor.Center;

    /**
     * @description Which way the tool may change its target, such as only its height for a grip on the top or
     * bottom edge. `Axis.none` keeps it from resizing at all. Defaults to `Axis.both`. Each element carrying the
     * tool has its own.
     */
    public axis: Axis = Axis.both;

    /**
     * @description The space of the deltas and positions handed to the target: `Space.scaled` (the default) or
     * `Space.screen`. See {@link Space}. Each element carrying the tool has its own.
     */
    public space: Space = Space.scaled;

    /**
     * @description Whether the tool may resize an object: its `resizable` if set, and otherwise its `modifiable`
     * (see {@link resizeAxis}).
     * @param {Node} el - The object the tool is applied to.
     * @param {GradumEvent} [e] - The event the tool is applied with, to leave the object alone when the press began
     * on a part of it that prevents modification, other than the element carrying this tool.
     * @returns {boolean} Whether the tool applies.
     */
    public canResize(el: Node, e?: GradumEvent): boolean {
        return resizeAxis(el, e, this.element) !== Axis.none;
    }

    /**
     * @description The change a drag makes to the target's size, kept to the tool's {@link axis} and to the
     * target's own.
     * @param {Point} delta - How far the pointer moved.
     * @param {Axis} [targetAxis=Axis.both] - The way the target can be resized, as {@link resizeAxis} gives it.
     * @returns {Point} The part of it that applies.
     */
    public restrict(delta: Point, targetAxis: Axis = Axis.both): Point {
        const along = (axis: Axis) => (this.axis === Axis.both || this.axis === axis)
            && (targetAxis === Axis.both || targetAxis === axis);
        return new Point(along(Axis.horizontal) ? delta.x : 0, along(Axis.vertical) ? delta.y : 0);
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

    @behavior() public dragStart(e: GradumEvent, el: Node) {
        if (!this.canResize(el, e)) return Propagation.propagate;
        if ("startResize" in el && typeof el.startResize === "function") el.startResize(this.positionOf(e));
        else return Propagation.propagate;
        return Propagation.stopPropagation;
    }

    //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "resize", (e, el) => {...});
    @behavior() public drag(e: GradumDragEvent, el: Node) {
        try {
            const axis = resizeAxis(el, e, this.element);
            if (axis === Axis.none) return Propagation.propagate;
            const delta = this.restrict(this.space === Space.screen ? e.deltaPosition : e.scaledDeltaPosition, axis);
            if ("resize" in el && typeof el.resize === "function") el.resize(delta, this.anchor, e.keys.includes("Shift"));
            else if ("size" in el && typeof el.size === "object") el.size = delta.add(el.size as Coordinate);
            else return Propagation.propagate;
            return Propagation.stopPropagation;
        } catch (e) {return Propagation.stopPropagation}
    }

    @behavior() public dragEnd(e: GradumDragEvent, el: Node) {
        if (!this.canResize(el, e)) return Propagation.propagate;
        if ("endResize" in el && typeof el.endResize === "function") el.endResize(this.positionOf(e));
        else return Propagation.propagate;
        return Propagation.stopPropagation;
    }
}

export {ResizeTool};
