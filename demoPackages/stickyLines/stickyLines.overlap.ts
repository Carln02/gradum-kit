import {GradumRect} from "gradum-kit";

/**
 * @description Find whether two objects visually overlap on screen.
 *
 * Through `getBoundingClientRect` rather than anything either object is, so a line, a card and a
 * painted text are all asked the same question. A `GradumRect` answers it itself, which is what
 * makes a rotated or segment-shaped box come out right; anything else is compared as the upright
 * box it reports.
 *
 * @param {object} obj1 - First object.
 * @param {object} obj2 - Second object.
 * @return {boolean} Whether they overlap.
 */
export function overlaps(obj1: object, obj2: object): boolean {
    const r1 = obj1?.["getBoundingClientRect"]?.();
    const r2 = obj2?.["getBoundingClientRect"]?.();
    if (!r1 || !r2 || !(r1 instanceof DOMRect) || !(r2 instanceof DOMRect)) return false;

    //GradumRect extends DOMRect, so it passes the check above and gets to answer for itself here.
    if (r1 instanceof GradumRect) return r1.overlaps(r2);
    if (r2 instanceof GradumRect) return r2.overlaps(r1);

    //Nothing with no area can overlap anything.
    if (!r1.width || !r1.height || !r2.width || !r2.height) return false;
    return !(r1.right <= r2.left || r1.left >= r2.right || r1.bottom <= r2.top || r1.top >= r2.bottom);
}

/**
 * @description Which of a pool of objects overlap the given one. The object itself never counts.
 * @param {object} object - The object to check against.
 * @param {object[]} pool - What to check.
 * @return {object[]} Those that overlap it.
 */
export function findOverlaps(object: object, pool: object[]): object[] {
    return pool.filter(entry => entry !== object && overlaps(entry, object));
}
