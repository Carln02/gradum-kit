import {Delegate} from "../../gradumComponents/datatypes/delegate/delegate";
import {GradumNestedMap} from "../../gradumComponents/datatypes/nestedMap/nestedMap";
import {GradumObserverProperties} from "./model.types";
import {GradumModel} from "./model";
import {KeyType} from "../../types/basic.types";
import {areEqual} from "../../utils/computations/equity";

/**
 * @class GradumObserver
 * @group MVC
 * @category Model
 *
 * @extends GradumNestedMap
 * @template DataType - The type of data handled by the observer.
 * @template {object} ComponentType - The instance type created/managed by the observer.
 * @template {KeyType} DataKeyType - The key type used at each level of the path.
 * @description Generic observer that keeps a set of component instances organized by key path.
 * Useful to maintain UI components or other per-entry objects synchronized with a data source
 * ({@link GradumModel}).
 *
 */
class GradumObserver<
    DataType = any,
    ComponentType extends object = any,
    DataKeyType extends KeyType = KeyType,
> extends GradumNestedMap<ComponentType, DataKeyType> {
    protected _isInitialized = false;

    private readonly prevData: GradumNestedMap<DataType, DataKeyType> = new GradumNestedMap();
    private replaceOnUpdate: GradumObserverProperties<DataType, ComponentType, DataKeyType>["replaceOnUpdate"];

    /**
     * @readonly
     * @description Delegate called when a change is reported at a key path for which no component instance exists yet.
     * Handlers may return a newly-created component instance, which will be stored and passed to subsequent
     * `onUpdated` calls.
     */
    public readonly onAdded: Delegate<
        (data: DataType, self: GradumObserver<DataType, ComponentType, DataKeyType>, ...keys: DataKeyType[]) => ComponentType | void
    > = new Delegate();

    /**
     * @readonly
     * @description Delegate called when a change is reported at a key path that already has an associated instance.
     */
    public readonly onUpdated: Delegate<
        (data: DataType, instance: ComponentType,
         self: GradumObserver<DataType, ComponentType, DataKeyType>, ...keys: DataKeyType[]) => void
    > = new Delegate();

    /**
     * @readonly
     * @description Delegate called when a key path is reported as deleted.
     */
    public readonly onDeleted: Delegate<
        (data: DataType, instance: ComponentType,
         self: GradumObserver<DataType, ComponentType, DataKeyType>, ...keys: DataKeyType[]) => void
    > = new Delegate();

    /**
     * @readonly
     * @description Delegate fired once when the observer is initialized. Useful for initial population.
     */
    public readonly onInitialize: Delegate<(self: GradumObserver<DataType, ComponentType, DataKeyType>) => void> = new Delegate();

    /**
     * @readonly
     * @description Delegate fired when the observer is destroyed.
     */
    public readonly onDestroy: Delegate<(self: GradumObserver<DataType, ComponentType, DataKeyType>) => void> = new Delegate();

    /**
     * @constructor
     * @description Create a GradumObserver.
     * By default, `onUpdated` updates the data of the mapped instance if it exposes a {@link GradumModel} model,
     * or `data` / `dataId` fields. `onDeleted` removes the instance from the map and the DOM.
     * @param {GradumObserverProperties<DataType, ComponentType, KeyType>} [properties] - Initialization
     * options and lifecycle callbacks.
     */
    public constructor(properties: GradumObserverProperties<DataType, ComponentType, DataKeyType> = {}) {
        super();

        if (properties.onAdded) this.onAdded.add((data, self, ...keys) =>
            properties.onAdded(data, self, ...keys));

        this.onUpdated.add((data, instance, self, ...keys) => {
            if (properties.onUpdated) properties.onUpdated(data, instance, self, ...keys);
            else {
                if (typeof instance !== "object") return;
                if ("data" in instance) instance.data = data;
                if ("dataId" in instance) instance.dataId = keys[keys.length - 1].toString();
            }
        });

        this.onDeleted.add((data, instance, self, ...keys) => {
            if (properties.onDeleted) properties.onDeleted(data, instance, self, ...keys);
            else this.removeValue(instance);
        });

        if (properties.replaceOnUpdate) this.replaceOnUpdate = properties.replaceOnUpdate;

        if (properties.onInitialize) this.onInitialize.add((self) => properties.onInitialize(self));
        if (properties.onDestroy) this.onDestroy.add((self) => properties.onDestroy(self));

        if (properties.initialize) this.initialize();
    }

    /**
     * @function remove
     * @description Remove the instance at the given key path from the map and call `instance.remove()` if available.
     * @param {...KeyType[]} keys - Ordered path to the instance.
     */
    public remove(...keys: DataKeyType[]): void {
        const instance = this.get(...keys);
        super.remove(...keys);
        if (!instance) return;
        if (instance && typeof instance === "object"
            && "remove" in instance && typeof instance.remove == "function") instance?.remove();
    }

    /**
     * @function detach
     * @description Remove the instance at the given key path from the map without calling `instance.remove()`,
     * detaching it from the observer.
     * @param {...KeyType[]} keys - Ordered path to the instance.
     */
    public detach(...keys: DataKeyType[]): void {
        super.remove(...keys);
    }

    /**
     * @internal
     * @function relocate
     * @description Move instances to new key paths, with the last value each was given, as when the entries of a
     * list move after an insertion or a removal. All are taken out before any is put back, so paths can swap.
     * @param {[KeyType[], KeyType[]][]} moves - Each instance's current path and its new one.
     */
    public relocate(moves: [DataKeyType[], DataKeyType[]][]): void {
        const taken = moves.map(([from, to]) => {
            const entry = {to, instance: this.get(...from), value: this.prevData.get(...from), seen: this.prevData.has(...from)};
            super.remove(...from);
            this.prevData.remove(...from);
            return entry;
        });
        for (const {to, instance, value, seen} of taken) {
            if (instance !== undefined) this.set(instance, ...to);
            if (seen) this.prevData.set(value, ...to);
        }
    }

    /**
     * @readonly
     * @description Whether the observer has been initialized (i.e. {@link initialize} has been called).
     */
    public get isInitialized(): boolean {
        return this._isInitialized;
    }

    /**
     * @function initialize
     * @description Initialization method that fires `onInitialize`. No-op if already initialized.
     */
    public initialize() {
        if (this.isInitialized) return;
        this.onInitialize.fire(this);
        this._isInitialized = true;
    }

    /**
     * @function clear
     * @description Remove all managed instances, reset the observer to an uninitialized state, and optionally
     * call `instance.remove()` on each instance.
     * @param {boolean} [removeFromDom=true] - Whether to call `instance.remove()` on each managed instance.
     */
    public clear(removeFromDom: boolean = true): void {
        if (removeFromDom) this.values.forEach(instance => {
            if (typeof instance === "object" && "remove" in instance && typeof instance.remove == "function")
                instance.remove();
        });
        super.clear();
        this.prevData.clear();
        this._isInitialized = false;
    }

    /**
     * @function destroy
     * @description Remove all managed instances, reset the observer to an uninitialized state, optionally
     * call `instance.remove()` on each instance, and fire `onDestroy`.
     * @param {boolean} [removeFromDom=true] - Whether to call `instance.remove()` on each managed instance.
     */
    public destroy(removeFromDom: boolean = true) {
        this.clear(removeFromDom);
        this.onDestroy.fire(this);
    }

    /**
     * @function keyChanged
     * @description Notify the observer of a change at the given key path.
     * Fires `onDeleted` if `deleted` is `true` and an instance exists, `onAdded` if no instance exists yet
     * (storing the returned instance if any), and `onUpdated` otherwise.
     * @param {KeyType[]} keys - The key path that changed.
     * @param {DataType} value - The new value at that path.
     * @param {boolean} [deleted=false] - Whether the entry was deleted.
     */
    public keyChanged(keys: DataKeyType[], value: DataType, deleted: boolean = false) {
        let instance: ComponentType | void = this.get(...keys);

        if (!instance && deleted) return;

        if (instance && deleted) {
            // What was removed is the last value this instance was given. The value passed can already be the
            // entry that moved into the removed one's place.
            const seen = this.prevData.has(...keys);
            const prev = this.prevData.get(...keys);
            this.prevData.remove(...keys);
            this.onDeleted.fire(seen ? prev : value, instance, this, ...keys);
            return;
        }

        if (instance && this.replaceOnUpdate) {
            const prev = this.prevData.get(...keys);
            if (this.replaceOnUpdate(prev, value, instance, this, ...keys)) {
                // Semantically a different item at this key — destroy old, create new.
                this.prevData.remove(...keys);
                this.onDeleted.fire(prev, instance, this, ...keys);
                // Force-detach if the onDeleted handler didn't remove the instance.
                if (this.get(...keys) === instance) this.detach(...keys);
                instance = undefined;
            }
        }

        if (!instance) {
            instance = this.onAdded.fire(value, this, ...keys);
            if (!instance) return;
            this.set(instance, ...keys);
        }
        this.prevData.set(value, ...keys);
        this.onUpdated.fire(value, instance, this, ...keys);
    }
}

export {GradumObserver};