import {describe, it, expect} from "vitest";
import * as Y from "yjs";
import {GradumModel} from "../model/model";
import {PlainStore} from "../model/store/plainStore";
import {YStore} from "../model/store/yStore";
import {ModelStore} from "../model/store/store";
import {KeyType} from "../../types/basic.types";
import {createYDoc, createYMap} from "../../utils/dataManipulation/yjs";
import {dataSignal} from "../../decorators/reactivity/reactivity";
import {Point} from "../../gradumComponents/datatypes/point/point";

const listen = (model: GradumModel) => {
    const calls: string[] = [];
    model.onKeyChanged.add((value: any, ...keys: any[]) => {calls.push(`${keys.join(".")}=${JSON.stringify(value)}`);});
    return calls;
};

const deepHandlers = (type: any) => type._dEH?.l?.length ?? 0;

class RecordingStore extends PlainStore {
    public readonly writes: string[] = [];

    public set(data: any, value: any, key: KeyType) {
        this.writes.push(String(key));
        super.set(data, value, key);
    }
}

describe("a model picks its store from its data", () => {
    it("plain data goes through PlainStore, Y.js data through YStore", () => {
        expect(GradumModel.create({data: {a: 1}}).store).toBeInstanceOf(PlainStore);
        const {map} = createYDoc("content", {a: 1});
        expect(GradumModel.create({data: map}).store).toBeInstanceOf(YStore);
    });

    it("switches store when given other data, and hears the new data's remote changes", () => {
        const model = GradumModel.create({data: {a: 1}, initialize: true}) as GradumModel<any>;
        const {map} = createYDoc("content", {a: 2});
        model.data = map;
        expect(model.store).toBeInstanceOf(YStore);
        const calls = listen(model);
        (map as any).set("a", 3);
        expect(calls).toEqual(["a=3"]);
    });

    it("can be given a store, whatever its data", () => {
        const model = GradumModel.create({data: {a: 1}, store: RecordingStore, initialize: true});
        model.set(2, "a");
        expect(model.store).toBeInstanceOf(RecordingStore);
        expect((model.store as RecordingStore).writes).toEqual(["a"]);
    });
});

describe("the store registry", () => {
    it("uses the highest-priority store that claims the data, newest first by default", () => {
        const store = GradumModel.register(RecordingStore);
        try {
            const model = GradumModel.create({data: {a: 1}});
            expect(model.store).toBe(store);
            //Higher than YStore by default, but it doesn't claim Y.js data.
            expect(GradumModel.create({data: createYDoc().map}).store).toBeInstanceOf(YStore);

            GradumModel.setPriority(RecordingStore, -1);
            expect(GradumModel.create({data: {a: 1}}).store).toBeInstanceOf(PlainStore);
        } finally {
            GradumModel.unregister(RecordingStore);
        }
        expect(GradumModel.create({data: {a: 1}}).store).toBeInstanceOf(PlainStore);
    });

    it("shares one instance between the models it is picked for", () => {
        const a = GradumModel.create({data: createYDoc().map});
        const b = GradumModel.create({data: createYDoc().map});
        expect(a.store).toBe(b.store);
        expect(a.store).toBe(GradumModel.getStore(YStore));
    });

    it("lets a model register a store for itself and its nested models, and swap to it while running", () => {
        const model = GradumModel.create({data: {a: {x: 1}}, initialize: true}) as GradumModel<any>;
        const nested = model.nest("a");
        const other = GradumModel.create({data: {a: 1}});

        const store = model.register(RecordingStore);
        expect(model.store).toBe(store);
        expect(nested.store).toBe(store);
        expect(other.store).toBeInstanceOf(PlainStore);

        nested.set(2, "x");
        expect(store.writes).toEqual(["x"]);

        model.unregister(RecordingStore);
        expect(model.store).toBeInstanceOf(PlainStore);
        expect(nested.store).toBeInstanceOf(PlainStore);
    });

    it("moves a running model's subscription when its store changes", () => {
        class OtherYStore extends YStore {}
        const {map} = createYDoc("content", {a: 1});
        const model = GradumModel.create({data: map, initialize: true});
        model.register(OtherYStore);
        expect(model.store).toBeInstanceOf(OtherYStore);
        expect(deepHandlers(map)).toBe(1);

        const calls = listen(model);
        (map as any).set("a", 2);
        expect(calls).toEqual(["a=2"]);
    });
});

