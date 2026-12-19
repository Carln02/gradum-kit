import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {gradum} from "../../../../../build/gradum-kit.esm";
import {Toolglass} from "../toolglass";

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
        gradum(glass).removeInteractor("key");
        glass.remove();
        vi.restoreAllMocks();
    });

    it("has 6 empty slots and starts hidden", () => {
        expect(glass.slots).toHaveLength(6);
        expect(glass.slots.every(slot => slot.childNodes.length === 0)).toBe(true);
        expect(glass.selectedEntry).toBeUndefined();
        expect(isShown()).toBe(false);
    });

    it("shows at the cursor while space is held, and stays there as the cursor moves", () => {
        press();
        expect(isShown()).toBe(true);
        expect(position()).toEqual([200, 300]);
        point("pointermove", 200, 230);
        press(); //A repeat, as the key is still held
        expect(position()).toEqual([200, 300]);
        expect(glass.slots[0].classList.contains("targeted")).toBe(true);
        wait();
        release();
        expect(isShown()).toBe(false);
        expect(glass.selectedEntry).toBe(glass.slots[0]);
        expect(glass.slots[0].classList.contains("targeted")).toBe(false);
    });

    it("picks nothing when released without moving", () => {
        press();
        wait();
        release();
        expect(glass.selectedEntry).toBeUndefined();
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
});
