import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {gradum} from "@gradum-kit/core";
import {GradumPopup} from "../popup";
import {lightDismiss} from "../popup.lightDismiss";

const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
//Not bubbling: the dismissal captures it, and the page's event manager is left out of it.
const press = (target: EventTarget) => target.dispatchEvent(new MouseEvent("pointerdown", {composed: true}));
const escape = () => document.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));

describe("lightDismiss", () => {
    let element: HTMLElement, outside: HTMLElement;
    beforeEach(() => {
        element = document.body.appendChild(document.createElement("div"));
        outside = document.body.appendChild(document.createElement("div"));
    });
    afterEach(() => {
        element.remove();
        outside.remove();
    });

    it("ignores the press that showed the element, then closes it on one outside", async () => {
        const onDismiss = vi.fn();
        lightDismiss(element, {onDismiss});
        press(outside);
        expect(onDismiss).not.toHaveBeenCalled();
        await frame();
        press(element.appendChild(document.createElement("span")));
        expect(onDismiss).not.toHaveBeenCalled();
        press(outside);
        expect(onDismiss).toHaveBeenCalledWith("press", expect.anything());
        press(outside);
        expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it("treats a press on a node the press removes as inside", async () => {
        const onDismiss = vi.fn();
        const copy = element.appendChild(document.createElement("button"));
        copy.addEventListener("pointerdown", () => copy.remove());
        lightDismiss(element, {onDismiss});
        await frame();
        press(copy);
        expect(onDismiss).not.toHaveBeenCalled();
    });

    it("closes on Escape unless told not to, and counts what it is told is inside", async () => {
        const onDismiss = vi.fn();
        const stop = lightDismiss(element, {onDismiss, escape: false, isInside: e => e.composedPath().includes(outside)});
        await frame();
        escape();
        press(outside);
        expect(onDismiss).not.toHaveBeenCalled();
        stop();

        lightDismiss(element, {onDismiss});
        await frame();
        escape();
        expect(onDismiss).toHaveBeenCalledWith("escape", expect.anything());
    });

    it("stops listening when stopped, even before it started", async () => {
        const onDismiss = vi.fn();
        lightDismiss(element, {onDismiss})();
        await frame();
        press(outside);
        expect(onDismiss).not.toHaveBeenCalled();
    });
});

describe("a popup", () => {
    it("hides on a press outside it, but not on its anchor", async () => {
        const anchor = document.body.appendChild(document.createElement("button"));
        const popup = GradumPopup.create({anchor}) as GradumPopup;
        popup.show(true);
        await frame();
        press(anchor);
        expect(gradum(popup).isShown).toBe(true);
        press(document.body);
        expect(gradum(popup).isShown).toBe(false);
        anchor.remove();
        gradum(popup).remove();
    });

    it("stays shown when it is not dismissible", async () => {
        const popup = GradumPopup.create({dismissible: false}) as GradumPopup;
        popup.show(true);
        await frame();
        press(document.body);
        escape();
        expect(gradum(popup).isShown).toBe(true);
        gradum(popup).remove();
    });
});