describe("one subscription per Y.js region", () => {
    const setup = () => {
        const {map} = createYDoc("content", {lines: createYMap({})});
        const lines = (map as any).get("lines") as Y.Map<any>;
        lines.set("l1", createYMap({thickness: 1}));
        const root = GradumModel.create({data: map, initialize: true}) as GradumModel<any>;
        return {map, lines, root};
    };

    it("is the top model's: nested models, early or late, don't subscribe", () => {
        const {map, lines, root} = setup();
        const nested = root.nest("lines");
        const line = nested.nest("l1");
        expect(deepHandlers(map)).toBe(1);
        expect(deepHandlers(lines)).toBe(0);
        expect(deepHandlers(line.data)).toBe(0);
    });

    it("doesn't announce a nested model's changes on its parents without bubbleChanges, however late it was nested", () => {
        const {lines, root} = setup();
        const nested = root.nest("lines");
        const nestedCalls = listen(nested);
        const rootCalls = listen(root);
        //Nested only now, after its parent subscribed.
        const line = nested.nest("l1");
        const lineCalls = listen(line);

        line.set(2, "thickness");
        lines.get("l1").set("thickness", 3);
        expect(lineCalls).toEqual(["thickness=2", "thickness=3"]);
        expect(nestedCalls).toEqual([]);
        expect(rootCalls).toEqual([]);
    });

    it("announces them once on every level with bubbleChanges", () => {
        const {map} = createYDoc("content", {lines: createYMap({})});
        (map as any).get("lines").set("l1", createYMap({thickness: 1}));
        const root = GradumModel.create({data: map, initialize: true, bubbleChanges: true}) as GradumModel<any>;
        const line = root.nest("lines", "l1");
        const rootCalls = listen(root);

        line.set(2, "thickness");
        (map as any).get("lines").get("l1").set("thickness", 3);
        expect(rootCalls).toEqual(["lines.l1.thickness=2", "lines.l1.thickness=3"]);
    });

    it("passes to a nested model that is unlinked", () => {
        const {lines, root} = setup();
        const line = root.nest("lines", "l1");
        root.nest("lines").removeNested("l1");
        expect(deepHandlers(line.data)).toBe(1);

        const calls = listen(line);
        lines.get("l1").set("thickness", 4);
        expect(calls).toEqual(["thickness=4"]);
    });

    it("starts at a Y.js branch inside plain data", () => {
        const {doc} = createYDoc();
        const branch = doc.getMap("branch");
        branch.set("x", 1);
        const root = GradumModel.create({data: {branch}, initialize: true, bubbleChanges: true}) as GradumModel<any>;
        const nested = root.nest("branch");
        expect(root.store).toBeInstanceOf(PlainStore);
        expect(nested.store).toBeInstanceOf(YStore);

        const rootCalls = listen(root);
        branch.set("x", 2);
        expect(nested.get("x")).toBe(2);
        expect(rootCalls).toEqual(["branch.x=2"]);
    });

    it("keeps two models over the same Y.js data consistent, each announcing a change once", () => {
        const {map} = createYDoc("content", {a: 1});
        const first = GradumModel.create({data: map, initialize: true});
        const second = GradumModel.create({data: map, initialize: true});
        const firstCalls = listen(first);
        const secondCalls = listen(second);
        first.set(2, "a");
        expect(firstCalls).toEqual(["a=2"]);
        expect(secondCalls).toEqual(["a=2"]);
    });
});

