import {describe, it, expect, beforeEach} from "vitest";
import {GradumContextManager} from "../contextManager";
import {gradum} from "../../../gradumFunctions/gradumFunctions";
import {GradumModel} from "../../../mvc/model/model";

let manager: GradumContextManager;
const el = () => document.body.appendChild(document.createElement("div"));
const isSelected = (element: Element) => gradum(element).selected;

beforeEach(() => {
    manager = new GradumContextManager();
});

describe("GradumContextManager", () => {
    it("has a default instance that stays the same", () => {
        expect(GradumContextManager.instance).toBeInstanceOf(GradumContextManager);
        expect(GradumContextManager.instance).toBe(GradumContextManager.instance);
        expect(GradumContextManager.allManagers).toContain(manager);
    });

    it("adds an object once", () => {
        const a = el();
        manager.add(a).add(a);
        expect(manager.objects).toEqual([a]);
        expect(manager.has(a)).toBe(true);
    });

    it("removes and clears", () => {
        const a = el(), b = el();
        manager.add(a).add(b).remove(a);
        expect(manager.objects).toEqual([b]);
        manager.clear();
        expect(manager.size).toBe(0);
    });

    it("set replaces everything with one object", () => {
        const a = el(), b = el(), c = el();
        manager.add(a).add(b).set(c);
        expect(manager.objects).toEqual([c]);
    });

    it("updates selected by default, following the updateSelected field", () => {
        const a = el(), b = el();
        manager.add(a);
        expect(isSelected(a)).toBe(true);

        manager.updateSelected = false;
        manager.add(b);
        expect(isSelected(b)).toBe(false);
        manager.remove(a);
        expect(isSelected(a)).toBe(true);
    });

    it("lets the argument override the field", () => {
        const a = el();
        manager.add(a, false);
        expect(isSelected(a)).toBe(false);
    });

    it("updates selected when asked", () => {
        const a = el(), b = el();
        manager.add(a, true).add(b, true);
        expect(isSelected(a)).toBe(true);
        expect(a.classList.contains("selected")).toBe(true);

        manager.remove(a, true);
        expect(isSelected(a)).toBe(false);
        expect(isSelected(b)).toBe(true);

        manager.clear(true);
        expect(isSelected(b)).toBe(false);
    });

    it("set deselects the others and selects the new one, keeping it if already in", () => {
        const a = el(), b = el();
        manager.add(a, true).add(b, true).set(b, true);
        expect(isSelected(a)).toBe(false);
        expect(isSelected(b)).toBe(true);
        expect(manager.objects).toEqual([b]);
    });

    it("works on plain objects", () => {
        const item = {};
        manager.add(item, true);
        expect(gradum(item).selected).toBe(true);
        manager.clear(true);
        expect(gradum(item).selected).toBe(false);
    });

    it("removes the objects inside a removed ancestor", () => {
        const parent = el(), child = parent.appendChild(document.createElement("div"));
        const grandchild = child.appendChild(document.createElement("div"));
        const other = el();
        manager.add(parent).add(grandchild).add(other).remove(parent);

        expect(manager.objects).toEqual([other]);
        expect(isSelected(grandchild)).toBe(false);
    });

    it("cascades across shadow roots", () => {
        const host = el();
        const inner = host.attachShadow({mode: "open"}).appendChild(document.createElement("div"));
        manager.add(host).add(inner).remove(host);
        expect(manager.size).toBe(0);
    });

    it("keeps the objects inside when removeDescendants is off", () => {
        const parent = el(), child = parent.appendChild(document.createElement("div"));
        manager.add(parent).add(child).remove(parent, true, false);
        expect(manager.objects).toEqual([child]);

        manager.removeDescendants = false;
        manager.add(parent).remove(parent);
        expect(manager.objects).toEqual([child]);
        expect(isSelected(child)).toBe(true);
    });

    it("does not remove ancestors of a removed object", () => {
        const parent = el(), child = parent.appendChild(document.createElement("div"));
        manager.add(parent).add(child).remove(child);
        expect(manager.objects).toEqual([parent]);
    });

    it("set keeps a child whose ancestor is dropped", () => {
        const parent = el(), child = parent.appendChild(document.createElement("div"));
        manager.add(parent).add(child);
        const changes: boolean[] = [];
        gradum(child).onSelected.add(value => changes.push(value));

        manager.set(child);
        expect(manager.objects).toEqual([child]);
        expect(isSelected(parent)).toBe(false);
        expect(changes).toEqual([]);
    });

    it("applies a callback to every object", () => {
        const a = el(), b = el();
        const seen: [object, number][] = [];
        manager.add(a).add(b).apply((object, index) => seen.push([object, index]));
        expect(seen).toEqual([[a, 0], [b, 1]]);
    });

    it("finds the closest match, and every distinct one", () => {
        const section = document.body.appendChild(document.createElement("section"));
        const a = section.appendChild(document.createElement("div"));
        const b = section.appendChild(document.createElement("div"));
        const loose = el();

        manager.add(loose).add(a).add(b);
        expect(manager.closest("section")).toBe(section);
        expect(manager.closestAll("section")).toEqual([section]);
        expect(manager.closest("article")).toBeNull();
        expect(manager.closestAll(HTMLDivElement)).toEqual([loose, a, b]);
    });
});

