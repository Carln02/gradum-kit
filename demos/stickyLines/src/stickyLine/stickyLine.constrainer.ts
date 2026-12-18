import {
    GradumConstrainer,
    solver,
    ConstrainerCallbackProperties,
    Point,
    gradum,
    closestPointOnSegment,
    GradumEventName
} from "../../../../build/gradum-kit.esm";
import {StickyLine} from "./stickyLine";
import {getRect} from "../utils/getRect";
import {StickyLineView} from "./stickyLine.view";
import {StickyLineModel} from "./stickyLine.model";

//How close to its spot on the line an object has to be before it is left alone. Solvers run several times
//per pointer event, so without it every pass would rewrite a position that is already right.
const Epsilon = 0.25;

export class StickyLineConstrainer extends GradumConstrainer<StickyLine, StickyLineView, StickyLineModel> {
    public constrainerName = "stickyLine";

    /**
     * @description Where each held object sits along the line, as a fraction from the start handle to the
     * end one. Remembered so an object rides the line when the line moves, rather than being re-projected
     * onto whatever part of it ends up nearest.
     */
    protected positions: WeakMap<object, number> = new WeakMap();

    /**
     * @description The copy standing on the line for the object being dragged, while there is one.
     */
    protected feedforward: Element;

    public initialize(): void {
        super.initialize();
        this.objectList.list = [this.element];

        //An object the line lets go of keeps nothing of its stay: no spot to return to, and no feedforward.
        this.onObjectListChange.add((object: object, status) => {
            if (object === this.element || status === "added") return;
            this.positions.delete(object);
            if (this.feedforward && gradum(this.feedforward).feedforwardOrigin === object) {
                this.feedforward.remove();
                this.feedforward = undefined;
            }
        });
    }

    @solver() protected ensureAlignment(properties: ConstrainerCallbackProperties) {
        const {target, eventTarget, eventType, toolName} = properties;
        //Objects are moved by drag events. A plain move also arrives mid-drag, and would snap the dragged object.
        if (eventType === GradumEventName.move) return;
        //The line's own parts are in the list so that touching them solves the line, not so that the line
        //aligns them to itself. Another line is skipped too: a line is not something a line holds.
        if (!(target instanceof Element) || target instanceof StickyLine ||
            target === this.element || (target instanceof Node && this.element.contains(target))) return;
        //An object dragged off the line leaves the list mid-event, but the queue it was already in still
        //carries it. Without this, the pass that follows would snap it straight back.
        if (!this.objectList.has(target)) return;

        //The handles' own positions, read before they are made into points: `new Point(undefined)` is the
        //origin and is perfectly truthy, so asking afterwards is asking nothing.
        const startPosition = this.view.startHandle?.position;
        const endPosition = this.view.endHandle?.position;
        if (!startPosition || !endPosition) return;
        const start = new Point(startPosition);
        const end = new Point(endPosition);

        const anchor = getRect(target)?.origin;
        if (!anchor) return;

        //The object being dragged stays under the pointer, and its feedforward goes on the line instead.
        //Resizing and rotating don't carry an object off the line, so those still act on the object itself.
        const dragged = target === eventTarget && toolName === "select"
            && (eventType === GradumEventName.dragStart || eventType === GradumEventName.drag);

        //An object keeps its spot along the line, so that moving the line carries it. Dragging the object is
        //what changes the spot, and the last one is where it lands on release.
        if (dragged || !this.positions.has(target))
            this.positions.set(target, closestPointOnSegment(anchor, start, end).positionOnSegment(start, end));

        const position = this.positions.get(target);
        if (typeof position !== "number") return;
        const destination = start.add(end.sub(start).mul(position));

        if (dragged) this.feedforward = gradum(target).feedforward({parent: target.parentElement}) as Element;
        const placed = dragged ? this.feedforward : target;

        //Facing is part of the constraint, so it is put back whether or not the object has drifted.
        this.applyRotation(placed, Math.atan2(end.y - start.y, end.x - start.x));
        const current = getRect(placed)?.origin;
        if (current && Point.dist(current, destination) < Epsilon) return;
        this.applyPosition(placed, destination);
    }

    protected applyRotation(element: Element, angle: number): boolean {
        //If element is undefined, not an Element, or doesn't have a rotation field --> return.
        if (!element || !(element instanceof Element) || !("rotation" in element)) return false;
        element.rotation = angle;
        return true;
    }

    protected applyPosition(element: Element, position: Point): boolean {
        //If element is undefined, not an Element, or doesn't have a position field --> return.
        if (!element || !(element instanceof Element) || !("position" in element)) return false;
        //If the element's position is not an object --> return.
        if (element.position instanceof Point) element.position = position;
        else element.position = position.object;
        return true;
    }
}
