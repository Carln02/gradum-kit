import {ReactivityUtils} from "./reactivity.utils";
import {SignalBox, SignalEntry} from "./reactivity.types";
import {getDeclaringPrototype, getFirstDescriptorInChain, markStandIn} from "../../utils/dataManipulation/prototype";
import {isUndefined} from "../../utils/dataManipulation/misc";

//Which `@signal` made each signal entry, by its backing key. One instance holds one entry per key, while a getter or
//setter can be a signal at several levels of a hierarchy, each calling the next through `super`.
const entryOwners = new WeakMap<object, symbol>();

/**
 * @internal
 * @class SignalUtils
 * @description Creates the signals behind `@signal`, `@dataSignal`, `@nestedModelSignal`, and
 * `@isolatedModelSignal`, and installs the accessors that route property reads and writes through them.
 */
export class SignalUtils {
    public constructor(private readonly utils: ReactivityUtils) {}

    public createBoxFromEntry<Type>(entry: SignalEntry<Type>): SignalBox<Type> {
        return new Proxy({
            ...entry,
            toJSON: () => entry.get(),
            valueOf: () => entry.get(),
            [Symbol.toPrimitive]: (hint: "default" | "number" | "string") => {
                const value = entry.get() as any;
                if (hint === "string") return String(value);
                if (typeof value === "number") return value;
                if (value != null && typeof value.valueOf === "function") return value.valueOf();
                return value;
            },
            get value() {
                return entry.get();
            },
            set value(value: Type) {
                entry.set(value);
            }
        }, {
            get(target, key, receiver) {
                return Reflect.get(target, key, receiver);
            },
            set(target, key, value, receiver) {
                if (key === "value") {
                    target.value = value;
                    return true;
                }
                return Reflect.set(target, key, value, receiver);
            }
        }) as any;
    }

