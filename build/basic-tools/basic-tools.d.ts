import { GradumTool, Color, GradumEvent, Propagation, GradumDragEvent, GradumMovable, GradumOperator, CloneElementOptions, Point, GradumInteractor, GradumContextManager, Anchor, ToolBehaviorOptions, GradumElement } from '@gradum-kit/core';

declare class BucketTool extends GradumTool {
    toolName: string;
    color: Color;
    private colorInput;
    openPickerOnClick: boolean;
    click(e: GradumEvent, el: Element): Propagation;
    protected setupUIElements(): void;
    protected setupUILayout(): void;
    protected setupUIListeners(): void;
    private openPicker;
    private updateBorderColor;
    detach(): void;
}

/**
 * @description Delete tool. Clicking a `"modifiable"` target calls its `delete(position)`. Dragging across one
 * calls `startDeleteAt(position)` when the drag begins, `deleteAt(position)` as it moves, and
 * `endDeleteAt(position)` when it ends. A target only needs the methods for the gestures it supports.
 */
declare class DeleteTool extends GradumTool {
    toolName: string;
    activeClasses: string;
    radius: number;
    click(e: GradumEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    dragStart(e: GradumEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    drag(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    dragEnd(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
}

/**
 * @description One drag-and-drop gesture, from picking an object up to letting it go. A copy follows the pointer,
 * the container under it is told while it would take the object, and gets it when it is let go there. The object
 * stays where it is until then.
 *
 * While a container would take it, the object carries {@link pendingClass}, so its own container can hide it
 * and make room for the preview of where it would land.
 */
declare class DragAndDrop {
    /** @description Class on the object while a container would take it. */
    pendingClass: string;
    readonly object: Node;
    readonly copy: GradumMovable;
    readonly from: DragAndDropOperator<any>;
    /** @description The container that would take the object if it were let go now, if any. */
    target: DragAndDropOperator<any>;
    constructor(object: Node, from: DragAndDropOperator<any>, e: GradumDragEvent);
    move(e: GradumDragEvent): void;
    /** @description Let go: the container under the pointer gets the object, if it takes it. */
    end(e: GradumDragEvent): void;
}

/**
 * @description Lets objects be dragged out of a container and dropped into one. Attach it to the container: its
 * objects can then be carried away with the select tool, and objects carried over it can be dropped in.
 *
 * Which objects it takes is up to {@link accepts}. By default, its own, and those of containers in the same
 * {@link group}, so that nothing has to be said about the objects themselves.
 *
 * Each step is a method to override, in a subclass: whether an object can be picked up ({@link canDrag}), what
 * follows the pointer ({@link createCopy}), what shows while one is carried over ({@link dragOver},
 * {@link dragLeave}), and what dropping does ({@link drop}). A subclass keeps the key `"dragAndDrop"`, so it
 * replaces the one a component has by default.
 */
declare class DragAndDropOperator<ElementType extends Element = Element> extends GradumOperator<ElementType> {
    keyName: string;
    /** @description How the carried copy is cloned: without the object's tools, so it activates nothing, and
     * with the nodes its fields hold, such as a button's icon, so it looks the same. */
    cloneOptions: CloneElementOptions;
    /**
     * @description Containers in the same group exchange objects. Without a group, a container only takes back
     * its own objects. Kept on the container as `dragGroup`, so a component can declare it as one of its fields.
     */
    get group(): string;
    set group(value: string);
    /** @description The node its objects are in, and are dropped into. The element's child handler. */
    get container(): Node;
    /** @description Whether an object can be picked up from this container. By default, any of its objects. */
    canDrag(object: Node): boolean;
    /**
     * @description Whether this container takes an object carried from another, or from itself. By default,
     * from itself or from a container in the same {@link group}, and never a container that holds this one.
     * @param {Node} object - The object carried.
     * @param {DragAndDropOperator} from - The container it was picked up from.
     */
    accepts(object: Node, from: DragAndDropOperator<any>): boolean;
    /** @description Start carrying one of this container's objects. Override to carry it some other way. */
    startDrag(object: Node, e: GradumDragEvent): DragAndDrop;
    /**
     * @description Where one of its objects would be dropped: the innermost container under a point, in viewport
     * coordinates. Feedforward copies are seen through, so the copy under the pointer never hides what it is over.
     */
    containerAt(position: Point): DragAndDropOperator<any>;
    /** @description What follows the pointer while one of its objects is carried. By default, a copy of it. */
    createCopy(object: Node, e: GradumDragEvent): GradumMovable;
    /** @description An object it {@link accepts} is carried over it. Called on every move. Nothing by default. */
    dragOver(object: Node, e: GradumDragEvent): void;
    /** @description The object carried over it went elsewhere, or was dropped elsewhere. Nothing by default. */
    dragLeave(object: Node): void;
    /**
     * @description An object it accepts was released over it. By default, added at the end of its objects.
     * Whatever {@link dragOver} showed is this method's to clear.
     */
    drop(object: Node, e: GradumDragEvent, from: DragAndDropOperator<any>): void;
}

declare class GroupInteractor extends GradumInteractor {
    keyName: string;
    /**
     * @description Whether an action is repeated on selected objects at other levels than the one acted on (see
     * `GradumContextManager.getLevel`). Turned off, dragging a card leaves a selected clip inside it where it is,
     * rather than carrying it along inside a thing that already moves. Defaults to `false`.
     */
    acrossLevels: boolean;
    /**
     * @description Whether an action is repeated on selected objects whose level parent (see
     * `GradumContextManager.getLevelParent`) is of another class than that of the one acted on. Turned off,
     * dragging a clip in a card leaves a selected clip in a track where it is. Defaults to `true`.
     */
    acrossParents: boolean;
    accessor target: Node;
    get context(): GradumContextManager;
    protected interact(e: GradumEvent): void;
    protected parentClassOf(object: object): Function;
    protected findAction(e: GradumEvent): {
        original?: Node;
        toolName?: string;
    };
}

/**
 * @description Resize tool. Applies to any `"modifiable"` target that has a `resize(delta, anchor, keepRatio)`
 * method, or else a `size` it can add the drag's movement to.
 *
 * A target that needs to know when a drag begins or ends can also have `startResize(position)` and
 * `endResize(position)`.
 */
declare class ResizeTool extends GradumTool {
    toolName: string;
    activeClasses: string;
    anchor: Anchor | Point;
    dragStart(e: GradumEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    drag(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    dragEnd(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
}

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
declare class RotateTool extends GradumTool {
    toolName: string;
    activeClasses: string;
    anchor: Anchor | Point;
    dragStart(e: GradumEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    drag(e: GradumDragEvent, el: Node, { originalTarget }: ToolBehaviorOptions): Propagation.propagate | Propagation.stopPropagation;
    dragEnd(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    /**
     * @description Turn a target that only exposes a `rotation`, working the pivot out from its box. Doing
     * here what a target with its own `rotate` does for itself: turn about the anchor, and carry the target
     * round that point when it is not the one the target is positioned from.
     * @param {object} el - The target to turn.
     * @param {number} angle - The angle to turn it by, in radians.
     * @protected
     */
    protected turn(el: any, angle: number): void;
}

declare class SelectTool extends GradumTool {
    toolName: string;
    activeClasses: string;
    /** @description The drag-and-drop under way, if any. */
    protected dragSession: DragAndDrop;
    clickStart(e: GradumEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    click(e: GradumEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    protected isSelectable(el: Node): boolean;
    protected isOnSelectionBox(e: GradumEvent): boolean;
    dragStart(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    dragEnd(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    drag(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
}

declare class SelectionBoxHandle extends GradumElement {
    anchor: Anchor;
    outside: boolean;
    private updateAnchor;
    retarget(target: Node): void;
}

declare class SelectionBox extends GradumElement {
    resizeHandles: SelectionBoxHandle[];
    rotateHandles: SelectionBoxHandle[];
    /** @description The object the box frames, if any. */
    target: Node;
    protected stopTracking: () => void;
    initialize(): void;
    clear(): void;
    protected setupUIElements(): void;
    protected setupUILayout(): void;
    retarget(target: Node): void;
}

declare class SelectionBoxOperator extends GradumOperator<Element> {
    keyName: string;
    protected box: SelectionBox;
    protected readonly updateBox: (selected: boolean) => void;
    protected setupChangedCallbacks(): void;
    detach(): void;
}

export { BucketTool, DeleteTool, DragAndDrop, DragAndDropOperator, GroupInteractor, ResizeTool, RotateTool, SelectTool, SelectionBox, SelectionBoxHandle, SelectionBoxOperator };
