import {
    Anchor, DefaultEventName, div, gradum, GradumButton, GradumDragEvent, GradumEvent, GradumMarkingMenu,
    GradumMarkingMenuProperties, Point, Propagation
} from "../../../../../build/gradum-kit/gradum-kit.esm";
import {box} from "../../demoBox/demoBox";
import "./markingMenu.css";

//On the body, as the menu is placed in viewport coordinates: inside a box that moves on hover, it would follow it.
function makeMenu(properties: GradumMarkingMenuProperties = {}): GradumMarkingMenu {
    const menu = GradumMarkingMenu.create({
        values: ["Copy", "Paste", "Cut", "Undo", "Redo", "Delete"],
        parent: document.body,
        ...properties
    }) as GradumMarkingMenu;
    document.addEventListener("scroll", () => menu.show(false), {passive: true});
    return menu;
}

//An area to open the menu from: drag towards an entry and release to pick it, or click to leave the menu open.
function makePad(menu: GradumMarkingMenu): HTMLElement {
    const pad = div({classes: "marking-menu-pad", text: "Drag towards an entry, or click"});
    const highlight = (target?: HTMLElement) =>
        menu.entries.forEach(entry => gradum(entry).toggleClass("targeted", entry === target));
    const open = (position: Point) => {
        menu.select.deselectAll();
        menu.show(true, position);
    };

    gradum(pad).on(DefaultEventName.click, (e: GradumEvent) => {
        open(e.position);
        return Propagation.stopPropagation;
    }).on(DefaultEventName.dragStart, (e: GradumDragEvent) => {
        open(e.origins.first);
        return Propagation.stopPropagation;
    }).on(DefaultEventName.drag, (e: GradumDragEvent) => {
        highlight(menu.getEntryInDirection(e.position));
        return Propagation.stopPropagation;
    }).on(DefaultEventName.dragEnd, (e: GradumDragEvent) => {
        highlight();
        menu.selectEntryInDirection(e.position);
        menu.show(false);
        return Propagation.stopPropagation;
    });

    menu.onSelect.add((selected: boolean, entry: HTMLElement) => {
        if (!selected) return;
        pad.textContent = `Picked: ${entry.textContent}`;
        menu.show(false);
    });
    return pad;
}

//Opens the menu in the middle of its pad and leaves it there, to see what the other buttons change.
function toggleButton(menu: GradumMarkingMenu, pad: HTMLElement): GradumButton {
    return GradumButton.create({
        text: "Toggle menu",
        onClick: () => {
            const {left, top, width, height} = pad.getBoundingClientRect();
            menu.show(undefined, new Point(left + width / 2, top + height / 2));
        }
    }) as GradumButton;
}

function button(text: string, onClick: () => void): GradumButton {
    return GradumButton.create({text, onClick}) as GradumButton;
}

function markingMenuTest1() {
    box("GradumMarkingMenu — Basics").addContent(makePad(makeMenu()));
}

function markingMenuTest2() {
    const menu = makeMenu({angleSkew: 0});
    const pad = makePad(menu);

    box("GradumMarkingMenu — Layout (updates while open)")
        .addContent(pad, toggleButton(menu, pad))
        .addContent(
            button("Circle", () => {menu.semiMajor = 60; menu.semiMinor = 60;}),
            button("Wide ellipse", () => {menu.semiMajor = 100; menu.semiMinor = 50;}),
            button("Right half", () => {menu.startAngle = 0; menu.endAngle = Math.PI;}),
            button("Full turn", () => {menu.startAngle = 0; menu.endAngle = Math.PI * 2;}),
            button("angleSkew = 0", () => menu.angleSkew = 0),
            button("angleSkew = 0.2", () => menu.angleSkew = 0.2)
        );
}

function markingMenuTest3() {
    const menu = makeMenu({values: ["One", "Two", "Three"]});
    const pad = makePad(menu);

    box("GradumMarkingMenu — Adding, removing and disabling entries")
        .addContent(pad, toggleButton(menu, pad))
        .addContent(
            button("Add entry", () => menu.select.addEntry(menu.createEntry(`Entry ${menu.entries.length + 1}`))),
            button("Remove last", () => menu.select.removeEntry(menu.entries[menu.entries.length - 1])),
            button("Disable first", () => menu.select.enable(false, menu.entries[0])),
            button("Enable all", () => menu.select.enable(true))
        );
}

function markingMenuTest4() {
    const menu = makeMenu();
    const pad = makePad(menu);
    gradum(pad).addClass("with-center"); //Marks where the toggle button opens the menu

    box("GradumMarkingMenu — Anchor (the point of the ellipse that sits at the cursor)")
        .addContent(pad, toggleButton(menu, pad))
        .addContent(
            button("Center", () => menu.anchor = Anchor.Center),
            button("Top left", () => menu.anchor = Anchor.TopLeft),
            button("Bottom right", () => menu.anchor = Anchor.BottomRight),
            button("Top middle", () => menu.anchor = Anchor.TopMiddle)
        );
}

function markingMenuTest5() {
    const menu = makeMenu();
    const pad = makePad(menu);

    //The default styles place the entries on the ring, so the custom ones start from them.
    const {in: shown, out: hidden} = menu.transition.styles;
    const custom = {
        styles: {
            in: (index: number, total: number, entry: Element) => ({
                ...shown(index, total, entry) as object,
                scale: 1,
                rotate: "0deg",
                transition: "0.4s cubic-bezier(0.3, 1.8, 0.5, 1)",
                transitionDelay: `${index * 0.05}s`,
                transitionProperty: "opacity, left, top, transform, scale, rotate"
            }),
            out: (index: number, total: number, entry: Element) => ({
                ...hidden(index, total, entry) as object,
                scale: 0.2,
                rotate: "-90deg",
                transition: "0.25s ease-in",
                transitionDelay: `${(total - 1 - index) * 0.05}s`,
                transitionProperty: "opacity, left, top, transform, scale, rotate"
            })
        }
    };
    const setTransition = (transition: object, hideDelay: number) => {
        menu.transition = transition;
        menu.hideDelay = hideDelay;
    };
    //The last of the 6 entries is gone after 5 delays of 0.05s and its own 0.25s.
    setTransition(custom, 0.5);

    box("GradumMarkingMenu — Custom transition (entries pop in and out one by one)")
        .addContent(pad, toggleButton(menu, pad))
        .addContent(
            button("Custom", () => setTransition(custom, 0.5)),
            button("Default", () => setTransition({}, 0.15))
        );
}

export function setupMarkingMenuTests() {
    markingMenuTest1();
    markingMenuTest2();
    markingMenuTest3();
    markingMenuTest4();
    markingMenuTest5();
}