describe("a nested model over an entry that doesn't exist yet", () => {
    it("creates the entry in its parent's store when written to", () => {
        const {map} = createYDoc();
        const root = GradumModel.create({data: map, initialize: true}) as GradumModel<any>;
        const settings = root.nest("settings");
        settings.set("dark", "theme");

        expect((map as any).get("settings")).toBeInstanceOf(Y.Map);
        expect((map as any).get("settings").get("theme")).toBe("dark");
        expect(settings.data).toBe((map as any).get("settings"));
    });

    for (const kind of ["plain", "Y.js"]) it(`keeps the observers made before, over ${kind} data`, () => {
        const data = kind === "plain" ? {} : createYDoc().map;
        const root = GradumModel.create({data, initialize: true}) as GradumModel<any>;
        const objects = root.nest("objects");
        const added: string[] = [];
        objects.generateObserver({onAdded: (_data: any, _self: any, id: any) => {added.push(id); return {};}});

        objects.set(createYMap({label: "a"}), "a");
        objects.set(createYMap({label: "b"}), "b");
        expect(added).toEqual(["a", "b"]);
        expect(root.has("objects", "b")).toBe(true);
    });

    it("creates a list when added to, in plain data too", () => {
        const root = GradumModel.create({data: {}, initialize: true}) as GradumModel<any>;
        root.nest("items").add("a");
        expect(root.get("items")).toEqual(["a"]);
    });
});

describe("type mappings", () => {
    class PointYStore extends YStore {}
    PointYStore.addMapping({
        type: Point,
        encode: (point: Point) => ({x: point.x, y: point.y}),
        decode: (raw: any) => new Point(raw.x, raw.y)
    });

    class LineModel extends GradumModel {
        @dataSignal({type: Point}) public start: Point = new Point();
    }

    it("store a field's type in the form the store keeps, and read it back as that type", () => {
        const {map} = createYDoc();
        const line = LineModel.create({data: map, store: PointYStore, initialize: true}) as LineModel;
        line.start = new Point(3, 4);

        expect((map as any).get("start")).toEqual({x: 3, y: 4});
        expect(line.start).toBeInstanceOf(Point);
        expect(line.start.equals(new Point(3, 4))).toBe(true);
    });

    it("apply to the stores extending the class they were added to, and not to others", () => {
        class VersionedPointYStore extends PointYStore {}
        expect(new VersionedPointYStore().encode(new Point(1, 2))).toEqual({x: 1, y: 2});
        expect(new YStore().encode(new Point(1, 2))).toBeInstanceOf(Point);
    });

    it("can be added to one instance only", () => {
        const store = new (class extends PlainStore {})().addMapping({
            type: Point, encode: (point: Point) => `${point.x},${point.y}`, decode: (raw: string) =>
                new Point(...raw.split(",").map(Number) as [number, number])
        });
        expect(store.encode(new Point(1, 2))).toBe("1,2");
        expect(store.decode("1,2", Point)).toBeInstanceOf(Point);
    });
});

describe("a custom store", () => {
    it("only needs the store methods to back a model", () => {
        class MapStore extends ModelStore {
            public static claims(data: unknown) {return data instanceof Map;}
            public get(data: Map<any, any>, key: KeyType) {return data.get(key);}
            public set(data: Map<any, any>, value: any, key: KeyType) {data.set(key, value);}
            public insert(): number {return undefined;}
            public has(data: Map<any, any>, key: KeyType) {return data.has(key);}
            public delete(data: Map<any, any>, key: KeyType) {data.delete(key);}
            public keys(data: any) {return data instanceof Map ? Array.from(data.keys()) : [];}
            public isList() {return false;}
            public createContainer() {return new Map();}
        }
        const model = GradumModel.create({data: new Map([["a", 1]]), store: MapStore, initialize: true});
        const calls = listen(model);
        model.set(2, "a");
        expect(model.get("a")).toBe(2);
        expect(model.keys).toEqual(["a"]);
        expect(calls).toEqual(["a=2"]);
    });
});
