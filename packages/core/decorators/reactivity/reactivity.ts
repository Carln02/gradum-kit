import {ReactivityUtils} from "./reactivity.utils";
import {DataSignalOptions, SignalBox, SignalEntry} from "./reactivity.types";
import {SignalUtils} from "./reactivity.signal";
import {EffectUtils} from "./reactivity.effect";
import {GradumModel} from "../../mvc/model/model";
import {KeyType} from "../../types/basic.types";
import {isPiece} from "../../mvc/view/piece";

/**
 * @internal
 * @description The reactivity state, shared with the signal decorators defined in other files.
 */
export const utils = new ReactivityUtils();

/**
 * @internal
 * @description What the signal decorators are made with, including those defined in other files.
 */
export const signalUtils = new SignalUtils(utils);
const effectUtils = new EffectUtils(utils);

/**
 * @overload
 * @function signal
 * @group Decorators
 * @category Signal
 *
 * @template Value - The type of the value held by the signal.
 * @description Create a standalone reactive signal from an initial value.
 * @param {Value} [initial] - Initial value stored by the signal.
 * @param {object} [target] - The object to bind the signal to. Omit it for a free-standing signal.
 * @param {...KeyType[]} keys - The key path at which the signal is stored in the target.
 * @returns {SignalBox<Value>} A reactive box for reading and updating the value.
 *
 * @example
 * ```ts
 * const count = signal(0);
 * const nested = signal(0, target, "users", "42", "score");
 * ```
 */
function signal<Value>(initial?: Value, target?: object, ...keys: KeyType[]): SignalBox<Value>;

/**
 * @overload
 * @function signal
 * @group Decorators
 * @category Signal
 *
 * @template Value - The type of the value held by the signal.
 * @description Create a standalone reactive signal backed by an existing getter and setter, rather than
 * by its own storage. Use it to make a value that already lives somewhere else reactive.
 * @param {() => Value} get - Getter that returns the value.
 * @param {(value: Value) => void} set - Setter that changes the value and emits the signal.
 * @param {object} [target] - The object to bind the signal to. Omit it for a free-standing signal.
 * @param {...KeyType[]} keys - The key path at which the signal is stored in the target.
 * @returns {SignalBox<Value>} A reactive box for reading and updating the value.
 *
 * @example
 * ```ts
 * const nested = signal(() => target.get("users", "42"), v => target.set(v, "users", "42"), target, "users", "42");
 * ```
 */
function signal<Value>(get: () => Value, set: (value: Value) => void, target?: object, ...keys: KeyType[]): SignalBox<Value>;

/**
 * @overload
 * @decorator
 * @function signal
 * @group Decorators
 * @category Signal
 *
 * @description Stage-3 decorator that turns a field, getter, setter, or accessor into a reactive signal.
 *
 * @example
 * ```ts
 * class Counter {
 *   @signal count = 0;
 *
 *   @effect
 *   log() { console.log(this.count); }
 * }
 *
 * const c = new Counter();
 * c.count++; // triggers effect, logs updated value
 * ```
 */
function signal<Type extends object, Value>(
    value:
        | ((initial: Value) => Value)
        | ((this: Type) => Value)
        | ((this: Type, v: Value) => void)
        | { get?: (this: Type) => Value; set?: (this: Type, value: Value) => void },
    context:
        | ClassFieldDecoratorContext<Type, Value>
        | ClassGetterDecoratorContext<Type, Value>
        | ClassSetterDecoratorContext<Type, Value>
        | ClassAccessorDecoratorContext<Type, Value>
): any;
function signal(...args: any): any {
    // Decorator
    if (args.length === 2 && args[1] && typeof args[1] === "object"
        && "kind" in args[1] && "name" in args[1] && "static" in args[1] && "private" in args[1]) {
        return signalUtils.signalDecorator(args[0], args[1]);
    }
    // Getter + setter: signal(get, set, target?, ...keys)
    if (typeof args[0] === "function" && typeof args[1] === "function") {
        const [get, set, target, ...keys] = args;
        const key = keys.length === 1 ? keys[0] : keys.length > 1 ? utils.serializePath(keys) : undefined;
        return signalUtils.createBoxFromEntry(
            utils.createSignalEntry(undefined, target, key, get, set)
        );
    }
    // From value: signal(initial?, target?, ...keys)
    const [initial, target, ...keys] = args;
    const key = keys.length === 1 ? keys[0] : keys.length > 1 ? utils.serializePath(keys) : undefined;
    return signalUtils.createBoxFromEntry(
        utils.createSignalEntry(initial, target, key)
    );
}


