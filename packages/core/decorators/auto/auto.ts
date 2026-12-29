import {AutoOptions} from "./auto.types";
import {AutoUtils} from "./auto.utils";
import {isUndefined} from "../../utils/dataManipulation/misc";
import {
    getDeclaringPrototype,
    markStandIn,
    getFirstDescriptorInChain,
    getFirstPrototypeInChainWith,
    getSuperDescriptor
} from "../../utils/dataManipulation/prototype";

const utils = new AutoUtils();

/**
 * @decorator
 * @function auto
 * @group Decorators
 * @category Augmentation
 *
 * @description Stage-3 decorator that augments fields, getters, setters, and accessors. Useful to quickly create a setter
 * and only define additional functionality on set. The decorator takes an optional object as parameter to configure
 * it, allowing you to, among other things:
 * - Preprocess the value when it is set,
 * - Specify callbacks to call before/after the value is set,
 * - Define a default value to return instead of `undefined` when calling the getter, and
 * - Fire the setter when the underlying value is `undefined`.
 *
 * *Note: If you want to chain decorators, place `@auto` closest to the property to ensure it runs first and sets
 * up the accessor for other decorators.*
 * @param {AutoOptions} [options] - Options object to define custom behaviors.
 *
 * @example
 * ```ts
 * @auto() public set color(value: string) {
 *    this.style.backgroundColor = value;
 * }
 * ```
 *Is equivalent to:
 * ```ts
 * private _color: string;
 * public get color(): string {
 *    return this._color;
 * }
 *
 * public set color(value: string) {
 *    this._color = value;
 *    this.style.backgroundColor = value;
 * }
 * ```
 */
function auto(options?: AutoOptions) {
    return function <Type extends object, Value>(
        value:
            | ((initial: Value) => Value)
            | ((this: Type) => Value)
            | ((this: Type, v: Value) => void)
            | {get?: (this: Type) => Value; set?: (this: Type, value: Value) => void},
        context:
            | ClassFieldDecoratorContext<Type, Value>
            | ClassGetterDecoratorContext<Type, Value>
            | ClassSetterDecoratorContext<Type, Value>
            | ClassAccessorDecoratorContext<Type, Value>
    ): any {
        if (!options) options = {};

        const {kind, name, static: isStatic} = context;
        const key = name as string;
        const backing = Symbol(`__auto_${key}`);
        //Where a getter or setter was written, found on the first instance built, while the function is still in
        //place. The nearest prototype carrying the name is not it when a subclass overrides the accessor, and
        //installing there would replace the override, and break whatever decorates it.
        let declaredOn: object;

        context.addInitializer(function (this: any) {
            if (!isStatic && !declaredOn && (kind === "getter" || kind === "setter"))
                declaredOn = getDeclaringPrototype(Object.getPrototypeOf(this), key, value as Function);
            const prototype = isStatic ? this : declaredOn ?? getFirstPrototypeInChainWith(this, key);
            const superDescriptor = getSuperDescriptor(this, key);

            let customGetter: (this: any) => Value;
            let customSetter: (this: any, value: Value) => void;

            const baseRead = function (this: any) {
                if (customGetter && options?.returnDefinedGetterValue) return customGetter.call(this);
                if (options.override && superDescriptor?.get) return superDescriptor.get.call(this);
                return this[backing];
            }

            const baseWrite = function (this: any, value: any) {
                if (options.override && superDescriptor?.set) superDescriptor.set.call(this, value);
                this[backing] = value;
            }

            let readFlag = false;
            const read = function (this: any) {
                let value = baseRead.call(this);
                if (readFlag) return value;
                readFlag = true;
                if (!options.returnDefinedGetterValue && isUndefined(value)) {
                    //Asked whether a default was given, not whether it is truthy: `0`, `""` and `false` are
                    //all perfectly good defaults, and a member declaring one of them used to get none.
                    const hasDefault = !isUndefined(options.defaultValue);
                    if (hasDefault) value = options.defaultValue;
                    else if (options.defaultValueCallback) value = options.defaultValueCallback.call(this);
                    if (options.setIfUndefined || hasDefault || options.defaultValueCallback) {
                        write.call(this, value);
                        value = baseRead.call(this);
                    }
                }
                readFlag = false;
                return value;
            };

            let writeFlag = false;
            const write = function (this: any, value: Value): void {
                if (writeFlag) return baseWrite.call(this, value);
                writeFlag = true;

                options.callBefore?.call(this, value);
                let next = options?.preprocessValue ? options.preprocessValue.call(this, value) : value;
                if ((options.cancelIfUnchanged ?? true) && Object.is(baseRead.call(this), next)) {
                    writeFlag = false;
                    return;
                }

                if (options.executeSetterBeforeStoring && customSetter) customSetter.call(this, next);
                baseWrite.call(this, next);
                if (!options.executeSetterBeforeStoring && customSetter) customSetter.call(this, next);
                options.callAfter?.call(this, next);

                writeFlag = false;
            };

            //The member's own accessor pair, for `accessor` and field members. Captured before the initial
            //value is resolved, but not installed as the custom getter/setter until further below, so
            //`baseRead` keeps behaving as it did while the initial value is being worked out.
            const declared = (kind === "field" || kind === "accessor")
                ? value as {get?: (this: any) => Value; set?: (this: any, v: Value) => void}
                : undefined;

            if (isUndefined(baseRead.call(this))) {
                let initialValue: any = kind === "field" ? value : undefined;
                if (isUndefined(initialValue)) {
                    if (!isUndefined(options.initialValue)) initialValue = options.initialValue;
                    else if (options.initialValueCallback) initialValue = options.initialValueCallback.call(this);
                }
                //Falling back to the value the member was declared with. Both an `accessor`'s slot and a
                //plain field are already populated by the time this initializer runs, and redefining the
                //property below would otherwise throw that value away, leaving the property `undefined`
                //until something writes to it. `initialValue` still wins, being the more explicit of the two.
                if (isUndefined(initialValue)) {
                    if (kind === "accessor" && declared?.get) initialValue = declared.get.call(this);
                    else if (kind === "field") initialValue = this[key];
                }
                if (!isUndefined(initialValue) && options.preprocessValue) initialValue = options.preprocessValue.call(this, initialValue);
                this[backing] = initialValue;
            }

            if (kind === "field" || kind === "accessor") {
                if (declared?.get) customGetter = declared.get;
                if (declared?.set) customSetter = declared.set;

                const descriptor = getFirstDescriptorInChain(this, key) ?? {enumerable: true};
                Object.defineProperty(this, key, {
                    configurable: true,
                    enumerable: descriptor.enumerable ?? true,
                    get: () => read.call(this),
                    set: (value: Value) => write.call(this, value),
                });
            } else if (kind === "getter" || kind === "setter") {
                const installed = utils.constructorData(prototype).installed;
                if (installed.get(key)) return;
                installed.set(key, true);

                const descriptor = getFirstDescriptorInChain(prototype, key) ?? {enumerable: true};
                if (typeof descriptor.get === "function") customGetter = descriptor.get;
                if (typeof descriptor.set === "function") customSetter = descriptor.set;

                const get = function (this: any) {return read.call(this)};
                const set = function (this: any, value: Value) {write.call(this, value)};
                for (const original of [value as Function, descriptor.get, descriptor.set]) {
                    markStandIn(get, original);
                    markStandIn(set, original);
                }
                Object.defineProperty(prototype, key, {configurable: true, enumerable: descriptor.enumerable ?? true, get, set});
            }
        });
    }
}

export {auto};