describe("models in the context", () => {
    const shared = () => {
        const data = GradumModel.create({data: {}, initialize: true});
        const a = el(), b = el();
        gradum(a).model = data;
        gradum(b).model = data;
        return {data, a, b};
    };

    it("selects every element the model is attached to", () => {
        const {data, a, b} = shared();
        manager.add(data);
        expect(isSelected(a)).toBe(true);
        expect(isSelected(b)).toBe(true);

        manager.remove(data);
        expect(isSelected(a)).toBe(false);
        expect(isSelected(b)).toBe(false);
    });

    it("keeps an element selected while it is still in the context on its own", () => {
        const {data, a, b} = shared();
        manager.add(a).add(data).remove(data);
        expect(isSelected(a)).toBe(true);
        expect(isSelected(b)).toBe(false);
    });

    it("keeps an element selected while its model is still in the context", () => {
        const {data, a} = shared();
        manager.add(data).add(a).remove(a);
        expect(isSelected(a)).toBe(true);
    });

    it("set() with a model deselects the other objects", () => {
        const {data, a} = shared();
        const other = el();
        manager.add(other).set(data);
        expect(isSelected(other)).toBe(false);
        expect(isSelected(a)).toBe(true);
    });
});


describe("nodes leaving the document", () => {
    const settle = () => new Promise(resolve => setTimeout(resolve, 0));

    it("removes and deselects them, however they leave", async () => {
        const parent = el(), kept = el(), direct = el();
        const inside = parent.appendChild(document.createElement("div"));
        manager.add(kept).add(direct).add(inside);
        direct.remove();
        parent.remove();
        await settle();
        expect(manager.objects).toEqual([kept]);
        expect(isSelected(direct)).toBe(false);
        expect(isSelected(inside)).toBe(false);
    });

    it("keeps a node that is only moved", async () => {
        const a = el(), parent = el();
        manager.add(a);
        a.remove();
        parent.appendChild(a);
        await settle();
        expect(manager.has(a)).toBe(true);
        a.remove();
        await settle();
        expect(manager.has(a)).toBe(false);
    });

    it("notices removals inside a shadow root", async () => {
        const a = el().attachShadow({mode: "open"}).appendChild(document.createElement("div"));
        manager.add(a);
        a.remove();
        await settle();
        expect(manager.has(a)).toBe(false);
    });

    it("waits for a node that is not in the document yet", async () => {
        const a = document.createElement("div");
        manager.add(a);
        el();
        await settle();
        expect(manager.has(a)).toBe(true);
        document.body.appendChild(a);
        await settle();
        a.remove();
        await settle();
        expect(manager.has(a)).toBe(false);
    });

    it("can be turned off", async () => {
        const a = el();
        manager.removeOnDetach = false;
        manager.add(a);
        a.remove();
        await settle();
        expect(manager.has(a)).toBe(true);
    });
});
