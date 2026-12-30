import * as _gradum_kit_core from '@gradum-kit/core';
import { GradumEvent, Axis, GradumView, GradumModel, GradumEmitter, GradumTool, Color, Propagation, GradumDragEvent, GradumOperator, Delegate, Point, GradumMovable, CloneElementOptions, GradumInteractor, GradumContextManager, Anchor, Space, ToolBehaviorOptions, GradumElement } from '@gradum-kit/core';

/**
 * @callback GroupRepeatCheck
 * @description A check run before the {@link GroupInteractor} repeats an action on the other selected objects.
 * @param {GradumEvent} e - The event acted with.
 * @param {string} toolName - The tool the action is made with.
 * @param {Node} original - The selected object the action was made on.
 * @returns {boolean | void} `false` to keep the action to that object alone. Anything else lets it be repeated.
 */
type GroupRepeatCheck = (e: GradumEvent, toolName: string, original: Node) => boolean | void;
/**
 * @type {SelectionBoxPlacement}
 * @description Where a {@link SelectionBox} sits, and the space it measures its target in:
 * - `"screen"`: in the page's body, over the target as it appears on the screen. It works wherever the target
 *   is, but has to follow it when anything pans or zooms it;
 * - `"beside"`: in the target's own parent, measured in the scaled space (see `GradumEvent.scaledPosition`).
 *   Whatever pans or zooms the parent carries the box along, so this suits a canvas whose objects are placed in
 *   its scaled space;
 * - `"inside"`: in the target itself, covering it. The box takes on the target's own transform and layout, so
 *   it suits targets placed by their container rather than by a position, such as a strip in a timeline. The
 *   target has to be positioned (not `static`) for the box to cover it.
 */
type SelectionBoxPlacement = "screen" | "beside" | "inside";
declare module "@gradum-kit/core" {
    interface MetadataKeys {
        /**
         * @description Whether, and which way, the resize tool and the selection box's resize grips apply: `true`
         * (or `Axis.both`) for every way, `Axis.horizontal` (or `"horizontal"`) or `Axis.vertical` for that axis only,
         * `false` (or `Axis.none`) for none. An object resizing along one axis gets no corner grips, and the resize
         * tool keeps to its axis. When missing, the object's `modifiable` answers: see {@link resizeAxis}.
         */
        resizable: string;
        /**
         * @description Whether the rotate tool and the selection box's rotate grips apply. When missing, the
         * object's `modifiable` answers: see {@link hasTrait}.
         */
        rotatable: string;
        /** @description Whether the delete tool applies. When missing, the object's `modifiable` answers. */
        deletable: string;
        /** @description Whether the select tool moves the object. When missing, the object's `modifiable` answers. */
        movable: string;
        /** @description Whether the bucket tool paints the object. When missing, the object's `modifiable` answers. */
        paintable: string;
        /**
         * @description Which edge grips the selection box shows: `true` (or `Axis.both`) for all four,
         * `Axis.horizontal` (or `"horizontal"`) for the left and right ones, `Axis.vertical` for the top and bottom ones,
         * `false` for none. They show only along the axis the object can be resized in (see {@link resizeAxis}). When
         * missing, an object resizing along one axis has that axis's edge grips, and any other has none.
         */
        edgeResizable: string;
        /**
         * @description Set on a part of an object, such as a slider in a card, whether a press that starts on it
         * belongs to it: the tools then leave the object around it alone, neither selecting, moving, resizing,
         * turning, painting nor deleting it. Tools carried by the part itself still apply, such as the selection
         * box's grips. Read as `false` when missing. The selection box sets it on itself. See {@link hasTrait}.
         */
        preventModification: string;
        /** @description Whether selecting the object shows a selection box. Read as `true` when missing. */
        selectionBox: string;
    }
}

