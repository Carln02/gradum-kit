import {KeyType} from "../../../types/basic.types";
import {YAbstractType, YArray, YArrayEvent, YEvent, YMap, YMapEvent} from "../../../types/yjs.types";
import {trim} from "../../../utils/computations/misc";
import {ModelStore} from "./store";
import {StoreChange, StoreChangeCallback} from "./store.types";

//Where a transaction records, for each type the store wrote to, who wrote it.
const writersKey = Symbol("writers");
//Recorded for a type written by more than one writer in the same transaction.
const severalWriters = Symbol("severalWriters");

/**
 * @class YStore
 * @group MVC
 * @category Store
 *
 * @extends ModelStore
 * @description The {@link ModelStore} for Y.js data: `YMap`s and `YArray`s, which are synchronized or
 * persisted through their document. It claims any Y.js type, so a model given one uses it with no other
 * setup.
 *
 * It {@link ModelStore.notifies | notifies}: local edits, remote edits and direct Y.js calls all reach every
 * model over the data. Several models can wrap the same `YMap` and stay consistent.
 *
 * Values must be ones Y.js can store. Register a mapping for the others with {@link ModelStore.addMapping}.
 */
class YStore extends ModelStore {
    public readonly notifies: boolean = true;

    public static claims(data: unknown): boolean {
        return data instanceof YAbstractType;
    }

    public get(data: any, key: KeyType): any {
        if (data instanceof YMap) return data.get(String(key));
        if (data instanceof YArray) return data.get(trim(Number(key), data.length));
        return undefined;
    }

    public set(data: any, value: any, key: KeyType, origin?: unknown): void {
        if (data instanceof YMap) this.transact(data, () => data.set(String(key), value), origin);
        else if (data instanceof YArray) {
            const index = trim(Number(key), data.length + 1);
            if (index < data.length) this.transact(data, () => data.delete(index, 1), origin);
            this.transact(data, () => data.insert(index, [value]), origin);
        }
    }

    public insert(data: any, value: any, index?: number, origin?: unknown): number {
        if (!(data instanceof YArray)) return undefined;
        if (typeof index !== "number" || index > data.length) index = data.length;
        else if (index < 0) index = 0;
        this.transact(data, () => data.insert(index, [value]), origin);
        return index;
    }

    public has(data: any, key: KeyType): boolean {
        if (data instanceof YMap) return data.has(String(key));
        if (data instanceof YArray) return typeof key === "number" && key >= 0 && key < data.length;
        return false;
    }

    public delete(data: any, key: KeyType, origin?: unknown): void {
        if (data instanceof YMap) this.transact(data, () => data.delete(String(key)), origin);
        else if (data instanceof YArray && typeof key === "number" && key >= 0 && key < data.length)
            this.transact(data, () => data.delete(key, 1), origin);
    }

    public keys(data: any): KeyType[] {
        if (data instanceof YMap) return Array.from(data.keys());
        if (data instanceof YArray) return Array.from({length: data.length}, (_, i) => i);
        return [];
    }

    public isList(data: any): boolean {
        return data instanceof YArray;
    }

    public createContainer(isList: boolean = false): unknown {
        return isList ? new YArray() : new YMap();
    }

    /**
     * @description Reports every change made inside `data`, from its document's transactions. The origin is
     * the model that wrote the change, if any, even inside a transaction opened by someone else.
     * @inheritDoc
     */
    public observe(data: any, callback: StoreChangeCallback): () => void {
        if (!(data instanceof YAbstractType)) return () => {};
        const handler = (events: YEvent<any>[], transaction: any) => {
            const writers: Map<unknown, unknown> = transaction?.meta?.get(writersKey);
            for (const event of events) {
                const writer = writers?.get(event.target);
                const origin = writer === undefined ? transaction?.origin : writer === severalWriters ? undefined : writer;
                callback(this.pathTo(event.target, data), this.changesOf(event), origin ?? undefined);
            }
        };
        data.observeDeep(handler);
        //Y.js can drop the handlers of a type it deleted, and complains when asked to remove one it no longer has.
        return () => {
            if ((data as any)._dEH?.l?.includes(handler)) data.unobserveDeep(handler);
        };
    }

    /**
     * @protected
     * @description Run a write in a transaction of the data's document, tagged with its origin. Types not in a
     * document yet are written directly.
     *
     * The writer is also recorded against the type in the transaction, because a write made inside a transaction
     * someone else opened carries that transaction's origin, not the writer's. The changes it reports are then
     * still recognised as the writer's own. *Note: a type also changed directly through Y.js in the same
     * transaction as a model writes to it is reported as that model's change.*
     * @param {YAbstractType} data - The type being written.
     * @param {() => void} write - The write.
     * @param {unknown} origin - Who is writing.
     */
    protected transact(data: YAbstractType<any>, write: () => void, origin: unknown): void {
        if (!data.doc) return write();
        data.doc.transact(transaction => {
            let writers: Map<unknown, unknown> = transaction.meta.get(writersKey);
            if (!writers) transaction.meta.set(writersKey, writers = new Map());
            writers.set(data, writers.has(data) && writers.get(data) !== origin ? severalWriters : origin);
            write();
        }, origin);
    }

    /**
     * @protected
     * @description The path from a type to one inside it.
     *
     * *Note: `event.path` isn't used, as it is wrong in all but one handler when several deep observers hear
     * the same event.*
     * @param {any} target - The inner type.
     * @param {any} root - The outer type.
     * @returns {KeyType[]} The keys and indices leading from `root` to `target`.
     */
    protected pathTo(target: any, root: any): KeyType[] {
        const path: KeyType[] = [];
        for (let child = target; child && child !== root && child._item; child = child._item.parent) {
            const item = child._item;
            if (item.parentSub !== null) path.unshift(item.parentSub);
            else {
                let index = 0;
                for (let sibling = item.parent._start; sibling && sibling !== item; sibling = sibling.right)
                    if (!sibling.deleted && sibling.countable) index += sibling.length;
                path.unshift(index);
            }
        }
        return path;
    }

    private changesOf(event: YEvent<any>): StoreChange[] {
        const changes: StoreChange[] = [];
        if (event instanceof YMapEvent) {
            event.keysChanged.forEach(key => {
                const change = event.changes.keys.get(key);
                if (change) changes.push({type: change.action === "delete" ? "delete" : "set", key});
            });
        } else if (event instanceof YArrayEvent) {
            let index = 0;
            for (const delta of event.delta) {
                if (delta.retain !== undefined) index += delta.retain;
                else if (delta.insert) {
                    const count = Array.isArray(delta.insert) ? delta.insert.length : 1;
                    changes.push({type: "insert", index, count});
                    index += count;
                } else if (delta.delete) changes.push({type: "remove", index, count: delta.delete});
            }
        }
        return changes;
    }
}

export {YStore};