/**
 * @decorator
 * @function dataSignal
 * @group Decorators
 * @category Signal
 *
 * @description Stage-3 decorator that turns a field into a reactive property stored in a model's data,
 * rather than on the instance. Use it for state that must be persisted or synced: on a model over Y.js data,
 * the value lives in the Y.js structure. Use `@signal` instead for state that should stay in memory.
 *
 * Where the value lives depends on what declares it:
 * - **On a {@link GradumModel}**: in that model's own data.
 * - **On anything else** (a {@link GradumElement}, view, operator, interactor...): in the data of the model
 * attached to that component. If there is none yet, a plain {@link GradumModel} is created and attached; a
 * model attached explicitly later on replaces it.
 *
 * Either way, effects reading the property re-run whenever that key path of the model's data changes,
 * whoever changed it.
 *
 * Pass `{type}` for a value whose store keeps it in another form, through a mapping added with
 * {@link ModelStore.addMapping}: the field then reads back that type, not the stored form.
 * @param {...(KeyType | DataSignalOptions)[]} keys - The key path into the model's data, optionally followed by
 * `{type}`. Defaults to the decorated member name if omitted.
 *
 * @example
 * ```ts
 * class TodoModel extends GradumModel {
 *   @dataSignal() title = "";
 *   @dataSignal("meta", "author") author = "";
 *   @dataSignal({type: Point}) start = new Point();
 * }
 *
 * //No model needed: one is created and attached on first use.
 * class Circle extends GradumElement {
 *   @dataSignal() radius = 50;
 * }
 * ```
 * On a model, is equivalent to:
 * ```ts
 * class TodoModel extends GradumModel {
 *   @signal get title() { return this.get("title"); }
 *   set title(value) { this.set(value, "title"); }
 *
 *   @signal get author() { return this.get("meta", "author"); }
 *   set author(value) { this.set(value, "meta", "author"); }
 * }
 * ```
 */
function dataSignal(...keysAndOptions: (KeyType | DataSignalOptions)[]) {
    const last = keysAndOptions[keysAndOptions.length - 1];
    const options: DataSignalOptions = last !== null && typeof last === "object" ? last as DataSignalOptions : {};
    const keys = (last === options ? keysAndOptions.slice(0, -1) : keysAndOptions) as KeyType[];
    const type = options.type;

    return function <Type extends object, Value>(
        value:
            | ((initial: Value) => Value)
            | ((this: Type) => Value)
            | ((this: Type, v: Value) => void)
            | { get?: (this: Type) => Value; set?: (this: Type, value: Value) => void },
        context:
            | ClassFieldDecoratorContext<Type, Value>
            | ClassGetterDecoratorContext<Type, Value>
            | ClassSetterDecoratorContext<Type, Value>
            | ClassAccessorDecoratorContext<Type, Value>
    ): any {
        const resolvedKeys = keys.length > 0 ? keys : [String(context.name)];
        context.addInitializer(function (this: any) {
            //A model is notified of its own changes through the path bound here. Anything else reads its
            //model's data, and hears about changes through `trackPath` on that model instead (see below).
            if (this instanceof GradumModel) utils.bindPath(this, context.name, resolvedKeys);
            //Created up front rather than on first read, so data passed to `create()` has a model to land in. A
            //piece has no element yet: it uses its element's model once attached.
            else if (!isPiece(this)) resolveDataModel(this);
        });

        let defaultValue: Value = undefined;
        let hasDefault = false;

        const decorated = signalUtils.signalDecorator(
            value,
            context,
            function (this: any) {
                const model = resolveDataModel(this);
                if (!model) {
                    const held = heldData.get(this)?.get(heldKey(resolvedKeys));
                    if (held) return held.value;
                    return hasDefault ? defaultValue : undefined;
                }
                if (model !== this) utils.trackPath(model, resolvedKeys);

                const raw = model.get(...resolvedKeys);
                const v = type ? model.storeAt(...resolvedKeys).decode(raw, type) : raw;
                if (v !== undefined) return v;
                if (hasDefault) {
                    model.set(defaultValue, ...resolvedKeys);
                    return defaultValue;
                }
                return undefined;
            },
            function (this: any, v: Value) {
                const model = resolveDataModel(this);
                if (model) return void model.set(v, ...resolvedKeys);
                //A piece not attached yet keeps the value for the model it will be attached to.
                if (!isPiece(this)) return;
                if (!heldData.has(this)) heldData.set(this, new Map());
                heldData.get(this).set(heldKey(resolvedKeys), {keys: resolvedKeys, value: v});
            }
        );

        if (context.kind === "field") {
            return function (this: any, initialFieldValue: Value) {
                if (initialFieldValue !== undefined) {
                    defaultValue = initialFieldValue;
                    hasDefault = true;
                }
                return decorated?.call(this, initialFieldValue);
            };
        }

        return decorated;
    };
}

