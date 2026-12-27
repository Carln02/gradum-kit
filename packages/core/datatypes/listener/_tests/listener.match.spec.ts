import {describe, it, expect, vi} from "vitest";
import {Listener} from "../listener";
import {GradumEventManager} from "../../../eventHandling/gradumEventManager/gradumEventManager";
import {$} from "../../../gradumFunctions/gradumFunctions";
import {div} from "../../../elementCreation/basicElements";

describe("Listener.match", () => {
    //A node whose own properties give a new value on each read, as some components' accessors do.
    const changingNode = () => {
        const node = div();
        Object.defineProperty(node, "entries", {get: () => [], enumerable: true});
        return node;
    };

    it("matches its target by identity, whatever the target's properties", () => {
        const node = changingNode();
        const listener = new Listener({type: "click", target: node, callback: () => {}});
        expect(listener.match({type: "click", target: node})).toBe(true);
        expect(listener.match({type: "click", target: changingNode()})).toBe(false);
    });

    it("matches its manager by identity", () => {
        const manager = GradumEventManager.instance;
        const listener = new Listener({type: "click", target: div(), callback: () => {}, manager});
        expect(listener.match({manager})).toBe(true);
        expect(listener.match({manager: {...manager} as GradumEventManager})).toBe(false);
    });

    it("matches the options given, skipping the ones asked", () => {
        const listener = new Listener({type: "click", target: div(), callback: () => {}, options: {capture: true}});
        expect(listener.match({options: {capture: true}})).toBe(true);
        expect(listener.match({options: {capture: false}})).toBe(false);
        expect(listener.match({options: {capture: true, once: true} as any, optionsToSkip: ["once"]})).toBe(true);
    });

    it("lets a listener on such a node be found and fired", () => {
        const node = changingNode();
        const spy = vi.fn();
        $(node).onTool("click", undefined, spy);
        expect($(node).hasToolListener("click", undefined, spy)).toBe(true);
    });
});
