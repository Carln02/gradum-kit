import {ModelStore} from "./store";
import {StoreClass, StoreRegistrationOptions} from "./store.types";
import {PlainStore} from "./plainStore";
import {YStore} from "./yStore";

/**
 * @internal
 * @type {StoreRecord}
 * @description One registration: the store class, the instance built for it, and its priority.
 */
type StoreRecord = {type: StoreClass, store: ModelStore, priority: number};

/**
 * @internal
 * @class StoreRegistry
 * @description A list of registered {@link ModelStore}s, each with the one instance built for it, that picks
 * the store to use for some data. There is one global registry, and each model can have its own.
 */
export class StoreRegistry {
    private readonly records: StoreRecord[] = [];

    /**
     * @description Whether nothing is registered.
     */
    public get isEmpty(): boolean {
        return this.records.length === 0;
    }

    /**
     * @description Build an instance of a store class and register it.
     * @param {StoreClass} type - The store class.
     * @param {StoreRegistrationOptions} [options] - Its priority.
     * @returns {ModelStore} The instance built for the registration.
     */
    public register<Store extends ModelStore>(type: StoreClass<Store>, options: StoreRegistrationOptions = {}): Store {
        const highest = this.records.reduce((max, record) => Math.max(max, record.priority), -Infinity);
        const priority = options.priority ?? (highest === -Infinity ? 0 : highest + 10);
        const store = new type();
        this.records.push({type, store, priority});
        return store;
    }

    /**
     * @description Remove every registration of a store class.
     * @param {StoreClass} type - The store class.
     * @returns {boolean} Whether anything was removed.
     */
    public unregister(type: StoreClass): boolean {
        const before = this.records.length;
        for (let i = this.records.length - 1; i >= 0; i--)
            if (this.records[i].type === type) this.records.splice(i, 1);
        return this.records.length !== before;
    }

    /**
     * @description Change the priority of every registration of a store class.
     * @param {StoreClass} type - The store class.
     * @param {number} priority - The new priority.
     * @returns {boolean} Whether the class was registered.
     */
    public setPriority(type: StoreClass, priority: number): boolean {
        let found = false;
        for (const record of this.records) if (record.type === type) {
            record.priority = priority;
            found = true;
        }
        return found;
    }

    /**
     * @description The registered instance of a store class, if it is registered.
     * @param {StoreClass} type - The store class.
     * @returns {ModelStore} The instance, or `undefined`.
     */
    public instanceOf<Store extends ModelStore>(type: StoreClass<Store>): Store {
        return this.records.find(record => record.type === type)?.store as Store;
    }

    /**
     * @description The highest-priority store that claims some data. Between equal priorities, the latest
     * registration wins.
     * @param {unknown} data - The data.
     * @returns {ModelStore} The store, or `undefined` if none claims the data.
     */
    public resolve(data: unknown): ModelStore {
        let best: StoreRecord;
        for (const record of this.records) {
            if (best && record.priority < best.priority) continue;
            if (record.type.claims(data)) best = record;
        }
        return best?.store;
    }
}

/**
 * @internal
 * @description The registry every model falls back on, holding the kit's {@link PlainStore} and
 * {@link YStore}.
 */
export const globalStores = new StoreRegistry();

/**
 * @internal
 * @description The store used for data no registered store claims: the registered {@link PlainStore}.
 */
export const fallbackStore = globalStores.register(PlainStore, {priority: 0});
globalStores.register(YStore);

const unregisteredStores = new WeakMap<StoreClass, ModelStore>();

/**
 * @internal
 * @function storeInstance
 * @description The instance to use for a store class named explicitly: the registered one if there is one,
 * otherwise one built for it and kept, so every model naming that class shares it.
 * @param {StoreClass | ModelStore} store - The class, or an instance to use as it is.
 * @returns {ModelStore} The instance.
 */
export function storeInstance(store: StoreClass | ModelStore): ModelStore {
    if (!store || store instanceof ModelStore) return store as ModelStore;
    const registered = globalStores.instanceOf(store);
    if (registered) return registered;
    if (!unregisteredStores.has(store)) unregisteredStores.set(store, new store());
    return unregisteredStores.get(store);
}