/**
 * @function isModificationPrevented
 * @description Whether a press began on a part of the object marked `preventModification` (see
 * {@link MetadataKey}), such as a slider in a card or the {@link SelectionBox}, which keeps the tools from changing
 * the object. A press on the element carrying the tool, or inside it, belongs to that tool, so the selection box's
 * grips still resize the object around them.
 * @param {GradumEvent} e - The press, or an event of the gesture it began.
 * @param {object} el - The object the tool is applied to.
 * @param {object} [carrier] - The element carrying the tool in use. A tool gives its `element`.
 * @returns {boolean} Whether the tool should leave the object alone.
 */
declare function isModificationPrevented(e: GradumEvent, el: object, carrier?: object): boolean;
/**
 * @function hasTrait
 * @description Whether an object allows what a tool does to it, from its metadata: the trait's own key when it is
 * set, such as `deletable`, and otherwise its `modifiable`. So `modifiable` allows every change at once, and each
 * trait can take one back, or grant one to an object that is not modifiable. Read reactively: an effect reading it
 * follows both keys. Keys are named in {@link MetadataKey}.
 *
 * Given the event, it is also `false` when the press began on a part of the object that prevents modification
 * (see {@link isModificationPrevented}).
 * @param {object} el - The object a tool is applied to.
 * @param {string} key - The trait's key, such as `MetadataKey.resizable`.
 * @param {GradumEvent} [e] - The event the tool is applied with.
 * @param {object} [carrier] - The element carrying the tool in use, whose own parts never prevent it.
 * @returns {boolean} Whether the object allows it.
 *
 * @example
 * ```ts
 * gradum(card).metadata.set(true, MetadataKey.modifiable);
 * gradum(card).metadata.set(false, MetadataKey.deletable);
 * hasTrait(card, MetadataKey.resizable); // true
 * hasTrait(card, MetadataKey.deletable); // false
 * ```
 */
declare function hasTrait(el: object, key: string, e?: GradumEvent, carrier?: object): boolean;
/**
 * @function resizeAxis
 * @description Which way an object can be resized, from its `resizable` (see {@link MetadataKey}): `Axis.horizontal`
 * or `Axis.vertical` for an object that resizes along that axis only, such as a clip in a timeline, `Axis.both` for
 * `true`, and `Axis.none` when it cannot be resized, as {@link hasTrait} answers. The {@link ResizeTool} and the
 * {@link SelectionBox}'s grips both read it. Read reactively.
 * @param {object} el - The object.
 * @param {GradumEvent} [e] - The event a tool is applied with, as {@link hasTrait} takes it.
 * @param {object} [carrier] - The element carrying the tool in use, as {@link hasTrait} takes it.
 * @returns {Axis} The axis the object resizes along.
 *
 * @example
 * ```ts
 * gradum(clip).metadata.set(Axis.horizontal, MetadataKey.resizable);
 * resizeAxis(clip); // Axis.horizontal
 * ```
 */
declare function resizeAxis(el: object, e?: GradumEvent, carrier?: object): Axis;

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Bucket tool. Paints the color it holds onto any target with a `color` that is `paintable`, or
 * failing that `modifiable` (see {@link hasTrait}). Clicking an element
 * that carries it opens a color picker, which sets that color.
 */
