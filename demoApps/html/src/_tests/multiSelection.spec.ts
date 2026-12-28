import {afterEach, beforeAll, beforeEach, describe, expect, it} from "vitest";
import {ClickMode, Color, GradumButton, GradumEventManager, gradum, Point} from "gradum-kit";
import {Canvas} from "../canvas/canvas";
import {Square} from "../square/square";
import {SelectTool} from "../../../../packages/basicTools/select.tool";
import {DeleteTool} from "../../../../packages/basicTools/delete.tool";
import {BucketTool} from "../../../../packages/basicTools/bucket.tool";
import {SelectionBox} from "../../../../packages/basicTools/selectionBox/selectionBox";

const settle = () => new Promise(resolve => setTimeout(resolve, 0));

describe("multi-selection", () => {
    const context = () => GradumEventManager.instance.contextManager;
    const boxes = () => Array.from(document.body.children).filter(el => el instanceof SelectionBox) as SelectionBox[];
    const tools: Record<string, Element> = {};
    let a: Square, b: Square, c: Square, canvas: Canvas;
    let under: Element;

    const point = (type: string, x: number, y: number) => {
        const event = new MouseEvent(type, {clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true});
        Object.defineProperties(event, {pointerId: {value: 1}, pointerType: {value: "mouse"}});
        document.dispatchEvent(event);
    };
    const click = (el: Element) => {
        under = el;
        point("pointerdown", 0, 0);
        point("pointerup", 0, 0);
    };
    const shiftClick = (el: Element) => {
        document.dispatchEvent(new KeyboardEvent("keydown", {key: "Shift"}));
        click(el);
        document.dispatchEvent(new KeyboardEvent("keyup", {key: "Shift"}));
    };
    const drag = (el: Element, from: Point, ...to: Point[]) => {
        under = el;
        point("pointerdown", from.x, from.y);
        for (const p of to) point("pointermove", p.x, p.y);
        point("pointerup", to.at(-1).x, to.at(-1).y);
    };
    const hold = (tool: string) => GradumEventManager.instance.setTool(tools[tool], ClickMode.left);

    beforeAll(() => {
        document.elementFromPoint = () => under;
        document.elementsFromPoint = () => [under, document.body];
        tools.select = GradumButton.create({tools: SelectTool}) as Element;
        tools.delete = GradumButton.create({tools: DeleteTool}) as Element;
        tools.bucket = GradumButton.create({tools: BucketTool}) as Element;
    });

    beforeEach(async () => {
        canvas = Canvas.create({parent: document.body}) as Canvas;
        [a, b, c] = [100, 500, 900].map(x =>
            Square.create({parent: canvas, size: 100, position: new Point(x, 100)}) as Square);
        hold("select");
        await settle();
    });
    afterEach(() => {
        context().clear();
        gradum(canvas).removeInteractor("group");
        canvas.remove();
    });

    it("selects on click, toggles on shift-click, and clears on the background", () => {
        click(a);
        shiftClick(b);
        expect(context().objects).toEqual([a, b]);
        expect(boxes().map(box => box.target)).toEqual([a, b]);

        shiftClick(a);
        expect(context().objects).toEqual([b]);
        expect(boxes()).toHaveLength(1);

        click(c);
        expect(context().objects).toEqual([c]);
        click(canvas);
        expect(context().size).toBe(0);
        expect(boxes()).toHaveLength(0);
    });

    it("moves the selection together, and keeps it selected", () => {
        click(a);
        shiftClick(b);
        drag(b, new Point(0, 0), new Point(20, 0), new Point(30, 10));
        expect(a.position).toEqual(new Point(130, 110));
        expect(b.position).toEqual(new Point(530, 110));
        expect(c.position).toEqual(new Point(900, 100));
        expect(context().objects).toEqual([a, b]);

        click(a);
        expect(context().objects).toEqual([a]);
    });

    it("moves only what is dragged when that isn't selected", () => {
        click(a);
        shiftClick(b);
        drag(c, new Point(0, 0), new Point(20, 0));
        expect([a.position.x, b.position.x, c.position.x]).toEqual([100, 500, 920]);
        expect(context().objects).toEqual([c]);
    });

    it("turns every object by the angle of the one whose handle is dragged", async () => {
        click(a);
        shiftClick(b);
        await settle();
        drag(boxes()[0].rotateHandles[0], new Point(150, 100), new Point(150, 120));
        expect(a.rotation).toBeCloseTo(Math.atan2(20, 50));
        expect(b.rotation).toBeCloseTo(a.rotation);
        expect(a.position.x).toBeCloseTo(100);
        expect(b.position.x).toBeCloseTo(500);
        expect(c.rotation).toBe(0);
        expect(context().objects).toEqual([a, b]);
    });

    //The handles resize about the centre, so each object grows by twice the drag and stays centred.
    it("resizes every object by the same amount", async () => {
        click(a);
        shiftClick(b);
        await settle();
        const box = boxes()[1];
        //The bottom-right grip holds the top-left corner still, so the size grows by the drag alone.
        const corners = [a, b].map(square => square.getBoundingClientRect().topLeft);
        drag(box.resizeHandles[3], new Point(550, 150), new Point(570, 180));
        [a, b].forEach((square, index) => {
            expect(square.size.x).toBeCloseTo(120);
            expect(square.size.y).toBeCloseTo(130);
            expect(square.getBoundingClientRect().topLeft.x).toBeCloseTo(corners[index].x);
            expect(square.getBoundingClientRect().topLeft.y).toBeCloseTo(corners[index].y);
        });
    });

    it("keeps the selection for the other tools, which apply to all of it", async () => {
        click(a);
        shiftClick(b);
        document.body.append(tools.bucket);
        click(tools.bucket);
        expect(GradumEventManager.instance.getCurrentToolName(ClickMode.left)).toBe("bucket");
        (gradum(tools.bucket).tools[0] as BucketTool).color = Color.from("#123456");
        const untouched = c.color;
        click(a);
        expect(a.color.toString()).toBe(Color.from("#123456").toString());
        expect(b.color.toString()).toBe(a.color.toString());
        expect(c.color).toBe(untouched);

        hold("delete");
        click(b);
        await settle();
        expect(Array.from(canvas.children)).toEqual([c]);
        expect(context().size).toBe(0);
        expect(boxes()).toHaveLength(0);
    });
});