//How an element's model is read and given, through `gradum(element).model`: provided by the MVC functions, which
//this module cannot import without a cycle.
let elementModels: {get(element: Node): GradumModel, set(element: Node, model: GradumModel): void};

/**
 * @internal
 * @function provideElementModels
 * @description Tell the {@link dataSignal}s how to read an element's model and give it one, so a model made for a
 * data signal is the element's own, shared with its pieces, on plain elements too.
 * @param {{get: (element: Node) => GradumModel, set: (element: Node, model: GradumModel) => void}} access - How to
 * read and assign an element's model.
 */
export function provideElementModels(access: typeof elementModels) {
    elementModels = access;
}

//Values written to the data signals of a piece that is not attached yet, by piece, then by key path.
const heldData = new WeakMap<object, Map<string, {keys: KeyType[], value: any}>>();

function heldKey(keys: KeyType[]): string {
    return JSON.stringify(keys);
}

/**
 * @internal
 * @function applyHeldData
 * @description Write into a piece's model the values its {@link dataSignal}s were given before it was attached, now
 * that it has one. Called when a piece is attached to an element.
 * @param {object} piece - The piece just attached.
 */
export function applyHeldData(piece: object) {
    const held = heldData.get(piece);
    if (!held) return;
    const model = resolveDataModel(piece);
    if (!model) return;
    heldData.delete(piece);
    held.forEach(({keys, value}) => model.set(value, ...keys));
}

/**
 * @internal
 * @function resolveDataModel
 * @description The model a {@link dataSignal} declared on `target` reads and writes: `target` itself if it is
 * a model, otherwise the model attached to its component, which is created and attached when there is none.
 * The component is `target` itself for an element, and `target.element` for a view, operator, or other piece.
 * @param {any} target - The instance declaring the signal.
 * @returns {GradumModel} The model, or `undefined` if there is nothing to attach one to.
 */
function resolveDataModel(target: any): GradumModel {
    if (!target) return undefined;
    if (target instanceof GradumModel) return target;
    if (target.model instanceof GradumModel) return target.model;
    //A piece reads its element's model, and has none of its own until it is attached.
    if (isPiece(target) && !(target.element instanceof Node)) return undefined;

    //Elements hold their model through `gradum(element).model`, whose setter also links it to the view and
    //operators. A piece without an element (a free-standing view, say) just keeps the model on itself.
    const owner = target instanceof Node ? target : target.element instanceof Node ? target.element : undefined;
    const ownerModel = owner ? elementModels?.get(owner) ?? owner.model : undefined;
    if (ownerModel instanceof GradumModel) return target.model ?? ownerModel;

    //None yet: a plain one, given to the element so that it and all its pieces share it.
    const model = new GradumModel({data: {}});
    if (owner && elementModels) elementModels.set(owner, model);
    else if (owner) owner.model = model;
    if (!(target.model instanceof GradumModel)) target.model = model;
    return target.model;
}

