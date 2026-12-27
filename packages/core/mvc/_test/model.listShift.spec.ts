import {describe, expect, it} from "vitest";
import * as Y from "yjs";
import {GradumModel} from "../model/model";

/*
 * TDB-37. An observer keys its instances by position, so when entries are inserted into or removed from a list,
 * the instances of the later entries have to move with them, and so do the nested models those instances use.
 * Checked with each entry given its own nested model, as an element created with `model: nest(...)` has.
 */

const idOf = (data: any) => data instanceof Y.Map ? data.get("id") : data?.id;
const clip = (id: string) => new Y.Map([["id", id]] as [string, any][]);

/** A model over tracks of clips, with one track holding clips a, b and c. */
function tracks(plain = false) {
    if (plain) {
        const model = GradumModel.create({data: [[{id: "a"}, {id: "b"}, {id: "c"}]], initialize: true});
        return {model, doc: undefined as Y.Doc, clips: undefined as Y.Array<any>, make: (id: string) => ({id})};
    }
    const doc = new Y.Doc();
    const clips = new Y.Array<any>();
    clips.push([clip("a"), clip("b"), clip("c")]);
    doc.getArray<any>("tracks").push([clips]);
    const model = GradumModel.create({data: doc.getArray("tracks") as any, initialize: true});
    return {model, doc, clips, make: clip};
}

/** Observe every clip, giving each instance its own nested model, and record every callback. */
function observe(model: GradumModel, ...keys: any[]) {
    const calls: string[] = [];
    const observer = model.generateObserver({
        onAdded: (data, self, ...path) => {
            calls.push(`added ${path} ${idOf(data)}`);
            return {model: model.nest(...path)} as any;
        },
        onUpdated: (data, instance, self, ...path) => calls.push(`updated ${path} ${idOf(data)}`),
        onDeleted: (data, instance, self, ...path) => {
            calls.push(`deleted ${path} ${idOf(data)}`);
            self.remove(...path);
        },
    }, ...keys);
    calls.length = 0;
    //Each instance's own model holds the clip at the instance's position.
    const seats = () => observer.paths
        .sort((a, b) => String(a).localeCompare(String(b)))
        .map(path => `${path}=${idOf((observer.get(...path) as any).model.data)}`);
    return {calls, seats};
}

describe("TDB-37: inserting into an observed list moves the later entries", () => {
    it("through the model", () => {
        const {model, make} = tracks();
        const {calls, seats} = observe(model, GradumModel.ALL);
        model.add(make("new"), 0, 1);
        expect(seats()).toEqual(["0,0=a", "0,1=new", "0,2=b", "0,3=c"]);
        expect(calls).toEqual(["added 0,1 new", "updated 0,1 new"]);
    });

    it("through Y.js directly", () => {
        const {model, clips} = tracks();
        const {calls, seats} = observe(model, GradumModel.ALL);
        clips.insert(1, [clip("new")]);
        expect(seats()).toEqual(["0,0=a", "0,1=new", "0,2=b", "0,3=c"]);
        expect(calls).toEqual(["added 0,1 new", "updated 0,1 new"]);
    });

    it("from another client", () => {
        const {model, doc} = tracks();
        const {calls, seats} = observe(model, GradumModel.ALL);
        const other = new Y.Doc();
        Y.applyUpdate(other, Y.encodeStateAsUpdate(doc));
        (other.getArray<any>("tracks").get(0) as Y.Array<any>).insert(1, [clip("new")]);
        Y.applyUpdate(doc, Y.encodeStateAsUpdate(other, Y.encodeStateVector(doc)));
        expect(seats()).toEqual(["0,0=a", "0,1=new", "0,2=b", "0,3=c"]);
        expect(calls).toEqual(["added 0,1 new", "updated 0,1 new"]);
    });

    it("through the track's nested model, with the observer on the model above it", () => {
        const {model, make} = tracks();
        const {calls, seats} = observe(model, GradumModel.ALL);
        model.nest(0).add(make("new"), 1);
        expect(seats()).toEqual(["0,0=a", "0,1=new", "0,2=b", "0,3=c"]);
        expect(calls).toEqual(["added 0,1 new", "updated 0,1 new"]);
    });

    it("with plain data", () => {
        const {model, make} = tracks(true);
        const {calls, seats} = observe(model, GradumModel.ALL);
        model.add(make("new"), 0, 1);
        expect(seats()).toEqual(["0,0=a", "0,1=new", "0,2=b", "0,3=c"]);
        expect(calls).toEqual(["added 0,1 new", "updated 0,1 new"]);
    });
});

