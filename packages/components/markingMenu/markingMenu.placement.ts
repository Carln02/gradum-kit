import {PopupFallbackMode} from "../popup/popup.types";

/**
 * @internal
 * @type {MarkingMenuExtent}
 * @description Where a marking menu's entries reach along one axis, in viewport coordinates, laid out as they are
 * and mirrored on that axis.
 */
export type MarkingMenuExtent = {base: [number, number], mirrored: [number, number]};

/**
 * @internal
 * @function fitAxis
 * @description How a marking menu keeps its entries within the viewport along one axis: whether to mirror its arc
 * on that axis, and how far to shift it.
 * @param {MarkingMenuExtent} extent - Where the entries reach, as laid out and mirrored.
 * @param {number} viewportSize - The viewport's size on that axis.
 * @param {number} margin - The gap to keep from the viewport's edges.
 * @param {PopupFallbackMode} mode - `invert` mirrors the arc, then shifts it if that is not enough. `offset` only
 * shifts it. `none` leaves it.
 * @returns {{mirror: boolean, shift: number}} Whether to mirror, and by how much to move it.
 */
export function fitAxis(extent: MarkingMenuExtent, viewportSize: number, margin: number,
                        mode: PopupFallbackMode): {mirror: boolean, shift: number} {
    const low = margin, high = viewportSize - margin;
    const overflow = ([min, max]: [number, number]) => Math.max(0, low - min) + Math.max(0, max - high);
    //Moved back in from the side it went out on, the start first when it is too large for both.
    const shiftOf = ([min, max]: [number, number]) => min < low ? low - min : max > high ? high - max : 0;

    if (mode === PopupFallbackMode.none || !overflow(extent.base)) return {mirror: false, shift: 0};
    if (mode === PopupFallbackMode.offset) return {mirror: false, shift: shiftOf(extent.base)};
    const mirror = overflow(extent.mirrored) < overflow(extent.base);
    return {mirror, shift: shiftOf(mirror ? extent.mirrored : extent.base)};
}
