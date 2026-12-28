import {
    closestPointOnSegment,
    ConstrainerCallbackProperties,
    GradumEventName,
    Point,
    solver,
    gradum,
    GradumConstrainer,
    GradumEmitter,
    Space
} from "@gradum-kit/core";
import {StickyLine} from "./stickyLine";
import {StickyLineView} from "./stickyLine.view";
import {StickyLineModel} from "./stickyLine.model";
import {overlaps} from "./stickyLines.overlap";

//How close to its spot on the line an object has to be before it is left alone. Solvers run several times
//per pointer event, so without it every pass would rewrite a position that is already right.
const Epsilon = 0.25;

class StickyLineConstrainer<
    ElementType extends StickyLine = StickyLine,
    ViewType extends StickyLineView = StickyLineView,
    ModelType extends StickyLineModel = StickyLineModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumConstrainer<ElementType, ViewType, ModelType, EmitterType> {
    public constrainerName = "stickyLine";
    //Derived from the class name this would be `stickyLine` too, now that an empty derivation falls
    //back to the element's name. Said outright anyway, so the two cannot drift apart.
    public keyName = "stickyLine";

    /**
     * @description Where each held object sits along the line, as a fraction from the start handle to the
     * end one. Remembered so an object rides the line when the line moves, rather than being re-projected
     * onto whatever part of it ends up nearest.
     */
    protected positions: WeakMap<object, number> = new WeakMap();

    /**
     * @description Where the line was when it last placed each held object. While it is still there, an
     * object found away from its spot was moved by something else, such as a pusher.
     */
    protected placedOn: WeakMap<object, string> = new WeakMap();

    /**
     * @description The copies standing on the line for the objects being dragged.
     */
    protected feedforwards: Map<object, object> = new Map();

    public initialize(): void {
        super.initialize();
        //Holds only the objects on the line. The line itself triggers the solve as well, so that moving it,
        //or one of its handles, carries those objects along.
        this.objectList.list = [];
        this.triggerList.add(this.element);

        //An object the line lets go of keeps nothing of its stay: no spot to return to, and no feedforward.
        this.onObjectListChange.add((object: object, status) => {
            if (status === "added") return;
            this.positions.delete(object);
            this.placedOn.delete(object);
            this.dropFeedforward(object);
        });
    }

    @solver() protected ensureAlignment(properties: ConstrainerCallbackProperties) {
        const {target, eventTarget, eventType, toolName, manager} = properties;
        //Objects are moved by drag events. A plain move also arrives mid-drag, and would snap the dragged object.
        if (eventType === GradumEventName.move) return;
        //Only the objects the line holds. The line itself is solved first when it is moved, and is skipped here.
        //An object dragged off the line leaves the list mid-event, but the queue it was already in still
        //carries it. Without this, the pass that follows would snap it straight back.
        if (!target || typeof target !== "object" || !this.objectList.has(target)) return;

        //The line's own two points rather than the handles': the handles follow them, and during a drag they
        //follow a frame behind, where a solver runs several times within the one event.
        const start = new Point(this.model.start);
        const end = new Point(this.model.end);

        const anchor = gradum(target, true).getRect({space: Space.scaled})?.origin;
        if (!anchor) return;

        //The object being dragged stays under the pointer, and its feedforward goes on the line instead.
        //Resizing and rotating don't carry an object off the line, so those still act on the object itself.
        //Dragging one selected object drags them all, so each of them counts.
        const selection = manager.contextManager;
        const acted = target === eventTarget || (selection.has(target) && selection.has(eventTarget));
        const dragged = acted && toolName === "select"
            && (eventType === GradumEventName.dragStart || eventType === GradumEventName.drag);

        //An object keeps its spot along the line, so that moving the line carries it. Dragging the object is
        //what changes the spot, and the last one is where it lands on release. So does anything else moving
        //it while the line stays put: a pusher shoving it along takes it to a new spot, rather than seeing it
        //snap back, and one shoving it off the line takes it away.
        const lineAt = `${start.x},${start.y},${end.x},${end.y}`;
        const spotOf = (position: number) => start.add(end.sub(start).mul(position));
        const movedByOther = !dragged && this.placedOn.get(target) === lineAt
            && this.positions.has(target) && Point.dist(anchor, spotOf(this.positions.get(target))) >= Epsilon;
        if (movedByOther && !overlaps(this.element, target)) {
            this.objectList.remove(target);
            return;
        }
        if (dragged || movedByOther || !this.positions.has(target))
            this.positions.set(target, closestPointOnSegment(anchor, start, end).positionOnSegment(start, end));

        const position = this.positions.get(target);
        if (typeof position !== "number") return;
        const destination = spotOf(position);
        this.placedOn.set(target, lineAt);

        if (dragged) this.feedforwards.set(target, this.feedforwardOf(target));
        else this.dropFeedforward(target);
        const placed = dragged ? this.feedforwards.get(target) : target;

        //Facing is part of the constraint, so it is put back whether or not the object has drifted.
        this.applyRotation(placed, Math.atan2(end.y - start.y, end.x - start.x));
        const current = gradum(placed, true).getRect({space: Space.scaled})?.origin;
        if (current && Point.dist(current, destination) < Epsilon) return;
        this.applyPosition(placed, destination);
    }

    /**
     * @description The copy that stands on the line while the object is dragged, beside the object: under the same
     * parent, whether that is an element or something the object is painted in.
     * @param {object} target - The dragged object.
     * @return {object} Its copy.
     * @protected
     */
    protected feedforwardOf(target: object): object {
        return gradum(target).feedforward({parent: gradum(target, true).parent as Element});
    }

    /**
     * @description Take away the copy standing on the line for an object, once it is no longer dragged there.
     * @param {object} target - The object.
     * @protected
     */
    protected dropFeedforward(target: object): void {
        (this.feedforwards.get(target) as {remove?(): void})?.remove?.();
        this.feedforwards.delete(target);
    }

    protected applyRotation(object: any, angle: number): boolean {
        //If the object has no rotation field --> return.
        if (!object || typeof object !== "object" || !("rotation" in object)) return false;
        if (object.rotation !== angle) object.rotation = angle;
        return true;
    }

    protected applyPosition(object: any, position: Point): boolean {
        //If the object has no position field --> return.
        if (!object || typeof object !== "object" || !("position" in object)) return false;
        if (object.position instanceof Point) object.position = position;
        else object.position = position.object;
        return true;
    }
}

export {StickyLineConstrainer};