describe("TDB-37: removing from an observed list moves the later entries back", () => {
    it("through the model", () => {
        const {model} = tracks();
        const {calls, seats} = observe(model, GradumModel.ALL);
        model.delete(0, 0);
        expect(seats()).toEqual(["0,0=b", "0,1=c"]);
        expect(calls).toEqual(["deleted 0,0 a"]);
    });

    it("from another client, reporting the entry that went rather than the one now in its place", () => {
        const {model, doc, clips} = tracks();
        const removed = clips.get(0);
        const {seats} = observe(model, GradumModel.ALL);
        const deleted: any[] = [];
        model.generateObserver({onAdded: () => ({}), onDeleted: (data, instance, self, ...path) => {
            deleted.push(data);
            self.remove(...path);
        }}, GradumModel.ALL);

        const other = new Y.Doc();
        Y.applyUpdate(other, Y.encodeStateAsUpdate(doc));
        (other.getArray<any>("tracks").get(0) as Y.Array<any>).delete(0, 1);
        Y.applyUpdate(doc, Y.encodeStateAsUpdate(other, Y.encodeStateVector(doc)));

        expect(seats()).toEqual(["0,0=b", "0,1=c"]);
        //Y.js empties a deleted type, so it is told apart by identity.
        expect(deleted).toEqual([removed]);
        expect(deleted[0]).toBe(removed);
    });

    it("with plain data", () => {
        const {model} = tracks(true);
        const {seats} = observe(model, GradumModel.ALL);
        model.delete(0, 0);
        expect(seats()).toEqual(["0,0=b", "0,1=c"]);
    });
});

describe("TDB-37: a reorder, removing and re-adding inside one transaction", () => {
    it("reports each change once, and keeps every clip", () => {
        const {model, doc} = tracks();
        const {calls, seats} = observe(model, GradumModel.ALL);
        doc.transact(() => {
            model.delete(0, 2);
            model.add(clip("c"), 0, 0);
        });
        expect(seats()).toEqual(["0,0=c", "0,1=a", "0,2=b"]);
        expect(calls).toEqual(["deleted 0,2 c", "added 0,0 c", "updated 0,0 c"]);
    });
});

describe("TDB-37: removing from the middle of an observed list", () => {
    it("through Y.js directly, removes the instance of the entry that went, still showing that entry", () => {
        const {model, clips} = tracks();
        const removed = clips.get(1);
        const {seats} = observe(model, GradumModel.ALL);
        const gone: any[] = [];
        model.generateObserver({
            onAdded: (data, self, ...path) => ({model: model.nest(...path)}) as any,
            onDeleted: (data, instance: any, self, ...path) => {
                gone.push(instance.model.data);
                self.remove(...path);
            },
        }, GradumModel.ALL);

        clips.delete(1, 1);
        expect(seats()).toEqual(["0,0=a", "0,1=c"]);
        //Not repointed at the entry that moved into its place before going.
        expect(gone[0]).toBe(removed);
    });
});

describe("TDB-37: plain data holding a Y.js list, changed through another model", () => {
    //As two timelines over the same card's clips: each model holds the YArray in a plain array of its own.
    function shared() {
        const doc = new Y.Doc();
        const clips = doc.getArray<any>("clips");
        clips.push([clip("a"), clip("b"), clip("c")]);
        const observed = GradumModel.create({data: [clips], initialize: true});
        const other = GradumModel.create({data: [clips], initialize: true});
        const seats: () => string[] = (() => {
            const observer = observed.generateObserver({
                onAdded: (data) => ({data}) as any,
                onUpdated: (data, instance: any) => instance.data = data,
                onDeleted: (data, instance, self, ...path) => self.remove(...path),
                replaceOnUpdate: (previous, next) => previous !== next,
            }, GradumModel.ALL);
            return () => observer.paths.sort((a, b) => String(a).localeCompare(String(b)))
                .map(path => `${path}=${idOf((observer.get(...path) as any).data)}`);
        })();
        return {doc, clips, other, seats};
    }

    it("hears an insertion", () => {
        const {other, seats} = shared();
        other.add(clip("new"), 0, 1);
        expect(seats()).toEqual(["0,0=a", "0,1=new", "0,2=b", "0,3=c"]);
    });

    it("hears a removal, leaving no instance behind", () => {
        const {other, seats} = shared();
        other.delete(0, 1);
        expect(seats()).toEqual(["0,0=a", "0,1=c"]);
    });

    it("hears a reorder made in one transaction", () => {
        const {doc, other, seats} = shared();
        doc.transact(() => {
            other.delete(0, 0);
            other.add(clip("a"), 0, 2);
        });
        expect(seats()).toEqual(["0,0=b", "0,1=c", "0,2=a"]);
    });

    it("stops listening to a list taken out of its data", () => {
        const doc = new Y.Doc();
        const clips = doc.getArray<any>("clips");
        clips.push([clip("a")]);
        const model = GradumModel.create({data: [clips], initialize: true});
        const heard: unknown[] = [];
        model.onKeyChanged.add((value, ...keys) => heard.push(keys));
        model.delete(0);
        heard.length = 0;
        clips.push([clip("b")]);
        expect(heard).toEqual([]);
    });
});
