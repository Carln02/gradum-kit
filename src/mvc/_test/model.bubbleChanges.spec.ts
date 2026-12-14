import {describe, it, expect} from "vitest";
import {GradumModel} from "../model/model";
import {GradumYModel} from "../model/yModel";
import {createYArray, createYDoc, createYMap} from "../../utils/dataManipulation/yjs";
import {effect, nestedModelSignal} from "../../decorators/reactivity/reactivity";

const tick = () => new Promise(resolve => setTimeout(resolve));

const listen = (model: GradumModel) => {
    const calls: string[] = [];
    model.onKeyChanged.add((value: any, ...keys: any[]) => {calls.push(`${keys.join(".")}=${JSON.stringify(value)}`);});
    return calls;
};

const observe = (model: GradumModel, ...path: any[]) => {
    const seen: string[] = [];
    const observer = model.generateObserver({
        onAdded: (_data: any, _self: any, ...keys: any[]) => {seen.push(`+${keys.join(".")}`); return {id: _data};},
        onUpdated: () => {},
        onDeleted: (_data: any, _instance: any, self: any, ...keys: any[]) => {
            seen.push(`-${keys.join(".")}`);
            self.remove(...keys);
        }
    }, ...path);
    return {seen, observer};
};

const create = (data: any, bubbleChanges = true) =>
    GradumModel.create({data, bubbleChanges, initialize: true}) as GradumModel<any>;

describe("bubbleChanges announces nested changes on the parent", () => {
    it("under the full path, with the value that changed", () => {
        const parent = create({a: {x: 1}});
        const a = parent.nest("a");
        const calls = listen(parent);
        a.set(2, "x");
        expect(calls).toEqual(["a.x=2"]);
    });

    it("through every level", () => {
        const root = create({a: {b: {x: 1}}});
        const b = root.nest("a", "b");
        const calls = listen(root);
        b.set(2, "x");
        expect(calls).toEqual(["a.b.x=2"]);
    });

    it("does nothing when off", () => {
        const parent = create({a: {x: 1}}, false);
        const calls = listen(parent);
        parent.nest("a").set(2, "x");
        expect(calls).toEqual([]);
    });

    it("once, when the change is made through the parent", () => {
        const parent = create({a: {x: 1}});
        parent.nest("a");
        const calls = listen(parent);
        parent.set(2, "a", "x");
        parent.set(3, "a", "y");
        parent.delete("a", "y");
        parent.set({z: 1}, "a");
        expect(calls).toEqual(["a.x=2", "a.y=3", "a.y=3", `a={"z":1}`]);
    });

    it("still relays an unrelated change made in reaction to one made through the parent", () => {
        const parent = create({a: {x: 1, y: 1}});
        const a = parent.nest("a");
        a.onKeyChanged.add((value: any, key: any) => {if (key === "x") a.set(value * 10, "y");});
        const calls = listen(parent);
        parent.set(2, "a", "x");
        expect(calls.sort()).toEqual(["a.x=2", "a.y=20"]);
    });

    it("for a provided model, whose data is replaced or edited", () => {
        const parent = create({});
        const shared = create({x: 1});
        parent.setNested(shared, "a");
        const calls = listen(parent);
        shared.set(2, "x");
        expect(calls).toEqual(["a.x=2"]);
        parent.removeNested("a");
        shared.set(3, "x");
        expect(calls).toHaveLength(1);
    });

    it("does not confuse a nested key with a key of the parent", () => {
        const parent = create({a: {b: 1}, b: {own: true}});
        const b = parent.nest("b");
        parent.nest("a").set({other: true}, "b");
        expect(b.toJSON()).toEqual({own: true});
    });

    it("reports additions and deletions to the parent's observers", () => {
        const parent = create({items: {a: {v: 1}}});
        const items = parent.nest("items");
        const {seen} = observe(parent, "items");
        items.set({v: 2}, "b");
        items.delete("a");
        expect(seen).toEqual(["+items.a", "+items.b", "-items.a"]);
    });

    it("keeps the parent's observers aligned when a nested list shifts", () => {
        for (const change of ["nested", "parent"]) {
            const parent = create({list: ["a", "b"]});
            const list = parent.nest("list");
            const {observer} = observe(parent, "list");
            const ids = () => [0, 1, 2].map(i => (observer.get("list" as any, i as any) as any)?.id);
            change === "nested" ? list.add("new", 0) : parent.add("new", "list", 0);
            expect(ids()).toEqual(["new", "a", "b"]);
            change === "nested" ? list.delete(1) : parent.delete("list", 1);
            expect(ids()).toEqual(["new", "b", undefined]);
        }
    });

    it("keeps the parent reactive to a nested key after something in it was deleted", async () => {
        class Root extends GradumModel {
            @nestedModelSignal() public items: GradumModel;
        }
        const root = Root.create({data: {items: {a: 1, b: 1}}, bubbleChanges: true, initialize: true}) as Root;
        let runs = 0;
        effect(() => {root.items; runs++;});
        root.items.delete("a");
        await tick();
        expect(runs).toBe(2);
        root.items.set(2, "b");
        await tick();
        expect(runs).toBe(3);
    });
});

describe("bubbleChanges with Y.js data", () => {
    const setup = (nestBeforeInitializing: boolean) => {
        const {map} = createYDoc("content", {items: createYMap({a: 1}), list: createYArray(["a", "b"])});
        const root = GradumYModel.create({data: map, bubbleChanges: true}) as GradumModel<any>;
        if (nestBeforeInitializing) {root.nest("items"); root.nest("list");}
        root.initialize();
        return {root, y: map as any, items: root.nest("items"), list: root.nest("list")};
    };

    for (const before of [true, false]) {
        it(`announces each change once, when nested ${before ? "before" : "after"} initializing`, () => {
            const {root, y, items} = setup(before);
            const calls = listen(root);
            items.set(2, "a");
            y.get("items").set("a", 3);
            expect(calls).toEqual(["items.a=2", "items.a=3"]);
        });

        it(`keeps list observers aligned, when nested ${before ? "before" : "after"} initializing`, () => {
            const {root, y, list} = setup(before);
            const {observer} = observe(root, "list");
            const ids = () => [0, 1, 2, 3].map(i => (observer.get("list" as any, i as any) as any)?.id);
            list.add("new", 0);
            expect(ids()).toEqual(["new", "a", "b", undefined]);
            y.get("list").insert(1, ["remote"]);
            expect(ids()).toEqual(["new", "remote", "a", "b"]);
            list.delete(0);
            expect(ids()).toEqual(["remote", "a", "b", undefined]);
        });
    }
});