/**
 * @internal
 * @description Whether a value is a {@link GradumModel} (checked by shape, as the model module imports this one).
 */
function isModel(value: unknown): boolean {
    return !!value && typeof value === "object" && typeof (value as any).setNested === "function"
        && typeof (value as any).nest === "function";
}

/**
 * @decorator
 * @function nestedModelSignal
 * @group Decorators
 * @category Signal
 *
 * @description Stage-3 decorator that exposes a nested collection as a {@link GradumModel} rather than as
 * raw data. Reading the property gives back the nested model, so you can attach a {@link GradumObserver}
 * to it; assigning data replaces the data it wraps. Assigning a {@link GradumModel} instance instead makes
 * that instance the nested model (see {@link GradumModel.setNested}), so a model shared with other elements
 * can live inside this one. Use it when you need to observe a collection or share a model — reach for
 * `@dataSignal` when the raw value is enough.
 * @param {...string[]} keys - The key path navigating to the nested model.
 *
 * @example
 * ```ts
 * class AppModel extends GradumModel {
 *   @nestedModelSignal("users", "42") user = undefined;
 * }
 * ```
 * Is equivalent to:
 * ```ts
 * class AppModel extends GradumModel {
 *   @signal get user() { return this.getNested("users", "42"); }
 *   set user(value) { this.getNested("users", "42").data = value; }
 * }
 * ```
 */
function nestedModelSignal(...keys: string[]) {
    return function <Type extends object, Value>(
        value:
            | ((initial: Value) => Value)
            | ((this: Type) => Value)
            | ((this: Type, v: Value) => void)
            | { get?: (this: Type) => Value; set?: (this: Type, value: Value) => void },
        context:
            | ClassFieldDecoratorContext<Type, Value>
            | ClassGetterDecoratorContext<Type, Value>
            | ClassSetterDecoratorContext<Type, Value>
            | ClassAccessorDecoratorContext<Type, Value>
    ): any {
        const resolvedKeys = keys.length > 0 ? keys : [String(context.name)];
        context.addInitializer(function (this: any) {
            utils.bindPath(this, context.name, resolvedKeys);
        });
        return signalUtils.signalDecorator(
            value,
            context,
            function (this: any) {
                return this.nest?.(...resolvedKeys);
            },
            function (this: any, value: Value) {
                //Assigning a model makes it the nested model itself; assigning anything else sets its data.
                if (isModel(value)) this.setNested?.(value, ...resolvedKeys);
                else this.set?.(value, ...resolvedKeys);
            }
        );
    };
}

/**
 * @decorator
 * @function isolatedModelSignal
 * @group Decorators
 * @category Signal
 *
 * @description Decorator that binds a reactive signal to a nested {@link GradumModel} at the given key path,
 * where the nested model's data is **not** stored inside the parent model's data container.
 *
 * Use this when the nested model holds data that lives outside the parent's data tree — for example,
 * a Y.js type that is already part of a Y.js document at a different location. Unlike
 * {@link nestedModelSignal}, this decorator does **not** write to the parent model's data when
 * the value is set, so it will not attempt to insert a foreign Y.js type into the parent's Y.js
 * structure (which would throw, since a Y.js type can only belong to one place in a document).
 *
 * - Getter returns the nested model instance via `this.nest(...keys)`.
 * - Setter assigns directly to `nestedModel.data = value`, leaving the parent's data untouched.
 * - Assigning a {@link GradumModel} instance makes that instance the nested model, isolated (see
 *   {@link GradumModel.setNested}), so a model shared with other elements can live inside this one.
 *
 * **Limitation:** when the field is given data rather than a model instance, `@dataSignal("myField", "subKey")`
 * will **not** work for it, because `GradumModel.get()` reads through the parent's data container. Access
 * sub-keys through the nested model instead: `(this.myField as MyNestedModel).subKey`. A provided model
 * instance has no such limitation: `get()` reads through it.
 * @param {...string[]} keys - The key path identifying the nested model slot. Defaults to the
 * decorated property name if omitted.
 *
 * @example
 * ```ts
 * class CardModel extends GradumModel {
 *   // Foreign YMap managed elsewhere in the Y.js document — must not be written into this
 *   // model's data tree.
 *   @isolatedModelSignal() cardData: CardDataModel;
 * }
 * ```
 * Is equivalent to:
 * ```ts
 * class CardModel extends GradumModel {
 *   @signal get cardData() { return this.nest("cardData"); }
 *   set cardData(value) { this.nest("cardData").data = value; }
 * }
 * ```
 */
