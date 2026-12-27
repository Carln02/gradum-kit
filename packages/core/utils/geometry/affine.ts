import {Point} from "../../datatypes/point/point";

/**
 * @internal
 * @function invertAffine
 * @description The inverse of a point conversion made of pans, zooms, rotations and skews, such as an event
 * manager's `scaleEventPosition`. It is read off where the conversion sends three points, so the conversion is
 * called three times, and the inverse follows it as it was at that moment.
 * @param {(point: Point) => Point} map - The conversion.
 * @returns {(point: Point) => Point} Its inverse, or `undefined` if it flattens the plane and has none.
 */
export function invertAffine(map: (point: Point) => Point): (point: Point) => Point {
    const origin = map(new Point(0, 0));
    const a = map(new Point(1, 0)).sub(origin), b = map(new Point(0, 1)).sub(origin);
    const determinant = a.x * b.y - a.y * b.x;
    if (!determinant) return undefined;
    return (point: Point) => {
        const d = point.sub(origin);
        return new Point((d.x * b.y - d.y * b.x) / determinant, (a.x * d.y - a.y * d.x) / determinant);
    };
}
