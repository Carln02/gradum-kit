import {initializeEffects, markDirtyPath, signal, trackSignal} from "../../decorators/reactivity/reactivity";
import {GradumModelProperties, GradumModelProxy, GradumNestedModelOptions, GradumObserverProperties} from "./model.types";
import {SignalBox} from "../../decorators/reactivity/reactivity.types";
import {auto} from "../../decorators/auto/auto";
import {GradumWeakSet} from "../../datatypes/weakSet/weakSet";
import {Delegate} from "../../datatypes/delegate/delegate";
import {GradumObserver} from "./observer";
import {isUndefined} from "../../utils/dataManipulation/misc";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import {GradumHandler} from "../handler/handler";
import {FlatKeyType, KeyType} from "../../types/basic.types";
import {addRegistryCategory, define} from "../../decorators/define/define";
import {areEqual} from "../../utils/computations/equity";
import {randomId} from "../../utils/computations/random";
import {recordOwnedDisposable} from "../operator/operator.ownership";
import {ModelStore} from "./store/store";
import {StoreChange, StoreClass, StoreRegistrationOptions} from "./store/store.types";
import {fallbackStore, globalStores, storeInstance, StoreRegistry} from "./store/storeRegistry";

/**
 * @internal
 * @description Passed to a nested model's constructor: the model it is nested in, and at which key.
 */
const nestedIn = Symbol("nestedIn");

/**
 * @internal
 * @type {ObserverData}
 * @description One observer registration on a model: the observer itself plus the key path it watches.
 * @property {GradumObserver} observer - The registered observer.
 * @property {KeyType[]} keys - The key path it is attached to. May contain `GradumModel.ALL`.
 * @property {boolean} [deep] - Whether it also fires for levels deeper than the registered path.
 */
type ObserverData<
    DataType = any,
    ComponentType extends object = any,
    DataKeyType extends KeyType = KeyType,
> = {
    observer: GradumObserver<DataType, ComponentType, DataKeyType>,
    keys: KeyType[],
    deep?: boolean,
};

/**
 * @internal
 * @type {ListenerData}
 * @description One key-path listener registration on a model, used to relay changes from nested models.
 * @property {(keys: KeyType[], value: any) => void} listener - Called with the changed path and its new value.
 * @property {KeyType[]} keys - The key path being listened to.
 */
type ListenerData = {
    listener: (keys: KeyType[], value: any) => void,
    keys: KeyType[],
};

/**
 * @internal
 * @type {ParentRelay}
 * @description How a nested model passes its changes on to a model it is nested in. Paths are relative to the
 * nested model.
 * @property {(keys: KeyType[], value: unknown, deleted: boolean) => void} keyChanged - Relay a changed entry. The
 * parent announces it when it bubbles changes, and only tells its observers otherwise.
 * @property {(keys: KeyType[], value: unknown, deleted: boolean) => void} notifyObservers - Relay a changed entry
 * to the observers of the parent, and of the models above it, without announcing it.
 * @property {(basePath: KeyType[], fromIndex: number, offset: number) => void} shiftIndices - Relay the entries
 * of a list moving after an insertion or a removal.
 */
type ParentRelay = {
    keyChanged: (keys: KeyType[], value: unknown, deleted: boolean) => void,
    notifyObservers: (keys: KeyType[], value: unknown, deleted: boolean) => void,
    shiftIndices: (basePath: KeyType[], fromIndex: number, offset: number) => void,
};

/**
 * @class GradumModel
 * @group MVC
 * @category Model
 *
 * @template DataType - The type of the data held in the model.
 * @template {KeyType} DataKeyType - The type of the data's keys.
 * @template {KeyType} IdType - The type of the data's ID.
 * @template ComponentType - The type of instances managed by attached observers.
 * @template DataEntryType - The type of data associated with each observer instance.
 *
 * @description Wrapper around some data that exposes a consistent API for reads and writes, signals, and
 * {@link GradumObserver}s.
 *
 * Where the data lives is decided by its {@link ModelStore}, picked from the data itself: plain objects,
 * arrays and `Map`s use {@link PlainStore}, Y.js types use {@link YStore}, and other stores can be
 * registered with {@link GradumModel.register}. The same model class works over any of them, so moving a
 * component from local to synchronized data changes the data it is given, not its code.
 *
 * @example
 * ```ts
 * class LineModel extends GradumModel {
 *   @dataSignal() public thickness: number = 1;
 * }
 *
 * LineModel.create({data: {thickness: 2}});            // in memory
 * LineModel.create({data: doc.getMap("line")});        // synchronized through Y.js
 * ```
 */
class GradumModel<
    DataType = any,
    DataKeyType extends KeyType = any,
    IdType extends KeyType = any,
    ComponentType extends object = any,
    DataEntryType = any
