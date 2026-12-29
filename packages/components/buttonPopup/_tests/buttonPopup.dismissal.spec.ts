import {afterEach, beforeAll, describe, expect, it} from "vitest";
import {div, gradum, GradumEventManager} from "@gradum-kit/core";
import {GradumButtonPopup} from "../buttonPopup";

const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
//A press, as the dismissal sees it, then the click the event manager makes of it. The click is handed over
//directly: jsdom cannot tell the manager what is under the pointer.
const press = (target: EventTarget) => target.dispatchEvent(new MouseEvent("pointerdown", {composed: true}));
const click = (target: Node) => gradum(target).executeAction("gradum-click", undefined, new Event("click"));
const escape = () => document.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));

//Started before any button listens, so that a button's click is the event manager's, which `click` hands over.
beforeAll(() => GradumEventManager.instance);

const made: Element[] = [];
afterEach(() => made.splice(0).forEach(element => gradum(element).remove()));

const buttonPopup = (parent: Element = document.body) => {
    const button = GradumButtonPopup.create({text: "Menu", parent}) as GradumButtonPopup;
    made.push(button);
    return button;
};
const toggle = async (button: GradumButtonPopup) => {
    press(button);
    click(button);
    await frame();
};

describe("a button popup", () => {
    it("opens and closes on its button", async () => {
        const button = buttonPopup();
        await toggle(button);
        expect(button.popupOpen).toBe(true);
        await toggle(button);
        expect(button.popupOpen).toBe(false);
    });

    it("stays open on a press inside its popup", async () => {
        const button = buttonPopup();
        const entry = div({parent: button.popup});
        await toggle(button);
        press(entry);
        click(entry);
        expect(button.popupOpen).toBe(true);
    });

    it("opens again on one click after a press outside closed it", async () => {
        const button = buttonPopup();
        await toggle(button);
        press(document.body);
        expect(button.popupOpen).toBe(false);
        await toggle(button);
        expect(button.popupOpen).toBe(true);
    });

    it("opens again on one click after Escape closed it", async () => {
        const button = buttonPopup();
        await toggle(button);
        escape();
        expect(button.popupOpen).toBe(false);
        await toggle(button);
        expect(button.popupOpen).toBe(true);
    });

    it("holding another, keeps both open while the inner one is used, then closes them one at a time", async () => {
        const outer = buttonPopup();
        const inner = buttonPopup(outer.popup);
        const field = div({parent: inner.popup});
        await toggle(outer);
        await toggle(inner);
        expect([outer.popupOpen, inner.popupOpen]).toEqual([true, true]);

        press(field);
        click(field);
        expect([outer.popupOpen, inner.popupOpen]).toEqual([true, true]);

        press(document.body);
        expect([outer.popupOpen, inner.popupOpen]).toEqual([true, false]);
        press(document.body);
        expect(outer.popupOpen).toBe(false);
    });

    it("hides a plain element given as its popup, and closes it on a press outside", async () => {
        const panel = div({parent: document.body});
        made.push(panel);
        const button = GradumButtonPopup.create({text: "Menu", parent: document.body, popup: panel} as any) as GradumButtonPopup;
        made.push(button);
        expect(button.popupOpen).toBe(false);
        await toggle(button);
        expect(button.popupOpen).toBe(true);
        await frame();
        press(panel);
        expect(button.popupOpen).toBe(true);
        press(document.body);
        expect(button.popupOpen).toBe(false);
    });
});