function isolatedModelSignal(...keys: string[]) {
    return function <Type extends object, Value>(
        value:
            | ((initial: Value) => Value)
            | ((this: Type) => Value)
            | ((this: Type, v: Value) => void)
            | { get?: (this: Type) => Value; set?: (this: Type, value: Value) => void },
        context:
            | ClassFieldDecoratorContext<Type, Value>
            | ClassGetterDecoratorContext<Type, Value>
            | ClassSetterDecoratorContext<Type, Value>
            | ClassAccessorDecoratorContext<Type, Value>
    ): any {
        const resolvedKeys = keys.length > 0 ? keys : [String(context.name)];
        context.addInitializer(function (this: any) {
            utils.bindPath(this, context.name, resolvedKeys);
        });
        return signalUtils.signalDecorator(
            value,
            context,
            function (this: any) {
                return this.nest?.(...resolvedKeys);
            },
            function (this: any, value: Value) {
                if (isModel(value)) return this.setNested?.(value, ...resolvedKeys, {isolated: true});
                const model = this.nest?.(...resolvedKeys);
                if (model) model.data = value;
            }
        );
    };
}

/**
 * @overload
 * @function effect
 * @group Decorators
 * @category Effect
 *
 * @description Bind a standalone effect callback to any signal it includes. The callback will be fired everytime
 * the signal's value changes.
 * @param {() => void} callback - The callback to process.
 * @returns {() => void} A callback that, once called, disposes of the created effect.
 *
 * @example
 * ```ts
 * const count = signal(0);
 * effect(() => console.log(count.value));
 * ```
 */
function effect(callback: () => void): () => void;

/**
 * @overload
 * @decorator
 * @function effect
 * @group Decorators
 * @category Effect
 *
 * @description Stage-3 decorator that turns a function or getter into an effect callback bound to any signal it includes.
 * The callback will be fired everytime the signal's value changes.
 *
 * @example
 * ```ts
 * class Counter {
 *   @signal count = 0;
 *
 *   @effect log = () => console.log(this.count);
 * }
 *
 * const c = new Counter();
 * c.count++; // triggers effect, logs updated value
 * ```
 */
function effect<Type extends object>(
    value: ((this: Type) => void) | (() => void),
    context?:
        | ClassMethodDecoratorContext<Type, any>
        | ClassGetterDecoratorContext<Type, any>
        | ClassFieldDecoratorContext<Type, any>
): any;
function effect(...args: any[]): any {
    const value = args[0];
    const context = args[1];
    if (context && typeof context === "object" && "kind" in context
        && "name" in context && "static" in context && "private" in context) {
        const {kind, name, static: isStatic} = context as any;
        const key = String(name);

        if (kind !== "method" && kind !== "getter" && !(kind === "field" && typeof value === "function"))
            throw new Error("@effect can only decorate zero-arg instance methods or getters.");
        if (isStatic) throw new Error("@effect does not support static methods/getters.");

        context.addInitializer?.(function (this: any) {
            const self = this;
            const fn = function () {
                value?.call(this)
            }
            //The factory is kept alongside the effect: this runs once, as the instance is built, but a
            //detached piece disposes its effects and an attached one has to get them back.
            const make = () => effectUtils.makeEffect(() => fn.call(self));
            utils.setEffect(self, key, make(), make);
        });
    } else if (typeof value === "function") {
        const eff = effectUtils.makeEffect(value);
        eff.run();
        return () => eff.dispose();
    }
}

