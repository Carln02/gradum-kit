import {describe, expect, it} from "vitest";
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
});
