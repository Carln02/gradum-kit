import {afterEach, describe, expect, it, vi} from "vitest";
import {ClickMode, gradum, GradumEventManager, InputDevice, Point} from "@gradum-kit/core";
import {GradumMarkingMenu} from "../markingMenu";
import {GradumMarkingMenuInteractor} from "../markingMenu.interactor";
import {PopupFallbackMode} from "../../popup/popup.types";

const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
const made: Node[] = [];
afterEach(() => {
    GradumMarkingMenu.current?.close();
    for (const node of made.splice(0)) (node as ChildNode).remove();
});

const menuOf = (count = 4, properties: object = {}) => {
    const entries = Array.from({length: count}, () => document.createElement("div"));
    const menu = GradumMarkingMenu.create({parent: document.body, angleSkew: 0, entries, ...properties} as any) as GradumMarkingMenu;
    made.push(menu);
    return menu;
};
const node = (parent: Node = document.body) => {
    const element = parent.appendChild(document.createElement("div"));
    made.push(element);
    return element;
};

//jsdom has no PointerEvent: a mouse event given the pointer's fields.
const pointer = (x: number, y: number) => Object.assign(
    new MouseEvent("pointerdown", {clientX: x, clientY: y, bubbles: true}), {pointerType: "mouse", pointerId: 1}) as any;

describe("opening a marking menu", () => {
    it("says what it was opened from, and closes the one open before", () => {
        const first = menuOf(), second = menuOf(), opener = node(), card = {};
        first.open(new Point(100, 100), {opener, openedOn: card});
        expect(first.opener).toBe(opener);
        expect(first.openedOn).toBe(card);
        expect(GradumMarkingMenu.current).toBe(first);

        second.open(new Point(100, 100));
        expect(gradum(first).isShown).toBe(false);
        expect(GradumMarkingMenu.current).toBe(second);
        second.close();
        expect(GradumMarkingMenu.current).toBeUndefined();
    });

    it("closes on a press outside it, but not on itself", async () => {
        const menu = menuOf();
        menu.open(new Point(100, 100));
        await frame();
        //Not bubbling: the dismissal captures it, and the page's event manager is left out of it.
        menu.entries[0].dispatchEvent(new MouseEvent("pointerdown"));
        expect(gradum(menu).isShown).toBe(true);
        document.body.dispatchEvent(new MouseEvent("pointerdown"));
        expect(gradum(menu).isShown).toBe(false);
    });

    it("chooses an entry, and closes unless told not to", () => {
        const menu = menuOf();
        const chosen = vi.fn();
        menu.onChoose.add(chosen);
        menu.open(new Point(100, 100));
        menu.choose(menu.entries[1]);
        expect(chosen).toHaveBeenCalledWith(menu.entries[1], expect.anything());
        expect(menu.selectedEntry).toBe(menu.entries[1]);
        expect(gradum(menu).isShown).toBe(false);

        menu.closeOnChoose = false;
        menu.open(new Point(100, 100));
        menu.choose(menu.entries[2]);
        expect(gradum(menu).isShown).toBe(true);
    });
});

describe("clicking a marking menu's entry", () => {
    it("chooses it, unless told not to", () => {
        const menu = menuOf();
        const chosen = vi.fn();
        menu.onChoose.add(chosen);
        menu.open(new Point(100, 100));
        menu.onEntryClicked.fire(menu.entries[2], new MouseEvent("click"));
        expect(chosen).toHaveBeenCalledWith(menu.entries[2], expect.anything());
        expect(menu.selectedEntry).toBe(menu.entries[2]);
        expect(gradum(menu).isShown).toBe(false);

        menu.clickChooses = false;
        menu.open(new Point(100, 100));
        menu.onEntryClicked.fire(menu.entries[1], new MouseEvent("click"));
        expect(chosen).toHaveBeenCalledTimes(1);
        expect(gradum(menu).isShown).toBe(true);
    });
});

describe("a marking menu following the press that opened it", () => {
    const press = (menu: GradumMarkingMenu) => {
        const manager = GradumEventManager.create({moveThreshold: 10});
        const operator = (manager as any).pointerOperator;
        const original = document.elementFromPoint;
        document.elementFromPoint = () => document.body;
        operator.pointerDown(pointer(100, 100));
        menu.open(new Point(100, 100));
        const followed = menu.followPress(manager);
        return {
            followed, manager,
            moveTo: (x: number, y: number) => operator.pointerMove(pointer(x, y)),
            releaseAt: (x: number, y: number) => operator.pointerUp(pointer(x, y)),
            done: () => {
                document.elementFromPoint = original;
                manager.destroy();
            }
        };
    };

    it("highlights by direction, and chooses on release, without the page seeing the press", () => {
        const menu = menuOf();
        const chosen = vi.fn(), dragged = vi.fn();
        menu.onChoose.add(chosen);
        document.body.addEventListener("gradum-drag", dragged);
        const gesture = press(menu);
        expect(gesture.followed).toBe(true);
        gesture.moveTo(160, 100);
        expect(menu.selectedEntry).toBe(menu.entries[1]);
        gesture.releaseAt(160, 100);
        expect(chosen).toHaveBeenCalledWith(menu.entries[1], expect.anything());
        expect(dragged).not.toHaveBeenCalled();
        document.body.removeEventListener("gradum-drag", dragged);
        gesture.done();
    });

    it("stays open to be clicked when released without a direction, or closes if told to", () => {
        const menu = menuOf();
        let gesture = press(menu);
        gesture.releaseAt(102, 100);
        expect(gradum(menu).isShown).toBe(true);
        gesture.done();

        menu.releaseOutside = "close";
        gesture = press(menu);
        gesture.releaseAt(102, 100);
        expect(gradum(menu).isShown).toBe(false);
        gesture.done();
    });

    it("only highlights when release does not choose", () => {
        const menu = menuOf({releaseChooses: false} as any);
        const chosen = vi.fn();
        menu.onChoose.add(chosen);
        const gesture = press(menu);
        gesture.moveTo(100, 40);
        gesture.releaseAt(100, 40);
        expect(chosen).not.toHaveBeenCalled();
        expect(gradum(menu).isShown).toBe(true);
        gesture.done();
    });
});

