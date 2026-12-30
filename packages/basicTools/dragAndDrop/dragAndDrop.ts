import {Delegate, gradum, GradumDragEvent, GradumEventManager, GradumEventName, GradumMap, GradumMovable, Point} from "@gradum-kit/core";
import type {DragAndDropOperator} from "./dragAndDrop.operator";
import {DropTargetOperator} from "./dropTarget.operator";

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
class DragAndDrop {
    /**
     * @static
     * @readonly
     * @description Fired on every move of every drag and drop, once its target is updated, for things that react to
     * what is carried over them without being a drop target, such as {@link SpringLoadedInteractor}.
     */
    public static readonly onMove = new Delegate<(session: DragAndDrop, e: GradumDragEvent) => void>();

    /**
     * @static
     * @readonly
     * @description Fired when a drag and drop is over, dropped or cancelled.
     */
    public static readonly onFinish = new Delegate<(session: DragAndDrop) => void>();

    /**
     * @static
     * @function elementAt
     * @description The topmost element under a point, in viewport coordinates, seeing through feedforward copies, so
     * the copy under the pointer never hides what it is over.
     * @param {Point} position - The point.
     * @returns {Element} The element, if any.
     */
    public static elementAt(position: Point): Element {
        if (typeof document.elementsFromPoint !== "function") return;
        return document.elementsFromPoint(position.x, position.y).find(hit => !gradum(hit).isFeedforward);
    }

    /** @description Class on the object while a drop target would take it. */
    public pendingClass = "drop-pending";

    public readonly object: Node;
    public readonly copy: GradumMovable;

    public readonly from: DragAndDropOperator<any>;
    /** @description The drop target that would take the object if it were let go now, if any. */
    public target: DropTargetOperator<any>;

    /** @description Whether the gesture is over, dropped or cancelled. Moves and releases after it do nothing. */
    public get finished(): boolean {
        return this._finished;
    }

    private _finished = false;

    //On the window and while capturing, so that Escape puts the object down before anything else hears it, such
    //as a popup that would close too.
    private readonly cancelOnEscape = (e: KeyboardEvent) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        this.cancel();
    };

    //The drag it started from, whose input context the moves followed through the claim are given.
    private readonly start: GradumDragEvent;
    private last: Point;

    public constructor(object: Node, from: DragAndDropOperator<any>, e: GradumDragEvent) {
        this.object = object;
        this.from = from;
        this.start = e;
        this.copy = from.createCopy(object, e);
        window.addEventListener("keydown", this.cancelOnEscape, {capture: true});
        this.move(e);

        const manager = e?.eventManager instanceof GradumEventManager ? e.eventManager : undefined;
        manager?.claimPress(this, {
            onMove: position => this.move(this.eventAt(position, GradumEventName.drag)),
            onRelease: position => this.end(this.eventAt(position, GradumEventName.dragEnd)),
            onCancel: () => this.cancel()
        });
    }

    //A drag event at a position, as the manager would have sent the object, for the moves it now hands over itself.
    private eventAt(position: Point, eventName: string): GradumDragEvent {
        const start = this.start;
        const at = (point: Point) => new GradumMap<number, Point>([[0, point]]);
        const event = new GradumDragEvent({
            eventName, positions: at(position), previousPositions: at(this.last ?? position),
            origins: start.origins, eventManager: start.eventManager, keys: start.eventManager.currentKeys,
            toolName: start.toolName, clickMode: start.clickMode, inputDevice: start.inputDevice,
            authorizeScaling: start.authorizeScaling, scalePosition: start.scalePosition
        } as any);
        this.last = position;
        return event;
    }

    public move(e: GradumDragEvent) {
        if (this._finished) return;
        if (this.copy) this.copy.position = e.position;
        const under = this.targetAt(e.position);
        const target = under?.accepts(this.object, this.from) ? under : undefined;
        if (target !== this.target) this.target?.dragLeave(this.object);
        this.target = target;
        target?.dragOver(this.object, e);
        gradum(this.object).toggleClass(this.pendingClass, !!target);
        DragAndDrop.onMove.fire(this, e);
    }

    /**
     * @description The drop target the object would land on at a point, in viewport coordinates: the innermost one
     * under it, a container or not, whether or not it takes the object. Feedforward copies are seen through, so the
     * copy under the pointer never hides what it is over. Override, in a subclass that a container's
     * {@link DragAndDropOperator.startDrag} returns, to find targets some other way.
     * @param {Point} position - The point.
     * @returns {DropTargetOperator} The drop target, if any.
     */
    public targetAt(position: Point): DropTargetOperator<any> {
        const hit = DragAndDrop.elementAt(position);
        return hit && gradum(hit).closestPiece(DropTargetOperator);
    }

    /** @description Let go: the drop target under the pointer gets the object, if it takes it. */
    public end(e: GradumDragEvent) {
        if (this._finished) return;
        this.move(e);
        this.target?.drop(this.object, e, this.from);
        this.finish();
    }

    /**
     * @description Put the object down without dropping it: it stays where it was, the copy goes, and the drop target
     * it was over is told it left. The rest of the gesture then moves and drops nothing. What Escape does.
     */
    public cancel() {
        if (this._finished) return;
        this.target?.dragLeave(this.object);
        this.finish();
    }

    private finish() {
        this._finished = true;
        window.removeEventListener("keydown", this.cancelOnEscape, {capture: true});
        this.copy?.remove();
        this.target = undefined;
        gradum(this.object).toggleClass(this.pendingClass, false);
        DragAndDrop.onFinish.fire(this);
    }
}

export {DragAndDrop};