declare class BucketTool<ElementType extends object = object, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    toolName: string;
    /**
     * @description The color the bucket paints with. Shared by every element carrying the bucket.
     */
    color: Color;
    /**
     * @description The hidden color input the picker opens from, placed in the element carrying the tool. Its
     * defaults are never prevented, so the picker opens inside a container that prevents them.
     */
    protected colorInput: HTMLInputElement;
    /**
     * @description Whether clicking the element that carries the tool opens the color picker. Defaults to true.
     */
    openPickerOnClick: boolean;
    click(e: GradumEvent, el: Element): Propagation.propagate | Propagation.stopPropagation;
    /**
     * @description Whether the tool may paint an object: its `paintable` if set, and otherwise its `modifiable`
     * (see {@link hasTrait}).
     * @param {object} el - The object the tool is applied to.
     * @param {GradumEvent} [e] - The event the tool is applied with, to leave the object alone when the press began
     * on a part of it that prevents modification.
     * @param {object} [carrier] - The element carrying the tool, whose own parts never prevent it.
     * @returns {boolean} Whether the tool applies.
     */
    static isPaintable(el: object, e?: GradumEvent, carrier?: object): boolean;
    protected setupUIElements(): void;
    protected setupUILayout(): void;
    protected setupUIListeners(): void;
    /**
     * @description Open the color picker, if {@link openPickerOnClick} allows it.
     */
    protected openPicker: () => void;
    private updateBorderColor;
    detach(): void;
}

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Delete tool. Clicking a target that is `deletable`, or failing that `modifiable` (see
 * {@link hasTrait}), calls its `delete(position)`. Dragging across one
 * calls `startDeleteAt(position)` when the drag begins, `deleteAt(position)` as it moves, and
 * `endDeleteAt(position)` when it ends. A target only needs the methods for the gestures it supports.
 */
declare class DeleteTool<ElementType extends object = object, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    toolName: string;
    activeClasses: string;
    radius: number;
    click(e: GradumEvent, el: object): Propagation.propagate | Propagation.stopPropagation;
    dragStart(e: GradumEvent, el: object): Propagation.propagate | Propagation.stopPropagation;
    drag(e: GradumDragEvent, el: object): Propagation.propagate | Propagation.stopPropagation;
    dragEnd(e: GradumDragEvent, el: object): Propagation.propagate | Propagation.stopPropagation;
    /**
     * @description Whether the tool may delete an object: its `deletable` if set, and otherwise its `modifiable`
     * (see {@link hasTrait}).
     * @param {object} el - The object the tool is applied to.
     * @param {GradumEvent} [e] - The event the tool is applied with, to leave the object alone when the press began
     * on a part of it that prevents modification.
     * @param {object} [carrier] - The element carrying the tool, whose own parts never prevent it.
     * @returns {boolean} Whether the tool applies.
     */
    static isDeletable(el: object, e?: GradumEvent, carrier?: object): boolean;
}

/**
 * @template {Element} [ElementType=Element] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Something carried by a {@link DragAndDrop} can be dropped on its element, which need not hold
 * anything: a tab, a bin, a back button. What dropping does is up to {@link drop}, the one method to write. By
 * default it takes whatever is carried; {@link accepts} narrows that, and {@link dragOver} and {@link dragLeave} show
 * where it would land.
 *
 * {@link DragAndDropOperator} is the drop target of a container, whose objects can also be picked up, and which puts
 * what is dropped among them.
 *
 * @example
 * ```ts
 * class BinDropTarget extends DropTargetOperator {
 *     public drop(object: Node) {
 *         server.trash((object as ProjectEntry).projectId);
 *     }
 * }
 * GradumButton.create({icon: "trash", operators: BinDropTarget});
 * ```
 */
declare class DropTargetOperator<ElementType extends Element = Element, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumOperator<ElementType, ViewType, ModelType, EmitterType> {
    keyName: string;
    /**
     * @description Whether it takes an object carried from a container. By default, anything but a container that
     * holds it.
     * @param {Node} object - The object carried.
     * @param {DragAndDropOperator} from - The container it was picked up from.
     */
    accepts(object: Node, from: DragAndDropOperator<any>): boolean;
    /** @description An object it {@link accepts} is carried over it. Called on every move. Nothing by default. */
    dragOver(object: Node, e: GradumDragEvent): void;
    /** @description The object carried over it went elsewhere, or was dropped elsewhere. Nothing by default. */
    dragLeave(object: Node): void;
    /**
     * @description An object it accepts was released over it. Nothing by default. Whatever {@link dragOver} showed is
     * this method's to clear.
     * @param {Node} object - The object dropped.
     * @param {GradumDragEvent} e - The release.
     * @param {DragAndDropOperator} from - The container it was picked up from.
     */
    drop(object: Node, e: GradumDragEvent, from: DragAndDropOperator<any>): void;
}