describe("a marking menu near the window's edge", () => {
    const sized = (menu: GradumMarkingMenu) => {
        for (const entry of menu.entries) {
            Object.defineProperty(entry, "offsetWidth", {value: 80});
            Object.defineProperty(entry, "offsetHeight", {value: 20});
        }
        return menu;
    };
    //Three entries fanning out to the right, from the top to the bottom.
    const fan = (properties: object = {}) => sized(menuOf(3, {startAngle: 0, endAngle: Math.PI, ...properties}));

    it("mirrors an arc that would go off the side, and leaves one that fits", () => {
        const menu = fan();
        menu.open(new Point(window.innerWidth - 20, 300));
        expect(menu.mirrored.x).toBe(true);
        expect(menu.mirrored.y).toBe(false);
        //The entry that was on the right is now on the left.
        expect(menu.getEntryInDirection(new Point(window.innerWidth - 100, 300))).toBe(menu.entries[1]);

        menu.open(new Point(300, 300));
        expect(menu.mirrored.x).toBe(false);
    });

    it("only shifts, or does nothing, when told to", () => {
        const menu = fan({fallbackModes: PopupFallbackMode.offset});
        menu.open(new Point(window.innerWidth - 20, 300));
        expect(menu.mirrored.x).toBe(false);
        expect(menu.position.x).toBeLessThan(window.innerWidth - 20);

        menu.fallbackModes = PopupFallbackMode.none;
        menu.open(new Point(window.innerWidth - 20, 300));
        expect(menu.position.x).toBe(window.innerWidth - 20);
    });
});

describe("GradumMarkingMenuInteractor", () => {
    const hold = (inputDevice = InputDevice.mouse, clickMode = ClickMode.left) =>
        ({inputDevice, clickMode, position: new Point(100, 100)}) as any;
    const carrying = (element: Node, settings: object) => {
        gradum(element).addInteractor(GradumMarkingMenuInteractor.with(settings) as any);
        return gradum(element).getInteractor("markingMenu") as GradumMarkingMenuInteractor;
    };

    it("is given its settings in advance", () => {
        const menu = menuOf();
        const interactor = carrying(node(), {menu, strayTolerance: 30});
        expect(interactor.menu).toBe(menu);
        expect(interactor.strayTolerance).toBe(30);
    });

    it("opens only for its devices and buttons", () => {
        const interactor = carrying(node(), {menu: menuOf(), devices: [InputDevice.touch]});
        expect(interactor.canOpen(hold(InputDevice.mouse))).toBe(false);
        expect(interactor.canOpen(hold(InputDevice.touch))).toBe(true);
        expect(interactor.canOpen(hold(InputDevice.touch, ClickMode.right))).toBe(false);
    });

    it("lets the innermost of two nested elements answer the same hold, or another rule", () => {
        const card = node(), clip = node(card);
        const cardMenu = menuOf(), clipMenu = menuOf();
        const onCard = carrying(card, {menu: cardMenu}), onClip = carrying(clip, {menu: clipMenu});

        //Heard outside-in: the clip takes over from the card.
        onCard.open(hold());
        expect(onClip.canOpen(hold())).toBe(true);
        //Heard inside-out: the card stands down.
        onClip.open(hold());
        expect(onCard.canOpen(hold())).toBe(false);

        const rule = GradumMarkingMenu.takesOver;
        GradumMarkingMenu.takesOver = (candidate, current) => candidate === card;
        expect(onCard.canOpen(hold())).toBe(true);
        GradumMarkingMenu.takesOver = rule;
    });

    it("opens on release for a device told to, unless the hold strayed", () => {
        const menu = menuOf();
        const interactor = carrying(node(), {menu, openOn: {touch: "release"}}) as any;
        interactor.longPress(hold(InputDevice.touch));
        expect(gradum(menu).isShown).toBe(false);
        interactor.clickEnd(hold(InputDevice.touch));
        expect(gradum(menu).isShown).toBe(true);
        expect(menu.opener).toBe(interactor.element);
        menu.close();

        interactor.longPress(hold(InputDevice.touch));
        interactor.drag({position: new Point(140, 100)});
        interactor.clickEnd(hold(InputDevice.touch));
        expect(gradum(menu).isShown).toBe(false);
    });

    it("opens on the hold, on what it is told", () => {
        const menu = menuOf();
        const interactor = carrying(node(), {menu, followPress: false, consumePress: false}) as any;
        interactor.targetOf = () => "card";
        interactor.longPress(hold());
        expect(gradum(menu).isShown).toBe(true);
        expect(menu.openedOn).toBe("card");
    });
});
