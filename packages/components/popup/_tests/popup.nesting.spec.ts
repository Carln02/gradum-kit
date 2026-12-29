import {afterEach, describe, expect, it, vi} from "vitest";
import {gradum, button, Point} from "@gradum-kit/core";
import {GradumPopup} from "../popup";
import {lightDismiss} from "../popup.lightDismiss";
import {GradumMarkingMenu} from "../../markingMenu/markingMenu";

const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
const press = (target: EventTarget) => target.dispatchEvent(new MouseEvent("pointerdown", {composed: true}));
const escape = () => document.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
const shown = (popup: GradumPopup) => gradum(popup).isShown;

const created: Element[] = [];
afterEach(() => {
    GradumMarkingMenu.current?.close();
    created.splice(0).forEach(element => gradum(element).remove());
});

//A menu opened from a button on the page, and a second popup opened from an entry inside the first.
async function openNested(properties: object = {}) {
    const trigger = button({parent: document.body});
    const parent = GradumPopup.create({anchor: trigger}) as GradumPopup;
    const entry = button({parent});
    const field = button();
    const child = GradumPopup.create({anchor: entry, children: [field], ...properties}) as GradumPopup;
    created.push(trigger, parent, child);
    parent.show(true);
    await frame();
    child.show(true);
    await frame();
    return {trigger, parent, entry, child, field};
}

describe("nested popups", () => {
    it("are reparented out of each other, so the child is not inside its parent", async () => {
        const {parent, child} = await openNested();
        expect(parent.contains(child)).toBe(false);
    });

    it("keep the parent shown when the child is pressed", async () => {
        const {parent, child, field} = await openNested();
        press(field);
        expect(shown(child)).toBe(true);
        expect(shown(parent)).toBe(true);
    });

    it("close one layer per press outside", async () => {
        const {parent, child} = await openNested();
        press(document.body);
        expect(shown(child)).toBe(false);
        expect(shown(parent)).toBe(true);
        press(document.body);
        expect(shown(parent)).toBe(false);
    });

    it("close only the child on a press in the parent outside it", async () => {
        const {parent, child, entry} = await openNested();
        press(parent);
        expect(shown(child)).toBe(false);
        expect(shown(parent)).toBe(true);
        press(entry);
        expect(shown(parent)).toBe(true);
    });

    it("close one layer per Escape", async () => {
        const {parent, child} = await openNested();
        escape();
        expect(shown(child)).toBe(false);
        expect(shown(parent)).toBe(true);
        escape();
        expect(shown(parent)).toBe(false);
    });

    it("close the child along with its parent", async () => {
        const {parent, child} = await openNested();
        parent.show(false);
        expect(shown(child)).toBe(false);
    });

    it("can be kept apart, each closed by any press outside it", async () => {
        const {parent, child, field} = await openNested({nested: false});
        press(field);
        expect(shown(child)).toBe(true);
        expect(shown(parent)).toBe(false);
        press(document.body);
        expect(shown(child)).toBe(false);
    });
});

describe("a nested popup dismissing its openers", () => {
    //Three deep: a menu, a popup opened from it, and one opened from that.
    async function openThree(properties: object = {}) {
        const {parent, child, field} = await openNested(properties);
        const deepEntry = button({parent: child});
        const grandchild = GradumPopup.create({anchor: deepEntry, ...properties}) as GradumPopup;
        created.push(grandchild);
        grandchild.show(true);
        await frame();
        return {parent, child, grandchild, field};
    }

    it("closes every layer on one press outside them all", async () => {
        const {parent, child, grandchild} = await openThree({dismissOpeners: true});
        press(document.body);
        expect([shown(grandchild), shown(child), shown(parent)]).toEqual([false, false, false]);
    });

    it("stops at the first layer the press is inside", async () => {
        const {parent, child, grandchild, field} = await openThree({dismissOpeners: true});
        press(field);
        expect([shown(grandchild), shown(child), shown(parent)]).toEqual([false, true, true]);
    });

    it("still closes one layer per Escape", async () => {
        const {parent, child, grandchild} = await openThree({dismissOpeners: true});
        escape();
        expect([shown(grandchild), shown(child), shown(parent)]).toEqual([false, true, true]);
    });
});

describe("a marking menu opened from a popup", () => {
    async function openMenu(properties: object = {}) {
        const trigger = button({parent: document.body});
        const popup = GradumPopup.create({anchor: trigger}) as GradumPopup;
        const entry = button({parent: popup});
        const menu = GradumMarkingMenu.create({parent: document.body, entries: [document.createElement("div")],
            ...properties} as any) as GradumMarkingMenu;
        created.push(trigger, popup, menu);
        popup.show(true);
        await frame();
        menu.open(new Point(100, 100), {opener: entry});
        await frame();
        return {popup, menu};
    }

    it("closes the popup with it on a press outside both", async () => {
        const {popup, menu} = await openMenu();
        press(document.body);
        expect(gradum(menu).isShown).toBe(false);
        expect(shown(popup)).toBe(false);
    });

    it("leaves the popup open on a press inside it", async () => {
        const {popup, menu} = await openMenu();
        press(popup);
        expect(gradum(menu).isShown).toBe(false);
        expect(shown(popup)).toBe(true);
    });

    it("leaves the popup open on a press inside the menu", async () => {
        const {popup, menu} = await openMenu();
        press(menu);
        expect(gradum(menu).isShown).toBe(true);
        expect(shown(popup)).toBe(true);
    });

    it("closes only itself when told to", async () => {
        const {popup, menu} = await openMenu({dismissOpeners: false});
        press(document.body);
        expect(gradum(menu).isShown).toBe(false);
        expect(shown(popup)).toBe(true);
    });
});

describe("unrelated popups", () => {
    it("all close on one press outside them", async () => {
        const first = GradumPopup.create({anchor: button({parent: document.body})}) as GradumPopup;
        const second = GradumPopup.create({anchor: button({parent: document.body})}) as GradumPopup;
        created.push(first, second, first.anchor, second.anchor);
        first.show(true);
        second.show(true);
        await frame();
        press(document.body);
        expect(shown(first)).toBe(false);
        expect(shown(second)).toBe(false);
    });
});

describe("lightDismiss layers", () => {
    it("nest an element shown inside another, and say why the inner one closed with it", async () => {
        const outer = document.body.appendChild(document.createElement("div"));
        const inner = outer.appendChild(document.createElement("div"));
        created.push(outer);
        const onOuter = vi.fn(), onInner = vi.fn();
        const stopOuter = lightDismiss(outer, {onDismiss: onOuter});
        lightDismiss(inner, {onDismiss: onInner});
        await frame();
        press(outer);
        expect(onInner).toHaveBeenCalledWith("press", expect.anything());
        expect(onOuter).not.toHaveBeenCalled();

        lightDismiss(inner, {onDismiss: onInner});
        await frame();
        stopOuter();
        expect(onInner).toHaveBeenLastCalledWith("opener", undefined);
        expect(onOuter).not.toHaveBeenCalled();
    });
});
