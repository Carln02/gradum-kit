import {
    Anchor,
    Axis,
    define,
    effect,
    gradum,
    GradumElement,
    GradumEmitter,
    GradumModel,
    GradumView,
    signal,
    initializeEffects,
    Space,
    MetadataKey,
    AnchorPoint
} from "@gradum-kit/core";
import {SelectionBoxHandle} from "./selectionBox.handle";
import "./selectionBox.css";
import {RotateTool} from "../rotate.tool";
import {ResizeTool} from "../resize.tool";
import {hasTrait, resizeAxis} from "../basicTools.utils";
import {SelectionBoxPlacement} from "../basicTools.types";

//Module-level rather than a static: a private static makes TypeScript reduce `Gradum<this>` to `never`.
const corners = [Anchor.TopLeft, Anchor.TopRight, Anchor.BottomLeft, Anchor.BottomRight];
//Each edge grip, with the one way it resizes.
const edges: [Anchor, Axis][] = [
    [Anchor.TopMiddle, Axis.vertical], [Anchor.BottomMiddle, Axis.vertical],
    [Anchor.CenterLeft, Axis.horizontal], [Anchor.CenterRight, Axis.horizontal]
];

/**
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its view.
 * @template {object} [DataType=object] - The type of its data.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter<any>] - The type of its emitter.
 * @description A frame around an object, with grips that resize and rotate it. Point it at an object with
 * {@link retarget}: it places itself according to {@link placement}, and follows the object from then on.
 *
 * It shows only the grips the object supports, read from its metadata as the tools read it (see
 * {@link hasTrait}): the corner resize grips if it is `resizable` every way, the rotate grips if it is
 * `rotatable`, and the edge grips its `edgeResizable` asks for, along the axis it can be resized in (see
 * {@link resizeAxis}). An object resizable along one axis only has that axis's edge grips by default. A grip that does not apply has the class
 * `unavailable`, and is hidden.
 */
class SelectionBox<
    ViewType extends GradumView = GradumView<any, any>,
    DataType extends object = object,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter<any>
> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    /** @description The grips that resize the target, one per corner. */
    public resizeHandles: SelectionBoxHandle[] = [];

    /** @description The grips that rotate the target, one beside each corner. */
    public rotateHandles: SelectionBoxHandle[] = [];

    /** @description The grips that resize the target along one axis, one on the middle of each edge. */
    public edgeHandles: SelectionBoxHandle[] = [];

    /**
     * @description The object the box frames, if any. The box follows the one it is given by {@link retarget}, and
     * stops when it is {@link clear}ed.
     */
    @signal public target: Node;

    /**
     * @description Where the box sits, and the space it measures its target in: see {@link SelectionBoxPlacement}.
     * Defaults to `"screen"`. Changing it moves a box that has a target.
     */
    @signal public placement: SelectionBoxPlacement = "screen";

    /**
     * @description The box's z-index, or a function giving it from the target. Without one, the stylesheet's
     * applies, which is 10. Placed `"beside"` its target, the box shares the target's stacking context, so it has
     * to out-rank whatever raises the target, such as being pressed: a function reading the same state keeps it
     * above. A function that reads signals is called again when they change.
     */
    @signal public zIndex: number | ((target: Node) => number);

    public initialize() {
        gradum(this).showTransition = gradum().makeDisplayTransition("block");
        //A press on the box is for its grips: the other tools leave the selection, and the target, alone.
        gradum(this).metadata.set(true, MetadataKey.preventModification);
        super.initialize();
    }

    /**
     * @description Stop following the target. The box stays where it is until it is given another.
     */
    public clear() {
        this.target = undefined;
    }

    protected setupUIElements() {
        super.setupUIElements();
        this.rotateHandles = corners.map(anchor => SelectionBoxHandle.create({
            anchor,
            outside: true,
            classes: "rotate-handle",
            tools: RotateTool
        }));

        this.resizeHandles = corners.map(anchor => this.createResizeGrip(anchor, "resize-handle"));
        this.edgeHandles = edges.map(([anchor, axis]) =>
            this.createResizeGrip(anchor, ["resize-handle", "edge-handle", axis], axis));
    }

    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild([...this.rotateHandles, ...this.resizeHandles, ...this.edgeHandles]);
    }

    protected createResizeGrip(anchor: Anchor, classes: string | string[], axis: Axis = Axis.both) {
        const handle = SelectionBoxHandle.create({anchor, classes, tools: ResizeTool});
        for (const tool of gradum(handle).tools) if (tool instanceof ResizeTool) {
            tool.anchor = AnchorPoint.pointToEnum(AnchorPoint.enumToPoint(anchor).mul(-1));
            tool.axis = axis;
        }
        return handle;
    }
    /**
     * @description Frame another object, or none. The box moves to where {@link placement} puts it for that
     * object, and follows it until the next call or {@link clear}.
     * @param {Node} target - The object to frame. `undefined` hides the box.
     */
    public retarget(target: Node) {
        this.target = target;
        gradum(this).show(!!target);
        if (!target) return;
        this.handles.forEach(handle => handle.retarget(target));
        //Placed now rather than when the effects next rerun, so the box is in the page as soon as it is retargeted.
        initializeEffects(this, "updateHandles");
        initializeEffects(this, "updatePosition");
    }

    /** @description All its grips. */
    public get handles(): SelectionBoxHandle[] {
        return [...this.resizeHandles, ...this.rotateHandles, ...this.edgeHandles];
    }

    //Shows the grips the target supports, and hides the others.
    @effect protected updateHandles() {
        if (!this.target) return;
        const shown = new Set(this.supportedHandles(this.target));
        this.handles.forEach(handle =>
            gradum(handle).toggleClass("unavailable", !shown.has(handle)));
    }

    //Lays the box over the target, where its placement puts it.
    @effect protected updatePosition() {
        if (!this.target) return;
        const styles = {
            ...this.measure(this.target, this.placement),
            zIndex: typeof this.zIndex === "function"
                ? `${this.zIndex(this.target)}`
                : this.zIndex === undefined ? "" : `${this.zIndex}`
        };
        //A host that depends on signals moves the box when they change.
        const host = this.hostFor(this.target, this.placement);
        if (host && this.parentNode !== host) gradum(host).addChild(this);
        gradum(this).setStyles(styles);
    }

    /**
     * @protected
     * @description The grips that apply to a target, from what its metadata says it supports (see
     * {@link MetadataKey}). Read reactively: the grips follow the target's metadata as it changes. Override it
     * to decide from something else, such as the target's own properties.
     * @param {Node} target - The object framed.
     * @returns {SelectionBoxHandle[]} The grips to show. The others are marked `unavailable`.
     */
    protected supportedHandles(target: Node): SelectionBoxHandle[] {
        const axis = resizeAxis(target);
        //Missing, the edges along the one axis the object resizes in, if there is one.
        const asked = gradum(target).metadata?.makeSignal(MetadataKey.edgeResizable).value
            ?? (axis === Axis.both ? false : axis);
        const covers = (value: unknown, edge: Axis) => value === true || value === Axis.both || value === edge;
        const handles: SelectionBoxHandle[] = [];
        if (axis === Axis.both) handles.push(...this.resizeHandles);
        if (hasTrait(target, MetadataKey.rotatable)) handles.push(...this.rotateHandles);
        handles.push(...this.edgeHandles.filter((_handle, index) =>
            covers(asked, edges[index][1]) && covers(axis, edges[index][1])));
        return handles;
    }

    /**
     * @protected
     * @description The node the box goes in, for a target and a placement. Override it to put the box
     * somewhere else, such as an overlay layer of the application's own. Read reactively: the box moves when a
     * signal read here changes.
     * @param {Node} target - The object framed.
     * @param {SelectionBoxPlacement} placement - The box's {@link placement}.
     * @returns {Node} The node to add the box to, or `undefined` to leave it where it is.
     */
    protected hostFor(target: Node, placement: SelectionBoxPlacement): Node {
        if (placement === "inside") return target instanceof Element ? target : undefined;
        if (placement === "beside") return target?.parentNode ?? undefined;
        return document.body;
    }

    /**
     * @protected
     * @description The styles that lay the box over its target, for a placement. Read reactively: the box
     * follows any signal read here, such as the target's position.
     * @param {Node} target - The object framed.
     * @param {SelectionBoxPlacement} placement - The box's {@link placement}.
     * @returns {Record<string, string>} The box's `transform`, `width` and `height`, or `undefined` while the
     * target cannot be measured, which leaves them as they are.
     */
    protected measure(target: Node, placement: SelectionBoxPlacement): Record<string, string> {
        if (placement === "inside") return {transform: "", width: "100%", height: "100%"};
        const rect = gradum(target, true).getRect(placement === "beside" ? {space: Space.scaled} : undefined);
        if (!rect) return;
        return {
            transform: `translate(${rect.topLeft.x}px, ${rect.topLeft.y}px) rotate(${rect.angleRad ?? 0}rad)`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
        };
    }
}

define(SelectionBox, "selection-box");

export {SelectionBox};