/**
 * @function trackSignal
 * @group Decorators
 * @category Signal
 *
 * @description Register a signal as a dependency of the effect currently running, without reading through
 * it. Use it when a value is fetched by some other route — a lookup, a data walk — but should still make the
 * surrounding `@effect` re-run when that signal changes. Outside an effect it does nothing.
 * @param {SignalEntry} entry - The signal to depend on.
 */
function trackSignal(entry: SignalEntry): void {
    if (!entry) return;
    utils.track(entry);
}

/**
 * @function getSignal
 * @group Decorators
 * @category Signal
 *
 * @template Type - The type of the value held by the signal.
 * @description Retrieve the signal backing a reactive property, to read or subscribe to it without
 * going through the property itself.
 * @param {object} target - The object the signal is bound to.
 * @param {PropertyKey} key - The key of the signal inside `target`.
 * @returns {SignalEntry<Type>} The signal, or `undefined` if `key` is not reactive on `target`.
 */
function getSignal<Type = any>(target: object, key: PropertyKey): SignalEntry<Type> {
    return utils.getSignal(target, key);
}

/**
 * @function setSignal
 * @group Decorators
 * @category Signal
 *
 * @template Type - The type of the value held by the signal.
 * @description Write to a reactive property through its signal, notifying subscribers and effects.
 * @param {object} target - The target to which the signal is bound.
 * @param {PropertyKey} key - The key of the signal inside `target`.
 * @param {Type} value - The new value of the signal.
 */
function setSignal<Type = any>(target: object, key: PropertyKey, value: Type) {
    return utils.setSignal(target, key, value);
}

/**
 * @overload
 * @function markDirty
 * @group Decorators
 * @category Signal
 *
 * @description Marks the signal at the given `key` inside `target` as dirty and fires all of its attached effects.
 * @param {object} target - The target to which the signal is bound.
 * @param {PropertyKey} key - The key of the signal inside `target`.
 */
function markDirty(target: object, key: PropertyKey): void;

/**
 * @overload
 * @function markDirty
 * @group Decorators
 * @category Signal
 *
 * @description Marks the signal bound to the given key path inside `target` as dirty and fires all attached effects.
 * @param {object} target - The target to which the signal is bound.
 * @param {...(string | number | symbol)[]} keys - The key path of the data.
 */
function markDirty(target: object, ...keys: KeyType[]): void;
function markDirty(target: object, ...keys: KeyType[]) {
    const computedKey = keys.length > 1
        ? utils.getKeyFromPath(target, keys)
        : keys[0];
    return utils.markDirty(target, computedKey ?? keys[0]);
}

/**
 * @function markDirtyPath
 * @group Decorators
 * @category Signal
 *
 * @description Marks as dirty every signal whose bound key path (registered via {@link dataSignal} or
 * {@link nestedModelSignal}) overlaps the given changed key path, and fires their attached effects.
 * A bound path overlaps the changed path when either is a prefix of (or equal to) the other:
 * replacing a parent value invalidates signals bound deeper inside it, and changing a nested value
 * invalidates signals bound to any of its ancestors. An empty `keys` array marks every bound path dirty,
 * as it represents a change at the root.
 * @param {object} target - The target to which the signals are bound.
 * @param {KeyType[]} keys - The key path of the data that changed.
 */
function markDirtyPath(target: object, keys: KeyType[]): void {
    utils.markDirtyPath(target, keys);
}

/**
 * @overload
 * @function initializeEffects
 * @group Decorators
 * @category Effect
 *
 * @description Initializes and runs all the effects attached to the given `target`, building any that
 * were disposed — so a target may be initialized, {@link disposeEffect}ed and initialized again.
 * @param {object} target - The target to which the effects are bound.
 */
function initializeEffects(target: object): void;

