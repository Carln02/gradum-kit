import {describe, it, expect, vi, beforeEach, afterEach} from "vitest";
import {GradumDrawer} from "../drawer";
import {div, Side} from "@gradum-kit/core";

//TDB-64: with `hideOverflow`, a panel whose content shrank left the container at its old size. The observer
//was held off until the drawer's first transition, which a drawer built open never has, and lost count of
//transitions bubbling from the panel's content. A `refresh` made in the same turn as the change measured the
//panel before the change was laid out.
describe("a drawer whose panel shrinks", () => {
    const frames: FrameRequestCallback[] = [];
    const observers: ResizeObserverCallback[] = [];
    let raf: ReturnType<typeof vi.spyOn>;
    let size = 289;

    beforeEach(() => {
        frames.length = 0;
        observers.length = 0;
        size = 289;
        raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation(cb => frames.push(cb));
        (globalThis as any).ResizeObserver = class {
            constructor(callback: ResizeObserverCallback) {observers.push(callback);}
            observe() {} unobserve() {} disconnect() {}
        };
    });
    afterEach(() => raf.mockRestore());

    const runFrames = () => frames.splice(0).forEach(frame => frame(0));

    const openDrawer = () => {
        const drawer = GradumDrawer.create({parent: document.body, side: Side.left, hideOverflow: true,
            open: true, panel: div()}) as GradumDrawer;
        Object.defineProperty(drawer.panel, "offsetWidth", {get: () => size, configurable: true});
        drawer.refresh(true);
        runFrames();
        return drawer;
    };

    it("follows it from the observer, though the drawer has never moved", () => {
        const drawer = openDrawer();
        expect(drawer.translation).toBe(289);

        size = 224;
        observers.at(-1)([], undefined);

        expect(drawer.translation).toBe(224);
        drawer.remove();
    });

    it("ignores transitions of the panel's content, even one that never ends", () => {
        const drawer = openDrawer();
        drawer.panel.appendChild(div());
        drawer.panel.firstElementChild.dispatchEvent(new Event("transitionstart", {bubbles: true}));

        size = 224;
        observers.at(-1)([], undefined);

        expect(drawer.translation).toBe(224);
        drawer.remove();
    });

    it("ends at the new size when refreshed in the same turn as the change", () => {
        const drawer = openDrawer();

        drawer.refresh();           //The change is not laid out yet: the old size is measured.
        expect(drawer.translation).toBe(289);
        size = 224;                 //Laid out by the next frame.
        runFrames();

        expect(drawer.translation).toBe(224);
        expect(drawer.panelContainer.style.width).toBe("224px");
        drawer.remove();
    });
});
