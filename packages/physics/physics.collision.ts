import {gradum, Point, Space} from "@gradum-kit/core";
import {OrientedBox} from "./physics.types";

/**
 * @internal
 * @description The shortest push that would separate two elements, by the separating axis theorem: two
 * convex boxes miss each other exactly when some axis exists on which their projections don't overlap, and
 * for rectangles only their four edge normals need testing. Finding no such axis means they intersect, and
 * the axis with the least overlap is the cheapest way out.
 *
 * *Note: replaces the axis-aligned test this used to do, which treated a rotated square as the upright box
 * containing it — so squares collided across a gap at 45°.*
 * @param {object} aObj - The object that would be moved.
 * @param {object} bObj - The object it is being separated from.
 * @return The direction to move `a` in and how far, or `null` when the two do not overlap.
 * @protected
 */
export function mtvAxis(aObj: object, bObj: object): { normal: Point; depth: number } | null {
    const a = boxOf(aObj), b = boxOf(bObj);
    if (!a || !b) return null;

    const between = b.center.sub(a.center);
    let best: { normal: Point; depth: number } | null = null;

    for (const axis of [...a.axes, ...b.axes]) {
        const gap = projectedRadius(a, axis) + projectedRadius(b, axis)
            - Math.abs(between.dot(axis));
        //A single axis with no overlap is proof they are apart — nothing more to test.
        if (gap <= 0) return null;
        if (best && gap >= best.depth) continue;
        //Pointed from b towards a, so it always reads as "the way a moves to get clear".
        best = {normal: between.dot(axis) > 0 ? axis.mul(-1) : axis, depth: gap};
    }

    return best;
}

/**
 * @description Find whether object 1 visually overlaps with object 2.
 * @param {object} obj1 - First object.
 * @param {object} obj2 - Second object.
 * @return Whether they overlap.
 * @protected
 */
//Finds if element a overlaps with b
/** @internal */
export function overlaps(obj1: object, obj2: object): boolean {
    return !!mtvAxis(obj1, obj2);
}

/**
 * @internal
 * @description The object as an oriented box: where its center is, how far it reaches along each of its
 * own two axes, and which way those axes point. Rotation is read off `angleRad` when the object reports
 * one — a plain `DOMRect` has no angle, so it comes back axis-aligned.
 * @param {object} obj - The object to measure.
 * @return {OrientedBox} The box, or `undefined` for anything with no area to collide with.
 * @protected
 */
export function boxOf(obj: object): OrientedBox {
    //In the space of the objects' positions, so that a push measured here moves them by as much.
    const rect = gradum(obj, true).getRect({space: Space.scaled});
    if (!rect) return undefined;

    //Straight off the rect: it already knows where its centre is for its own anchor, how far it
    //reaches, and which way its axes point once rotated.
    return {center: rect.center, half: rect.half, axes: [rect.xAxis, rect.yAxis]};
}

/**
 * @internal
 * @description How far a box reaches from its center along an arbitrary direction. Each of the box's own
 * axes contributes its half-extent scaled by how much of it lies along that direction, which is what makes
 * this work for a rotated box.
 * @param {OrientedBox} box - The box to measure.
 * @param {Point} axis - Unit vector to project onto.
 * @return {number} The reach, in pixels.
 * @protected
 */
export function projectedRadius(box: OrientedBox, axis: Point): number {
    return box.half.x * Math.abs(box.axes[0].dot(axis))
        + box.half.y * Math.abs(box.axes[1].dot(axis));
}