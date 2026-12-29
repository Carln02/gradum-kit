import {afterEach, beforeAll, describe, expect, it} from "vitest";
import {div, gradum, GradumEventManager} from "@gradum-kit/core";
import {GradumDropdown} from "../dropdown";
import {GradumButtonPopup} from "../../buttonPopup/buttonPopup";

const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
//A press, as the dismissal sees it, then the click the event manager makes of it. The click is handed over
//directly: jsdom cannot tell the manager what is under the pointer.
const press = (target: EventTarget) => target.dispatchEvent(new MouseEvent("pointerdown", {composed: true}));
const click = (target: Node) => gradum(target).executeAction("gradum-click", undefined, new Event("click"));
const escape = () => document.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));

//Started before any selector listens, so that a selector's click is the event manager's, which `click` hands over.
beforeAll(() => GradumEventManager.instance);

const made: Element[] = [];
afterEach(() => made.splice(0).forEach(element => gradum(element).remove()));

const dropdown = (parent: Element = document.body) => {
    const made_ = GradumDropdown.create({parent, entries: ["a", "b"]} as any) as GradumDropdown;
    made.push(made_);
    return made_;
};
const toggle = async (target: GradumDropdown) => {
    press(target.selector);
    click(target.selector);
    await frame();
};

describe("a dropdown", () => {
    it("opens and closes on its selector", async () => {
        const target = dropdown();
        await toggle(target);
        expect(target.popupOpen).toBe(true);
        await toggle(target);
        expect(target.popupOpen).toBe(false);
    });

    it("opens again on one click after a press outside closed it", async () => {
        const target = dropdown();
        await toggle(target);
        press(document.body);
        expect(target.popupOpen).toBe(false);
        await toggle(target);
        expect(target.popupOpen).toBe(true);
    });

    it("opens again on one click after Escape closed it", async () => {
        const target = dropdown();
        await toggle(target);
        escape();
        expect(target.popupOpen).toBe(false);
        await toggle(target);
        expect(target.popupOpen).toBe(true);
    });

    it("inside a button popup, closes first, then the button popup on the next press outside", async () => {
        const menu = GradumButtonPopup.create({text: "Menu", parent: document.body}) as GradumButtonPopup;
        made.push(menu);
        const inner = dropdown(menu.popup);
        press(menu);
        click(menu);
        await frame();
        await toggle(inner);
        expect([menu.popupOpen, inner.popupOpen]).toEqual([true, true]);

        press(document.body);
        expect([menu.popupOpen, inner.popupOpen]).toEqual([true, false]);
        press(document.body);
        expect(menu.popupOpen).toBe(false);
    });

    it("hides a plain element given as its popup, and closes it on a press outside", async () => {
        const panel = div({parent: document.body});
        made.push(panel);
        const target = GradumDropdown.create({parent: document.body, popup: panel} as any) as GradumDropdown;
        made.push(target);
        expect(target.popupOpen).toBe(false);
        await toggle(target);
        expect(target.popupOpen).toBe(true);
        await frame();
        press(panel);
        expect(target.popupOpen).toBe(true);
        press(document.body);
        expect(target.popupOpen).toBe(false);
    });
});
