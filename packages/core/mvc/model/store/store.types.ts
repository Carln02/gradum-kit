import {KeyType} from "../../../types/basic.types";
import type {ModelStore} from "./store";

/**
 * @type {StoreChange}
 * @group MVC
 * @category Store
 *
 * @description One change a {@link ModelStore} reports about a container it observes.
 * - `set` / `delete`: the entry at `key` was written or removed.
 * - `insert` / `remove`: `count` entries were inserted or removed in a list, starting at `index`. Later
 * entries moved accordingly.
 * @property {"set" | "delete" | "insert" | "remove"} type - What happened.
 * @property {KeyType} [key] - The entry written or removed, for `set` and `delete`.
 * @property {number} [index] - Where the entries were inserted or removed, for `insert` and `remove`.
 * @property {number} [count] - How many entries were inserted or removed, for `insert` and `remove`.
 */
type StoreChange =
    | {type: "set" | "delete", key: KeyType}
    | {type: "insert" | "remove", index: number, count: number};

/**
 * @callback StoreChangeCallback
 * @group MVC
 * @category Store
 *
 * @description What a {@link ModelStore} calls when data it observes changes.
 * @param {KeyType[]} path - Where the changed container is, from the observed data.
 * @param {StoreChange[]} changes - What changed in that container, in order.
 * @param {unknown} origin - Who made the change: the model that wrote it, or `undefined` for a change made
 * outside any model, such as a remote edit.
 */
type StoreChangeCallback = (path: KeyType[], changes: StoreChange[], origin: unknown) => void;

/**
 * @type {StoreMapping}
 * @group MVC
 * @category Store
 *
 * @template Type - The type the model holds.
 * @template Raw - What the data holds instead.
 * @description How a {@link ModelStore} stores values of a type its data can't hold as they are.
 * @property {abstract new (...args: any[]) => Type} type - The type to convert.
 * @property {(value: Type) => Raw} encode - Turns a value into what is stored.
 * @property {(raw: Raw) => Type} decode - Turns a stored value back into the type.
 */
type StoreMapping<Type = any, Raw = any> = {
    type: abstract new (...args: any[]) => Type,
    encode: (value: Type) => Raw,
    decode: (raw: Raw) => Type,
};

/**
 * @type {StoreClass}
 * @group MVC
 * @category Store
 *
 * @template {ModelStore} Store - The store the class builds.
 * @description A {@link ModelStore} class, as given to {@link GradumModel.register}.
 */
type StoreClass<Store extends ModelStore = ModelStore> = (new () => Store) & {
    claims(data: unknown): boolean
};

/**
 * @type {StoreRegistrationOptions}
 * @group MVC
 * @category Store
 *
 * @description Options for {@link GradumModel.register}.
 * @property {number} [priority] - Rank among registered stores: the highest that claims some data is used
 * for it. Defaults to ten more than the highest priority registered so far.
 */
type StoreRegistrationOptions = {
    priority?: number
};

export {StoreChange, StoreChangeCallback, StoreMapping, StoreClass, StoreRegistrationOptions};
