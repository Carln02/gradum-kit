import {GradumOperator} from "../../../mvc/operator/operator";
import {GradumEventManager} from "../gradumEventManager";
import {GradumEventManagerModel} from "../gradumEventManager.model";
import {ActionMode, ClickMode, InputDevice, PressClaimHandlers} from "../gradumEventManager.types";
import {Point} from "../../../datatypes/point/point";
import {GradumMap} from "../../../datatypes/map/map";
import {GradumEvent} from "../../events/gradumEvent";
import {GradumDragEvent} from "../../events/gradumDragEvent";
import {GradumWheelEvent} from "../../events/gradumWheelEvent";
import {clearCache} from "../../../decorators/cache/cache";
import {GradumEventName, GradumEventNameEntry} from "../../../types/eventNaming.types";
import {gradum} from "../../../gradumFunctions/gradumFunctions";

/**
 * @internal
 * @class GradumEventManagerPointerOperator
 * @extends GradumOperator
 * @description Turns raw pointer input into Gradum's click, long-press, move, and drag events. It tracks
 * every active pointer so multi-touch gestures stay coherent, and decides what an interaction is by
 * watching it: a press becomes a long press once it outlives `longPressDuration`, or a drag once it
 * travels past `moveThreshold`.
 */
export class GradumEventManagerPointerOperator extends GradumOperator<GradumEventManager, any, GradumEventManagerModel> {
    public keyName = "pointer";

    public pointerDown = (e: PointerEvent) => this.pointerDownFn(e);
    public pointerMove = (e: PointerEvent) => this.pointerMoveFn(e);
    public pointerUp = (e: PointerEvent) => this.pointerUpFn(e);
    public pointerCancel = (e: PointerEvent) => this.pointerCancelFn(e);
    public lostPointerCapture = (e: PointerEvent) => this.lostPointerCaptureFn(e);

    /**
     * @description Cancel the browser's own handling of a pointer event, where the manager is set to and
     * what the pointer is on has not asked to be left alone.
     *
     * The target decides, not the manager alone: cancelling the default of a press is how the platform is
     * told not to move focus, place a caret, or extend a selection as the pointer drags, so a manager set
     * to prevent would otherwise make every field on the page behave unlike every other field on the
     * machine. See {@link GradumSelector.preventDefaults} for naming an exception by hand.
     * @param {PointerEvent} e - The event to cancel.
     * @param {boolean} isTouch - Whether it came from a touch.
     * @returns {boolean} Whether the default was cancelled.
     * @protected
     */
    protected preventDefaults(e: PointerEvent, isTouch: boolean): boolean {
        const wanted = isTouch
            ? (this.element.preventDefaultTouch || this.element.wheelEventsEnabled)
            : this.element.preventDefaultMouse;
        if (!wanted) return false;
        if (!gradum(e.target).shouldPreventDefaults(e.type, e)) return false;
        e.preventDefault();
        return true;
    }

    /**
     * @description Take focus off whatever had it, when a press lands somewhere else.
     *
     * The browser does this itself on a press, and cancelling the default is what stops it — so a field
     * left focused would stay focused, and stay open, however far away the next press was. Only done where
     * the default was actually cancelled: everywhere else the browser is still seeing to it.
     * @param {any} target - What the press landed on.
     * @protected
     */
    protected moveFocusAway(target: any) {
        const active = document.activeElement as HTMLElement;
        if (!active || active === document.body) return;
        //A press inside whatever is focused is not a press somewhere else.
        if (target instanceof Node && active.contains(target)) return;
        active.blur?.();
    }