    public signalDecorator<Type extends object, Value>(
        value:
            | ((initial: Value) => Value)
            | ((this: Type) => Value)
            | ((this: Type, v: Value) => void)
            | { get?: (this: Type) => Value; set?: (this: Type, value: Value) => void },
        context:
            | ClassFieldDecoratorContext<Type, Value>
            | ClassGetterDecoratorContext<Type, Value>
            | ClassSetterDecoratorContext<Type, Value>
            | ClassAccessorDecoratorContext<Type, Value>,
        baseGetter?: (this: any) => Value,
        baseSetter?: (this: any, value: Value) => void,
        callSetterOnInitialize: boolean = false
    ): any {
        const {kind, name, static: isStatic, private: isPrivate} = context as any;
        if (isPrivate) throw new Error("@signal does not support private class elements.");
        const key = name as PropertyKey;

        const backingKey = Symbol(`[[signal:${String(key)}]]`);
        const shadowKey = Symbol(`[[signal:${String(key)}:shadow]]`);

        const utils = this.utils;

        /**
         * Where the decorated accessor was written, which is not always where its initializer runs: the
         * initializer runs for instances of subclasses too, and those name their own prototype. Looked up
         * once, on the first instance built. A wrapper another decorator installed over the member, such as
         * `@auto`'s, still leads {@link getDeclaringPrototype} to it.
         */
        let declaredOn: object;

        context.addInitializer(function (this: any) {
            const prototype = isStatic ? this : this.constructor.prototype;

            let customGetter: (this: any) => Value;
            let customSetter: (this: any, value: Value) => void;

            const read = function (this: any) {
                if (!this[shadowKey]) {
                    if (baseGetter) {
                        const value = baseGetter.call(this);
                        //The base pair answers first, and only gives way when it has nothing to say. That is
                        //what lets a default carried by whatever is installed closer to the declaration —
                        //`@dataSignal @auto({defaultValue})` — still be reached: the model holds nothing
                        //until something is written, and the default is the answer until then.
                        if (!isUndefined(value) || !customGetter) return value;
                    }
                    if (customGetter) return customGetter.call(this);
                }
                return this[backingKey];
            };

            const write = function (this: any, v: Value) {
                if (!customSetter && !baseSetter) {
                    this[backingKey] = v;
                    this[shadowKey] = true;
                    return;
                }
                //Whatever is installed closer to the declaration writes first, and what it made of the value
                //is what carries on to the base pair. `@dataSignal @auto({preprocessValue})` is the case
                //that needs it: the preprocessing lives in the installed setter, while the model is where
                //reads come from — so handing the model the raw value would leave it holding exactly what
                //the preprocessor had just turned down, with the processed one stranded where nothing looks.
                if (customSetter) {
                    customSetter.call(this, v);
                    //Only worth asking what it made of the value when there is a base pair to carry it on
                    //to — otherwise the installed pair is where the value already lives, and reading it
                    //back would be an extra call to a getter that may well be counting them.
                    if (baseSetter && customGetter) v = customGetter.call(this);
                }
                if (baseSetter) baseSetter.call(this, v);
                if (!customGetter && !baseGetter) {
                    this[backingKey] = v;
                    this[shadowKey] = true;
                }
            };

            const ensureEntry = (self: any, diffOnWrite = true): SignalEntry<Value> => {
                let entry = utils.getSignal<Value>(self, key);
                if (entry) return entry;

                if (kind === "field" && !customGetter && !baseGetter) self[backingKey] = self[key];
                entry = utils.createSignalEntry<Value>(undefined, self, key, () => read.call(self), (v) => write.call(self, v), {diffOnWrite});
                entryOwners.set(entry, backingKey);
                if (kind === "field") delete self[key];
                return entry;
            };

            //A field a superclass already made a signal, declared again further down. By the time this runs the
            //redeclaration has defined a plain value over the superclass's accessor, and the signal is already
            //there — so carry on with that one rather than building a second: hand it the new initial value
            //and put the accessor back. Building another would find the first and keep it, leaving the new
            //accessor reading a slot nothing ever writes.
            if (kind === "field") {
                const inherited = utils.getSignal<Value>(this, key);
                const own = Object.getOwnPropertyDescriptor(this, key);
                if (inherited && own && "value" in own) {
                    delete this[key];
                    Object.defineProperty(this, key, {
                        configurable: true,
                        enumerable: own.enumerable ?? true,
                        get: () => inherited.get(),
                        set: (v: Value) => inherited.set(v),
                    });
                    inherited.set(own.value);
                    return;
                }
            }

            if (kind === "field" || kind === "accessor") {
                const descriptor = getFirstDescriptorInChain(this, key);
                const acc = value as { get?: (this: any) => Value; set?: (this: any, v: Value) => void };

                //Read and write through whatever is already installed at this key, falling back to the
                //member's own accessor pair when nothing is. A decorator applied closer to the declaration
                //— `@signal @auto(...) accessor x` — has already redefined the property, and it is its
                //getter and setter that carry the default value and the preprocessing. Going straight to
                //the raw pair would step over them and strand the value in a slot nothing else reads.
                if (descriptor?.get || descriptor?.set) {
                    customGetter = descriptor.get;
                    customSetter = descriptor.set;
                } else {
                    if (acc?.get) customGetter = acc.get;
                    if (acc?.set) customSetter = acc.set;
                }

                const entry = ensureEntry(this, !customGetter && !baseGetter);

                Object.defineProperty(this, key, {
                    configurable: descriptor?.configurable ?? true,
                    enumerable: descriptor?.enumerable ?? true,
                    get: () => {
                        utils.track(entry);
                        return read.call(this);
                    },
                    set: (v: Value) => entry.set(v),
                });
            } else if (kind === "getter" || kind === "setter") {
                if (!declaredOn) declaredOn = getDeclaringPrototype(
                    isStatic ? this : Object.getPrototypeOf(this), key, value as Function) ?? prototype;
                const installed = utils.constructorData(declaredOn).installed;
                if (installed.get(key)) return;
                installed.set(key, true);

                const descriptor = getFirstDescriptorInChain(declaredOn, key) ?? {};
                if (typeof descriptor.get === "function") customGetter = descriptor.get;
                if (typeof descriptor.set === "function") customSetter = descriptor.set;

                const get = function (this: any) {
                    const e = ensureEntry(this, !customGetter && !baseGetter);
                    utils.track(e);
                    return read.call(this);
                };
                const set = function (this: any, v: Value) {
                    const e = ensureEntry(this, !customGetter && !baseGetter);
                    //Reached through `super` from a subclass's signal, which owns the entry and announces the change
                    //once its own setter is done: this level's setter runs as written, without going round again.
                    if (entryOwners.get(e) !== backingKey) return write.call(this, v);
                    e.set(v);
                };
                for (const original of [value as Function, descriptor.get, descriptor.set]) {
                    markStandIn(get, original);
                    markStandIn(set, original);
                }
                Object.defineProperty(declaredOn, key, {
                    configurable: descriptor?.configurable ?? true,
                    enumerable: !!descriptor?.enumerable,
                    get, set,
                });
            }

            if (callSetterOnInitialize) {
                const current = baseGetter?.call(this) ?? customGetter?.call(this);
                if (isUndefined(current)) ensureEntry(this, !customGetter && !baseGetter).set(undefined);
            }
        });
    }
}