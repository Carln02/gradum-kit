import {gradum} from "@gradum-kit/core";

/**
 * @internal
 * @description Find whether two objects visually overlap on screen.
 *
 * Each is measured with `gradum(object).getRect()`, so a line, a card and a painted text are asked the
 * same question and answer it in the same space. A rotated or segment-shaped box comes out right, since
 * the rectangle compares its own shape.
 *
 * @param {object} obj1 - First object.
 * @param {object} obj2 - Second object.
 * @return {boolean} Whether they overlap.
 */
export function overlaps(obj1: object, obj2: object): boolean {
    if (!obj1 || !obj2) return false;
    const r1 = gradum(obj1, true).getRect(), r2 = gradum(obj2, true).getRect();
    return !!r1 && !!r2 && r1.overlaps(r2);
}

/**
 * @internal
 * @description Which of a pool of objects overlap the given one. The object itself never counts.
 * @param {object} object - The object to check against.
 * @param {object[]} pool - What to check.
 * @return {object[]} Those that overlap it.
 */
export function findOverlaps(object: object, pool: object[]): object[] {
    return pool.filter(entry => entry !== object && overlaps(entry, object));
}