    protected pointerDownFn(e: PointerEvent) {
        if (!e.composedPath().includes(this.model.lockState.lockOrigin)) {
            (document.activeElement as HTMLElement)?.blur?.();
            this.element.unlock();
        }
        if (!this.element.enabled) return;

        //Check if it's touch
        const isTouch = e.pointerType === "touch";

        //Prevent default actions (especially useful for touch events on iOS and iPadOS), unless what was
        //pressed asked to be left alone — and stand in for the focus handling that cancelling takes away.
        if (this.preventDefaults(e, isTouch)) this.moveFocusAway(e.target);

        //Update input device
        if (isTouch) this.model.inputDevice = InputDevice.touch;
        else if (this.model.inputDevice === InputDevice.unknown || this.model.inputDevice === InputDevice.touch)
            this.model.inputDevice = InputDevice.mouse;

        //Initialize origin & previous position using pointerId
        const id = e.pointerId;
        const position = new Point(e.clientX, e.clientY);
        this.model.origins.set(id, position);
        this.model.previousPositions.set(id, position);

        //Capture this pointer so we keep receiving move/up even if the pointer leaves the element
        const target = document.elementFromPoint(position.x, position.y) as Element;
        if (target) target.setPointerCapture?.(e.pointerId);

        //Update click mode
        this.model.activePointers.add(id);
        this.model.utils.setClickMode(isTouch ? this.model.activePointers.size : e.button, isTouch);

        //Return if click events are disabled, or if the press is already someone's
        if (!this.element.clickEventsEnabled || this.model.pressClaim) return;

        // Fire click start
        this.fireClick(this.model.origins.first, GradumEventName.clickStart);
        this.model.currentAction = ActionMode.click;

        // Long-press timer. A press that has become a drag, without straying past the tolerance, is still held.
        this.model.utils.setTimer(GradumEventName.longPress, () => {
            if (this.model.currentAction === ActionMode.click) this.model.currentAction = ActionMode.longPress;
            else if (this.model.currentAction !== ActionMode.drag) return;
            this.fireClick(this.model.origins.first, GradumEventName.longPress);
        }, this.model.longPressDuration);
    }

    /**
     * @description Give the press in progress to an owner, for the rest of it: see
     * {@link GradumEventManager.claimPress}.
     * @param {object} owner - What claims it.
     * @param {PressClaimHandlers} [handlers] - What the owner hears of the press from now on.
     * @returns {boolean} Whether there was a press to claim.
     */
    public claim(owner: object, handlers: PressClaimHandlers = {}): boolean {
        if (!this.model.activePointers.size) return false;
        this.model.utils.clearTimer(GradumEventName.longPress);
        //What the rest of the page started, it sees end.
        if (!this.model.pressClaim) {
            const positions = this.model.positions ?? this.model.previousPositions;
            if (this.model.currentAction === ActionMode.drag && this.element.dragEventsEnabled)
                this.fireDrag(positions, GradumEventName.dragEnd);
            if (this.model.currentAction !== ActionMode.none && this.element.clickEventsEnabled)
                this.fireClick(this.model.origins.first, GradumEventName.clickEnd);
        }
        this.model.currentAction = ActionMode.none;
        this.model.pressClaim = {...handlers, owner};
        return true;
    }

    /**
     * @protected
     * @description Forget a lifted or cancelled pointer, and the press once its last pointer is gone.
     * @param {number} id - The pointer's id.
     */
    protected forgetPointer(id: number) {
        this.model.origins.delete(id);
        this.model.previousPositions.delete(id);
        this.model.activePointers.delete(id);
        if (this.model.activePointers.size) return;
        this.model.currentAction = ActionMode.none;
        this.model.currentClick = ClickMode.none;
        this.model.pressClaim = undefined;
    }

    /**
     * @protected
     * @description How far the pointer can stray and still make a long press, for the current input device.
     * @returns {number} The distance, in pixels.
     */
    protected get longPressTolerance(): number {
        const tolerance = this.model.longPressTolerance;
        if (typeof tolerance === "number") return tolerance;
        return tolerance?.[InputDevice[this.model.inputDevice]] ?? this.model.moveThreshold;
    }