/**
 * @description One drag-and-drop gesture, from picking an object up to letting it go. A copy follows the pointer,
 * the drop target under it (see {@link DropTargetOperator}) is told while it would take the object, and gets it when it is let go there. The object
 * stays where it is until then.
 *
 * While a drop target would take it, the object carries {@link pendingClass}, so its own container can hide it
 * and make room for the preview of where it would land.
 *
 * Escape, or {@link cancel}, puts it down without dropping it.
 *
 * Started during a press, it takes the rest of the press from the event manager (see
 * {@link GradumEventManager.claimPress}), so it follows the pointer however the page changes under it: the object
 * can leave the page, as when the list it came from is filled again, and is still dropped where it is let go.
 */
declare class DragAndDrop {
    /**
     * @static
     * @readonly
     * @description Fired on every move of every drag and drop, once its target is updated, for things that react to
     * what is carried over them without being a drop target, such as {@link SpringLoadedInteractor}.
     */
    static readonly onMove: Delegate<(session: DragAndDrop, e: GradumDragEvent) => void>;
    /**
     * @static
     * @readonly
     * @description Fired when a drag and drop is over, dropped or cancelled.
     */
    static readonly onFinish: Delegate<(session: DragAndDrop) => void>;
    /**
     * @static
     * @function elementAt
     * @description The topmost element under a point, in viewport coordinates, seeing through feedforward copies, so
     * the copy under the pointer never hides what it is over.
     * @param {Point} position - The point.
     * @returns {Element} The element, if any.
     */
    static elementAt(position: Point): Element;
    /** @description Class on the object while a drop target would take it. */
    pendingClass: string;
    readonly object: Node;
    readonly copy: GradumMovable;
    readonly from: DragAndDropOperator<any>;
    /** @description The drop target that would take the object if it were let go now, if any. */
    target: DropTargetOperator<any>;
    /** @description Whether the gesture is over, dropped or cancelled. Moves and releases after it do nothing. */
    get finished(): boolean;
    private _finished;
    private readonly cancelOnEscape;
    private readonly start;
    private last;
    constructor(object: Node, from: DragAndDropOperator<any>, e: GradumDragEvent);
    private eventAt;
    move(e: GradumDragEvent): void;
    /**
     * @description The drop target the object would land on at a point, in viewport coordinates: the innermost one
     * under it, a container or not, whether or not it takes the object. Feedforward copies are seen through, so the
     * copy under the pointer never hides what it is over. Override, in a subclass that a container's
     * {@link DragAndDropOperator.startDrag} returns, to find targets some other way.
     * @param {Point} position - The point.
     * @returns {DropTargetOperator} The drop target, if any.
     */
    targetAt(position: Point): DropTargetOperator<any>;
    /** @description Let go: the drop target under the pointer gets the object, if it takes it. */
    end(e: GradumDragEvent): void;
    /**
     * @description Put the object down without dropping it: it stays where it was, the copy goes, and the drop target
     * it was over is told it left. The rest of the gesture then moves and drops nothing. What Escape does.
     */
    cancel(): void;
    private finish;
}

/**
 * @template {Element} [ElementType=Element] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @extends DropTargetOperator
 * @description Lets objects be dragged out of a container and dropped into one. Attach it to the container: its
 * objects can then be carried away with the select tool, and objects carried over it can be dropped in. Something
 * that only takes what is dropped on it, and holds nothing, is a {@link DropTargetOperator}.
 *
 * Which objects it takes is up to {@link accepts}. By default, its own, and those of containers in the same
 * {@link group}, so that nothing has to be said about the objects themselves.
 *
 * Each step is a method to override, in a subclass: whether an object can be picked up ({@link canDrag}), what
 * follows the pointer ({@link createCopy}), what shows while one is carried over ({@link dragOver},
 * {@link dragLeave}), and what dropping does ({@link drop}). A subclass keeps the key `"dragAndDrop"`, so it
 * replaces the one a component has by default.
 */
