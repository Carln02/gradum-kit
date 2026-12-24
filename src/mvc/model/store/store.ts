import {KeyType} from "../../../types/basic.types";
import {StoreChangeCallback, StoreMapping} from "./store.types";

/**
 * @class ModelStore
 * @group MVC
 * @category Store
 *
 * @description Where a {@link GradumModel}'s data lives, and how it is read, written and watched. A model
 * doesn't choose its store by its class: it asks the registry for the highest-priority store that
 * {@link ModelStore.claims} its data. So the same model works over plain objects or over Y.js types, and
 * moving a component between the two changes its data, not its code.
 *
 * A store holds no data of its own: every method takes the container it acts on. One instance serves every
 * model that resolves to it.
 *
 * To support another kind of data, extend this class, then register it with {@link GradumModel.register}.
 *
 * @example
 * ```ts
 * class LoggedStore extends PlainStore {
 *   public set(data: any, value: any, key: KeyType, origin?: unknown) {
 *     console.log("set", key, value);
 *     super.set(data, value, key, origin);
 *   }
 * }
 *
 * GradumModel.register(LoggedStore);   // outranks PlainStore everywhere
 * ```
 */
abstract class ModelStore {
    private static classMappings: StoreMapping[];
    private readonly instanceMappings: StoreMapping[] = [];

    /**
     * @static
     * @description Whether this store can hold the given data. Asked before an instance is chosen, so it
     * looks at the data only.
     * @param {unknown} data - The data a model was given.
     * @returns {boolean} `true` if the store handles it.
     */
    public static claims(data: unknown): boolean {
        return false;
    }

    /**
     * @readonly
     * @description Whether this store reports changes to its data, wherever they come from. When it does,
     * several models over the same data stay consistent with each other, and changes made outside any model
     * (directly on the data, or from another client) reach them. When it doesn't, only changes made through a
     * model are announced, and only by that model.
     */
    public readonly notifies: boolean = false;

    /*
     *
     * Reading and writing
     *
     */

    /**
     * @description Read one entry of a container.
     * @param {any} data - The container.
     * @param {KeyType} key - The entry's key, or index in a list.
     * @returns {any} The value, or `undefined` if there is none.
     */
    public abstract get(data: any, key: KeyType): any;

    /**
     * @description Write one entry of a container. In a list, replaces the entry at that index.
     * @param {any} data - The container.
     * @param {any} value - The value to store.
     * @param {KeyType} key - The entry's key, or index in a list.
     * @param {unknown} [origin] - Who is writing, reported back with the change by {@link ModelStore.observe}.
     */
    public abstract set(data: any, value: any, key: KeyType, origin?: unknown): void;

    /**
     * @description Insert an entry in a list, moving the later entries one index up.
     * @param {any} data - The list.
     * @param {any} value - The value to insert.
     * @param {number} [index] - Where to insert it. Appended when missing or past the end.
     * @param {unknown} [origin] - Who is writing, reported back with the change by {@link ModelStore.observe}.
     * @returns {number} The index the value was inserted at.
     */
    public abstract insert(data: any, value: any, index?: number, origin?: unknown): number;

    /**
     * @description Whether a container has an entry at a key.
     * @param {any} data - The container.
     * @param {KeyType} key - The entry's key, or index in a list.
     * @returns {boolean} `true` if the entry exists.
     */
    public abstract has(data: any, key: KeyType): boolean;

    /**
     * @description Remove one entry of a container. In a list, the later entries move one index down.
     * @param {any} data - The container.
     * @param {KeyType} key - The entry's key, or index in a list.
     * @param {unknown} [origin] - Who is writing, reported back with the change by {@link ModelStore.observe}.
     */
    public abstract delete(data: any, key: KeyType, origin?: unknown): void;

    /**
     * @description The keys of a container: its indices, for a list.
     * @param {any} data - The container.
     * @returns {KeyType[]} The keys, in order. Empty for anything that isn't a container.
     */
    public abstract keys(data: any): KeyType[];

    /**
     * @description Whether a container is a list, whose entries are addressed by position.
     * @param {any} data - The container.
     * @returns {boolean} `true` for lists.
     */
    public abstract isList(data: any): boolean;

