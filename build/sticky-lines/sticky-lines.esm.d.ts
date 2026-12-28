import { GradumModel, Coordinate, GradumView, GradumEmitter, GradumElement, Point, GradumRect, GradumConstrainer, ConstrainerCallbackProperties, GradumTool, GradumEvent, Propagation } from '@gradum-kit/core';

declare class StickyLineModel extends GradumModel {
    start: Coordinate;
    end: Coordinate;
    thickness: number;
    hitThickness: number;
    color: string;
}

/**
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its view.
 * @template {object} [DataType=object] - The type of its data.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter<any>] - The type of its emitter.
 * @description One end of a sticky line, as it is shown and dragged. A round handle centred on its
 * `position`. The line puts it where its end is, and decides what moving or deleting it does.
 */
declare class StickyLineHandle<ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter<any>> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    position: Point;
    size: number;
    initialize(): void;
    move(delta: Point): void;
    delete(): void;
    getBoundingClientRect(): GradumRect;
    protected updateBox(): void;
}

declare class StickyLineView<ElementType extends StickyLine = StickyLine, ModelType extends StickyLineModel = StickyLineModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumView<ElementType, ModelType, EmitterType> {
    private svg;
    line: SVGLineElement;
    private hitLine;
    startHandle: StickyLineHandle;
    endHandle: StickyLineHandle;
    protected setupUIElements(): void;
    protected setupUILayout(): void;
    private updateHandles;
    private updateLines;
    private updateThickness;
    private updateHitThickness;
    private updateColor;
    private updateLine;
}

declare class StickyLineConstrainer<ElementType extends StickyLine = StickyLine, ViewType extends StickyLineView = StickyLineView, ModelType extends StickyLineModel = StickyLineModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumConstrainer<ElementType, ViewType, ModelType, EmitterType> {
    constrainerName: string;
    keyName: string;
    /**
     * @description Where each held object sits along the line, as a fraction from the start handle to the
     * end one. Remembered so an object rides the line when the line moves, rather than being re-projected
     * onto whatever part of it ends up nearest.
     */
    protected positions: WeakMap<object, number>;
    /**
     * @description Where the line was when it last placed each held object. While it is still there, an
     * object found away from its spot was moved by something else, such as a pusher.
     */
    protected placedOn: WeakMap<object, string>;
    /**
     * @description The copies standing on the line for the objects being dragged.
     */
    protected feedforwards: Map<object, object>;
    initialize(): void;
    protected ensureAlignment(properties: ConstrainerCallbackProperties): void;
    /**
     * @description The copy that stands on the line while the object is dragged, beside the object: under the same
     * parent, whether that is an element or something the object is painted in.
     * @param {object} target - The dragged object.
     * @return {object} Its copy.
     * @protected
     */
    protected feedforwardOf(target: object): object;
    /**
     * @description Take away the copy standing on the line for an object, once it is no longer dragged there.
     * @param {object} target - The object.
     * @protected
     */
    protected dropFeedforward(target: object): void;
    protected applyRotation(object: any, angle: number): boolean;
    protected applyPosition(object: any, position: Point): boolean;
}

/** A sticky line as it is stored: its two ends. */
type SyncedStickyLine = {
    start?: Coordinate;
    end?: Coordinate;
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "sticky-line": StickyLine;
    }
}
/** @description The name the sticky-lines substrate is registered under. */
declare const StickyLinesSubstrateName = "stickyLines";
/**
 * @description What a host can offer to make its own lines, e.g. to write them into its document rather
 * than have {@link AddStickyLineTool} create them.
 */
type StickyLineHost = {
    createStickyLine(start: Coordinate, end: Coordinate): StickyLine;
};

declare class StickyLine extends GradumElement<StickyLineView, SyncedStickyLine, StickyLineModel> {
    static defaultProperties: {
        model: typeof StickyLineModel;
        view: typeof StickyLineView;
        constrainers: typeof StickyLineConstrainer;
        origin: Point;
    };
    /**
     * The line's two ends, and the only thing it is. The handles are how they are shown and
     * dragged, so they are read from here rather than asked of the view.
     */
    start: Coordinate;
    end: Coordinate;
    accessor startHandle: StickyLineHandle;
    accessor endHandle: StickyLineHandle;
    get position(): Point;
    set position(value: Point);
    initialize(): void;
    move(delta: Point): void;
    /**
     * @description Move one end of the line, which is what dragging its handle does.
     *
     * @param {"start" | "end"} end - Which end to move.
     * @param {Point} delta - How far to move it.
     */
    moveEnd(end: "start" | "end", delta: Point): void;
    delete(): void;
    getBoundingClientRect(): GradumRect;
}

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Draws a sticky line by dragging, on any element that has the sticky-lines substrate. An element
 * with a `createStickyLine(start, end)` method makes the line itself (see {@link StickyLineHost}). Otherwise
 * the line is added to it as a child.
 */
declare class AddStickyLineTool<ElementType extends object = object, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    toolName: string;
    protected currentStickyLine: StickyLine;
    dragStart(e: GradumEvent, target: object): Propagation;
    drag(e: GradumEvent): Propagation;
    dragEnd(): void;
    /**
     * @description The line to draw on the target, starting and ending at the point, if lines can go there.
     * @param {object} target - The object the drag started on.
     * @param {Coordinate} point - Where it started.
     * @return {StickyLine} The new line, or `undefined` when the target takes no lines.
     * @protected
     */
    protected createLine(target: object, point: Coordinate): StickyLine;
}

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Decides which line holds what: a line picks up whatever it comes to cover, or is dragged or
 * pushed onto it, and lets go of what is dragged or pushed off it. Where a line then puts what it holds is the
 * line's own business.
 *
 * Add it to the element the lines and objects are children of. When they sit deeper, extend it and
 * override {@link StickyLinesSubstrateConstrainer.createObjectList}, and
 * {@link StickyLinesSubstrateConstrainer.canBeHeld} for what a line may pick up.
 */
declare class StickyLinesSubstrateConstrainer<ElementType extends object = object, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumConstrainer<ElementType, ViewType, ModelType, EmitterType> {
    constrainerName: string;
    keyName: string;
    defaultQueue: any[];
    /**
     * @description Whether a line may pick up this entry of the object list, which isn't a line. Override it
     * to leave out containers or decorations listed with the objects.
     * @param {object} entry - The entry.
     * @return {boolean} Whether a line can hold it.
     * @protected
     */
    protected canBeHeld(entry: object): boolean;
    protected refreshStickyLinesLists(properties: ConstrainerCallbackProperties): void;
    /**
     * @description Have the line hold the object. The line itself does the placing, and stands a copy
     * on itself while the object is being dragged.
     * @param {object} line - The line doing the holding.
     * @param {object} object - The object it should hold.
     * @protected
     */
    protected hold(line: object, object: object): void;
    /**
     * @description Have the line let go of the object. What it was keeping for it — its spot along the
     * line, and any copy standing there — goes when the list does.
     * @param {object} line - The line letting go.
     * @param {object} object - The object it should let go of.
     * @protected
     */
    protected release(line: object, object: object): void;
}

export { AddStickyLineTool, StickyLine, StickyLineConstrainer, StickyLineHandle, StickyLineModel, StickyLineView, StickyLinesSubstrateConstrainer, StickyLinesSubstrateName };
export type { StickyLineHost, SyncedStickyLine };
