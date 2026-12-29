import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {GradumEventManager} from "../gradumEventManager";
import {GradumEventName} from "../../../types/eventNaming.types";
import {Point} from "../../../datatypes/point/point";

//jsdom has no PointerEvent: a mouse event given the pointer's fields.
const pointer = (x: number, y: number, pointerType = "mouse") => Object.assign(
    new MouseEvent("pointerdown", {clientX: x, clientY: y, bubbles: true}),
    {pointerType, pointerId: 1}) as unknown as PointerEvent;

describe("claiming a press", () => {
    let target: HTMLElement, restore: () => void, manager: GradumEventManager, operator: any;
    const fired: string[] = [];

    beforeEach(() => {
        vi.useFakeTimers();
        target = document.body.appendChild(document.createElement("div"));
        const original = document.elementFromPoint;
        document.elementFromPoint = () => target;
        restore = () => document.elementFromPoint = original;
        for (const name of [GradumEventName.clickStart, GradumEventName.click, GradumEventName.clickEnd,
            GradumEventName.longPress, GradumEventName.dragStart, GradumEventName.drag, GradumEventName.dragEnd])
            target.addEventListener(name, () => fired.push(name));
        manager = GradumEventManager.create({moveThreshold: 10, longPressDuration: 100});
        operator = (manager as any).pointerOperator;
    });

    afterEach(() => {
        fired.length = 0;
        manager.destroy();
        restore();
        target.remove();
        vi.useRealTimers();
    });

    it("needs a press in progress", () => {
        expect(manager.claimPress({})).toBe(false);
        expect(manager.pressOwner).toBeUndefined();
    });

    it("gives the rest of the press to its owner, and none of it to the page", () => {
        const owner = {}, moves: Point[] = [], releases: Point[] = [];
        operator.pointerDown(pointer(10, 10));
        vi.advanceTimersByTime(110);
        expect(manager.claimPress(owner, {onMove: p => moves.push(p), onRelease: p => releases.push(p)})).toBe(true);
        expect(manager.pressOwner).toBe(owner);
        fired.length = 0;

        operator.pointerMove(pointer(60, 10));
        operator.pointerUp(pointer(60, 10));
        expect(fired).toEqual([]);
        expect(moves).toEqual([new Point(60, 10)]);
        expect(releases).toEqual([new Point(60, 10)]);
        expect(manager.pressOwner).toBeUndefined();
    });

    it("ends what the page had begun, a drag included", () => {
        operator.pointerDown(pointer(10, 10, "touch"));
        operator.pointerMove(pointer(22, 10, "touch"));
        expect(fired).toContain(GradumEventName.dragStart);
        fired.length = 0;
        manager.claimPress({});
        expect(fired).toEqual([GradumEventName.dragEnd, GradumEventName.clickEnd]);
        operator.pointerUp(pointer(22, 10, "touch"));
        expect(fired).toEqual([GradumEventName.dragEnd, GradumEventName.clickEnd]);
    });

    it("leaves the next press to the page", () => {
        operator.pointerDown(pointer(10, 10));
        manager.claimPress({});
        operator.pointerUp(pointer(10, 10));
        fired.length = 0;
        operator.pointerDown(pointer(10, 10));
        operator.pointerUp(pointer(10, 10));
        expect(fired).toEqual([GradumEventName.clickStart, GradumEventName.click, GradumEventName.clickEnd]);
    });

    it("tells the owner when the browser takes the press away", () => {
        const onCancel = vi.fn();
        operator.pointerDown(pointer(10, 10));
        manager.claimPress({}, {onCancel});
        operator.pointerCancel(pointer(10, 10));
        expect(onCancel).toHaveBeenCalledTimes(1);
        expect(manager.pressOwner).toBeUndefined();
    });
});
