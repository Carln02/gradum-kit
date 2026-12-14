import {describe, it, expect} from "vitest";
import {GradumModel} from "../model/model";
import {GradumYModel} from "../model/yModel";
import {createYDoc, createYMap} from "../../utils/dataManipulation/yjs";
import {dataSignal, nestedModelSignal} from "../../decorators/reactivity/reactivity";
import {effect} from "../../decorators/reactivity/reactivity";

const tick = () => new Promise(resolve => setTimeout(resolve));

describe("a nested model keeps its data when something below it changes", () => {
    const create = () => {
        const parent = GradumModel.create({data: {items: {a: {label: "A"}}}, initialize: true}) as GradumModel<any>;
        return {parent, items: parent.nest("items") as GradumModel<any>};
    };

    it("set through the parent", () => {
        const {parent, items} = create();
        const data = items.data;
        parent.set({label: "B"}, "items", "b");
        parent.set("A2", "items", "a", "label");
        expect(items.data).toBe(data);
        expect(items.toJSON()).toEqual({a: {label: "A2"}, b: {label: "B"}});
    });

    it("add and delete through the parent", () => {
        const {parent, items} = create();
        const data = items.data;
        parent.add({label: "B"}, "items", "b");
        parent.delete("items", "a");
        expect(items.data).toBe(data);
        expect(items.toJSON()).toEqual({b: {label: "B"}});
    });

    it("reports each change to the nested model's observers once, under the right key", () => {
        const {parent, items} = create();
        const seen: string[] = [];
        items.generateObserver({
            onAdded: (_data: any, _self: any, key: any) => {seen.push(`+${key}`); return {};},
            onUpdated: () => {},
            onDeleted: (_data: any, _instance: any, _self: any, key: any) => {seen.push(`-${key}`);}
        });
        parent.set({label: "B"}, "items", "b");
        parent.delete("items", "a");
        expect(seen).toEqual(["+a", "+b", "-a"]);
    });

    it("still follows the parent when its own data is replaced or removed", () => {
        const {parent, items} = create();
        parent.set({z: {label: "Z"}}, "items");
        expect(items.toJSON()).toEqual({z: {label: "Z"}});
        parent.delete("items");
        expect(items.data).toBeUndefined();
    });
});

describe("a nested Y.js model keeps its data when something below it changes", () => {
    class ItemModel extends GradumYModel {
        @dataSignal() public label: string = "default";
    }
    class ItemsModel extends GradumYModel {
        public modelConstructor = ItemModel as any;
    }
    class RootModel extends GradumYModel {
        public modelConstructor = ItemsModel as any;
        @nestedModelSignal() public items: ItemsModel;
    }

    const create = () => {
        const {map} = createYDoc("content", {items: createYMap({})});
        const yItems = (map as any).get("items");
        const root = RootModel.create({data: map, initialize: true}) as any;
        const added: string[] = [], deleted: string[] = [];
        root.items.generateObserver({
            onAdded: (_data: any, _self: any, key: any) => {added.push(key); return root.items.nest(key);},
            onUpdated: () => {},
            onDeleted: (_data: any, _instance: any, self: any, key: any) => {deleted.push(key);}
        });
        return {root, yItems, added, deleted};
    };

    it("when entries are added, from either side", () => {
        const {root, yItems, added} = create();
        yItems.set("a", createYMap({label: "A"}));
        root.items.set(createYMap({label: "B"}), "b");
        root.set(createYMap({label: "C"}), "items", "c");
        expect(root.items.data).toBe(yItems);
        expect(added).toEqual(["a", "b", "c"]);
        expect(["a", "b", "c"].map(key => root.items.nest(key).label)).toEqual(["A", "B", "C"]);
    });

    it("when an entry is edited, from either side", async () => {
        const {root, yItems} = create();
        yItems.set("a", createYMap({label: "A"}));
        const item = root.items.nest("a");
        const seen: string[] = [];
        effect(() => {seen.push(item.label);});

        yItems.get("a").set("label", "remote");
        await tick();
        item.label = "local";
        await tick();
        expect(seen).toEqual(["A", "remote", "local"]);
        expect(yItems.toJSON()).toEqual({a: {label: "local"}});
        expect([root.items.data, item.data]).toEqual([yItems, yItems.get("a")]);
    });

    it("when an entry is deleted", () => {
        const {root, yItems, deleted} = create();
        yItems.set("a", createYMap({label: "A"}));
        yItems.set("b", createYMap({label: "B"}));
        yItems.delete("a");
        expect(deleted).toEqual(["a"]);
        expect(root.items.data).toBe(yItems);
        expect(root.items.nest("b").label).toBe("B");
    });
});
