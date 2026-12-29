import {describe, expect, it} from "vitest";
import {Anchor} from "@gradum-kit/core";
import {SelectionBox} from "../selectionBox/selectionBox";

describe("selection box handles", () => {
    it("centers the resize handles on the corners, and keeps the rotate ones outside", async () => {
        const box = SelectionBox.create() as SelectionBox;
        await new Promise(resolve => setTimeout(resolve, 50)); //Styles are applied on the next frame
        expect(box.resizeHandles.map(handle => handle.style.transform)).toEqual(Array(4).fill("translate(-50%, -50%)"));
        expect(box.rotateHandles.map(handle => handle.style.transform)).toEqual([
            "translate(-100%, -100%)", "translate(0%, -100%)", "translate(-100%, 0%)", "translate(0%, 0%)"
        ]);
    });

    it("carries its anchor as a class, and follows it", async () => {
        const box = SelectionBox.create() as SelectionBox;
        await new Promise(resolve => setTimeout(resolve, 50));
        const [left] = box.edgeHandles.filter(handle => handle.anchor === Anchor.CenterLeft);
        expect(left.classList.contains("anchor-center-left")).toBe(true);
        expect(box.resizeHandles[0].classList.contains("anchor-top-left")).toBe(true);
        left.anchor = Anchor.CenterRight;
        await new Promise(resolve => setTimeout(resolve, 50));
        expect(left.classList.contains("anchor-center-left")).toBe(false);
        expect(left.classList.contains("anchor-center-right")).toBe(true);
    });
});