    protected pointerMoveFn(e: PointerEvent) {
        if (!this.element.enabled) return;

        //Check if is touch
        const isTouch = e.pointerType === "touch";

        if (!this.element.moveEventsEnabled && !this.element.dragEventsEnabled
            && !(isTouch && this.element.wheelEventsEnabled)) return;

        //Prevent default actions
        this.preventDefaults(e, isTouch);

        //New positions map
        this.model.positions = new GradumMap<number, Point>();

        // Only update the current pointer's position (others remain tracked from prior moves)
        this.model.positions.set(e.pointerId, new Point(e.clientX, e.clientY));

        //Strayed too far to be held
        const origin = this.model.origins.get(e.pointerId);
        if (origin && Point.dist(this.model.positions.get(e.pointerId), origin) > this.longPressTolerance)
            this.model.utils.clearTimer(GradumEventName.longPress);

        //A claimed press goes to its owner alone
        const claim = this.model.pressClaim;
        if (claim && this.model.activePointers.has(e.pointerId)) {
            claim.onMove?.(this.model.positions.get(e.pointerId), e);
            this.model.previousPositions.set(e.pointerId, this.model.positions.get(e.pointerId)!);
            return;
        }

        // Clear cached target origin, and the hit targets grabbed with it, if not dragging
        if (this.model.currentAction !== ActionMode.drag) {
            this.model.lastTargetOrigin = null;
            this.model.lastOriginHits = undefined;
        }

        //Fire touch scroll/pinch events (2-finger only)
        if (isTouch && this.element.wheelEventsEnabled) {
            const currentPos = new Point(e.clientX, e.clientY);
            const prevPos = this.model.previousPositions.get(e.pointerId);

            if (this.model.activePointers.size === 2 && prevPos) {
                const otherId = [...this.model.activePointers].find(id => id !== e.pointerId);
                const otherPos = this.model.previousPositions.get(otherId);
                if (otherPos) {
                    const prevCenter = Point.midPoint(prevPos, otherPos);
                    const currentCenter = Point.midPoint(currentPos, otherPos);
                    const scrollDelta = currentCenter.sub(prevCenter);
                    const pinchDelta = Point.dist(currentPos, otherPos) - Point.dist(prevPos, otherPos);
                    const centerTarget = document.elementFromPoint(currentCenter.x, currentCenter.y) || document;
                    if (scrollDelta.x !== 0 || scrollDelta.y !== 0)
                        this.emitter.fire("dispatchEvent", centerTarget, GradumWheelEvent, {delta: scrollDelta, eventName: GradumEventName.scroll});
                    if (pinchDelta !== 0)
                        this.emitter.fire("dispatchEvent", centerTarget, GradumWheelEvent, {delta: new Point(0, pinchDelta), eventName: GradumEventName.pinch});
                }
            }
        }

        //Fire move event if enabled
        if (this.element.moveEventsEnabled) this.fireDrag(this.model.positions, GradumEventName.move);

        //If drag events are enabled and user is interacting
        if (this.model.currentAction !== ActionMode.none && this.element.dragEventsEnabled) {
            //Initialize drag
            if (this.model.currentAction !== ActionMode.drag) {
                //Check if any tracked origin moved beyond threshold
                if (!Array.from(this.model.origins.entries()).some(([key, origin]) => {
                    const p = (key === e.pointerId)
                        ? this.model.positions.get(key)
                        : this.model.previousPositions.get(key);
                    return p && Point.dist(p, origin) > this.model.moveThreshold;
                })) {
                    this.model.previousPositions.set(e.pointerId, this.model.positions.get(e.pointerId)!);
                    return;
                }
                //If didn't return --> fire drag start and set action to drag
                clearCache(this);
                this.fireDrag(this.model.origins, GradumEventName.dragStart);
                this.model.currentAction = ActionMode.drag;
            }

            //Fire drag step
            this.fireDrag(this.model.positions);
        }

        //Update previous positions for the moved pointer
        this.model.previousPositions.set(e.pointerId, this.model.positions.get(e.pointerId)!);
    }

    protected pointerUpFn(e: PointerEvent) {
        if (!this.element.enabled) return;

        //Check if is touch
        const isTouch = e.pointerType === "touch";

        //Prevent default actions
        this.preventDefaults(e, isTouch);

        //Clear any timer set
        this.model.utils.clearTimer(GradumEventName.longPress);

        //Initialize a new positions map
        this.model.positions = new GradumMap<number, Point>();
        this.model.positions.set(e.pointerId, new Point(e.clientX, e.clientY));

        //A claimed press goes to its owner alone
        const claim = this.model.pressClaim;
        if (claim) {
            if (this.model.activePointers.has(e.pointerId)) claim.onRelease?.(this.model.positions.get(e.pointerId), e);
            this.forgetPointer(e.pointerId);
            return;
        }

        //If action was drag --> fire drag end
        if (this.model.currentAction === ActionMode.drag && this.element.dragEventsEnabled) {
            this.fireDrag(this.model.positions, GradumEventName.dragEnd);
        }

        //If click events are enabled
        if (this.element.clickEventsEnabled) {
            //If action is click --> fire click
            if (this.model.currentAction === ActionMode.click) {
                this.fireClick(this.model.positions.first, GradumEventName.click);
            }
            //Fire click end
            this.fireClick(this.model.origins.first, GradumEventName.clickEnd);
        }

        //Cleanup for this pointerId only
        this.model.origins.delete(e.pointerId);
        this.model.previousPositions.delete(e.pointerId);
        this.model.activePointers.delete(e.pointerId);

        //If no more active pointers, reset modes
        if (this.model.activePointers.size === 0) {
            this.model.currentAction = ActionMode.none;
            this.model.currentClick = ClickMode.none;
        }
    }

