import {describe, it, expect, beforeEach} from "vitest";
import {GradumContextManager} from "../contextManager";
import {effect} from "../../../decorators/reactivity/reactivity";

const tick = () => new Promise(resolve => queueMicrotask(resolve as () => void));

let manager: GradumContextManager;
let changes: [object, boolean][];
const el = () => document.body.appendChild(document.createElement("div"));

beforeEach(() => {
    manager = new GradumContextManager();
    changes = [];
    manager.onChange.add((object, inContext) => changes.push([object, inContext]));
});

describe("following the context as a whole", () => {
    it("announces each object that enters or leaves it", () => {
        const a = el(), b = el();
        manager.add(a).add(b).remove(a);
        expect(changes).toEqual([[a, true], [b, true], [a, false]]);
    });

    it("announces nothing when nothing changes", () => {
        const a = el();
        manager.add(a);
        changes = [];
        manager.add(a).remove(el()).clear().clear();
        expect(changes).toEqual([[a, false]]);
    });

    it("announces what set and clear take out and put in", () => {
        const a = el(), b = el(), c = el();
        manager.add(a).add(b);
        changes = [];
        manager.set(c);
        expect(changes).toEqual([[a, false], [b, false], [c, true]]);
        changes = [];
        manager.set(c);
        expect(changes).toEqual([]);
        manager.clear();
        expect(changes).toEqual([[c, false]]);
    });

    it("announces the objects that leave with their container", () => {
        const parent = el();
        const child = parent.appendChild(document.createElement("div"));
        manager.add(parent).add(child);
        changes = [];
        manager.remove(parent);
        expect(changes).toEqual([[parent, false], [child, false]]);
    });

    it("wakes an effect that reads it", async () => {
        const a = el(), b = el();
        const seen: number[] = [];
        const stop = effect(() => { seen.push(manager.objects.length); });

        manager.add(a);
        await tick();
        manager.add(b).add(b);
        await tick();
        manager.clear();
        await tick();
        stop();

        expect(seen).toEqual([0, 1, 2, 0]);
    });

    it("wakes an effect that asks about one object", async () => {
        const a = el();
        const seen: boolean[] = [];
        const stop = effect(() => { seen.push(manager.has(a)); });

        manager.add(a);
        await tick();
        manager.remove(a);
        await tick();
        stop();

        expect(seen).toEqual([false, true, false]);
    });
});
