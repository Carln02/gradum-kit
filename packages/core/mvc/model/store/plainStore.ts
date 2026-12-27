import {KeyType} from "../../../types/basic.types";
import {ModelStore} from "./store";

/**
 * @class PlainStore
 * @group MVC
 * @category Store
 *
 * @extends ModelStore
 * @description The default {@link ModelStore}: data held in memory, as plain objects, arrays and `Map`s. It
 * claims those, with the lowest priority, and is also used for any data no store claims.
 *
 * It doesn't {@link ModelStore.notifies | notify}: a change is announced by the model it was made through.
 * Several models over the same object don't hear each other's changes, so share the model instead.
 */
class PlainStore extends ModelStore {
    public static claims(data: unknown): boolean {
        if (data === null || typeof data !== "object" || Array.isArray(data) || data instanceof Map) return true;
        const prototype = Object.getPrototypeOf(data);
        return prototype === Object.prototype || prototype === null;
    }

    public get(data: any, key: KeyType): any {
        if (data instanceof Map) return data.get(key);
        return data?.[key as any];
    }

    public set(data: any, value: any, key: KeyType): void {
        if (data instanceof Map) data.set(key, value);
        else data[key as any] = value;
    }

    public insert(data: any, value: any, index?: number): number {
        if (typeof index !== "number" || index > data.length) index = data.length;
        else if (index < 0) index = 0;
        data.splice(index, 0, value);
        return index;
    }

    public has(data: any, key: KeyType): boolean {
        if (data instanceof Map) return data.has(key);
        return data?.[key as any] !== undefined;
    }

    public delete(data: any, key: KeyType): void {
        if (data instanceof Map) data.delete(key);
        else if (Array.isArray(data)) data.splice(key as number, 1);
        else delete data[key as any];
    }

    public keys(data: any): KeyType[] {
        if (!data || typeof data !== "object") return [];
        if (Array.isArray(data)) return Array.from({length: data.length}, (_, i) => i);
        if (data instanceof Map) return Array.from(data.keys());
        return [...Object.keys(data), ...Object.getOwnPropertySymbols(data)];
    }

    public isList(data: any): boolean {
        return Array.isArray(data);
    }

    public createContainer(isList: boolean = false): unknown {
        return isList ? [] : {};
    }

    /**
     * @description Two arrays, two `Map`s or two plain objects can be swapped in place.
     * @inheritDoc
     */
    public canSwap(oldData: any, newData: any): boolean {
        if (!oldData || !newData || typeof oldData !== "object" || typeof newData !== "object") return false;
        if (Array.isArray(oldData) || Array.isArray(newData)) return Array.isArray(oldData) && Array.isArray(newData);
        if (oldData instanceof Map || newData instanceof Map) return oldData instanceof Map && newData instanceof Map;
        return Object.getPrototypeOf(oldData) === Object.prototype && Object.getPrototypeOf(newData) === Object.prototype;
    }
}

export {PlainStore};
