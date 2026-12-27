import {describe, it, expect} from "vitest";
import {gradum, GradumRect, Point, Shown} from "@gradum-kit/core";
import {SelectionBox} from "../selectionBox/selectionBox";

const tick = () => new Promise(resolve => setTimeout(resolve, 0));
//Something painted rather than placed: no DOM node, only a box.
const painted = () => ({getBoundingClientRect: () => new GradumRect({x: 400, y: 300, width: 100, height: 100})});

describe("the selection box", () => {
    it("shows over a target, even one that is not a Node", async () => {
        const box = SelectionBox.create({parent: document.body}) as SelectionBox;
        const target = painted();
        box.retarget(target as any);
        await new Promise(resolve => setTimeout(resolve, 50)); //Styles are applied on the next frame
        expect(box.target).toBe(target);
        expect(gradum(box).showTransition.stateOf(box)).toBe(Shown.visible);
        expect(box.style.width).toBe("100px");
        box.remove();
    });

    it("hides again when it has no target", async () => {
        const box = SelectionBox.create({parent: document.body}) as SelectionBox;
        box.retarget(painted() as any);
        await tick();
        box.retarget(undefined);
        await tick();
        expect(gradum(box).showTransition.stateOf(box)).toBe(Shown.hidden);
        box.remove();
    });

    it("holds its own handles, which are Nodes", () => {
        const box = SelectionBox.create({parent: document.body}) as SelectionBox;
        for (const handle of [...box.resizeHandles, ...box.rotateHandles]) expect(box.contains(handle)).toBe(true);
        box.remove();
    });
});
