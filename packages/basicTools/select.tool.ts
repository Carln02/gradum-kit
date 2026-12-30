import {
    GradumTool,
    GradumDragEvent,
    GradumEvent,
    gradum,
    Coordinate,
    Propagation,
    behavior,
    GradumEmitter,
    GradumModel,
    GradumView,
    isTextEntry,
    Point,
    Space, MetadataKey
} from "@gradum-kit/core";
import {DragAndDrop} from "./dragAndDrop/dragAndDrop";
import {DragAndDropOperator} from "./dragAndDrop/dragAndDrop.operator";
import {hasTrait, isModificationPrevented} from "./basicTools.utils";

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Select tool. Pressing an object selects it, and dragging moves it, or carries it away when its
 * container lets it go (see {@link DragAndDropOperator}). The traits it reads from its objects' metadata are
 * named in {@link MetadataKey}:
 * - an object is selected if it is `selectable`, or failing that `modifiable` (see {@link hasTrait});
 * - it is moved if it is `movable`, or failing that `modifiable` (see {@link hasTrait}), through the first of
 *   `move(delta)`, `translate(delta)`, `translateBy(delta)` or a `position` it has. The delta is in the {@link space}, scaled by default: the
 *   space the object's own position is in, on a canvas that pans or zooms;
 * - a press that starts on a part of an object marked `preventModification` belongs to that part, and neither
 *   selects nor moves what is around it (see {@link isModificationPrevented}). One that starts in a text field
 *   selects, but does not move;
 * - a click on the only object selected calls its `onReselect(e)`, if it has one, for the object to do whatever
 *   clicking it again means to it: edit it, open it, show more about it...
 */
class SelectTool<
    ElementType extends object = object,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    public toolName = "select"; //Define the tool name
    public activeClasses = "selecting"; //Marks the page while this tool is out, which is when the handles show

    /**
     * @description The space of the deltas handed to the objects moved: `Space.scaled` (the default) or
     * `Space.screen`. See {@link Space}.
     */
    public space: Space = Space.scaled;

    /** @description Whether a drag that starts in a text field leaves the object around it still. Defaults to true. */
    public textEntryHoldsDrags: boolean = true;

    /** @description The drag-and-drop under way, if any. */
    protected dragSession: DragAndDrop;

    /** @description Whether the press under way began on the only object selected. */
    protected pressedTheSelection: boolean = false;

    //Pressing an object selects it, or toggles it with shift held. Pressing one that is already selected leaves
    //the others selected, so that they can be dragged together. Pressing the background clears the selection.
    @behavior() public clickStart(e: GradumEvent, el: Node) {
        if (isModificationPrevented(e, el, this.element)) return Propagation.propagate;
        const context = this.manager.contextManager;
        const shift = e.keys.includes("Shift");

        if (SelectTool.isSelectable(el)) {
            this.pressedTheSelection = !shift && context.size === 1 && context.has(el);
            if (!shift && !context.has(el)) context.set(el);
            else if (shift && context.has(el)) context.remove(el);
            else if (shift) context.add(el);
            return Propagation.stopPropagation;
        }
        //The canvas rather than the page, so that picking a tool in the toolbar leaves the selection alone.
        if (gradum(el).metadata?.get(MetadataKey.substrate) && !shift) context.clear();
    }

    //Released without dragging: only the object clicked stays selected, and clicking the only one again reselects it.
    @behavior() public click(e: GradumEvent, el: Node) {
        if (isModificationPrevented(e, el, this.element)) return Propagation.propagate;
        if (e.keys.includes("Shift") || !SelectTool.isSelectable(el)) return Propagation.propagate;
        this.manager.contextManager.set(el);
        if (this.pressedTheSelection && "onReselect" in el && typeof el.onReselect === "function") el.onReselect(e);
        this.pressedTheSelection = false;
        return Propagation.stopPropagation;
    }

    //An object whose container has a drag-and-drop operator letting it go is carried to wherever it is dropped,
    //rather than moved where it is.
    @behavior() public dragStart(e: GradumDragEvent, el: Node) {
        const source = gradum(el.parentNode).closestPiece(DragAndDropOperator);
        if (!source?.canDrag(el) || isModificationPrevented(e, el, this.element)) return Propagation.propagate;
        this.dragSession = source.startDrag(el, e);
        return Propagation.stopPropagation;
    }

    @behavior() public dragEnd(e: GradumDragEvent, el: Node) {
        this.pressedTheSelection = false;
        if (this.dragSession?.object !== el || this.dragSession.finished) return Propagation.propagate;
        this.dragSession.end(e);
        this.dragSession = undefined;
        return Propagation.stopPropagation;
    }

    //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "select", (e, el) => {...});
    @behavior() public drag(e: GradumDragEvent, el: Node) {
        if (this.dragSession?.object === el && !this.dragSession.finished) {
            this.dragSession.move(e);
            return Propagation.stopPropagation;
        }
        try {
            if (!this.isMovable(e, el)) return Propagation.propagate;
            const delta = this.deltaOf(e);
            if ("move" in el && typeof el.move === "function") el.move(delta);
            else if ("translate" in el && typeof el.translate === "function") el.translate(delta);
            else if ("translateBy" in el && typeof el.translateBy === "function") el.translateBy(delta);
            else if ("position" in el && typeof el.position === "object") el.position = delta.add(el.position as Coordinate);
            else return Propagation.propagate;
            return Propagation.stopPropagation;
        } catch (e) {return Propagation.stopPropagation}
    }

    /**
     * @description Whether an object can be selected: its `selectable` if set, and otherwise its `modifiable` (see
     * {@link hasTrait}).
     * @param {Node} el - The object pressed.
     * @param {GradumEvent} [e] - The press, to leave the object alone when it began on a part of it that prevents
     * modification.
     * @param {object} [carrier] - The element carrying the tool, whose own parts never prevent it.
     * @returns {boolean} Whether pressing it selects it.
     */
    public static isSelectable(el: Node, e?: GradumEvent, carrier?: object): boolean {
        return hasTrait(el, MetadataKey.selectable, e, carrier);
    }

    /**
     * @description Whether an object can be moved by a drag: it has to be movable (see {@link hasTrait}), and the
     * press must not have begun on a part of it that prevents modification, or, if {@link textEntryHoldsDrags}, in
     * a text field.
     * @param {GradumEvent} e - The drag.
     * @param {Node} el - The object the tool is applied to.
     * @returns {boolean} Whether the drag moves it.
     */
    public isMovable(e: GradumEvent, el: Node): boolean {
        if (!hasTrait(el, MetadataKey.movable, e, this.element)) return false;
        if (!this.textEntryHoldsDrags) return true;
        //The parts of the object the drag began on, as the event was dispatched over them.
        const path = e.dispatchPath ?? [];
        return !path.slice(0, Math.max(path.indexOf(el), 0)).some(node => isTextEntry(node));
    }

    /**
     * @protected
     * @description The movement of a drag, in the {@link space}.
     * @param {GradumDragEvent} e - The drag.
     * @returns {Point} How far to move the object.
     */
    protected deltaOf(e: GradumDragEvent): Point {
        return this.space === Space.screen ? e.deltaPosition : e.scaledDeltaPosition;
    }
}

export {SelectTool};
