import {afterEach, beforeEach, describe, expect, it} from "vitest";
import {gradum} from "../../../gradumFunctions/gradumFunctions";
import {div} from "../../../elementCreation/basicElements";
import {Propagation} from "../../../gradumFunctions/event/event.types";
import {DefaultEventName} from "../../../types/eventNaming.types";
import {GradumEventManager} from "../gradumEventManager";

describe("capturing listeners", () => {
    let outer: HTMLElement;
    let inner: HTMLElement;
    let order: string[];

    const pointer = (type: string, x: number = 10) => {
        const event = new MouseEvent(type, {clientX: x, clientY: 10, button: 0, bubbles: true, cancelable: true});
        Object.defineProperties(event, {pointerId: {value: 1}, pointerType: {value: "mouse"}});
        document.dispatchEvent(event);
    };
    const click = () => {pointer("pointerdown"); pointer("pointerup");};

    beforeEach(() => {
        GradumEventManager.instance;
        order = [];
        outer = div({parent: document.body});
        inner = div({parent: outer});
        document.elementFromPoint = () => inner;
        document.elementsFromPoint = () => [inner, outer, document.body];
    });
    afterEach(() => outer.remove());

    it("run once per event, on the way down", () => {
        for (const [name, node] of Object.entries({outer, inner})) {
            gradum(node).on(DefaultEventName.click, () => {order.push(name)});
            gradum(node).on(DefaultEventName.click, () => {order.push("capture " + name)}, {capture: true});
        }
        click();
        expect(order).toEqual(["capture outer", "capture inner", "inner", "outer"]);
    });

    it("keep the event from going any further by stopping it", () => {
        gradum(outer).on(DefaultEventName.click, () => {
            order.push("capture");
            return Propagation.stopPropagation;
        }, {capture: true});
        gradum(inner).on(DefaultEventName.click, () => {order.push("inner")});
        click();
        expect(order).toEqual(["capture"]);
    });

    it("run once for a move, which has a single pass", () => {
        gradum(outer).on(DefaultEventName.move, () => {order.push("move")}, {capture: true});
        pointer("pointermove", 20);
        expect(order).toEqual(["move"]);
    });

    it("run when an action is executed on the element directly", () => {
        gradum(inner).on(DefaultEventName.click, () => {order.push("capture")}, {capture: true});
        gradum(inner).executeAction(DefaultEventName.click, undefined, new Event("click"));
        expect(order).toEqual(["capture"]);
    });
});
