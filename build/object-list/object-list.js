var GradumObjectList = (function (exports, core) {
    'use strict';

    /******************************************************************************
    Copyright (c) Microsoft Corporation.

    Permission to use, copy, modify, and/or distribute this software for any
    purpose with or without fee is hereby granted.

    THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
    REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
    AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
    INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
    LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
    OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
    PERFORMANCE OF THIS SOFTWARE.
    ***************************************************************************** */
    /* global Reflect, Promise, SuppressedError, Symbol, Iterator */


    function __esDecorate(ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
        function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
        var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
        var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
        var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
        var _, done = false;
        for (var i = decorators.length - 1; i >= 0; i--) {
            var context = {};
            for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
            for (var p in contextIn.access) context.access[p] = contextIn.access[p];
            context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
            var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
            if (kind === "accessor") {
                if (result === void 0) continue;
                if (result === null || typeof result !== "object") throw new TypeError("Object expected");
                if (_ = accept(result.get)) descriptor.get = _;
                if (_ = accept(result.set)) descriptor.set = _;
                if (_ = accept(result.init)) initializers.unshift(_);
            }
            else if (_ = accept(result)) {
                if (kind === "field") initializers.unshift(_);
                else descriptor[key] = _;
            }
        }
        if (target) Object.defineProperty(target, contextIn.name, descriptor);
        done = true;
    }
    function __runInitializers(thisArg, initializers, value) {
        var useValue = arguments.length > 2;
        for (var i = 0; i < initializers.length; i++) {
            value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
        }
        return useValue ? value : void 0;
    }
    typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
        var e = new Error(message);
        return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
    };

    /**
     * @description A row of objects between two ends. The ends are placed by hand; the objects between them are
     * spread out evenly, and blend from one end to the other in every {@link blendedProperties property} the ends share.
     *
     * Nothing here knows what kind of objects they are: {@link createObject} makes them. Each is given a `delete()`
     * that takes it out of the list, so a delete tool removes it as it would any other object.
     */
    let ObjectList = (() => {
        let _classSuper = core.GradumBaseElement;
        let _instanceExtraInitializers = [];
        let _count_decorators;
        let _count_initializers = [];
        let _count_extraInitializers = [];
        let _updateCount_decorators;
        return class ObjectList extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _count_decorators = [core.signal];
                _updateCount_decorators = [core.effect];
                __esDecorate(this, null, _updateCount_decorators, { kind: "method", name: "updateCount", static: false, private: false, access: { has: obj => "updateCount" in obj, get: obj => obj.updateCount }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _count_decorators, { kind: "field", name: "count", static: false, private: false, access: { has: obj => "count" in obj, get: obj => obj.count, set: (obj, value) => { obj.count = value; } }, metadata: _metadata }, _count_initializers, _count_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /** @description How many objects the list holds, the two ends included. */
            count = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _count_initializers, 10));
            /** @description Makes one object of the list, and puts it where it should be. Must be given. */
            createObject = __runInitializers(this, _count_extraInitializers);
            /**
             * @description The properties the objects between the ends take from them. Only those both ends have, as a
             * `Point`, a `Color` or a number, are blended.
             */
            blendedProperties = ["position", "size", "color", "rotation"];
            /** @description The objects, from one end to the other. */
            objects = [];
            reifect = new core.Reifect({
                properties: (index, total) => {
                    const t = (index + 1) / (total + 1), values = {};
                    for (const key of this.blendedProperties) {
                        const value = blend(this.start?.[key], this.end?.[key], t);
                        if (value !== undefined)
                            values[key] = value;
                    }
                    return values;
                }
            });
            //Starts the list once its properties, {@link createObject} among them, are set.
            static customCreate(properties) {
                const list = super.customCreate(properties);
                core.initializeEffects(list);
                return list;
            }
            get start() {
                return this.objects[0];
            }
            get end() {
                return this.objects[this.objects.length - 1];
            }
            updateCount() {
                const count = Math.max(0, this.count);
                for (const removed of this.objects.splice(count)) {
                    this.reifect.detach(removed);
                    core.gradum(removed).remove();
                }
                while (this.objects.length < count)
                    this.objects.push(this.adopt(this.createObject(this.objects.length)));
                if (!this.objects.length)
                    return;
                this.objects.forEach((object, index) => core.gradum(object).metadata.set(index === 0 || index === this.objects.length - 1, core.MetadataKey.modifiable));
                this.reifect.detach(this.start, this.end);
                this.reifect.attach(...this.objects.slice(1, -1));
                this.reifect.apply(undefined, { recomputeProperties: true });
            }
            /**
             * @description Take an object out of the list. The objects between the ends spread out again to fill the
             * gap. An end is replaced by its neighbour, which takes its place.
             * @param {object} object - One of the list's objects.
             */
            deleteObject(object) {
                const index = this.objects.indexOf(object);
                if (index < 0)
                    return;
                this.reifect.detach(...this.objects);
                if (index !== this.objects.length - 1) {
                    if (index === 0)
                        this.copyInto(this.start, this.objects[1]);
                    this.copyInto(this.objects[this.objects.length - 2], this.end);
                }
                //The last one goes: the others have taken on what made each of them what it was.
                this.count--;
            }
            /** @description Give an object everything that places it, so that it can stand in for another. */
            copyInto(object, other) {
                if (!object || !other || object === other)
                    return;
                for (const key of this.blendedProperties)
                    if (key in other)
                        object[key] = other[key];
            }
            adopt(object) {
                if (object && typeof object.delete === "function")
                    object.delete = () => this.deleteObject(object);
                return object;
            }
        };
    })();
    /** @description The value a fraction `t` of the way from `a` to `b`, for points, colors and numbers. */
    function blend(a, b, t) {
        if (a instanceof core.Point && b instanceof core.Point)
            return core.Point.linearInterpolation(a, b, t);
        if (a instanceof core.Color && b instanceof core.Color)
            return core.Color.interpolate(a, b, t);
        if (typeof a === "number" && typeof b === "number")
            return a + (b - a) * t;
    }
    core.define(ObjectList);

    /**
     * @template {object} [ElementType=object] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Draws an {@link ObjectList} by dragging on a substrate: one end where the drag starts, the other
     * following the pointer.
     *
     * The kind of objects is up to a subclass, with its own tool name:
     * ```ts
     * class AddSquareListTool extends AddObjectListTool {
     *     public toolName = "addSquareList";
     *     public objectType = Square;
     * }
     * ```
     */
    let AddObjectListTool = (() => {
        let _classSuper = core.GradumTool;
        let _instanceExtraInitializers = [];
        let _dragStart_decorators;
        let _drag_decorators;
        let _dragEnd_decorators;
        return class AddObjectListTool extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _dragStart_decorators = [core.behavior()];
                _drag_decorators = [core.behavior()];
                _dragEnd_decorators = [core.behavior()];
                __esDecorate(this, null, _dragStart_decorators, { kind: "method", name: "dragStart", static: false, private: false, access: { has: obj => "dragStart" in obj, get: obj => obj.dragStart }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _drag_decorators, { kind: "method", name: "drag", static: false, private: false, access: { has: obj => "drag" in obj, get: obj => obj.drag }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _dragEnd_decorators, { kind: "method", name: "dragEnd", static: false, private: false, access: { has: obj => "dragEnd" in obj, get: obj => obj.dragEnd }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            toolName = (__runInitializers(this, _instanceExtraInitializers), "addObjectList");
            /** @description The kind of objects in the lists it draws: anything with a static `create(properties)`. */
            objectType;
            currentList;
            dragStart(e, target) {
                if (!this.objectType || !core.gradum(target).metadata.get(core.MetadataKey.substrate))
                    return core.Propagation.propagate;
                this.currentList = ObjectList.create({ createObject: () => this.createObject(target) });
                this.currentList.start.position = e.scaledPosition;
                this.currentList.end.position = e.scaledPosition;
                return core.Propagation.stopPropagation;
            }
            drag(e) {
                if (!this.currentList)
                    return core.Propagation.propagate;
                this.currentList.end.position = e.scaledPosition;
                return core.Propagation.stopPropagation;
            }
            dragEnd() {
                this.currentList = undefined;
            }
            /** @description One object of the list, added to the substrate. Override to make it some other way. */
            createObject(substrate) {
                const object = this.objectType.create({ position: new core.Point() });
                core.gradum(substrate).addChild(object);
                return object;
            }
        };
    })();

    exports.AddObjectListTool = AddObjectListTool;
    exports.ObjectList = ObjectList;

    return exports;

})({}, GradumCore);
