import {afterEach, describe, expect, it} from "vitest";
import {Anchor, gradum, Point} from "@gradum-kit/core";
import {SelectionBox} from "../selectionBox/selectionBox";
import {ResizeTool} from "../resize.tool";

describe("the selection box's resize grips", () => {
    let under: Element = document.body;
    document.elementFromPoint = () => under;
    document.elementsFromPoint = () => [under, document.body, document.documentElement];
    const point = (type: string, x: number, y: number) => {
        const event = new MouseEvent(type, {clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true});
        Object.defineProperties(event, {pointerId: {value: 1}, pointerType: {value: "mouse"}});
        document.dispatchEvent(event);
    };
    const drag = (from: Element) => {
        under = from;
        point("pointerdown", 10, 10);
        point("pointermove", 40, 40);
        point("pointermove", 60, 60);
        point("pointerup", 60, 60);
        under = document.body;
    };

    //What the box frames: anything with a resize(delta, anchor) does.
    const target = () => {
        const element = document.body.appendChild(document.createElement("div")) as unknown as HTMLElement & {held: (Anchor | Point)[]};
        element.held = [];
        (element as any).resize = (delta: Point, anchor: Anchor | Point) => element.held.push(anchor);
        gradum(element).metadata.set(true, "modifiable");
        return element;
    };

    let box: SelectionBox;
    afterEach(() => box?.remove());

    it("each hold the corner opposite their own", () => {
        const framed = target();
        box = SelectionBox.create({parent: document.body}) as SelectionBox;
        box.retarget(framed);

        const opposite = {
            [Anchor.TopLeft]: Anchor.BottomRight, [Anchor.TopRight]: Anchor.BottomLeft,
            [Anchor.BottomLeft]: Anchor.TopRight, [Anchor.BottomRight]: Anchor.TopLeft
        };
        for (const handle of box.resizeHandles) {
            framed.held = [];
            drag(handle);
            expect(framed.held.length).toBeGreaterThan(0);
            expect(new Set(framed.held)).toEqual(new Set([opposite[handle.anchor]]));
        }
        framed.remove();
    });

    it("hold the point their tool is given instead", () => {
        const framed = target();
        box = SelectionBox.create({parent: document.body}) as SelectionBox;
        box.retarget(framed);
        //Each grip keeps its own tool, so setting the anchor on it is enough.
        for (const handle of box.resizeHandles) for (const tool of gradum(handle).tools)
            if (tool instanceof ResizeTool) tool.anchor = Anchor.Center;

        drag(box.resizeHandles[0]);
        expect(new Set(framed.held)).toEqual(new Set([Anchor.Center]));
        framed.remove();
    });

    it("leave a resize tool carried elsewhere with its own anchor", () => {
        const framed = target();
        box = SelectionBox.create({parent: document.body}) as SelectionBox;
        box.retarget(framed);
        const elsewhere = document.body.appendChild(document.createElement("div"));
        gradum(elsewhere).addTool(ResizeTool);
        gradum(elsewhere).embedTool(framed);

        drag(box.resizeHandles[3]);
        framed.held = [];
        drag(elsewhere);
        expect(new Set(framed.held)).toEqual(new Set([Anchor.Center]));
        framed.remove();
        elsewhere.remove();
    });
});
