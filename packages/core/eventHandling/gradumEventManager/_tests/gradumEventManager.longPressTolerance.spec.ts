import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {GradumEventManager} from "../gradumEventManager";
import {GradumEventName} from "../../../types/eventNaming.types";

//jsdom has no PointerEvent: a mouse event given the pointer's fields.
const pointer = (pointerType: string, x: number, y: number) => Object.assign(
    new MouseEvent("pointerdown", {clientX: x, clientY: y, bubbles: true}),
    {pointerType, pointerId: 1}) as unknown as PointerEvent;

describe("the long press's own tolerance", () => {
    let target: HTMLElement, restore: () => void;
    const fired: Record<string, number> = {};

    beforeEach(() => {
        vi.useFakeTimers();
        target = document.body.appendChild(document.createElement("div"));
        const original = document.elementFromPoint;
        document.elementFromPoint = () => target;
        restore = () => document.elementFromPoint = original;
        for (const name of [GradumEventName.longPress, GradumEventName.dragStart, GradumEventName.drag,
            GradumEventName.dragEnd, GradumEventName.click])
            target.addEventListener(name, () => fired[name] = (fired[name] ?? 0) + 1);
    });

    afterEach(() => {
        for (const key in fired) delete fired[key];
        restore();
        target.remove();
        vi.useRealTimers();
    });

    const hold = (manager: GradumEventManager, type: string, strayBy: number) => {
        const operator = (manager as any).pointerOperator;
        operator.pointerDown(pointer(type, 100, 100));
        operator.pointerMove(pointer(type, 100 + strayBy, 100));
        vi.advanceTimersByTime(manager.longPressDuration + 10);
        return () => operator.pointerUp(pointer(type, 100 + strayBy, 100));
    };

    it("lets a finger that has strayed past the drag threshold still hold, and the drag go on", () => {
        const manager = GradumEventManager.create({moveThreshold: 10});
        const release = hold(manager, "touch", 12);
        expect(fired[GradumEventName.dragStart]).toBe(1);
        expect(fired[GradumEventName.longPress]).toBe(1);
        release();
        expect(fired[GradumEventName.dragEnd]).toBe(1);
        expect(fired[GradumEventName.click]).toBeUndefined();
        manager.destroy();
    });

    it("gives up on a finger that strays past it", () => {
        const manager = GradumEventManager.create({moveThreshold: 10});
        hold(manager, "touch", 20)();
        expect(fired[GradumEventName.longPress]).toBeUndefined();
        manager.destroy();
    });

    it("keeps a mouse to the drag threshold, unless given its own", () => {
        const manager = GradumEventManager.create({moveThreshold: 10});
        hold(manager, "mouse", 12)();
        expect(fired[GradumEventName.longPress]).toBeUndefined();

        manager.longPressTolerance = {mouse: 30};
        hold(manager, "mouse", 12)();
        expect(fired[GradumEventName.longPress]).toBe(1);
        manager.destroy();
    });

    it("takes one number for every device", () => {
        const manager = GradumEventManager.create({moveThreshold: 10, longPressTolerance: 4});
        hold(manager, "touch", 6)();
        expect(fired[GradumEventName.longPress]).toBeUndefined();
        manager.destroy();
    });
});
