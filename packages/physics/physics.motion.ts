import {ConstrainerCallbackProperties, Coordinate, GradumDragEvent, GradumEventName, Point} from "@gradum-kit/core";

/**
 * @internal @description An object's position as a point, if it has one: a `Point`, or a plain `{x, y}`. */
export function positionOf(object: object): Point | undefined {
    const position = (object as {position?: unknown}).position;
    if (position instanceof Point) return position;
    if (position && typeof position === "object" && "x" in position && "y" in position)
        return new Point(position as Coordinate);
}

/**
 * @internal
 * @description Move an object by a delta, keeping its position the kind it was.
 * @returns {boolean} Whether it has a position to move.
 */
export function moveBy(object: object, delta: Point): boolean {
    const position = positionOf(object);
    if (!position) return false;
    const target = object as {position: unknown};
    target.position = target.position instanceof Point ? position.add(delta) : position.add(delta).object;
    return true;
}

/**
 * @internal
 * @description How far the dragged object really moved in each event. A shape need not follow the pointer, as
 * one moving against it, so what it pushes depends on its own movement. It is measured from where the object
 * was after the last event, so that what physics itself moved it by is left out: see {@link shifted}.
 */
export class DragMotion {
    private last: {object: object, event: unknown, position: Point, delta: Point};

    /**
     * @description How far an object moved in this event. The pointer's movement when nothing is known of it
     * yet: at the start of a drag, or for an object with no position.
     */
    public of(object: object, properties: ConstrainerCallbackProperties): Point {
        const pointer = (properties.event as GradumDragEvent)?.deltaPosition;
        const position = positionOf(object);
        if (!position) return pointer;
        const last = this.last;
        //Solvers run several times in one event: it is measured on the first.
        if (last?.object === object && last.event === properties.event) return last.delta;
        const known = last?.object === object && properties.eventType !== GradumEventName.dragStart;
        const delta = known ? position.sub(last.position) : pointer;
        this.last = {object, event: properties.event, position, delta};
        return delta;
    }

    /** @description Physics moved an object. If it is the dragged one, that isn't the drag moving it. */
    public shifted(object: object, delta: Point) {
        if (this.last?.object === object) this.last.position = this.last.position.add(delta);
    }
}
