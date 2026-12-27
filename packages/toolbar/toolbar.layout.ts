import {Point} from "@gradum-kit/core";
import {ToolbarOrientation} from "./toolbar.types";

/**
 * @internal @description A box in viewport coordinates, as `getBoundingClientRect` gives it. */
export type LayoutBox = {left: number, top: number, width: number, height: number};

/**
 * @internal
 * @description How many lines items take when they wrap like text: each line holds as many as fit in `extent`.
 * @param {number[]} sizes - The items' lengths along the line, margins included.
 * @param {number} extent - The length available for a line.
 * @param {number} gap - The space between two items of a line.
 */
export function countLines(sizes: number[], extent: number, gap: number): number {
    let lines = 1, used = 0;
    for (const size of sizes) {
        if (used === 0) used = size;
        else if (used + gap + size <= extent) used += gap + size;
        else {
            lines++;
            used = size;
        }
    }
    return lines;
}

/**
 * @internal
 * @description The shortest line length that wraps the items in at most `lines` lines, rounded up to a pixel.
 * @param {number[]} sizes - The items' lengths along the line, margins included.
 * @param {number} lines - The most lines wanted.
 * @param {number} gap - The space between two items of a line.
 */
export function extentForLines(sizes: number[], lines: number, gap: number): number {
    if (!sizes.length) return 0;
    let low = Math.ceil(Math.max(...sizes));
    let high = Math.ceil(sizes.reduce((sum, size) => sum + size, 0) + gap * (sizes.length - 1));
    while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (countLines(sizes, middle, gap) <= lines) high = middle;
        else low = middle + 1;
    }
    return low;
}

/**
 * @internal
 * @description How many lines of a given thickness fit across a length.
 * @returns {number} At least 1.
 */
export function linesThatFit(available: number, lineThickness: number, gap: number): number {
    if (lineThickness <= 0) return 1;
    return Math.max(1, Math.floor((available + gap) / (lineThickness + gap)));
}

/**
 * @internal
 * @description Where an item dropped at a point would go among items laid out in wrapping lines.
 * @param {LayoutBox[]} boxes - The items' boxes, in their order.
 * @param {Point} point - The point, in the same coordinates.
 * @param {ToolbarOrientation} orientation - Whether lines run across (`horizontal`) or down (`vertical`).
 * @returns {number} The index the item would take, from 0 to `boxes.length`.
 */
export function insertionIndex(boxes: LayoutBox[], point: Point, orientation: ToolbarOrientation): number {
    if (!boxes.length) return 0;
    const vertical = orientation === "vertical";
    const mainStart = (box: LayoutBox) => vertical ? box.top : box.left;
    const mainSize = (box: LayoutBox) => vertical ? box.height : box.width;
    const crossStart = (box: LayoutBox) => vertical ? box.left : box.top;
    const crossSize = (box: LayoutBox) => vertical ? box.width : box.height;
    const [pointMain, pointCross] = vertical ? [point.y, point.x] : [point.x, point.y];

    //A line ends where the next item starts back before the previous one.
    const lines: number[][] = [];
    boxes.forEach((box, index) => {
        const line = lines[lines.length - 1];
        if (line && mainStart(box) > mainStart(boxes[line[line.length - 1]])) line.push(index);
        else lines.push([index]);
    });

    //The line across from the point, or the nearest one.
    const span = (line: number[]) => {
        const start = Math.min(...line.map(index => crossStart(boxes[index])));
        const end = Math.max(...line.map(index => crossStart(boxes[index]) + crossSize(boxes[index])));
        return pointCross < start ? start - pointCross : pointCross > end ? pointCross - end : 0;
    };
    const line = lines.reduce((best, next) => span(next) < span(best) ? next : best);

    const before = line.find(index => pointMain < mainStart(boxes[index]) + mainSize(boxes[index]) / 2);
    return before ?? line[line.length - 1] + 1;
}
