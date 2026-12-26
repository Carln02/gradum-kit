import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {ClickMode, Color, gradum, GradumButton, GradumEventManager} from "gradum-kit";
import {Toolglass} from "../../../../demoPackages/toolglass/toolglass";
import {BucketTool} from "../../../../demoPackages/basicTools/bucket.tool";
import {AddSquareTool} from "../tools/addSquare.tool";
import {SelectTool} from "../../../../demoPackages/basicTools/select.tool";
import {Canvas} from "../canvas/canvas";
import {Square} from "../square/square";

//jsdom has no innerText, which is what giving an element its text goes through.
if (!("innerText" in HTMLElement.prototype)) Object.defineProperty(HTMLElement.prototype, "innerText", {
    configurable: true,
    get() {return this.textContent},
    set(value) {this.textContent = value}
});

describe("toolglass", () => {
    let glass: Toolglass;
    let under: Element;
    let now = 0;

    const point = (type: string, x: number, y: number) => {
        const event = new MouseEvent(type, {clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true});
        Object.defineProperties(event, {pointerId: {value: 1}, pointerType: {value: "mouse"}});
        document.dispatchEvent(event);
    };
    const press = () => document.dispatchEvent(new KeyboardEvent("keydown", {key: " ", cancelable: true}));
    const release = () => document.dispatchEvent(new KeyboardEvent("keyup", {key: " "}));
    const tap = () => {press(); now += 50; release(); now += 50;};
    const wait = () => now += 1000;
    const isShown = () => gradum(glass).isShown;
    const position = () => [glass.position.x, glass.position.y];

    beforeEach(() => {
        vi.spyOn(performance, "now").mockImplementation(() => now);
        wait();
        under = document.body;
        document.elementFromPoint = () => under;
        document.elementsFromPoint = () => [under, document.documentElement];
        glass = Toolglass.create({parent: document.body}) as Toolglass;
        point("pointermove", 200, 300);
    });
    afterEach(() => {
        gradum(glass).removeInteractor("key").removeInteractor("edit"); //They listen on the document
        glass.remove();
        vi.restoreAllMocks();
    });

    it("has 6 empty slots and starts hidden", () => {
        expect(glass.slots).toHaveLength(6);
        expect(glass.slots.every(slot => !slot.tool)).toBe(true);
        expect(isShown()).toBe(false);
    });

    it("shows at the cursor while space is held, and stays there as the cursor moves", () => {
        press();
        expect(isShown()).toBe(true);
        expect(position()).toEqual([200, 300]);
        point("pointermove", 200, 230);
        press(); //A repeat, as the key is still held
        expect(position()).toEqual([200, 300]);
        wait();
        release();
        expect(isShown()).toBe(false);
    });

    it("stays after a double press, comes to the cursor on a single one, and hides on another double press", () => {
        tap();
        tap();
        expect(isShown()).toBe(true);
        wait();

        point("pointermove", 500, 400);
        expect(position()).toEqual([200, 300]);
        tap();
        expect(isShown()).toBe(true);
        expect(position()).toEqual([500, 400]);
        wait();

        tap();
        tap();
        expect(isShown()).toBe(false);
        expect(glass.pinned).toBe(false);
    });

    it("doesn't take two slow presses for a double one", () => {
        tap();
        wait();
        tap();
        expect(isShown()).toBe(false);
    });

    it("moves by its handle", () => {
        tap();
        tap();
        under = glass.querySelector(".toolglass-handle");
        point("pointerdown", 200, 300);
        point("pointermove", 230, 310);
        point("pointermove", 260, 340);
        point("pointerup", 260, 340);
        expect(position()).toEqual([260, 340]);
    });

    it("leaves space alone while typing", () => {
        const input = document.body.appendChild(document.createElement("input"));
        input.focus();
        press();
        expect(isShown()).toBe(false);
        release();
        input.remove();
    });

    const pin = () => {tap(); tap(); wait();};
    const editButton = () => glass.querySelector(".toolglass-edit");
    const clickOn = (element: Element) => {
        under = element;
        point("pointerdown", 10, 10);
        point("pointerup", 10, 10);
    };
    const dragTo = (from: Element, to: Element) => {
        under = from;
        point("pointerdown", 10, 10);
        point("pointermove", 40, 10);
        under = to;
        point("pointermove", 80, 10);
        const previews = document.querySelectorAll(".toolglass-preview").length;
        point("pointerup", 80, 10);
        return previews;
    };
    const button = (tools: any) => GradumButton.create({text: "Tool", tools, parent: document.body}) as GradumButton;
    const nameIn = (index: number) => gradum(glass.slots[index]).getToolName();
    //Objects are what is in the canvas, under the toolglass.
    const pressSlot = (slot: Element, ...below: Element[]) => {
        under = slot;
        document.elementsFromPoint = () => [slot, glass, ...below, document.body, document.documentElement];
        point("pointerdown", 10, 10);
    };
    const clickThrough = (slot: Element, ...below: Element[]) => {
        pressSlot(slot, ...below);
        point("pointerup", 10, 10);
    };

    it("stays in edit mode when space is released over the edit button", () => {
        press();
        under = editButton();
        wait();
        release();
        expect([glass.editing, glass.pinned, isShown()]).toEqual([true, true, true]);
        wait();
        pin();
        expect([glass.editing, glass.pinned, isShown()]).toEqual([false, false, false]);
    });

    it("toggles edit mode with the button while pinned", () => {
        pin();
        clickOn(editButton());
        expect(glass.editing).toBe(true);
        clickOn(editButton());
        expect([glass.editing, glass.pinned]).toEqual([false, true]);
    });

    it("fills, replaces, moves and empties slots by dragging, in edit mode only", () => {
        const [bucket, addSquare] = [button(BucketTool), button(AddSquareTool)];
        pin();
        expect(dragTo(bucket, glass.slots[0])).toBe(0);
        expect(nameIn(0)).toBeUndefined();

        glass.editing = true;
        expect(dragTo(bucket, glass.slots[0])).toBe(1);
        expect(document.querySelectorAll(".toolglass-preview")).toHaveLength(0);
        expect(nameIn(0)).toBe("bucket");
        expect(bucket.isConnected).toBe(true);

        dragTo(addSquare, glass.slots[0]);
        expect(nameIn(0)).toBe("addSquare");
        expect(glass.slots[0].style.borderColor).toBe("");
        expect(glass.slots[0].querySelector("input")).toBeNull();
        dragTo(glass.slots[0], glass.slots[3]);
        expect([nameIn(0), nameIn(3)]).toEqual([undefined, "addSquare"]);
        dragTo(glass.slots[3], document.body);
        expect(nameIn(3)).toBeUndefined();
        bucket.remove();
        addSquare.remove();
    });

    it("acts on what is under a slot, leaving the current tool as it was", () => {
        const [bucket, addSquare] = [button(BucketTool), button(AddSquareTool)];
        const square = Square.create({parent: document.body}) as Square;
        const manager = GradumEventManager.instance;
        manager.setTool(addSquare, ClickMode.left);
        pin();
        glass.slots[0].fill(bucket);
        (gradum(bucket).tools[0] as BucketTool).color = Color.from("#ff0000");

        clickThrough(glass.slots[0], square);
        expect(square.color.toString()).toBe(Color.from("#ff0000").toString());
        expect(manager.getCurrentTool(ClickMode.left)).toBe(addSquare);
        expect(gradum(addSquare).selected).toBe(true);
        [bucket, addSquare, square].forEach(element => element.remove());
    });

    it("keeps a drag on the object it began on, and does nothing over nothing", () => {
        const moveOn = button(SelectTool);
        const [first, second] = [0, 1].map(() => Square.create({parent: document.body}) as Square);
        pin();
        glass.slots[0].fill(moveOn);
        const before = [first, second].map(square => square.position);
        pressSlot(glass.slots[0], first);
        point("pointermove", 40, 10);
        document.elementsFromPoint = () => [second, document.documentElement];
        point("pointermove", 60, 10);
        point("pointerup", 60, 10);
        const after = [first, second].map(square => square.position);
        expect(after[0].x).toBeGreaterThan(before[0].x);
        expect(after[1]).toEqual(before[1]);

        pressSlot(glass.slots[0]);
        point("pointermove", 80, 10);
        point("pointerup", 80, 10);
        expect(first.position).toEqual(after[0]);
        GradumEventManager.instance.contextManager.clear();
        [moveOn, first, second].forEach(element => element.remove());
    });

    it("doesn't act while editing, not even on what it last acted on", () => {
        const bucket = button(BucketTool);
        const square = Square.create({parent: document.body}) as Square;
        const color = (value: string) => (gradum(bucket).tools[0] as BucketTool).color = Color.from(value);
        pin();
        glass.slots[0].fill(bucket);
        color("#ff0000");
        clickThrough(glass.slots[0], square);
        glass.editing = true;
        color("#0000ff");
        clickOn(glass.slots[0]);
        expect(square.color.toString()).toBe(Color.from("#ff0000").toString());
        [bucket, square].forEach(element => element.remove());
    });

    it("acts on every selected object", () => {
        const canvas = Canvas.create({parent: document.body}) as Canvas;
        const bucket = button(BucketTool);
        const squares = [0, 1, 2].map(() => Square.create({parent: canvas}) as Square);
        const context = GradumEventManager.instance.contextManager;
        context.set(squares[0]);
        context.add(squares[1]);
        const untouched = squares[2].color.toString();
        pin();
        glass.slots[0].fill(bucket);
        (gradum(bucket).tools[0] as BucketTool).color = Color.from("#00ff00");
        const label = squares[0].appendChild(document.createElement("p")); //What is pressed can be inside the object
        clickThrough(glass.slots[0], label, squares[0], canvas);
        const green = Color.from("#00ff00").toString();
        expect(squares.map(square => square.color.toString())).toEqual([green, green, untouched]);
        context.clear();
        gradum(canvas).removeInteractor("group"); //It listens on the body
        [canvas, bucket].forEach(element => element.remove());
    });

    it("shows the dragged icon, or the one named after the tool, or the tool's name", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        vi.stubGlobal("fetch", async (path: string) => ({
            ok: !path.includes("addSquare"), text: async () => `<svg xmlns="http://www.w3.org/2000/svg"/>`
        }));
        const wait = () => new Promise(resolve => setTimeout(resolve, 20));
        const [withIcon, named, unknown] = [GradumButton.create({leftIcon: "trash", tools: BucketTool}),
            button(BucketTool), button(AddSquareTool)] as GradumButton[];
        const look = (index: number) => [glass.slots[index].leftIcon?.icon, glass.slots[index].text];
        [withIcon, named, unknown].forEach((source, index) => glass.slots[index].fill(source));
        glass.slots[3].take(glass.slots[2]); //While its icon is still loading
        await wait();
        expect([0, 1, 2, 3].map(look)).toEqual(
            [["trash", ""], ["bucket", ""], [undefined, ""], [undefined, "Add square"]]);
        expect(withIcon.leftIcon.parentElement).toBe(withIcon);

        glass.slots[0].curry();
        glass.slots[4].take(glass.slots[3]);
        expect([0, 4].map(look)).toEqual([["trash", ""], [undefined, "Add square"]]);
        glass.slots[0].clear();
        expect(look(0)).toEqual([undefined, ""]);
        [named, unknown].forEach(element => element.remove());
        vi.unstubAllGlobals();
    });

    describe("currying", () => {
        const [red, blue] = ["#ff0000", "#0000ff"].map(color => Color.from(color));
        const hold = () => new Promise(resolve => setTimeout(resolve, 40));
        const curryButton = (index: number = 0) => glass.slots[index].querySelector(".toolglass-curry");
        const offered = () => !!glass.querySelector(".toolglass-curry.shown");
        let bucket: GradumButton;
        let square: Square;
        const tool = () => gradum(bucket).tools[0] as BucketTool;
        const paint = (index: number) => {
            clickThrough(glass.slots[index], square);
            return square.color.toString();
        };

        beforeEach(() => {
            GradumEventManager.instance.longPressDuration = 20;
            bucket = button(BucketTool);
            square = Square.create({parent: document.body}) as Square;
            tool().color = red;
            pin();
            glass.editing = true;
        });
        afterEach(() => {
            GradumEventManager.instance.longPressDuration = 500;
            bucket.remove();
            square.remove();
        });

        it("is not offered while dragging", async () => {
            under = bucket;
            point("pointerdown", 10, 10);
            point("pointermove", 40, 10);
            under = glass.slots[0];
            point("pointermove", 80, 10);
            await hold();
            expect(offered()).toBe(false);
            point("pointerup", 80, 10);
            expect([nameIn(0), glass.slots[0].curried]).toEqual(["bucket", false]);
        });

        it("is put away when the slot is dragged after a long press", async () => {
            glass.slots[0].fill(bucket);
            under = glass.slots[0];
            point("pointerdown", 10, 10);
            await hold();
            expect(offered()).toBe(true);
            point("pointermove", 40, 10);
            expect(offered()).toBe(false);
            under = glass.slots[1];
            point("pointermove", 80, 10);
            point("pointerup", 80, 10);
            expect([nameIn(0), nameIn(1), offered()]).toEqual([undefined, "bucket", false]);
        });

        it("curries a slot that is long pressed, by clicking the button", async () => {
            glass.slots[0].fill(bucket);
            under = glass.slots[0];
            point("pointerdown", 10, 10);
            await hold();
            point("pointerup", 10, 10);
            expect(offered()).toBe(true);
            clickOn(curryButton());
            expect([offered(), glass.slots[0].curried]).toEqual([false, true]);

            glass.slots[4].take(glass.slots[0]);
            expect([glass.slots[0].curried, glass.slots[4].curried]).toEqual([false, true]);
            expect(gradum(glass.slots[4]).toolIsCurryOf()).toBe("bucket");
            glass.editing = false;
            tool().color = blue;
            expect(paint(4)).toBe(red.toString());
        });

        it("is put away by pressing elsewhere, and not offered without settings to keep", async () => {
            const addSquare = button(AddSquareTool);
            glass.slots[0].fill(bucket);
            glass.slots[1].fill(addSquare);
            const longPress = async (element: Element) => {
                under = element;
                point("pointerdown", 10, 10);
                await hold();
                point("pointerup", 10, 10);
                return offered();
            };
            expect(await longPress(glass.slots[0])).toBe(true);
            clickOn(document.body);
            expect(offered()).toBe(false);
            expect(await longPress(glass.slots[1])).toBe(false);
            expect(await longPress(glass.slots[2])).toBe(false);
            glass.slots[0].curry();
            expect(await longPress(glass.slots[0])).toBe(false);
            addSquare.remove();
        });
    });
});