declare class DragAndDropOperator<ElementType extends Element = Element, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends DropTargetOperator<ElementType, ViewType, ModelType, EmitterType> {
    keyName: string;
    /** @description How the carried copy is cloned: without the object's tools, so it activates nothing, and
     * with the nodes its fields hold, such as a button's icon, so it looks the same. */
    cloneOptions: CloneElementOptions;
    private heldGroup;
    /**
     * @description Containers in the same group exchange objects. Without a group, a container only takes back
     * its own objects. Kept on the container as `dragGroup`, so a component can declare it as one of its fields.
     * Assigned before the operator is attached, it is kept, and written onto the container when it initializes.
     */
    get group(): string;
    set group(value: string);
    initialize(): void;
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
     * @description What follows the pointer while one of its objects is carried. By default, a copy of it. The drag
     * removes it once dropped or cancelled, so it should not remove itself when the press ends: the drag ends the
     * press for the rest of the page as it starts.
     */
    createCopy(object: Node, e: GradumDragEvent): GradumMovable;
    /**
     * @description An object it accepts was released over it. By default, added at the end of its objects.
     * Whatever {@link dragOver} showed is this method's to clear.
     */
    drop(object: Node, e: GradumDragEvent, from: DragAndDropOperator<any>): void;
}

/**
 * @template {Element} [ElementType=Element] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Holding something carried by a {@link DragAndDrop} over the element, for {@link delay}, stands in for
 * pressing it: a tab opens its page, a back button goes back, and the drag goes on, so what is carried can be dropped
 * on the page it opened. Attach it to what should open this way; no component has it by default. The element need not
 * be a container, nor take what is carried.
 *
 * While it waits, the element carries {@link pendingClass}, so the wait can be shown. It presses once per stay: to
 * press again, the carried object leaves and comes back.
 */
declare class SpringLoadedInteractor<ElementType extends Element = Element, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumInteractor<ElementType, ViewType, ModelType, EmitterType> {
    keyName: string;
    /** @description How long something is held over the element before it is pressed, in milliseconds. Defaults to 700. */
    delay: number;
    /** @description Class on the element while something is held over it, until it is pressed. */
    pendingClass: string;
    private timer;
    private lastMove;
    private pressedFor;
    private readonly followMove;
    private readonly reset;
    protected setupUIListeners(): void;
    /**
     * @description What holding something over the element does once {@link delay} is up. By default, runs the click
     * listeners of the element itself, as a click on it would, under the current tool.
     * @param {GradumDragEvent} e - The last move over the element.
     */
    press(e: GradumDragEvent): void;
    detach(): void;
}

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Repeats what the user does to one selected object on the others, unless one of its
 * {@link canRepeat} checks says no.
 */
