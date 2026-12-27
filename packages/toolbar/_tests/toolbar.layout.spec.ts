import {describe, expect, it} from "vitest";
import {Point} from "@gradum-kit/core";
import {countLines, extentForLines, insertionIndex, linesThatFit} from "../toolbar.layout";

describe("the toolbar's layout", () => {
    it("wraps items like text", () => {
        expect(countLines([30, 30, 30], 100, 5)).toBe(1);
        expect(countLines([30, 30, 30], 90, 5)).toBe(2);
        expect(countLines([30, 30, 30], 30, 5)).toBe(3);
        //An item longer than a line still takes one line.
        expect(countLines([120], 100, 5)).toBe(1);
    });

    it("finds the shortest line that keeps the items in a number of lines", () => {
        const sizes = [30, 30, 30, 30];
        expect(extentForLines(sizes, 1, 5)).toBe(135);
        expect(extentForLines(sizes, 2, 5)).toBe(65);
        expect(extentForLines(sizes, 4, 5)).toBe(30);
        expect(extentForLines(sizes, 9, 5)).toBe(30);
        expect(extentForLines([], 2, 5)).toBe(0);
    });

    it("counts the lines that fit across, at least one", () => {
        expect(linesThatFit(100, 30, 5)).toBe(3);
        expect(linesThatFit(64, 30, 5)).toBe(1);
        expect(linesThatFit(65, 30, 5)).toBe(2);
        expect(linesThatFit(10, 30, 5)).toBe(1);
    });

    //Two lines of two 40-pixel items: (0, 0) (50, 0) / (0, 50) (50, 50).
    const grid = [[0, 0], [50, 0], [0, 50], [50, 50]].map(([left, top]) => ({left, top, width: 40, height: 40}));

    it("places a drop before the item whose middle is past the pointer, on the pointer's line", () => {
        const at = (x: number, y: number) => insertionIndex(grid, new Point(x, y), "horizontal");
        expect([at(5, 20), at(30, 20), at(80, 20)]).toEqual([0, 1, 2]);
        expect([at(5, 70), at(30, 70), at(80, 70)]).toEqual([2, 3, 4]);
        //Past the last line, onto the nearest.
        expect(at(80, 500)).toBe(4);
        expect(insertionIndex([], new Point(0, 0), "horizontal")).toBe(0);
    });

    it("reads lines down rather than across when vertical", () => {
        //The same boxes read as columns: (0, 0) (0, 50) / (50, 0) (50, 50).
        const columns = [grid[0], grid[2], grid[1], grid[3]];
        const at = (x: number, y: number) => insertionIndex(columns, new Point(x, y), "vertical");
        expect([at(20, 5), at(20, 30), at(20, 80)]).toEqual([0, 1, 2]);
        expect([at(70, 5), at(70, 80)]).toEqual([2, 4]);
    });
});