/**
 * @overload
 * @function initializeEffects
 * @group Decorators
 * @category Effect
 *
 * @description Initializes and runs the `@effect` declared at the given `key` of `target`, building it again if it
 * was disposed. The others are left as they are.
 * @param {object} target - The target to which the effect is bound.
 * @param {PropertyKey} key - The name of the `@effect` method, getter or field.
 */
function initializeEffects(target: object, key: PropertyKey): void;
function initializeEffects(target: object, key?: PropertyKey) {
    const start = (entry: any) => {
        //Rebuilt where one was disposed, so a piece taken off an element and put back on starts following
        //its signals again rather than quietly never running.
        if (!entry.effect && entry.makeEffect) entry.effect = entry.makeEffect();
        entry.effect?.run();
    };
    if (key !== undefined) start(utils.getReactivityData(target, key));
    else for (const [, entry] of utils.data(target).propertyKeyMap) start(entry);
}

/**
 * @function getEffectDisposer
 * @group Decorators
 * @category Effect
 *
 * @description The function that stops an `@effect` declared on a class, for one instance: the counterpart of what
 * the standalone {@link effect} returns. Calling it is the same as {@link disposeEffect} with that key, and
 * {@link initializeEffects} with that key starts the effect again.
 * @param {object} target - The instance the effect is bound to.
 * @param {PropertyKey} key - The name of the `@effect` method, getter or field.
 * @returns {() => void} A function that disposes of the effect.
 *
 * @example
 * ```ts
 * class Clock {
 *   @signal time = 0;
 *   @effect protected render() { console.log(this.time); }
 * }
 *
 * const stop = getEffectDisposer(clock, "render");
 * stop(); // render no longer follows time
 * ```
 */
function getEffectDisposer(target: object, key: PropertyKey): () => void {
    return () => disposeEffect(target, key);
}

/**
 * @function disposeEffect
 * @group Decorators
 * @category Effect
 *
 * @description Disposes of all the effects attached to the given `target`, so they stop following their
 * signals. {@link initializeEffects} starts them again.
 * @param {object} target - The target to which the effects are bound.
 */
function disposeEffect(target: object): void;

/**
 * @function disposeEffect
 * @group Decorators
 * @category Effect
 *
 * @description Disposes of the effect at the given `key` inside `target`.
 * @param {object} target - The target to which the signal is bound.
 * @param {PropertyKey} key - The key of the signal inside `target`.
 */
function disposeEffect(target: object, key: PropertyKey): void;
function disposeEffect(target: object, key?: PropertyKey) {
    const dispose = (data) => {
        data.effect?.dispose();
        data.effect = undefined;
    };

    if (key !== undefined) dispose(utils.getReactivityData(target, key));
    else for (const [, entry] of utils.data(target).propertyKeyMap) dispose(entry);
}

/**
 * @function untrack
 * @group Decorators
 * @category Effect
 *
 * @template T - The type returned by the callback.
 * @description Read signals without subscribing to them. Signals read inside the callback are not recorded
 * as dependencies of the surrounding `@effect`, so changing them later will not re-run it. Use it when an
 * effect needs a value to compute with but should not fire when that value changes — reading a current
 * index or a configuration flag, say, while only tracking the data being rendered.
 * @param {() => T} fn - The callback to run outside the tracking context.
 * @returns {T} Whatever the callback returns.
 *
 * @example
 * ```ts
 * @effect private render() {
 *    // re-runs when `items` changes, but not when `verbose` does
 *    this.draw(this.model.items, untrack(() => this.model.verbose));
 * }
 * ```
 */
function untrack<T>(fn: () => T): T {
    const prev = utils.activeEffect;
    utils.activeEffect = null;
    try { return fn(); }
    finally { utils.activeEffect = prev; }
}

export {
    effect,
    setSignal,
    signal,
    dataSignal,
    nestedModelSignal,
    isolatedModelSignal,
    getSignal,
    trackSignal,
    markDirty,
    markDirtyPath,
    initializeEffects,
    disposeEffect,
    getEffectDisposer,
    untrack
};