import {describe, expect, it} from "vitest";
import {define} from "@gradum-kit/core";
import {SelectionBox} from "../selectionBox/selectionBox";
import {SelectionBoxHandle} from "../selectionBox/selectionBox.handle";

class CustomSelectionBox extends SelectionBox {}
define(CustomSelectionBox, "custom-selection-box");

describe("a selection box defined under another tag", () => {
    //The stylesheet selects these classes, not the tags, so a subclass keeps every style of its base. They are
    //added once the element is on the page, which is also when styles apply.
    it("keeps the classes the box's stylesheet selects", () => {
        const box = CustomSelectionBox.create({parent: document.body}) as CustomSelectionBox;
        expect(box.tagName.toLowerCase()).toBe("custom-selection-box");
        expect(box.classList.contains("selection-box")).toBe(true);
        expect(box.resizeHandles.every((handle: SelectionBoxHandle) => handle.classList.contains("selection-box-handle"))).toBe(true);
        box.remove();
    });
});
