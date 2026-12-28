import {describe, it, expect} from "vitest";
import {gradum, GradumRect, Point, Shown, signal} from "@gradum-kit/core";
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

describe("the selection box's placement", () => {
    const wait = () => new Promise(resolve => setTimeout(resolve, 50)); //Styles are applied on the next frame
    const scene = () => {
        const canvas = document.body.appendChild(document.createElement("div"));
        const target = canvas.appendChild(document.createElement("div"));
        return {canvas, target};
    };

    it("sits in the body by default", async () => {
        const {canvas, target} = scene();
        const box = SelectionBox.create() as SelectionBox;
        box.retarget(target);
        await wait();
        expect(box.parentNode).toBe(document.body);
        box.remove();
        canvas.remove();
    });

    it("sits beside its target, measured in the scaled space", async () => {
        const {canvas, target} = scene();
        //A target that says where it is, in the scaled space.
        (target as any).getBoundingClientRect = () => new GradumRect({x: 40, y: 30, width: 120, height: 60});
        const box = SelectionBox.create({placement: "beside"}) as SelectionBox;
        box.retarget(target);
        await wait();
        expect(box.parentNode).toBe(canvas);
        expect(box.style.width).toBe("120px");
        expect(box.style.transform).toContain("translate(40px, 30px)");
        box.remove();
        canvas.remove();
    });

    it("sits inside its target, covering it", async () => {
        const {canvas, target} = scene();
        const box = SelectionBox.create({placement: "inside"}) as SelectionBox;
        box.retarget(target);
        await wait();
        expect(box.parentNode).toBe(target);
        expect(box.style.width).toBe("100%");
        expect(box.style.height).toBe("100%");
        canvas.remove();
    });

    it("moves when its placement changes", async () => {
        const {canvas, target} = scene();
        const box = SelectionBox.create() as SelectionBox;
        box.retarget(target);
        await wait();
        box.placement = "beside";
        await wait();
        expect(box.parentNode).toBe(canvas);
        box.remove();
        canvas.remove();
    });

    it("takes the z-index it is given, or one from its target", async () => {
        const {canvas, target} = scene();
        const box = SelectionBox.create({zIndex: 30}) as SelectionBox;
        box.retarget(target);
        await wait();
        expect(box.style.zIndex).toBe("30");

        const raised = signal<number>(1);
        box.zIndex = () => raised.value + 1;
        await wait();
        expect(box.style.zIndex).toBe("2");
        raised.value = 5;
        await wait();
        expect(box.style.zIndex).toBe("6");
        box.remove();
        canvas.remove();
    });
});