    /**
     * @description An empty container this store can hold, for an entry that doesn't exist yet.
     * @param {boolean} [isList=false] - Whether to create a list rather than a map.
     * @returns {unknown} The new container.
     */
    public abstract createContainer(isList?: boolean): unknown;

    /**
     * @description Whether a model can move from one data container to another in place, keeping its nested
     * models and signals, rather than starting over.
     * @param {any} oldData - The data being replaced.
     * @param {any} newData - The new data.
     * @returns {boolean} `false` by default.
     */
    public canSwap(oldData: any, newData: any): boolean {
        return false;
    }

    /*
     *
     * Observing
     *
     */

    /**
     * @description Start reporting the changes made to some data and everything inside it. Stores that
     * don't {@link ModelStore.notifies | notify} report nothing.
     * @param {any} data - The data to watch.
     * @param {StoreChangeCallback} callback - Called with each change, its path from `data`, and its origin.
     * @returns {() => void} A function that stops reporting.
     */
    public observe(data: any, callback: StoreChangeCallback): () => void {
        return () => {};
    }

    /*
     *
     * Mappings
     *
     */

    /**
     * @static
     * @description Store a type in a converted form in the data of every instance of this store class, and
     * of the classes extending it. See {@link ModelStore.addMapping}.
     * @param {StoreMapping} mapping - The type and its conversions.
     */
    public static addMapping<Type, Raw>(mapping: StoreMapping<Type, Raw>): void {
        if (!Object.prototype.hasOwnProperty.call(this, "classMappings") || !this.classMappings) this.classMappings = [];
        this.classMappings.push(mapping);
    }

    /**
     * @description Store a type in a converted form, in the data of this store only. Values are encoded as
     * they are written. They are decoded where a field says what type it holds, as
     * `@dataSignal({type: Point})` does, since the stored form alone doesn't say.
     * @param {StoreMapping} mapping - The type and its conversions.
     * @returns {this} Itself, allowing for method chaining.
     *
     * @example
     * ```ts
     * YStore.addMapping({
     *   type: Point,
     *   encode: (point: Point) => ({x: point.x, y: point.y}),
     *   decode: (raw) => new Point(raw.x, raw.y)
     * });
     *
     * class LineModel extends GradumModel {
     *   @dataSignal({type: Point}) public start: Point;
     * }
     * ```
     */
    public addMapping<Type, Raw>(mapping: StoreMapping<Type, Raw>): this {
        this.instanceMappings.push(mapping);
        return this;
    }

    /**
     * @description Convert a value into the form this store keeps it in.
     * @param {any} value - The value to store.
     * @param {Function} [type] - The type the value is declared as. Otherwise, it is matched by `instanceof`.
     * @returns {any} The encoded value, or the value itself when no mapping applies.
     */
    public encode(value: any, type?: abstract new (...args: any[]) => any): any {
        if (value === null || typeof value !== "object") return value;
        const mapping = this.findMapping(mapping => type ? mapping.type === type : value instanceof mapping.type);
        return mapping && value instanceof mapping.type ? mapping.encode(value) : value;
    }

    /**
     * @description Convert a stored value back into the type it was declared as.
     * @param {any} raw - The stored value.
     * @param {Function} [type] - The type to convert it into.
     * @returns {any} The decoded value, or the stored value when it needs no conversion.
     */
    public decode(raw: any, type?: abstract new (...args: any[]) => any): any {
        if (raw === null || raw === undefined || !type || raw instanceof type) return raw;
        const mapping = this.findMapping(mapping => mapping.type === type);
        return mapping ? mapping.decode(raw) : raw;
    }

    private findMapping(test: (mapping: StoreMapping) => boolean): StoreMapping {
        const found = this.instanceMappings.find(test);
        if (found) return found;
        for (let type: any = this.constructor; type && type !== Function.prototype; type = Object.getPrototypeOf(type)) {
            if (!Object.prototype.hasOwnProperty.call(type, "classMappings")) continue;
            const mapping = (type.classMappings as StoreMapping[] | undefined)?.find(test);
            if (mapping) return mapping;
        }
        return undefined;
    }
}

export {ModelStore};
