import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {GradumEventManager} from "../gradumEventManager";
import {gradum} from "../../../gradumFunctions/gradumFunctions";
import {DefaultEventName, GradumEventName} from "../../../types/eventNaming.types";
import {GradumEvent} from "../../events/gradumEvent";
import {Propagation} from "../../../gradumFunctions/event/event.types";
import {ClickMode} from "../gradumEventManager.types";

const point = (type: string, x: number, y: number) => {
    const event = new MouseEvent(type, {clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true});
    Object.defineProperties(event, {pointerId: {value: 1}, pointerType: {value: "mouse"}});
    document.dispatchEvent(event);
};

describe("the interact event", () => {
    const fromPoint = document.elementFromPoint;
    const fromPoints = document.elementsFromPoint;
    let manager: GradumEventManager;
    let el: HTMLElement;

    beforeEach(() => {
        manager = GradumEventManager.instance;
        el = document.body.appendChild(document.createElement("div"));
        document.elementFromPoint = () => el;
        document.elementsFromPoint = () => [el, document.body];
    });
    afterEach(() => {
        document.elementFromPoint = fromPoint;
        document.elementsFromPoint = fromPoints;
    });

    const record = () => {
        const names: string[] = [];
        gradum(el).on(DefaultEventName.interact, (e: any) => {names.push(e.inputEventName)});
        return names;
    };

    it("accompanies click, move and drag events", () => {
        const names = record();
        point("pointerdown", 0, 0);
        point("pointerup", 0, 0);
        expect(names).toEqual([GradumEventName.clickStart, GradumEventName.click, GradumEventName.clickEnd]);

        names.length = 0;
        point("pointerdown", 0, 0);
        point("pointermove", 50, 0);
        point("pointerup", 50, 0);
        expect(names).toEqual([GradumEventName.clickStart, GradumEventName.move, GradumEventName.dragStart,
            GradumEventName.drag, GradumEventName.dragEnd, GradumEventName.clickEnd]);
    });

    it("accompanies key and wheel events, with their data", () => {
        const events: any[] = [];
        gradum(document.body).on(DefaultEventName.interact, (e: any) => {events.push(e)});
        point("pointermove", 5, 5);
        events.length = 0;

        document.dispatchEvent(new KeyboardEvent("keydown", {key: "a"}));
        document.dispatchEvent(new KeyboardEvent("keyup", {key: "a"}));
        document.body.dispatchEvent(new WheelEvent("wheel", {deltaY: 100}));

        expect(events.map(e => e.inputEventName)).toEqual(
            [GradumEventName.keyPressed, GradumEventName.keyReleased, GradumEventName.scroll]);
        expect(events[0].keyPressed).toBe("a");
        expect(events[2].delta.y).toBe(100);
    });

    it("still fires when the event itself is stopped or removes its target", () => {
        const heard = vi.fn();
        gradum(document.body).on(DefaultEventName.interact, (e: any) => {heard(e.inputEventName)});
        gradum(el).on(GradumEventName.clickStart, () => {
            el.remove();
            return Propagation.stopPropagation;
        });
        point("pointerdown", 0, 0);
        expect(heard).toHaveBeenCalledWith(GradumEventName.clickStart);
        point("pointerup", 0, 0);
    });

    it("carries a prevented default to the event it accompanies", () => {
        gradum(el).on(DefaultEventName.interact, (e: any) => {e.preventDefault()});
        point("pointermove", 5, 5);
        const native = new KeyboardEvent("keydown", {key: "b", cancelable: true});
        document.dispatchEvent(native);
        document.dispatchEvent(new KeyboardEvent("keyup", {key: "b"}));
        expect(native.defaultPrevented).toBe(true);
    });

    it("reaches tool behaviors", () => {
        const behavior = vi.fn();
        const tool = document.body.appendChild(document.createElement("button"));
        gradum(tool).makeTool("interact-probe").addToolBehavior(GradumEventName.interact, behavior, "interact-probe");
        manager.setTool(tool, ClickMode.left);
        point("pointerdown", 0, 0);
        expect(behavior.mock.calls[0][1]).toBe(el);
        point("pointerup", 0, 0);
        manager.setTool(undefined, ClickMode.left);
    });

    it("solves constrainers once per input event, and names that event to checkers", () => {
        gradum(el).on(DefaultEventName.interact, () => {});
        const solver = vi.fn();
        const checker = vi.fn(() => true);
        gradum(document.body).makeConstrainer("probe");
        gradum(document.body).getConstrainerTriggerList("probe").add(el);
        gradum(document.body)
            .addSolver({name: "solve", constrainer: "probe", callback: p => {if (p.target === el) solver(p.eventType)}})
            .addChecker({name: "check", constrainer: "probe", callback: checker});

        gradum(el).executeAction(GradumEventName.interact, "t", new GradumEvent({
            eventName: GradumEventName.interact, inputEventName: GradumEventName.click, eventManager: manager}));
        expect(solver).not.toHaveBeenCalled();
        expect(checker.mock.calls[0]?.[0 as never]).toMatchObject({eventType: GradumEventName.click});

        gradum(el).executeAction(GradumEventName.click, "t", new GradumEvent({
            eventName: GradumEventName.click, eventManager: manager}));
        expect(solver).toHaveBeenCalledWith(GradumEventName.click);
    });
});