    protected pointerCancelFn(e: PointerEvent) {
        if (!this.model.activePointers.has(e.pointerId)) return;

        this.model.utils.clearTimer(GradumEventName.longPress);

        this.model.positions = new GradumMap<number, Point>();
        this.model.positions.set(e.pointerId, new Point(e.clientX, e.clientY));

        const claim = this.model.pressClaim;
        if (claim) {
            claim.onCancel?.(e);
            this.forgetPointer(e.pointerId);
            return;
        }

        if (this.model.currentAction === ActionMode.drag && this.element.dragEventsEnabled)
            this.fireDrag(this.model.positions, GradumEventName.dragEnd);
        if (this.element.clickEventsEnabled)
            this.fireClick(this.model.origins.first, GradumEventName.clickEnd);

        this.model.origins.delete(e.pointerId);
        this.model.previousPositions.delete(e.pointerId);
        this.model.activePointers.delete(e.pointerId);

        if (this.model.activePointers.size === 0) {
            this.model.currentAction = ActionMode.none;
            this.model.currentClick = ClickMode.none;
        }
    }

    protected lostPointerCaptureFn(e: PointerEvent) {
        // lostpointercapture fires after pointercancel too; guard avoids double-cleanup
        if (this.model.activePointers.has(e.pointerId)) this.pointerCancelFn(e);
    }

    /**
     * @private
     * @function fireClick
     * @description Fire a click-family event at whichever element sits under the given position.
     * @param {Point} p - The screen position the click happened at. Nothing fires when it is undefined.
     * @param {GradumEventNameEntry} [eventName=GradumEventName.click] - The event name to fire, letting the
     * same path emit click start, click end, and long press.
     */
    private fireClick(p: Point, eventName: GradumEventNameEntry = GradumEventName.click) {
        if (!p) return;
        const target = document.elementFromPoint(p.x, p.y) as Element || document;
        this.emitter.fire("dispatchEvent", target, GradumEvent, {position: p, eventName: eventName});
    }

    /**
     * @private
     * @function fireDrag
     * @description Fire a drag-family event at the drag's origin element, carrying the origin, the previous
     * position, and the current position of every active pointer.
     * @param {GradumMap<number, Point>} positions - Current position per pointer id. Nothing fires when it
     * is undefined.
     * @param {GradumEventNameEntry} [eventName=GradumEventName.drag] - The event name to fire, letting the
     * same path emit drag start, drag, and drag end.
     */
    private fireDrag(positions: GradumMap<number, Point>, eventName: GradumEventNameEntry = GradumEventName.drag) {
        if (!positions) return;
        this.emitter.fire("dispatchEvent", this.getFireOrigin(positions), GradumDragEvent, {
            positions: positions,
            previousPositions: this.model.previousPositions,
            origins: this.model.origins,
            eventName: eventName
        });
    }

    /**
     * @description One step up the DOM from a node, crossing out of a shadow root by its host.
     */
    private parentOf(node: Node): Node {
        return node.parentElement ?? (node instanceof ShadowRoot ? node.host : undefined);
    }

    private getFireOrigin(positions?: GradumMap<number, Point>, reload: boolean = false): Node {
        if (!this.model.lastTargetOrigin || reload) {
            const origin = this.model.origins.first ? this.model.origins.first : positions.first;
            this.model.lastTargetOrigin = document.elementFromPoint(origin.x, origin.y) as Node;
            //Resolved here, with the origin, rather than per event: a drag has to keep reaching the object it
            //grabbed, not whatever the pointer has since moved over. Stays a Node itself, because the
            //dispatch operator calls the native dispatchEvent on it.
            //
            //Asked of every resolver from the origin upwards, because the node a drag starts on is not
            //always the one that knows what is under it — a canvas is its own deepest node, but an editor
            //has elements of its own in between.
            this.model.lastOriginHits = new Map();
            for (let node = this.model.lastTargetOrigin; node; node = this.parentOf(node)) {
                const resolver = gradum(node).hitResolver;
                if (resolver) this.model.lastOriginHits.set(node, resolver(origin, undefined) ?? []);
            }
        }
        return this.model.lastTargetOrigin;
    }
}