declare class GroupInteractor<ElementType extends object = object, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumInteractor<ElementType, ViewType, ModelType, EmitterType> {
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
    /**
     * @description The tools whose clicks change the selection, which are therefore kept to the object clicked:
     * see {@link skipSelectionClicks}. Add the name of a select tool of your own. Defaults to `["select"]`.
     */
    selectionToolNames: string[];
    /**
     * @description The check {@link canRepeat} starts with: a press or click with one of the
     * {@link selectionToolNames} changes the selection, so it only concerns the object clicked.
     */
    readonly skipSelectionClicks: GroupRepeatCheck;
    /**
     * @description Checks run before an action is repeated on the other selected objects. If any returns
     * `false`, the action stays with the object it was made on. Holds {@link skipSelectionClicks} to begin with.
     *
     * @example
     * ```ts
     * const group = gradum(canvas).getInteractor("group") as GroupInteractor;
     * //Deleting stays with the object deleted.
     * group.canRepeat.add((e, toolName) => toolName !== "delete");
     * //Selection clicks are repeated after all.
     * group.canRepeat.remove(group.skipSelectionClicks);
     * ```
     */
    readonly canRepeat: Delegate<GroupRepeatCheck>;
    accessor target: Node;
    get context(): GradumContextManager;
    initialize(): void;
    protected interact(e: GradumEvent): void;
    protected parentClassOf(object: object): Function;
    protected findAction(e: GradumEvent): {
        original?: Node;
        toolName?: string;
    };
}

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
declare class ResizeTool<ElementType extends object = object, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    toolName: string;
    activeClasses: string;
    /**
     * @description The point of the target held still while it is resized. Each element carrying the tool has its
     * own.
     */
    anchor: Anchor | Point;
    /**
     * @description Which way the tool may change its target, such as only its height for a grip on the top or
     * bottom edge. `Axis.none` keeps it from resizing at all. Defaults to `Axis.both`. Each element carrying the
     * tool has its own.
     */
    axis: Axis;
    /**
     * @description The space of the deltas and positions handed to the target: `Space.scaled` (the default) or
     * `Space.screen`. See {@link Space}. Each element carrying the tool has its own.
     */
    space: Space;
    /**
     * @description Whether the tool may resize an object: its `resizable` if set, and otherwise its `modifiable`
     * (see {@link resizeAxis}).
     * @param {Node} el - The object the tool is applied to.
     * @param {GradumEvent} [e] - The event the tool is applied with, to leave the object alone when the press began
     * on a part of it that prevents modification, other than the element carrying this tool.
     * @returns {boolean} Whether the tool applies.
     */
    canResize(el: Node, e?: GradumEvent): boolean;
    /**
     * @description The change a drag makes to the target's size, kept to the tool's {@link axis} and to the
     * target's own.
     * @param {Point} delta - How far the pointer moved.
     * @param {Axis} [targetAxis=Axis.both] - The way the target can be resized, as {@link resizeAxis} gives it.
     * @returns {Point} The part of it that applies.
     */
    restrict(delta: Point, targetAxis?: Axis): Point;
    /**
     * @protected
     * @description Where the pointer is, in the tool's {@link space}.
     * @param {GradumEvent} e - The event.
     * @returns {Point} The pointer's position.
     */
    protected positionOf(e: GradumEvent): Point;
    dragStart(e: GradumEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    drag(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    dragEnd(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
}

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
declare class RotateTool<ElementType extends object = object, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    toolName: string;
    activeClasses: string;
    /**
     * @description The point of the target held still while it is turned. Each element carrying the tool has its
     * own.
     */
    anchor: Anchor | Point;
    /**
     * @description The space of the deltas and positions handed to the target: `Space.scaled` (the default) or
     * `Space.screen`. See {@link Space}. Each element carrying the tool has its own.
     */
    space: Space;
    /**
     * @description Whether the tool may turn an object: its `rotatable` if set, and otherwise its `modifiable`
     * (see {@link hasTrait}).
     * @param {Node} el - The object the tool is applied to.
     * @param {GradumEvent} [e] - The event the tool is applied with, to leave the object alone when the press began
     * on a part of it that prevents modification.
     * @param {object} [carrier] - The element carrying the tool, whose own parts never prevent it.
     * @returns {boolean} Whether the tool applies.
     */
    static isRotatable(el: Node, e?: GradumEvent, carrier?: object): boolean;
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
    /**
     * @protected
     * @description Where the pointer is, in the tool's {@link space}.
     * @param {GradumEvent} e - The event.
     * @returns {Point} The pointer's position.
     */
    protected positionOf(e: GradumEvent): Point;
    /**
     * @protected
     * @description Where the pointer is, in the tool's {@link space}.
     * @param {GradumDragEvent} e - The event.
     * @returns {Point} The pointer's delta position.
     */
    protected deltaOf(e: GradumDragEvent): Point;
}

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
declare class SelectTool<ElementType extends object = object, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    toolName: string;
    activeClasses: string;
    /**
     * @description The space of the deltas handed to the objects moved: `Space.scaled` (the default) or
     * `Space.screen`. See {@link Space}.
     */
    space: Space;
    /** @description Whether a drag that starts in a text field leaves the object around it still. Defaults to true. */
    textEntryHoldsDrags: boolean;
    /** @description The drag-and-drop under way, if any. */
    protected dragSession: DragAndDrop;
    /** @description Whether the press under way began on the only object selected. */
    protected pressedTheSelection: boolean;
    clickStart(e: GradumEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    click(e: GradumEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    dragStart(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    dragEnd(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    drag(e: GradumDragEvent, el: Node): Propagation.propagate | Propagation.stopPropagation;
    /**
     * @description Whether an object can be selected: its `selectable` if set, and otherwise its `modifiable` (see
     * {@link hasTrait}).
     * @param {Node} el - The object pressed.
     * @param {GradumEvent} [e] - The press, to leave the object alone when it began on a part of it that prevents
     * modification.
     * @param {object} [carrier] - The element carrying the tool, whose own parts never prevent it.
     * @returns {boolean} Whether pressing it selects it.
     */
    static isSelectable(el: Node, e?: GradumEvent, carrier?: object): boolean;
    /**
     * @description Whether an object can be moved by a drag: it has to be movable (see {@link hasTrait}), and the
     * press must not have begun on a part of it that prevents modification, or, if {@link textEntryHoldsDrags}, in
     * a text field.
     * @param {GradumEvent} e - The drag.
     * @param {Node} el - The object the tool is applied to.
     * @returns {boolean} Whether the drag moves it.
     */
    isMovable(e: GradumEvent, el: Node): boolean;
    /**
     * @protected
     * @description The movement of a drag, in the {@link space}.
     * @param {GradumDragEvent} e - The drag.
     * @returns {Point} How far to move the object.
     */
    protected deltaOf(e: GradumDragEvent): Point;
}

/**
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its view.
 * @template {object} [DataType=object] - The type of its data.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter<any>] - The type of its emitter.
 * @description A grip on a {@link SelectionBox}: placed on one of its corners or edges, it applies the tool it
 * carries to the box's target. It carries its {@link anchor} as a class, such as `anchor-top-left` or
 * `anchor-center-right`, so a stylesheet can address one grip.
 */
declare class SelectionBoxHandle<ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter<any>> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    /** @description Where on the box the handle sits. Also given to the handle as an `anchor-*` class. */
    anchor: Anchor;
    /** @description Whether the handle sits next to its corner, outside the box, rather than centered on it. */
    outside: boolean;
    private updateAnchor;
    private anchorClass;
    private updateAnchorClass;
    retarget(target: Node): void;
}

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
declare class SelectionBox<ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter<any>> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    /** @description The grips that resize the target, one per corner. */
    resizeHandles: SelectionBoxHandle[];
    /** @description The grips that rotate the target, one beside each corner. */
    rotateHandles: SelectionBoxHandle[];
    /** @description The grips that resize the target along one axis, one on the middle of each edge. */
    edgeHandles: SelectionBoxHandle[];
    /**
     * @description The object the box frames, if any. The box follows the one it is given by {@link retarget}, and
     * stops when it is {@link clear}ed.
     */
    target: Node;
    /**
     * @description Where the box sits, and the space it measures its target in: see {@link SelectionBoxPlacement}.
     * Defaults to `"screen"`. Changing it moves a box that has a target.
     */
    placement: SelectionBoxPlacement;
    /**
     * @description The box's z-index, or a function giving it from the target. Without one, the stylesheet's
     * applies, which is 10. Placed `"beside"` its target, the box shares the target's stacking context, so it has
     * to out-rank whatever raises the target, such as being pressed: a function reading the same state keeps it
     * above. A function that reads signals is called again when they change.
     */
    zIndex: number | ((target: Node) => number);
    initialize(): void;
    /**
     * @description Stop following the target. The box stays where it is until it is given another.
     */
    clear(): void;
    protected setupUIElements(): void;
    protected setupUILayout(): void;
    protected createResizeGrip(anchor: Anchor, classes: string | string[], axis?: Axis): SelectionBoxHandle<any, any, any, any> & GradumElement<GradumView<any, any, GradumEmitter<GradumModel<any, any, any, any, any>, _gradum_kit_core.KeyType>>, object, GradumModel<any, any, any, any, any>, GradumEmitter<any, _gradum_kit_core.KeyType>>;
    /**
     * @description Frame another object, or none. The box moves to where {@link placement} puts it for that
     * object, and follows it until the next call or {@link clear}.
     * @param {Node} target - The object to frame. `undefined` hides the box.
     */
    retarget(target: Node): void;
    /** @description All its grips. */
    get handles(): SelectionBoxHandle[];
    protected updateHandles(): void;
    protected updatePosition(): void;
    /**
     * @protected
     * @description The grips that apply to a target, from what its metadata says it supports (see
     * {@link MetadataKey}). Read reactively: the grips follow the target's metadata as it changes. Override it
     * to decide from something else, such as the target's own properties.
     * @param {Node} target - The object framed.
     * @returns {SelectionBoxHandle[]} The grips to show. The others are marked `unavailable`.
     */
    protected supportedHandles(target: Node): SelectionBoxHandle[];
    /**
     * @protected
     * @description The node the box goes in, for a target and a placement. Override it to put the box
     * somewhere else, such as an overlay layer of the application's own. Read reactively: the box moves when a
     * signal read here changes.
     * @param {Node} target - The object framed.
     * @param {SelectionBoxPlacement} placement - The box's {@link placement}.
     * @returns {Node} The node to add the box to, or `undefined` to leave it where it is.
     */
    protected hostFor(target: Node, placement: SelectionBoxPlacement): Node;
    /**
     * @protected
     * @description The styles that lay the box over its target, for a placement. Read reactively: the box
     * follows any signal read here, such as the target's position.
     * @param {Node} target - The object framed.
     * @param {SelectionBoxPlacement} placement - The box's {@link placement}.
     * @returns {Record<string, string>} The box's `transform`, `width` and `height`, or `undefined` while the
     * target cannot be measured, which leaves them as they are.
     */
    protected measure(target: Node, placement: SelectionBoxPlacement): Record<string, string>;
}

/**
 * @template {Element} [ElementType=Element] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Shows a {@link SelectionBox} around its element for as long as the element is selected.
 */
declare class SelectionBoxOperator<ElementType extends Element = Element, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumOperator<ElementType, ViewType, ModelType, EmitterType> {
    keyName: string;
    /**
     * @description The class of box to show, such as a subclass of {@link SelectionBox}. Read when the box is
     * first needed. Any subclass is accepted, whatever its type parameters.
     */
    boxType: {
        prototype: SelectionBox<any, any, any, any>;
        create: typeof SelectionBox.create;
    };
    /**
     * @description Properties given to the box when it is created, such as its `placement` or `zIndex`.
     */
    boxProperties: Partial<Pick<SelectionBox, "placement" | "zIndex">> & Record<string, any>;
    /** @description The box, once the element has been selected. */
    box: SelectionBox;
    protected readonly updateBox: (selected: boolean) => void;
    protected setupChangedCallbacks(): void;
    detach(): void;
}

export { BucketTool, DeleteTool, DragAndDrop, DragAndDropOperator, DropTargetOperator, GroupInteractor, ResizeTool, RotateTool, SelectTool, SelectionBox, SelectionBoxHandle, SelectionBoxOperator, SpringLoadedInteractor, hasTrait, isModificationPrevented, resizeAxis };
export type { GroupRepeatCheck, SelectionBoxPlacement };