> {
    /**
     * @description Symbol used in {@link nestAll}, {@link makeSignals}, and {@link generateObserver}
     * to target all entries at a certain level inside the data.
     */
    public static readonly ALL = Symbol("ALL");

    /**
     * @function from
     * @static
     * @template {object} DataType - The type of the data to wrap.
     * @template {KeyType} IdType - The type of the data's ID.
     * @description Wrap plain data in a proxy that reads and writes through a model, so the data can be used
     * directly while still producing signals. Reach the underlying model through the proxy's `$model` key.
     * Assigning an unknown key creates a signal for it.
     * @param {DataType} [data={}] - The data to wrap.
     * @param {IdType} [id] - The ID to give the backing model.
     * @returns {GradumModelProxy<DataType, IdType>} The proxied data.
     */
    public static from<
        DataType extends object = any,
        IdType extends KeyType = any
    >(data: DataType = {} as any, id?: IdType): GradumModelProxy<DataType, IdType> {
        const model = GradumModel.create({data, id, initialize: true, makeSignals: true});
        return new Proxy(data, {
            get(target, key) {
                if (key === "$model") return model;
                return model.get(key as any);
            },
            set(target, key, value) {
                if (!model.has(key)) model.makeSignal(key);
                model.set(value, key as any);
                return true;
            }
        }) as GradumModelProxy<DataType, IdType>;
    }

    /**
     * @function create
     * @static
     * @description Instantiate a model, then optionally initialize it and make its signals. The return type
     * follows the class it is called on, so `NoteModel.create(...)` yields a `NoteModel`.
     *
     * *Note: the callee is read through `this["prototype"]` rather than `InstanceType<this>`. The latter
     * instantiates this class' generics with their constraints (`object`, `KeyType`, `unknown`) instead of
     * their `any` defaults, which breaks inference at every call site.*
     * @template {{prototype: GradumModel}} This - The class `create` was called on.
     * @param {GradumModelProperties} [properties={}] - Optional initialization properties.
     * @returns {GradumModel} The created model, typed as the class this was called on.
     */
    public static create<This extends {prototype: GradumModel}>(
        this: This, properties: GradumModelProperties = {}
    ): This["prototype"] {
        const model = new (this as any)(properties);
        if (properties.initialize) model.initialize();
        if (properties.makeSignals) model.makeSignals(GradumModel.ALL);
        return model;
    }

    /*
     *
     * Stores
     *
     */

    /**
     * @static
     * @description Register a {@link ModelStore} for every model. Its one instance is built here and shared by
     * every model it is picked for. A model uses the highest-priority store that claims its data, so a store
     * registered without a priority outranks those registered before it.
     *
     * Models pick their store as they are given data, so register stores before creating the models that
     * should use them.
     * @param {StoreClass} store - The store class.
     * @param {StoreRegistrationOptions} [options] - Its priority. Defaults to ten more than the highest so far.
     * @returns {ModelStore} The instance built for the registration.
     *
     * @example
     * ```ts
     * GradumModel.register(VersionedYStore);                  // outranks YStore from now on
     * GradumModel.register(DraftStore, {priority: 5});        // between PlainStore (0) and YStore (10)
     * ```
     */
    public static register<Store extends ModelStore>(store: StoreClass<Store>, options?: StoreRegistrationOptions): Store {
        return globalStores.register(store, options);
    }

    /**
     * @static
     * @description Remove a store registered with {@link GradumModel.register}. Models already using it keep
     * it until they are given other data.
     * @param {StoreClass} store - The store class.
     * @returns {boolean} Whether it was registered.
     */
    public static unregister(store: StoreClass): boolean {
        return globalStores.unregister(store);
    }

    /**
     * @static
     * @description Change the priority of a store registered with {@link GradumModel.register}.
     * @param {StoreClass} store - The store class.
     * @param {number} priority - The new priority.
     * @returns {boolean} Whether it was registered.
     */
    public static setPriority(store: StoreClass, priority: number): boolean {
        return globalStores.setPriority(store, priority);
    }

    /**
     * @static
     * @description The registered instance of a store class, to configure it, e.g. with
     * {@link ModelStore.addMapping}.
     * @param {StoreClass} store - The store class.
     * @returns {ModelStore} The instance, or `undefined` if the class isn't registered.
     */
    public static getStore<Store extends ModelStore>(store: StoreClass<Store>): Store {
        return globalStores.instanceOf(store);
    }

    private pinnedStore: ModelStore;
    private localStores: StoreRegistry;
    private resolvedStore: ModelStore;

    /**
     * @private
     * @description The model this one was nested in by {@link GradumModel.nest}, and the key it sits at. Its
     * stores registered with {@link GradumModel.register} apply here too.
     */
    private nestParent: {model: GradumModel, key: KeyType};

    /**
     * @private
     * @description The models this one is nested in with its data inside theirs, with the key it sits at.
     */
    private readonly dataParents: Map<GradumModel, KeyType> = new Map();

    private subscription: {stop: () => void, data: unknown, store: ModelStore};
    /**
     * @private
     * @description For data whose store doesn't report changes, the subscriptions to the containers directly
     * inside it whose store does, such as a `YArray` in a plain array.
     */
    private readonly entrySubscriptions: Map<object, () => void> = new Map();

    /**
     * @description The {@link ModelStore} holding this model's data. It is picked from the data, among the
     * stores registered on this model, then on the models it is nested in, then globally. Assign a store
     * class or instance to use it whatever the data, and `undefined` to pick again.
     */
    public get store(): ModelStore {
        if (!this.resolvedStore) this.resolvedStore = this.resolveStore(this.data, true);
        return this.resolvedStore;
    }

    public set store(store: StoreClass | ModelStore | undefined) {
        this.pinnedStore = storeInstance(store);
        this.storesChanged();
    }

    /**
     * @description Register a {@link ModelStore} for this model and the models nested in it only. These are
     * asked before the global ones, so this model can use a store nothing else uses. The model picks its store
     * again right away, and moves its data's subscriptions to it.
     * @param {StoreClass} store - The store class.
     * @param {StoreRegistrationOptions} [options] - Its priority among this model's own stores.
     * @returns {ModelStore} The instance built for the registration.
     *
     * @example
     * ```ts
     * this.model.register(DraftStore);     // from now on, this model's data goes through DraftStore
     * this.model.unregister(DraftStore);   // and back
     * ```
     */
    public register<Store extends ModelStore>(store: StoreClass<Store>, options?: StoreRegistrationOptions): Store {
        this.localStores ??= new StoreRegistry();
        const instance = this.localStores.register(store, options);
        this.storesChanged();
        return instance;
    }

    /**
     * @description Remove a store registered with {@link GradumModel.register} on this model. The model picks
     * its store again right away.
     * @param {StoreClass} store - The store class.
     * @returns {boolean} Whether it was registered on this model.
     */
    public unregister(store: StoreClass): boolean {
        const removed = !!this.localStores?.unregister(store);
        if (removed) this.storesChanged();
        return removed;
    }

    /**
     * @description Change the priority of a store registered with {@link GradumModel.register} on this model.
     * @param {StoreClass} store - The store class.
     * @param {number} priority - The new priority.
     * @returns {boolean} Whether it was registered on this model.
     */
    public setPriority(store: StoreClass, priority: number): boolean {
        const changed = !!this.localStores?.setPriority(store, priority);
        if (changed) this.storesChanged();
        return changed;
    }

    /**
     * @description The {@link ModelStore} holding the container at a key path, which can differ from this
     * model's own when Y.js data sits inside plain data, or the other way around.
     * @param {...KeyType[]} keys - The path of an entry. Its container is the one looked at.
     * @returns {ModelStore} The store of the container holding the entry.
     */
    public storeAt(...keys: KeyType[]): ModelStore {
        return this.storeFor(keys.length > 1 ? this.get(...keys.slice(0, -1)) : this.data);
    }

    /**
     * @protected
     * @description The store to use for a container met while walking this model's data.
     * @param {any} data - The container.
     * @returns {ModelStore} This model's store if the container is its data or the store claims it, otherwise
     * the store picked for that container.
     */
    protected storeFor(data: any): ModelStore {
        const store = this.store;
        if (data === this.data || (store.constructor as StoreClass).claims(data)) return store;
        return this.resolveStore(data, false);
    }

    private resolveStore(data: unknown, usePinned: boolean): ModelStore {
        if (usePinned && this.pinnedStore) return this.pinnedStore;
        for (let model: GradumModel = this; model; model = model.nestParent?.model) {
            const store = model.localStores?.resolve(data);
            if (store) return store;
        }
        return globalStores.resolve(data) ?? fallbackStore;
    }

    /**
     * @private
     * @description Pick the store again, here and in the nested models that inherit this one's registrations,
     * then move the subscriptions accordingly.
     */
    private storesChanged() {
        const forget = (model: GradumModel) => {
            model.resolvedStore = undefined;
            model.nestedModels.forEach(child => {
                if (child.nestParent?.model === model) forget(child);
            });
        };
        forget(this);
        this.refreshSubscriptions();
    }

    /*
     *
     * Subscriptions
     *
     */

    /**
     * @private
     * @description Whether changes to this model's data reach it through its store: because it subscribes
     * itself, or because a model it is nested in covers its data and passes them on.
     */
    private hearsStore(): boolean {
        return !!this.subscription || !!this.coveringParent();
    }

    /**
     * @private
     * @description The model that hears about this model's data on its behalf: one it is nested in, using the
     * same store, holding this model's data in its own, and hearing about its own data.
     * @returns {GradumModel} That model, or `undefined` if this model is the top of its storage region.
     */
    private coveringParent(): GradumModel {
        if (!this.data || typeof this.data !== "object") return undefined;
        for (const [parent, key] of this.dataParents) {
            //A model being nested isn't in its parent's map yet.
            const holder = parent.nestedModels.get(key as any);
            if ((holder && holder !== this) || parent.store !== this.store || !parent.data) continue;
            if (parent.store.get(parent.data, key) === this.data && parent.hearsStore()) return parent;
        }
        return undefined;
    }

    /**
     * @private
     * @description Subscribe to this model's data if it is the top of its storage region, and stop otherwise.
     * Within a region, only the top subscribes, and passes each change on to the nested model at its path.
     * Then does the same for the nested models.
     */
    private refreshSubscriptions() {
        const store = this.store;
        const top = this.isInitialized && !!this.data && store.notifies && !this.coveringParent();
        const current = this.subscription;
        if (current && (!top || current.data !== this.data || current.store !== store)) {
            current.stop();
            this.subscription = undefined;
        }
        if (top && !this.subscription) this.subscription = {
            data: this.data, store,
            stop: store.observe(this.data, (path, changes, origin) => this.storeChanged(path, changes, origin))
        };
        this.refreshEntrySubscriptions();
        this.nestedModels.forEach(child => child.refreshSubscriptions());
    }

    /**
     * @private
     * @description When this model's data doesn't report its changes, subscribe to the containers directly inside
     * it that do, and stop for those no longer there. Without it, a `YArray` held in a plain array would only be
     * heard when changed through this model, never through Y.js, another client, or another model wrapping it.
     *
     * A change is reported under the container's key at the time it arrives, so it is right even after the
     * entries around it moved. A nested model over the container subscribes for itself, and gets it instead.
     */
    private refreshEntrySubscriptions() {
        const data = this.data;
        const store = this.store;
        const listens = this.isInitialized && !!data && typeof data === "object" && !store.notifies;

        const present = new Set<object>();
        if (listens) for (const key of store.keys(data)) {
            const entry = store.get(data, key);
            if (!entry || typeof entry !== "object") continue;
            const entryStore = this.storeFor(entry);
            if (entryStore === store || !entryStore.notifies) continue;
            present.add(entry);
            if (this.entrySubscriptions.has(entry)) continue;
            this.entrySubscriptions.set(entry, entryStore.observe(entry, (path, changes, origin) => {
                const entryKey = store.keys(this.data ?? {}).find(key => store.get(this.data, key) === entry);
                if (entryKey !== undefined) this.storeChanged([entryKey, ...path], changes, origin);
            }));
        }

        this.entrySubscriptions.forEach((stop, entry) => {
            if (present.has(entry)) return;
            stop();
            this.entrySubscriptions.delete(entry);
        });
    }

    /**
     * @private
     * @description Pass a change reported by the store on to the model it concerns: the deepest nested model
     * whose data holds it, or this one. A change the model made itself was already announced, and its entries
     * already moved, so it is skipped.
     * @param {KeyType[]} path - The changed container's path from this model's data.
     * @param {StoreChange[]} changes - What changed in it.
     * @param {unknown} origin - The model that made the change, if any.
     */
    private storeChanged(path: KeyType[], changes: StoreChange[], origin: unknown) {
        let target: GradumModel = this;
        let rest = path;
        while (rest.length > 0) {
            const child = target.nestedModels.get(rest[0]);
            if (!child) break;
            if (child.coveringParent() !== target) {
                //It hears about its data by itself, or through another model.
                if (child.hearsStore()) return;
                break;
            }
            target = child;
            rest = rest.slice(1);
        }

        const own = origin !== undefined && origin === target;
        for (const change of changes) {
            if (change.type === "set" || change.type === "delete") {
                if (!own) target.keyChanged([...rest, change.key], undefined, change.type === "delete");
                continue;
            }
            //The model moved the entries itself when it made the change.
            if (own) continue;
            const {index, count} = change as {index: number, count: number};
            if (change.type === "insert") {
                target.shiftIndices(rest, index, count);
                for (let i = 0; i < count; i++) target.keyChanged([...rest, index + i]);
            } else {
                //Unlinked first: told of the removal, a nested model would otherwise follow whatever entry now
                //sits at its index.
                if (rest.length === 0) for (let i = 0; i < count; i++) {
                    if (target.nestedModels.has((index + i) as DataKeyType)) target.removeNested((index + i) as DataKeyType);
                }
                for (let i = 0; i < count; i++) target.keyChanged([...rest, index + i], undefined, true);
                target.shiftIndices(rest, index + count, -count);
            }
        }
    }

    /**
     * @description The default constructor used to create nested {@link GradumModel} instances.
     */
    public modelConstructor: new (...args: any[]) => GradumModel = GradumModel;

    /**
     * @description The default constructor used to create {@link GradumObserver} instances via {@link generateObserver}.
     */
    public observerConstructor: new (...args: any[]) => GradumObserver = GradumObserver;

    /**
     * @description Map of MVC handlers bound to this model.
     */
    public handlers: Map<string, GradumHandler> = new Map();

    /**
     * @description Whether change callbacks and observer notifications are enabled.
     */
    @auto({defaultValue: true}) public accessor enabledCallbacks: boolean;

    /**
     * @description Whether changes made in nested models are also announced by this model, under the full path
     * from this model: changing `x` in the model nested at `a` is announced as `a`, `x`. Observers of this model
     * that reach into a nested model's data hear its changes either way.
     */
    @auto({defaultValue: false}) public accessor bubbleChanges: boolean;

    /**
     * @description Delegate fired whenever a value changes at a key path. Receives the new value followed
     * by the key path as spread arguments.
     */
    public readonly onKeyChanged = new Delegate<(value: any, ...keys: KeyType[]) => void>();

    /**
     * @description Delegate fired when this model is pointed at different data. Receives the previous data
     * followed by the new data. Use it to set up watchers that depend on `this.data`.
     */
    public readonly onDataChanged = new Delegate<(oldData: any, newData: any) => void>();

    /**
     * @description Hook invoked by {@link GradumModel.fireCallback}. Assign it to route named callbacks from
     * the model out to whatever owns it.
     */
    public fireCallbackHook: (key: string, ...values: any[]) => void;

    /**
     * @protected
     * @description Whether {@link GradumModel.initialize} has already run on this model.
     */
    protected isInitialized: boolean = false;

    /**
     * @private
     * @description The elements this model is attached to, in the order they attached.
     */
    private readonly attachments: Set<object> = new Set();

    /**
     * @description The elements this model is currently attached to. A model can back several elements at
     * once (two views of the same data); each of them reads and writes the same data.
     * @returns {object[]} A copy of the list, safe to iterate while detaching.
     */
    public get attachedElements(): object[] {
        return Array.from(this.attachments);
    }

    /**
     * @internal
     * @function trackAttachment
     * @description Record that this model was attached to or detached from an element. Called by the MVC
     * wiring when `gradum(element).model` changes; use {@link GradumModel.detach} or that setter instead.
     * @param {object} element - The element.
     * @param {boolean} [attached=true] - Whether it was attached (`true`) or detached (`false`).
     */
    public trackAttachment(element: object, attached: boolean = true): void {
        if (!element) return;
        if (attached) this.attachments.add(element);
        else this.attachments.delete(element);
    }

    /**
     * @function detach
     * @description Detach this model from some of the elements it is attached to, or from all of them. Each
     * element is left without a model: its view, operators and interactors are torn down (their DOM, listeners,
     * effects and observers) until a model is attached to it again, which rebuilds them. The model and its data
     * are untouched, and every other element keeps using it.
     * @param {...object[]} elements - The elements to detach from. Omit to detach from all of them.
     * @returns {this} Itself, for chaining.
     *
     * @example
     * ```ts
     * const shared = SquareModel.create({data});
     * const a = Square.create({model: shared}), b = Square.create({model: shared});
     *
     * shared.detach(a);   // a has no model now, b still shows and edits the data
     * shared.detach();    // detached from every element
     * ```
     */
    public detach(...elements: object[]): this {
        const targets = elements.length > 0 ? elements : this.attachedElements;
        for (const element of targets) {
            if (!this.attachments.has(element)) continue;
            const selector = gradum(element);
            if (selector.model === this) selector.model = undefined;
            else this.attachments.delete(element);
        }
        return this;
    }

    private readonly signals: Map<DataKeyType, SignalBox<unknown>> = new Map();

    /**
     * @protected
     * @readonly
     * @description Every observer attached to this model, with the key path each one watches.
     */
    protected readonly changeObservers: Set<ObserverData<DataEntryType, ComponentType, DataKeyType>> = new Set();

    /**
     * @protected
     * @readonly
     * @description Child models created for nested keys, one per key that has been nested.
     */
    protected readonly nestedModels: Map<DataKeyType, GradumModel> = new Map();

    /**
     * @protected
     * @readonly
     * @description The nested models that were provided through {@link GradumModel.setNested} rather than
     * created by this model, with whether each is isolated. This model links to them but never clears them,
     * since other models or elements may be using them.
     */
    protected readonly providedNestedModels: Map<DataKeyType, {isolated: boolean}> = new Map();

    /**
     * @private
     * @readonly
     * @description For each nested model, the function that removes the listeners linking it to this model.
     */
    private readonly nestedLinks: Map<DataKeyType, () => void> = new Map();

    /**
     * @description The path this model is currently changing through a nested model, if any. It announces that
     * change itself, so the nested model's own announcement of it is not relayed.
     */
    private drivenPath: KeyType[];

    /**
     * @description The models this one is nested in, as functions relaying its changes to them.
     */
    private readonly parentRelays: Set<ParentRelay> = new Set();

    /**
     * @protected
     * @description Listeners relaying changes from nested models up to this one.
     */
    protected nestedListeners: Set<ListenerData> = new Set();

    /**
     * @description The ID of the data held by this model.
     */
    public id: IdType;

    private _data: DataType;

    /**
     * @description The data held by this model. Setting it clears the current state and re-initializes the model.
     */
    public get data(): DataType {
        return this._data;
    }

    public set data(data: DataType) {
        const oldData = this._data;
        if (areEqual(oldData, data)) return;

        if (this.diffCheck(oldData, data)) this.diffAction(oldData, data);
        else {
            this.clear(false);
            this._data = data;
            this.resolvedStore = undefined;
            if (data) this.initialize();
        }
        this.refreshSubscriptions();

        markDirtyPath(this, []);
        this.onDataChanged.fire(oldData, data);
    }

    /**
     * @constructor
     * @description Create a new GradumModel.
     * @param {GradumModelProperties} [properties] - Optional initialization properties.
     */
    public constructor(properties: GradumModelProperties = {}) {
        this.id = properties.id;
        this._data = properties.data ?? {};
        if (properties.store) this.pinnedStore = storeInstance(properties.store);
        const parent = (properties as any)[nestedIn];
        if (parent) {
            this.nestParent = parent;
            this.dataParents.set(parent.model, parent.key);
        }
        if (typeof properties.enabledCallbacks === "boolean") this.enabledCallbacks = properties.enabledCallbacks;
        if (typeof properties.bubbleChanges === "boolean") this.bubbleChanges = properties.bubbleChanges;
        this.setup();
        this.onDataChanged.fire(undefined, this._data);
    }

    /**
     * @function setup
     * @description Called in the constructor. Use for setup that should happen at instantiation,
     * before `this.initialize()` is called.
     * @protected
     */
    protected setup() {
        initializeEffects(this);
    }

    /*
     *
     * GET
     *
     */

    /**
     * @function get
     * @description Retrieve the value at the given key.
     * @param {KeyType} key - The key to read.
     * @returns {any} The stored value, or `undefined` if not found.
     */
    public get(key: DataKeyType): any;

    /**
     * @function get
     * @description Retrieve the value at the given key path. Pass no keys to get the root data.
     * @param {...KeyType[]} keys - Ordered path from outermost to innermost key.
     * @returns {any} The stored value, or `undefined` if not found.
     */
    public get(...keys: KeyType[]): any;
    public get(...keys: KeyType[]): any {
        if (keys.length === 0) return this.data;

        let current: any = this.data;
        let nested: GradumModel = this;

        for (let i = 0; i < keys.length; i++) {
            if (!current || typeof current !== "object") return undefined;
            const key = keys[i] as DataKeyType;

            if (nested && i === keys.length - 1) trackSignal(nested?.signals.get(key));
            const child = nested?.nestedModels.get(key);
            //An isolated nested model's data isn't stored in its parent's data, so read it from the model.
            current = child && nested.providedNestedModels.get(key)?.isolated
                ? child.data : this.storeFor(current).get(current, key);
            nested = child;
        }

        return current;
    }

    /**
     * @function getFlat
     * @description Retrieve the value at the given flat key.
     * @param {FlatKeyType} flatKey - A flat key produced by {@link flattenKey}.
     * @param {number} [depth] - Required when `flatKey` is a numeric index. The depth of the key path.
     * @returns {any} The stored value, or `undefined` if not found.
     */
    public getFlat(flatKey: FlatKeyType, depth?: number): any {
        const keys = this.scopeKey(flatKey as any, depth);
        if (!keys?.length) return undefined;
        return this.get(...keys);
    }

    /**
     * @function getKey
     * @description Find the key path of the first occurrence of the given value, searching depth-first.
     * @param {any} value - The value to locate.
     * @returns {KeyType[]} The key path, or `undefined` if not found.
     */
    public getKey(value: any): KeyType[] {
        const search = (data: any, path: KeyType[]): KeyType[] => {
            if (!data || typeof data !== "object") return undefined;
            const keys: KeyType[] = data instanceof Map
                ? Array.from(data.keys())
                : [...Object.keys(data), ...Object.getOwnPropertySymbols(data)];
            for (const key of keys) {
                const entry = this.read(data, key);
                if (Object.is(entry, value)) return [...path, key];
                const nested = search(entry, [...path, key]);
                if (nested) return nested;
            }
            return undefined;
        };
        return search(this.data, []);
    }

    /**
     * @function getFlatKey
     * @description Return the flat key of the first occurrence of the given value.
     * @param {any} value - The value to query.
     * @returns {FlatKeyType | undefined} The flat key, or `undefined` if not found.
     */
    public getFlatKey(value: any): FlatKeyType {
        const path = this.getKey(value);
        if (!path?.length) return undefined;
        return this.flattenKey(...path);
    }

    /**
     * @function getKeys
     * @description Find the key paths of all occurrences of the given value, searching depth-first.
     * @param {any} value - The value to locate.
     * @returns {KeyType[][]} Array of key paths.
     */
    public getKeys(value: any): KeyType[][] {
        const results: KeyType[][] = [];
        const search = (data: any, path: KeyType[]) => {
            if (!data || typeof data !== "object") return;
            const keys: KeyType[] = data instanceof Map
                ? Array.from(data.keys())
                : [...Object.keys(data), ...Object.getOwnPropertySymbols(data)];
            for (const key of keys) {
                const entry = this.read(data, key);
                const currentPath = [...path, key];
                if (Object.is(entry, value)) results.push(currentPath);
                else search(entry, currentPath);
            }
        };
        search(this.data, []);
        return results;
    }

    /**
     * @function getFlatKeys
     * @description Return the flat keys of all occurrences of the given value.
     * @param {any} value - The value to query.
     * @returns {FlatKeyType[]} Array of flat keys.
     */
    public getFlatKeys(value: any): FlatKeyType[] {
        return this.getKeys(value).map(path => this.flattenKey(...path)).filter(k => k !== undefined);
    }

    /*
     *
     * SET
     *
     */

    /**
     * @protected
     * @function internalSet
     * @description Write a value at a key, propagating the change to a nested model if one exists,
     * and firing {@link keyChanged} if the value actually changed.
     * @param {GradumModel} model - The owning model (used for nested model lookup and change notification),
     * or `undefined` if operating on a non-root container.
     * @param {any} data - The container to write to.
     * @param {KeyType} key - The key to write.
     * @param {any} value - The value to set.
     */
    protected internalSet(model: GradumModel, data: any, value: any, key: KeyType): boolean {
        if (isUndefined(key)) {
            if (!model || areEqual(model.data, value)) return false;
            model.data = value;
            return true;
        }

        //A provided nested model owns its data: write through it, and its link updates this model's data.
        if (model?.providedNestedModels.has(key as DataKeyType)) {
            const nested = model.getNested(key);
            const previous = nested.data;
            model.drive([key], () => nested.data = value as any);
            return nested.data !== previous;
        }

        if (model) {
            const nested = model.getNested(key);
            if (nested) model.drive([key], () => nested.data = value);
        }

        if (!data || typeof data !== "object") return false;
        const store = this.storeFor(data);
        const stored = store.encode(value);
        const prev = store.get(data, key);
        if (prev === stored || Object.is(prev, stored)) return false;
        store.set(data, stored, key, this);
        return true;
    }

    /**
     * @function set
     * @description Set a value at the given key and notify observers and signals if the value changed.
     * @param {KeyType} key - The key to write.
     * @param {unknown} value - The value to set.
     */
    public set(value: unknown, key: DataKeyType): boolean;

    /**
     * @function set
     * @description Set a value at the given key path and notify observers and signals if the value changed.
     * @param {...KeyType[]} keys - Ordered path from outermost to innermost key.
     * @param {unknown} value - The value to set.
     */
    public set(value: unknown, ...keys: KeyType[]): boolean;
    public set(value: unknown, ...keys: KeyType[]): boolean {
        if (keys.length > 0) this.createEntryInParent(false);
        let bool: boolean;
        if (keys.length < 2) bool = this.internalSet(this, this.data, value, keys[0]);
        else {
            const nested = this.getNested(keys[0]);
            if (nested) bool = this.drive(keys, () => nested.set(value, ...keys.slice(1)));
            else bool = this.internalSet(undefined,
                this.get(keys[0], ...keys.slice(1, -1)), value, keys[keys.length - 1]);
        }
        if (bool) this.keyChanged(keys, value);
        return bool;
    }

    /**
     * @function setFlat
     * @description Set a value at the given flat key.
     * @param {unknown} value - The value to set.
     * @param {FlatKeyType} flatKey - A flat key produced by {@link flattenKey}.
     * @param {number} [depth] - Required when `flatKey` is a numeric index. The depth of the key path.
     */
    public setFlat(value: unknown, flatKey: FlatKeyType, depth?: number): boolean {
        const keys = this.scopeKey(flatKey as any, depth);
        if (keys?.length) return this.set(value, ...keys);
        return false;
    }

    /*
     *
     * ADD
     *
     */

    /**
     * @protected
     * @function internalAdd
     * @description Insert a value into a container: in a list, at the given index, moving the later entries;
     * elsewhere, as {@link GradumModel.set} would.
     * @param {GradumModel} model - The owning model for change notification, or `undefined` for non-root containers.
     * @param {any} data - The container to insert into.
     * @param {any} value - The value to insert.
     * @param {KeyType} key - The target index or key.
     * @returns {KeyType} The index or key where the value was stored.
     */
    protected internalAdd(model: GradumModel, data: any, value: any, key: KeyType): KeyType {
        if (!data || typeof data !== "object") return;
        const store = this.storeFor(data);
        if (store.isList(data))
            return store.insert(data, store.encode(value), typeof key === "number" ? key : undefined, this);
        return this.internalSet(model, data, value, key) ? key : undefined;
    }

    /**
     * @function add
     * @description Push a value to the end of an array-backed model. For non-array models, forwards to {@link set}.
     * @param {unknown} value - The value to insert.
     * @returns {KeyType} The index where the value was stored.
     */
    public add(value: unknown): DataKeyType;

    /**
     * @function add
     * @description Insert a value into an array-backed model at the given index, or push it if no index is given.
     * For non-array models, forwards to {@link set}.
     * @param {unknown} value - The value to insert.
     * @param {KeyType} [key] - The index to insert at. If omitted, the value is pushed to the end.
     * @returns {KeyType} The index where the value was stored.
     */
    public add(value: unknown, key?: DataKeyType): DataKeyType;

    /**
     * @function add
     * @description Insert a value at the given key path. For array-backed nodes, the last key is the insertion index.
     * For non-array models, forwards to {@link set}.
     * @param {unknown} value - The value to insert.
     * @param {...KeyType[]} keys - Key path to the target node, with the last key as the insertion index.
     * @returns {KeyType} The index or key where the value was stored.
     */
    public add(value: unknown, ...keys: KeyType[]): KeyType;
    public add(value: unknown, ...keys: KeyType[]): KeyType {
        this.createEntryInParent(keys.length < 2 && (isUndefined(keys[0]) || typeof keys[0] === "number"));
        let key: KeyType;
        if (keys.length < 2) key = this.internalAdd(this, this.data, value, keys[0]);
        else {
            const nested = this.getNested(keys[0]);
            if (nested) key = this.drive(keys, () => nested.add(value, ...keys.slice(1)));
            else key = this.internalAdd(undefined, this.get(keys[0],
                ...keys.slice(1, -1)), value, keys[keys.length - 1]);
        }
        const lastKeyWasUndefined = isUndefined(keys[keys.length - 1]);
        const changePath = lastKeyWasUndefined ? [...keys.slice(0, -1), key] : keys;
        if (isUndefined(key)) return key;
        //Move the observed instances along with the later entries of a list, now rather than when a store reports
        //it: a report can come later, at the end of a transaction, after this change has been announced.
        const basePath = changePath.slice(0, -1);
        const container = this.get(...basePath);
        if (this.storeFor(container).isList(container) && (key as number) < this.keysOf(container).length - 1)
            this.shiftIndices(basePath, key as number, 1);
        this.keyChanged(changePath);
        return key;
    }

    /**
     * @function push
     * @description Insert a value into the container at the given key path: appended to the end of an array,
     * or stored under a new random key in a map or object.
     * @param {unknown} value - The value to insert.
     * @param {...KeyType[]} keys - Key path to the container. Empty targets the model's own data.
     * @returns {KeyType} The index (arrays) or generated key (maps and objects) where the value was stored.
     *
     * @example
     * ```ts
     * model.push({text: "", checked: false}, "items");
     * ```
     */
    public push(value: unknown, ...keys: KeyType[]): KeyType {
        const container = keys.length ? this.get(...keys) : this.data;
        return this.add(value, ...keys, this.storeFor(container).isList(container) ? undefined : randomId());
    }

    /**
     * @function addFlat
     * @description Insert a value at the position described by the given flat key.
     * @param {unknown} value - The value to insert.
     * @param {FlatKeyType} flatKey - A flat key produced by {@link flattenKey}.
     * @param {number} [depth] - Required when `flatKey` is a numeric index. The depth of the key path.
     * @returns {KeyType} The index or key where the value was stored.
     */
    public addFlat(value: unknown, flatKey: FlatKeyType, depth?: number): KeyType {
        const keys = this.scopeKey(flatKey as any, depth);
        if (!keys?.length) throw new Error(
            `GradumModel.addFlat: could not resolve flat key "${String(flatKey)}" to a key path.`);
        return this.add(value, ...keys);
    }

    /*
     *
     * HAS
     *
     */

    /**
     * @function has
     * @description Check whether the given key exists in the model.
     * @param {KeyType} key - The key to check.
     * @returns {boolean} `true` if the entry exists.
     */
    public has(key: DataKeyType): boolean;

    /**
     * @function has
     * @description Check whether the given key path exists in the model.
     * @param {...KeyType[]} keys - Ordered path from outermost to innermost key.
     * @returns {boolean} `true` if the entry exists.
     */
    public has(...keys: KeyType[]): boolean;
    public has(...keys: KeyType[]): boolean {
        const data = this.get(...keys.slice(0, -1));
        const key = keys[keys.length - 1];
        if (!data || key === undefined) return false;
        return this.storeFor(data).has(data, key);
    }

    /**
     * @function hasFlat
     * @description Check whether an entry exists at the given flat key.
     * @param {FlatKeyType} flatKey - A flat key produced by {@link flattenKey}.
     * @param {number} [depth] - Required when `flatKey` is a numeric index. The depth of the key path.
     * @returns {boolean} `true` if an entry exists at that flat key.
     */
    public hasFlat(flatKey: FlatKeyType, depth?: number): boolean {
        const keys = this.scopeKey(flatKey as any, depth);
        if (!keys?.length) return false;
        return this.has(...keys);
    }

    /*
     *
     * DELETE
     *
     */

    /**
     * @protected
     * @function internalDelete
     * @description Remove a key from a container, clearing any associated nested model, and firing {@link keyChanged}.
     * No-op if the key does not exist.
     * @param {GradumModel} model - The owning model for nested model cleanup and change notification,
     * or `undefined` for non-root containers.
     * @param {any} data - The container to remove from.
     * @param {KeyType} key - The key to remove.
     */
    protected internalDelete(model: GradumModel, data: any, key: KeyType) {
        //A provided nested model is only unlinked, never cleared: others may be using it.
        const provided = model?.providedNestedModels.get(key as DataKeyType);
        if (provided) {
            model.removeNested(key as DataKeyType);
            if (provided.isolated) return;
        }
        if (!data || typeof data !== "object") return;
        const store = this.storeFor(data);
        if (!store.has(data, key)) return;
        if (model) {
            const nested = model.getNested(key);
            if (nested) {
                nested.clear();
                model.nestedModels.delete(key);
            }
        }
        store.delete(data, key, this);
    }

    /**
     * @function delete
     * @description Remove the entry at the given key and notify observers.
     * @param {KeyType} key - The key to remove.
     */
    public delete(key: DataKeyType): void;

    /**
     * @function delete
     * @description Remove the entry at the given key path and notify observers.
     * @param {...KeyType[]} keys - Ordered path from outermost to innermost key.
     */
    public delete(...keys: KeyType[]): void;
    public delete(...keys: KeyType[]): void {
        if (keys.length === 0) return;
        // keyChanged must fire before the entry is deleted, so that observer slots are vacated
        // before a store reporting its own changes shifts neighbouring entries into the slot.
        this.keyChanged(keys, undefined, true);
        if (keys.length === 1) this.internalDelete(this, this.data, keys[0]);
        else {
            const nested = this.getNested(keys[0]);
            if (nested) this.drive(keys, () => nested.delete(...keys.slice(1)));
            else {
                const parentData = this.get(keys[0], ...keys.slice(1, -1));
                if (typeof parentData !== "object") return;
                this.internalDelete(undefined, parentData, keys[keys.length - 1]);
            }
        }
        //Move the observed instances along with the later entries of a list, now rather than when a store reports it.
        const basePath = keys.slice(0, -1);
        const index = keys[keys.length - 1];
        const container = this.get(...basePath);
        if (this.storeFor(container).isList(container) && typeof index === "number")
            this.shiftIndices(basePath, index + 1, -1);
    }

    /**
     * @protected
     * @function shiftIndices
     * @description Move the observer instances under `basePath` whose index is at or after `fromIndex` by
     * `offset`, so they stay aligned with their entries after an array insertion or removal.
     * @param {KeyType[]} basePath - Key path of the array.
     * @param {number} fromIndex - First index to move.
     * @param {number} offset - How far to move them: positive after an insertion, negative after a removal.
     */
    protected shiftIndices(basePath: KeyType[], fromIndex: number, offset: number) {
        if (basePath.length === 0) this.shiftNestedModels(fromIndex, offset);
        const depth = basePath.length;
        Array.from(this.changeObservers).forEach(entry => {
            const observer = entry.observer;
            const pathsToShift = observer.paths.filter(path =>
                path.length > depth &&
                basePath.every((k, i) => path[i] == k) &&
                Number(path[depth]) >= fromIndex
            );

            const moves = pathsToShift.map(path => {
                const newIndex = Number(path[depth]) + offset;
                const instance = observer.get(...path);
                if (typeof instance === "object" && "dataId" in instance) instance.dataId = String(newIndex);
                return [path, [...basePath, newIndex, ...path.slice(depth + 1)]] as [DataKeyType[], DataKeyType[]];
            });
            observer.relocate(moves);
        });
        this.parentRelays.forEach(relay => relay.shiftIndices(basePath, fromIndex, offset));
    }

    /**
     * @private
     * @function shiftNestedModels
     * @description Move the nested models of this model's list entries along with the entries, so each keeps
     * following its own entry rather than whatever comes to sit at its old index. Models of removed entries
     * are unlinked.
     * @param {number} fromIndex - The first index that moved.
     * @param {number} offset - How far the entries moved: positive after an insertion, negative after a removal.
     */
    private shiftNestedModels(fromIndex: number, offset: number) {
        const indices = Array.from(this.nestedModels.keys()).filter(key => typeof key === "number") as number[];
        if (offset < 0) indices.filter(index => index >= fromIndex + offset && index < fromIndex)
            .forEach(index => this.removeNested(index as DataKeyType));

        const moving = indices.filter(index => index >= fromIndex).sort((a, b) => offset > 0 ? b - a : a - b);
        for (const index of moving) {
            const child = this.nestedModels.get(index as DataKeyType);
            const provided = this.providedNestedModels.get(index as DataKeyType);
            this.removeNested(index as DataKeyType);

            const newIndex = (index + offset) as DataKeyType;
            this.nestedModels.set(newIndex, child);
            if (provided) this.providedNestedModels.set(newIndex, provided);
            this.linkNested(newIndex, child);
        }
    }

    /**
     * @function deleteFlat
     * @description Remove the entry at the given flat key.
     * @param {FlatKeyType} flatKey - A flat key produced by {@link flattenKey}.
     * @param {number} [depth] - Required when `flatKey` is a numeric index. The depth of the key path.
     */
    public deleteFlat(flatKey: FlatKeyType, depth?: number): void {
        const keys = this.scopeKey(flatKey as any, depth);
        if (keys?.length) this.delete(...keys);
    }

    /*
     *
     * KEYS
     *
     */

    /**
     * @private
     * @description Before writing into a model created by {@link GradumModel.nest} for an entry that doesn't
     * exist yet, create that entry in the model it is nested in, as an empty container of the store holding
     * it, so the write lands in the data rather than in a detached default.
     * @param {boolean} isList - Whether the write needs a list rather than a map.
     */
    private createEntryInParent(isList: boolean) {
        const parent = this.nestParent;
        if (!parent || parent.model.nestedModels.get(parent.key as any) !== this) return;
        const {model, key} = parent;
        model.createEntryInParent(false);
        if (!model.data || typeof model.data !== "object") return;

        const store = model.storeFor(model.data);
        if (store.get(model.data, key) !== undefined) return;
        const own: any = this.data;
        const reusable = own && typeof own === "object" && (store.constructor as StoreClass).claims(own)
            && store.isList(own) === isList;
        store.set(model.data, reusable ? own : store.createContainer(isList), key, model);
        model.keyChanged([key]);
    }

    /**
     * @private
     * @description Read one entry of a container, through the store holding it.
     */
    private read(data: any, key: KeyType): any {
        return this.storeFor(data).get(data, key);
    }

    /**
     * @private
     * @description The keys of a container, through the store holding it.
     */
    private keysOf(data: any): KeyType[] {
        if (!data || typeof data !== "object") return [];
        return this.storeFor(data).keys(data);
    }

    /**
     * @readonly
     * @description All keys currently present in the model.
     */
    public get keys(): DataKeyType[] {
        return this.keysOf(this.data) as DataKeyType[];
    }

    /**
     * @readonly
     * @description All values in the model, in the order of {@link GradumModel.keys}.
     */
    public get values(): any[] {
        return this.keys.map(key => this.get(key));
    }

    /**
     * @readonly
     * @description Number of entries in the model.
     */
    public get dataSize(): number {
        return this.keys.length;
    }

    /**
     * @function flatSize
     * @description Return the total number of entries reachable from this model at the given depth.
     * @param {number} depth - How many levels deep to count.
     * @returns {number} The number of entries at that depth, counting every branch.
     */
    public flatSize(depth: number): number {
        return GradumModel.flattenSize(this.data, depth);
    }

    /*
     *
     * DIFFING
     *
     */

    /**
     * @protected
     * @function diffCheck
     * @description Whether two data containers are similar enough to be swapped in place by
     * {@link GradumModel.diffAction} rather than triggering a full clear and re-initialize. Decided by the store,
     * when both are held by the same one: see {@link ModelStore.canSwap}.
     * @param {DataType} oldData - The data being replaced.
     * @param {DataType} newData - The data to adopt.
     * @returns {boolean} `true` if the swap can be done in place.
     */
    protected diffCheck(oldData: DataType, newData: DataType): boolean {
        if (!oldData || !newData) return false;
        const store = this.store;
        return this.resolveStore(newData, true) === store && store.canSwap(oldData, newData);
    }

    /**
     * @protected
     * @function diffAction
     * @description Swap in new data while keeping existing nested models and signals alive, re-pointing each
     * child at its counterpart in the new data instead of tearing the tree down. Only called when
     * {@link GradumModel.diffCheck} accepts the pair.
     * @param {DataType} oldData - The data being replaced.
     * @param {DataType} newData - The data to adopt.
     */
    protected diffAction(oldData: DataType, newData: DataType) {
        this._data = newData;

        for (const [key, child] of this.nestedModels) {
            if (this.syncProvidedNested(key)) continue;
            const newVal = this.read(newData, key);
            if (child.data !== newVal) this.drive([key], () => child.data = newVal);
        }

        const oldKeys = new Set(this.keysOf(oldData));
        const newKeys = new Set(this.keysOf(newData));

        for (const key of oldKeys) {
            // Deletions pass undefined by convention (nested-child onKeyChanged listeners
            // rely on it to clear their data). GradumObserver recovers the old value for
            // onDeleted from its own prevData tracking.
            if (!newKeys.has(key)) this.keyChanged([key], undefined, true);
            else {
                const oldVal = this.read(oldData, key);
                const newVal = this.read(newData, key);
                if (!areEqual(oldVal, newVal)) this.keyChanged([key], newVal);
            }
        }
        for (const key of newKeys) {
            if (!oldKeys.has(key)) this.keyChanged([key], this.read(newData, key));
        }
    }

    /*
     *
     * Iteration
     *
     */

    /**
     * @description Iterate over `[key, value]` pairs.
     */
    public* [Symbol.iterator](): IterableIterator<[DataKeyType, any]> {
        for (const key of this.keys) yield [key, this.get(key)];
    }

    /**
     * @function entries
     * @description Return all `[key, value]` pairs in the model.
     * @returns {[KeyType, any][]} The pairs, in the order of {@link GradumModel.keys}.
     */
    public entries(): [DataKeyType, any][] {
        return this.keys.map(key => [key, this.get(key)]);
    }

    /**
     * @function forEach
     * @description Execute a callback for each entry in the model.
     * @param {(value: any, key: KeyType, model: this) => void} callback - Called with the value, key, and model.
     * @param {any} [thisArg] - Value to use as `this` when calling the callback.
     */
    public forEach(
        callback: (value: any, key: DataKeyType, model: this) => void,
        thisArg?: any
    ): void {
        for (const key of this.keys) callback.call(thisArg, this.get(key), key, this);
    }

    /*
     *
     * Utilities
     *
     */

    /**
     * @function initialize
     * @description Initialize the model's handlers, then fire change notifications for all existing keys, marking
     * the model as initialized. No-op if already initialized or if data is empty.
     */
    public initialize() {
        if (!this.data || this.isInitialized) return;
        this.isInitialized = true;
        //Before the keys are announced, as an element initializes its handlers before its model.
        this.handlers?.forEach(handler => handler.initialize?.());
        for (const [key, child] of this.nestedModels) {
            if (this.syncProvidedNested(key)) continue;
            const newData = this.get(key);
            if (child.data !== newData) this.drive([key], () => child.data = newData);
            else if (!child.isInitialized) this.drive([key], () => child.initialize());
        }
        for (const key of this.keys) this.keyChanged([key]);
        for (const observer of this.changeObservers) observer.observer.initialize();
        this.refreshSubscriptions();
    }

    /**
     * @function clear
     * @description Reset the model, clearing nested models, observers, and signals.
     * @param {boolean} [clearData=true] - Whether to also clear the stored data.
     */
    public clear(clearData: boolean = true) {
        if (clearData) this._data = undefined;
        this.nestedModels.forEach((nested, key) => {
            if (!this.providedNestedModels.has(key)) nested.clear(clearData);
        });
        if (clearData) {
            this.nestedLinks.forEach(unlink => unlink());
            this.nestedLinks.clear();
            this.nestedModels.clear();
            this.providedNestedModels.clear();
        }
        this.signals.clear();
        this.subscription?.stop();
        this.subscription = undefined;
        this.entrySubscriptions.forEach(stop => stop());
        this.entrySubscriptions.clear();
        if (clearData) this.nestedListeners.clear();
        if (clearData) this.changeObservers.forEach(e => this.changeObservers.delete(e));
        else this.changeObservers.forEach(e => e.observer.clear());
        this.isInitialized = false;
    }

    /**
     * @function toJSON
     * @description Convert the model's data into a JSON-serializable form.
     * Maps become plain objects. For non-object data types, the raw value is returned.
     * @returns {object | DataType} A plain copy of the data, safe to pass to `JSON.stringify`.
     */
    public toJSON(): object | DataType {
        if (typeof this.data !== "object") return this.data;
        if (this.data instanceof Map) return Object.fromEntries(this.data as Map<any, any>);
        if (this.data && typeof this.data === "object") {
            const out: any = {};
            for (const k of this.keys) out[k as any] = this.get(k);
            return out;
        }
        return {};
    }

    /*
     *
     * Signals
     *
     */

    /**
     * @function makeSignal
     * @template Type - The type of the signal's value.
     * @description Return an existing reactive {@link SignalBox} for the given key, or create one if absent.
     * The signal reads via {@link get} and writes via {@link set}.
     * @param {KeyType} key - The key to create a signal for.
     * @returns {SignalBox<Type>} The signal for that key. Reading or writing it keeps the model's data in sync.
     */
    public makeSignal<Type = any>(key: DataKeyType): SignalBox<Type>;

    /**
     * @function makeSignal
     * @template Type - The type of the signal's value.
     * @description Return an existing reactive {@link SignalBox} for the given key path, or create one if absent.
     * The last key in the path is the signal's target; preceding keys navigate to the parent nested model.
     * The signal reads via {@link get} and writes via {@link set}.
     * @param {...KeyType[]} keys - Key path, with the last key as the signal target.
     * @returns {SignalBox<Type>} The signal for that key path. Reading or writing it keeps the model's data in sync.
     */
    public makeSignal<Type = any>(...keys: KeyType[]): SignalBox<Type>;
    public makeSignal<Type = any>(...keys: KeyType[]): SignalBox<Type> {
        return this.makeSignals<Type>(...keys)[0];
    }

    /**
     * @function makeSignals
     * @template Type - The type of the signals' values.
     * @description Return reactive {@link SignalBox} instances for multiple keys at the given path.
     * Pass {@link GradumModel.ALL} at any level of the path to expand all entries at that level.
     * @param {...KeyType[]} keys - Key path to the signal targets. Use `ALL` at any level to target all entries there.
     * @returns {SignalBox<Type>[]} One signal per key at that path, in the order the keys appear.
     */
    public makeSignals<Type = any>(...keys: KeyType[]): SignalBox<Type>[] {
        if (keys.length === 0) keys = [GradumModel.ALL];
        const maker = (key: KeyType, model: GradumModel) => {
            if (model.signals.has(key)) return model.signals.get(key);
            const sig = signal(() => model.get(key), (value) => model.set(value, key), this, key);
            model.signals.set(key, sig);
            return sig;
        };

        const pathKeys = keys.slice(0, -1);
        const signalKey = keys[keys.length - 1] as DataKeyType;
        const models = this.nestAll(...pathKeys);
        if (signalKey === GradumModel.ALL) return models.flatMap(model => model.keys.map(k => maker(k, model)));
        return models.map(model => maker(signalKey, model));
    }

    /**
     * @function getSignal
     * @description Retrieve an existing {@link SignalBox} for the given key, or `undefined` if none exists.
     * @param {KeyType} key - The key whose signal to retrieve.
     * @returns {SignalBox<any>} The existing signal, or `undefined` if the key has none.
     */
    public getSignal(key: DataKeyType): SignalBox<any>;

    /**
     * @function getSignal
     * @description Retrieve an existing {@link SignalBox} for the given key path, or `undefined` if none exists.
     * The last key in the path is the signal's target; preceding keys navigate to the parent nested model.
     * @param {...KeyType[]} keys - Key path, with the last key as the signal target.
     * @returns {SignalBox<any>} The existing signal, or `undefined` if the key path has none.
     */
    public getSignal(...keys: KeyType[]): SignalBox<any>;
    public getSignal(...keys: KeyType[]): SignalBox<any> {
        return this.getNested(...keys.slice(0, -1)).signals.get(keys[keys.length - 1]);
    }

    /*
     *
     * Nesting
     *
     */

    /**
     * @function nestAll
     * @description Return `[this]`.
     * @returns {[this]} This model, wrapped in an array so the result matches the other overloads.
     */
    public nestAll(): [this];

    /**
     * @function nestAll
     * @description Create or retrieve nested {@link GradumModel} instances at each entry under the given key path.
     * Use {@link GradumModel.ALL} in the path to expand all entries at that level.
     * @param {...KeyType[]} keys - Key path to the subtree to expand.
     * @returns {GradumModel[]} Array of nested models.
     */
    public nestAll<NestedDataType = any, NestedKeyType extends KeyType = any>(
        ...keys: KeyType[]
    ): GradumModel<NestedDataType, NestedKeyType>[];

    /**
     * @function nestAll
     * @description Create or retrieve nested {@link GradumModel} instances at each entry under the given key path,
     * with custom initialization properties for the nested models.
     * Use {@link GradumModel.ALL} in the path to expand all entries at that level.
     * @param {...[...KeyType[], GradumModelProperties]} keysAndProperties - Key path followed by optional properties.
     * @returns {GradumModel[]} Array of nested models.
     */
    public nestAll<NestedDataType = any, NestedKeyType extends KeyType = any>(
        ...keysAndProperties: [...KeyType[], GradumModelProperties]
    ): GradumModel<NestedDataType, NestedKeyType>[];
    public nestAll<NestedDataType = any, NestedKeyType extends KeyType = any>(
        ...args: (KeyType | GradumModelProperties)[]
    ): GradumModel<NestedDataType, NestedKeyType>[] {
        const lastEntry = args[args.length - 1];
        const properties: any = lastEntry !== null && typeof lastEntry === "object" ? lastEntry : {};
        const keys = args.slice(0, lastEntry !== null && typeof lastEntry === "object" ? -1 : undefined) as KeyType[];
        if (keys.length === 0) return [this] as GradumModel[];
        gradum(properties, true).applyDefaults({bubbleChanges: this.bubbleChanges, enabledCallbacks: this.enabledCallbacks});
        return this.nestRecur(keys, properties);
    }

    private nestRecur(keys: KeyType[], properties: any): GradumModel[] {
        if (keys.length === 0) return [this];
        if (keys[0] === GradumModel.ALL) {
            this.nestedListeners.add({
                listener: (selfKeys) =>
                    this.createNestedChild(this, selfKeys[0], properties).nestRecur(keys.slice(1), properties),
                keys: keys.slice(1)
            });
            return this.keys.flatMap(key =>
                this.createNestedChild(this, key, properties).nestRecur(keys.slice(1), properties));
        } else return this.createNestedChild(this, keys[0], properties).nestRecur(keys.slice(1), properties);
    }

    /**
     * @function nest
     * @description Create or retrieve a single nested {@link GradumModel} at the given key.
     * @param {KeyType} key - The key of the nested model.
     * @returns {GradumModel} The nested model at that key, created on first access and reused after.
     */
    public nest<NestedDataType = any, NestedKeyType extends KeyType = any>(
        key: DataKeyType
    ): GradumModel<NestedDataType, NestedKeyType>;

    /**
     * @function nest
     * @description Create or retrieve a single nested {@link GradumModel} at the given key path.
     * @param {...KeyType[]} keys - Ordered path from outermost to innermost key.
     * @returns {GradumModel} The nested model at that key path, created on first access and reused after.
     */
    public nest<NestedDataType = any, NestedKeyType extends KeyType = any>(
        ...keys: KeyType[]
    ): GradumModel<NestedDataType, NestedKeyType>;

    /**
     * @function nest
     * @description Create or retrieve a single nested {@link GradumModel} at the given key path,
     * with custom initialization properties.
     * @param {...[...KeyType[], GradumModelProperties]} keysAndProperties - Key path followed by optional properties.
     * @returns {GradumModel} The nested model at that key path, created on first access and reused after.
     */
    public nest<NestedDataType = any, NestedKeyType extends KeyType = any>(
        ...keysAndProperties: [...KeyType[], GradumModelProperties]
    ): GradumModel<NestedDataType, NestedKeyType>;
    public nest<NestedDataType = any, NestedKeyType extends KeyType = any>(
        ...keysAndProperties: (KeyType | GradumModelProperties)[]
    ): GradumModel<NestedDataType, NestedKeyType> {
        return this.nestAll(...keysAndProperties as any)[0];
    }

    /**
     * @function getNested
     * @description Return `this`.
     * @returns {GradumModel} This model, so an empty path resolves to the root.
     */
    public getNested(): GradumModel;

    /**
     * @function getNested
     * @description Retrieve an already-created nested model at the given key, or `undefined` if none exists.
     * @param {KeyType} key - The key of the nested model.
     * @returns {GradumModel | undefined} The nested model, or `undefined` if that key was never nested.
     */
    public getNested(key: DataKeyType): GradumModel;

    /**
     * @function getNested
     * @description Retrieve an already-created nested model at the given key path, or `undefined` if none exists.
     * @param {...KeyType[]} keys - Ordered path from outermost to innermost key.
     * @returns {GradumModel | undefined} The nested model, or `undefined` if that path was never nested.
     */
    public getNested(...keys: KeyType[]): GradumModel;
    public getNested(...keys: KeyType[]): GradumModel {
        if (keys.length === 0) return this;
        const nested = this.nestedModels.get(keys[0] as any);
        if (keys.length > 1 && nested instanceof GradumModel) return nested.getNested(...keys.slice(1));
        return nested;
    }

    /*
     *
     * Change observers
     *
     */

    /**
     * @function generateObserver
     * @description Create and attach a {@link GradumObserver} to this model.
     * If a key path is provided, the observer is attached to the nested model(s) at that path instead.
     * Pass {@link GradumModel.ALL} at any level of the path to process all entries at that level,
     * allowing a single observer to track multiple subtrees simultaneously.
     * @param {GradumObserverProperties<DataEntryType, ComponentType, KeyType>} [properties={}] - Observer options and lifecycle callbacks.
     * @param {...KeyType[]} keys - Optional key path to the nested model(s) to observe. Use `ALL` at
     * any level to process all entries there.
     * @returns {GradumObserver} The attached observer. Keep the reference to read its instances or destroy it later.
     */
    public generateObserver(
        properties: GradumObserverProperties<DataEntryType, ComponentType, DataKeyType> = {},
        ...keys: KeyType[]
    ): GradumObserver<DataEntryType, ComponentType, DataKeyType> {
        const initialize = (this.isInitialized && isUndefined(properties.initialize)) || properties.initialize === true;
        const observer = new (
            properties.customConstructor
            ?? this.observerConstructor
            ?? GradumObserver<DataEntryType, ComponentType, DataKeyType>
        )({
            ...properties,
            initialize: false,
            onDestroy: (self) => {
                Array.from(this.changeObservers)
                    .filter(e => e.observer === self)
                    .forEach(e => this.changeObservers.delete(e));
                properties.onDestroy?.(self);
            },
            onInitialize: (self) => {
                this.initializeObserverOnPath(this.data, self, keys, []);
                properties.onInitialize?.(self);
            }
        }) as GradumObserver<DataEntryType, ComponentType, DataKeyType>;

        this.changeObservers.add({keys, observer});
        recordOwnedDisposable(observer);
        if (initialize) observer.initialize();
        return observer;
    }

    /**
     * @function generateDeepObserver
     * @description Like {@link generateObserver}, but fires for the registered depth **and all deeper levels**.
     * Whereas `generateObserver(..., GradumModel.ALL)` only notifies at depth-2, `generateDeepObserver(..., GradumModel.ALL)`
     * also notifies for depth-3, depth-4, etc. — passing the full key path to `onAdded`/`onUpdated`/`onDeleted`.
     * Use when you need to react to any nested change regardless of depth.
     * @param {GradumObserverProperties<DataEntryType, ComponentType, KeyType>} [properties={}] - Observer options and lifecycle callbacks.
     * @param {...KeyType[]} keys - Optional key path to the nested model(s) to observe.
     * @returns {GradumObserver} The attached observer. Keep the reference to read its instances or destroy it later.
     */
    public generateDeepObserver(
        properties: GradumObserverProperties<DataEntryType, ComponentType, DataKeyType> = {},
        ...keys: KeyType[]
    ): GradumObserver<DataEntryType, ComponentType, DataKeyType> {
        const initialize = (this.isInitialized && isUndefined(properties.initialize)) || properties.initialize === true;
        const observer = new (
            properties.customConstructor
            ?? this.observerConstructor
            ?? GradumObserver<DataEntryType, ComponentType, DataKeyType>
        )({
            ...properties,
            initialize: false,
            onDestroy: (self) => {
                Array.from(this.changeObservers)
                    .filter(e => e.observer === self)
                    .forEach(e => this.changeObservers.delete(e));
                properties.onDestroy?.(self);
            },
            onInitialize: (self) => {
                this.initializeObserverOnPath(this.data, self, keys, [], true);
                properties.onInitialize?.(self);
            }
        }) as GradumObserver<DataEntryType, ComponentType, DataKeyType>;

        this.changeObservers.add({keys, observer, deep: true});
        recordOwnedDisposable(observer);
        if (initialize) observer.initialize();
        return observer;
    }

    /**
     * @protected
     * @function initializeObserverOnPath
     * @description Walk the data along an observer's key path and report every existing entry to it, so an
     * observer attached to already-populated data still sees what is there. Paths containing
     * {@link GradumModel.ALL} fan out across every entry at that level.
     * @param {any} data - The data to walk.
     * @param {GradumObserver} observer - The observer to notify.
     * @param {KeyType[]} keys - The remaining key path to walk.
     * @param {KeyType[]} prefixKeys - The path already walked, passed back to the observer.
     */
    protected initializeObserverOnPath(data: any, observer: GradumObserver, keys: KeyType[], prefixKeys: KeyType[], deep: boolean = false) {
        if (keys.length === 0) {
            if (!this.isInitialized) return;
            for (const key of this.keysOf(data)) {
                const value = this.read(data, key);
                observer.keyChanged([...prefixKeys, key], value);
                if (deep && value !== null && typeof value === "object")
                    this.initializeObserverOnPath(value, observer, [], [...prefixKeys, key], deep);
            }
        } else if (keys[0] === GradumModel.ALL) for (const key of this.keysOf(data)) {
            this.initializeObserverOnPath(this.read(data, key), observer, keys.slice(1), [...prefixKeys, key], deep);
        }
        else this.initializeObserverOnPath(this.read(data, keys[0]), observer,
                keys.slice(1), [...prefixKeys, keys[0]], deep);
    }

    /*
     *
     * Internal utilities
     *
     */

    /**
     * @protected
     * @function keyChanged
     * @description Called internally whenever an entry is added, updated, or deleted.
     * Emits signals, fires {@link onKeyChanged}, and notifies attached observers.
     * @param {KeyType[]} keys - The key path that changed.
     * @param {unknown} [value] - The new value. Defaults to the current value at the key.
     * @param {boolean} [deleted=false] - Whether the entry was removed.
     */
    protected keyChanged(keys: KeyType[], value: unknown = this.get(...keys), deleted: boolean = false) {
        const key = keys[0] as DataKeyType;
        if (key === undefined) return;

        this.signals.get(key)?.emit();
        markDirtyPath(this, keys);
        if (deleted && keys.length === 1) this.signals.delete(key);

        //An entry of data that doesn't report changes may have been put in or taken out. One taken out stays
        //subscribed until the next refresh, and its changes are ignored meanwhile, having no key any more.
        if (keys.length === 1 && !this.store.notifies) this.refreshEntrySubscriptions();

        if (!this.enabledCallbacks) return;
        if (!deleted && !this.nestedModels.has(key) && this.nestedListeners.size > 0)
            this.nestedListeners.forEach(({listener}) => listener(keys, value));

        this.onKeyChanged.fire(value, ...keys);
        this.changeObservers.forEach(({observer, keys: pattern, deep}) =>
            this.matchObserverAndNotify(observer, keys, pattern, [], value, deleted, deep));
        this.parentRelays.forEach(relay => relay.keyChanged(keys, value, deleted));
    }

    /**
     * @private
     * @function notifyObservers
     * @description Tell the observers of this model, and of the models it is nested in, about a change made in a
     * nested model's data, without announcing it. An observer reaching into a nested model's data has to see its
     * changes whether or not this model bubbles them: they are changes to its own data.
     * @param {KeyType[]} keys - The key path that changed, from this model.
     * @param {unknown} value - The new value.
     * @param {boolean} deleted - Whether the entry was removed.
     */
    private notifyObservers(keys: KeyType[], value: unknown, deleted: boolean) {
        if (!this.enabledCallbacks) return;
        this.changeObservers.forEach(({observer, keys: pattern, deep}) =>
            this.matchObserverAndNotify(observer, keys, pattern, [], value, deleted, deep));
        this.parentRelays.forEach(relay => relay.notifyObservers(keys, value, deleted));
    }

    /**
     * @private
     * @function drive
     * @template Type - What the work returns.
     * @description Change a nested model as part of a change this model announces itself.
     * @param {KeyType[]} path - The path this model announces. An undefined last key stands for any key.
     * @param {() => Type} work - The work changing the nested model.
     * @returns {Type} Whatever the work returned.
     */
    private drive<Type>(path: KeyType[], work: () => Type): Type {
        const previous = this.drivenPath;
        this.drivenPath = path;
        try {
            return work();
        } finally {
            this.drivenPath = previous;
        }
    }

    /**
     * @private
     * @function isDriving
     * @description Whether a path is part of the change this model is making through a nested model.
     * @param {KeyType[]} path - The path to test.
     * @param {KeyType[]} [driven] - The path being changed.
     * @returns {boolean} Whether the path is the one being changed, or lies below it.
     */
    private isDriving(path: KeyType[], driven: KeyType[] = this.drivenPath): boolean {
        return !!driven && path.length >= driven.length
            && driven.every((key, i) => isUndefined(key) || path[i] === key);
    }

    private matchObserverAndNotify(observer: GradumObserver, incomingKeys: KeyType[], pattern: KeyType[],
                           prefixKeys: KeyType[], value: unknown, deleted: boolean, deep: boolean = false) {
        if (!observer.isInitialized) return;

        if (pattern.length === 0) {
            if (incomingKeys.length === 0) {
                if (!deleted && value !== null && typeof value === "object") {
                    for (const key of this.keysOf(value)) {
                        observer.keyChanged([...prefixKeys, key], this.read(value, key), deleted);
                    }
                } else if (deleted) {
                    for (const path of observer.getPathsAt(...prefixKeys as any)) {
                        observer.keyChanged([...prefixKeys, ...path] as any, undefined, true);
                    }
                }
            } else if (deep) observer.keyChanged([...prefixKeys, ...incomingKeys], this.get(...prefixKeys, ...incomingKeys), deleted);
            else observer.keyChanged([...prefixKeys, incomingKeys[0]], this.get(...prefixKeys, incomingKeys[0]), deleted && incomingKeys.length === 1);
            return;
        }

        if (incomingKeys.length === 0) {
            if (!deleted && value !== null && typeof value === "object") {
                for (const key of this.keysOf(value))
                    this.matchObserverAndNotify(observer, [key], pattern, prefixKeys, this.read(value, key), deleted, deep);
            }
            return;
        }

        const [head, ...tail] = incomingKeys;
        const [patternHead, ...patternTail] = pattern;
        if (patternHead === GradumModel.ALL || patternHead === head)
            this.matchObserverAndNotify(observer, tail, patternTail, [...prefixKeys, head], value, deleted, deep);
    }

    private static flattenSize(data: any, depth: number): number {
        if (!data || depth <= 0) return 1;
        if (Array.isArray(data)) {
            let total = 0;
            for (const item of data) total += this.flattenSize(item, depth - 1);
            return total;
        }
        if (typeof data === "object" && typeof data.length === "number" && typeof data.get === "function") {
            let total = 0;
            for (let i = 0; i < data.length; i++) total += this.flattenSize(data.get(i), depth - 1);
            return total;
        }
        return 1;
    }

    /**
     * @function flattenKey
     * @description Serialize a key path into a single flat key.
     * - Fully numeric paths into array-backed data produce a numeric global leaf index.
     * - All other paths produce a `"k0|k1|k2|..."` string, with symbols encoded as `"@@description"`.
     * @param {...KeyType[]} keys - The key path to serialize.
     * @returns {FlatKeyType} The flat key: a number for a fully numeric path, otherwise a `"k0|k1"` string.
     */
    public flattenKey(...keys: KeyType[]): FlatKeyType {
        const stringFLatKey = () => keys.map(k =>
            typeof k === "symbol" ? `@@${k.description ?? ""}` : String(k)).join("|");

        if (keys.some(k => typeof k !== "number")) return stringFLatKey();

        let index = 0;
        let current: any = this.data;

        for (let i = 0; i < keys.length; i++) {
            if (!Array.isArray(current)) return stringFLatKey();

            const key = keys[i] as number;
            for (let sibling = 0; sibling < key; sibling++) {
                const siblingData = current[sibling];
                index += GradumModel.flattenSize(siblingData, keys.length - i - 1);
            }
            current = current[key];
        }

        return index;
    }

    /**
     * @function scopeKey
     * @description Convert a flat string key back into a key path. Reverses the string form of {@link flattenKey}.
     * Segments starting with `"@@"` are decoded back to symbols.
     * @param {string} flatKey - The flat string key to convert.
     * @returns {KeyType[]} The key path the flat key was built from.
     */
    public scopeKey(flatKey: string): KeyType[];

    /**
     * @function scopeKey
     * @description Convert a numeric global index back into a numeric key path.
     * Reverses the numeric form of {@link flattenKey}.
     * @param {number} flatKey - The numeric index to convert.
     * @param {number} depth - The depth of the key path to reconstruct.
     * @returns {KeyType[]} The numeric key path that global index maps to at the given depth.
     */
    public scopeKey(flatKey: number, depth: number): KeyType[];
    public scopeKey(flatKey: FlatKeyType, depth?: number): KeyType[] {
        if (typeof flatKey === "string") {
            return flatKey.split("|").map(k => {
                if (k.startsWith("@@")) return Symbol(k.slice(2));
                const n = Number(k);
                return isNaN(n) || k === "" ? k : n;
            });
        }

        if (depth == null) depth = 1;

        const keys: number[] = [];
        let remaining = flatKey as number;
        let current: any = this.data;

        for (let i = 0; i < depth; i++) {
            const isIndexable = Array.isArray(current)
                || (typeof current === "object" && current !== null
                    && typeof current.length === "number" && typeof current.get === "function");
            if (!isIndexable) break;
            const remainingDepth = depth - i - 1;
            const getItem = Array.isArray(current) ? (j: number) => current[j] : (j: number) => current.get(j);

            for (let j = 0; j < current.length; j++) {
                const size = GradumModel.flattenSize(getItem(j), remainingDepth);
                if (remaining < size) {
                    keys.push(j);
                    current = getItem(j);
                    break;
                }
                remaining -= size;
            }
        }

        return keys;
    }

    /*
     *
     * HANDLER
     *
     */

    /**
     * @function getHandler
     * @description Retrieves the attached MVC handler with the given key.
     * By default, unless manually defined in the handler, if the element's class name is MyElement
     * and the handler's class name is MyElementSomethingHandler, the key would be "something".
     * @param {string} key - The handler's key.
     * @returns {GradumHandler} The handler registered under that key, or `undefined` if there is none.
     */
    public getHandler(key: string): GradumHandler {
        return this.handlers?.get(key);
    }

    /**
     * @function addHandler
     * @description Register a handler on this model, under its `keyName`, or the key derived from its class when it
     * has none: its class name without the `Handler` suffix, so `NotesHandler` is found at `"notes"`. A handler
     * that has no model yet is given this one. It is initialized now if the model already is, otherwise when the
     * model initializes.
     * @param {GradumHandler} handler - The handler instance to register.
     */
    public addHandler(handler: GradumHandler) {
        if (!handler) return;
        if (!handler.keyName) {
            const className = (handler.constructor?.name ?? "").replace(/^_+/, "");
            const essence = className.endsWith("Handler") ? className.slice(0, -"Handler".length) : className;
            handler.keyName = essence.charAt(0).toLowerCase() + essence.slice(1);
        }
        if (!handler.keyName) {
            console.warn("Gradum: a handler was not added to the model — it has no keyName, and no class name to "
                + "derive one from. Give it a keyName.");
            return;
        }
        if (!handler.model) handler.model = this as any;
        this.handlers?.set(handler.keyName, handler);
        if (this.isInitialized) handler.initialize?.();
    }

    /**
     * @function setDataWithoutInitializing
     * @description Point the model at new data without running {@link GradumModel.initialize} on it, so
     * observers and signals are not re-created. Use it when the caller will initialize at a moment of its
     * own choosing; prefer assigning `data` otherwise.
     * @param {DataType} data - The data to adopt.
     */
    public setDataWithoutInitializing(data: DataType) {
        this.clear(false);
        this._data = data;
        this.resolvedStore = undefined;
    }

    /**
     * @function fireCallback
     * @description Fire a named callback through {@link GradumModel.fireCallbackHook}. Does nothing if no
     * hook has been assigned.
     * @param {string} key - The name of the callback to fire.
     * @param {...any[]} values - Arguments forwarded to the hook.
     */
    public fireCallback(key: string, ...values: any[]) {
        this.fireCallbackHook?.(key, ...values);
    }

    private createNestedChild(model: GradumModel, key: KeyType, properties: GradumModelProperties): GradumModel {
        if (model.nestedModels.has(key)) return model.nestedModels.get(key);

        const child = (this.modelConstructor as any).create({
            ...properties, data: model.get(key), initialize: this.isInitialized, [nestedIn]: {model, key}
        });
        model.nestedModels.set(key, child);
        model.linkNested(key as DataKeyType, child);
        return child;
    };

    /**
     * @function setNested
     * @description Use a model you already have as the nested model at a key path, instead of one this model
     * creates. Reading the path (`nest(...)`, `getNested(...)`, a `@nestedModelSignal` field) then gives back
     * that same instance, so everything holding it (other models, elements, views) shares its signals and
     * hears its changes in real time.
     *
     * By default the provided model's data is also stored in this model's data at that key, and kept there
     * when the provided model's data is replaced. Pass `{isolated: true}` to leave this model's data alone,
     * e.g. when the data is a Y.js type that already lives elsewhere in the document (a Y.js type can only
     * have one parent). Either way, `get(...)` at that path reads through the provided model.
     *
     * This model never clears a provided model; removing the key or clearing this model only unlinks it.
     * Pass `undefined` to unlink the model at that key.
     * @param {GradumModel | undefined} model - The model to nest, or `undefined` to remove the current one.
     * @param {...[...KeyType[], GradumNestedModelOptions?]} keysAndOptions - The key path, optionally followed by
     * `{isolated}`.
     * @returns {this} This model, for chaining.
     *
     * @example
     * ```ts
     * const note = NoteModel.create({data: {title: "Groceries"}, initialize: true});
     * const editor = NoteEditorModel.create({data: {draft: ""}, initialize: true});
     * editor.setNested(note, "note");
     * editor.nest("note") === note;              // true
     * editor.set("Shopping", "note", "title");   // every element using `note` updates
     * ```
     */
    public setNested(
        model: GradumModel | undefined,
        ...keysAndOptions: [...KeyType[], GradumNestedModelOptions] | KeyType[]
    ): this {
        const last = keysAndOptions[keysAndOptions.length - 1];
        const options = last && typeof last === "object" ? keysAndOptions.pop() as GradumNestedModelOptions : {};
        const keys = keysAndOptions as KeyType[];
        if (keys.length === 0) return this;

        const parent = keys.length > 1 ? this.nest(...keys.slice(0, -1)) : this;
        parent.provideNested(keys[keys.length - 1] as DataKeyType, model, !!options.isolated);
        return this;
    }

    /**
     * @function removeNested
     * @description Unlink the nested model at a key, whether this model created it or it was provided. A provided
     * model is left as it is; this model's data at that key is not changed. Reading the key again with
     * `nest(...)` creates a new nested model over that data.
     * @param {DataKeyType} key - The key of the nested model.
     * @returns {this} This model, for chaining.
     */
    public removeNested(key: DataKeyType): this {
        this.nestedLinks.get(key)?.();
        this.nestedLinks.delete(key);
        this.nestedModels.delete(key);
        this.providedNestedModels.delete(key);
        return this;
    }

    /**
     * @protected
     * @function provideNested
     * @description Install a provided model as the nested model at one key of this model.
     * @param {DataKeyType} key - The key.
     * @param {GradumModel | undefined} model - The model, or `undefined` to remove the current one.
     * @param {boolean} isolated - Whether to leave this model's data untouched.
     */
    protected provideNested(key: DataKeyType, model: GradumModel | undefined, isolated: boolean): void {
        const current = this.providedNestedModels.get(key);
        if (this.nestedModels.get(key) === model && current?.isolated === isolated) return;

        this.removeNested(key);
        if (model) {
            this.nestedModels.set(key, model);
            this.providedNestedModels.set(key, {isolated});
            this.linkNested(key, model);
            this.syncProvidedNested(key);
        }
        this.keyChanged([key]);
    }

    /**
     * @private
     * @function syncProvidedNested
     * @description If the nested model at a key was provided and isn't isolated, make sure this model's data
     * at that key is the provided model's data.
     * @param {DataKeyType} key - The key.
     * @returns {boolean} Whether the key holds a provided model (which this model must not re-point).
     */
    private syncProvidedNested(key: DataKeyType): boolean {
        const provided = this.providedNestedModels.get(key);
        if (!provided) return false;
        if (provided.isolated || !this.data || typeof this.data !== "object") return true;
        const data = this.nestedModels.get(key).data;
        const store = this.storeFor(this.data);
        if (store.get(this.data, key) !== data) store.set(this.data, data, key, this);
        return true;
    }

    /**
     * @private
     * @function linkNested
     * @description Connect a nested model to this one, and record how to disconnect it.
     *
     * A model this one created follows this model's data at the key. A provided model works the other way
     * around: it owns its data, and this model follows it, so replacing that data from anywhere is reflected
     * here. Changes inside either kind are relayed up, under this model's key, when {@link GradumModel.bubbleChanges}
     * is on.
     * @param {DataKeyType} key - The key.
     * @param {GradumModel} child - The nested model.
     */
    private linkNested(key: DataKeyType, child: GradumModel): void {
        const unlinks: (() => void)[] = [];

        if (this.providedNestedModels.has(key)) {
            const followChild = () => {
                this.syncProvidedNested(key);
                if (!this.isDriving([key])) this.keyChanged([key]);
            };
            child.onDataChanged.add(followChild);
            unlinks.push(() => child.onDataChanged.remove(followChild));
        } else {
            const followParent = (value: any, changedKey: KeyType, ...deeperKeys: KeyType[]) => {
                //A change deeper down comes with the value that changed, not with this child's data.
                if (changedKey !== key || deeperKeys.length > 0) return;
                if (child.data !== value) this.drive([key], () => child.data = value);
            };
            this.onKeyChanged.add(followParent);
            unlinks.push(() => this.onKeyChanged.remove(followParent));
        }

        const relay: ParentRelay = {
            keyChanged: (keys, value, deleted) => {
                const path = [key, ...keys];
                if (!this.enabledCallbacks || this.isDriving(path)) return;
                if (this.bubbleChanges) this.keyChanged(path, value, deleted);
                else this.notifyObservers(path, value, deleted);
            },
            notifyObservers: (keys, value, deleted) => {
                const path = [key, ...keys];
                if (!this.isDriving(path)) this.notifyObservers(path, value, deleted);
            },
            shiftIndices: (basePath, fromIndex, offset) => {
                const path = [key, ...basePath];
                //Observers keyed by position move with the entries, whether or not changes bubble. Skipped when
                //this model is inserting into or removing from that list itself: it moves them itself.
                if (!this.isDriving(path, this.drivenPath?.slice(0, -1))) this.shiftIndices(path, fromIndex, offset);
            }
        };
        child.parentRelays.add(relay);
        unlinks.push(() => child.parentRelays.delete(relay));

        //Its data is inside this model's, so changes to it can reach it through this model's subscription.
        if (!this.providedNestedModels.get(key)?.isolated) {
            child.dataParents.set(this, key);
            unlinks.push(() => {
                child.dataParents.delete(this);
                child.refreshSubscriptions();
            });
        }

        this.nestedLinks.set(key, () => unlinks.forEach(unlink => unlink()));
        child.refreshSubscriptions();
    }
}

addRegistryCategory(GradumModel);
define(GradumModel);
export {GradumModel};