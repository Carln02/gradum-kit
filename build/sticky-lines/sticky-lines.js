var GradumStickyLines = (function (exports, core) {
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
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its view.
     * @template {object} [DataType=object] - The type of its data.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter<any>] - The type of its emitter.
     * @description One end of a sticky line, as it is shown and dragged. A round handle centred on its
     * `position`. The line puts it where its end is, and decides what moving or deleting it does.
     */
    let StickyLineHandle = (() => {
        let _classSuper = core.GradumElement;
        let _instanceExtraInitializers = [];
        let _position_decorators;
        let _position_initializers = [];
        let _position_extraInitializers = [];
        let _size_decorators;
        let _size_initializers = [];
        let _size_extraInitializers = [];
        let _updateBox_decorators;
        return class StickyLineHandle extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _position_decorators = [core.signal];
                _size_decorators = [core.signal];
                _updateBox_decorators = [core.effect];
                __esDecorate(this, null, _updateBox_decorators, { kind: "method", name: "updateBox", static: false, private: false, access: { has: obj => "updateBox" in obj, get: obj => obj.updateBox }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _position_decorators, { kind: "field", name: "position", static: false, private: false, access: { has: obj => "position" in obj, get: obj => obj.position, set: (obj, value) => { obj.position = value; } }, metadata: _metadata }, _position_initializers, _position_extraInitializers);
                __esDecorate(null, null, _size_decorators, { kind: "field", name: "size", static: false, private: false, access: { has: obj => "size" in obj, get: obj => obj.size, set: (obj, value) => { obj.size = value; } }, metadata: _metadata }, _size_initializers, _size_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            position = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _position_initializers, new core.Point()));
            size = (__runInitializers(this, _position_extraInitializers), __runInitializers(this, _size_initializers, 20));
            initialize() {
                super.initialize();
                //Movable and deletable like any object, so tools act on the handle rather than on the whole line.
                core.gradum(this).metadata.set(true, core.MetadataKey.modifiable);
            }
            move(delta) {
                this.position = this.position.add(delta);
            }
            delete() {
                this.remove();
            }
            getBoundingClientRect() {
                return core.GradumRect.fromSegment(this.position, this.position, this.size);
            }
            updateBox() {
                const { position, size } = this;
                core.gradum(this).setStyles({
                    width: size + "px",
                    height: size + "px",
                    transform: `translate(${position.x - size / 2}px, ${position.y - size / 2}px)`
                });
            }
            constructor() {
                super(...arguments);
                __runInitializers(this, _size_extraInitializers);
            }
        };
    })();
    core.define(StickyLineHandle, "sticky-line-handle");

    let StickyLineView = (() => {
        let _classSuper = core.GradumView;
        let _instanceExtraInitializers = [];
        let _updateHandles_decorators;
        let _updateLines_decorators;
        let _updateThickness_decorators;
        let _updateHitThickness_decorators;
        let _updateColor_decorators;
        return class StickyLineView extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _updateHandles_decorators = [core.effect];
                _updateLines_decorators = [core.effect];
                _updateThickness_decorators = [core.effect];
                _updateHitThickness_decorators = [core.effect];
                _updateColor_decorators = [core.effect];
                __esDecorate(this, null, _updateHandles_decorators, { kind: "method", name: "updateHandles", static: false, private: false, access: { has: obj => "updateHandles" in obj, get: obj => obj.updateHandles }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _updateLines_decorators, { kind: "method", name: "updateLines", static: false, private: false, access: { has: obj => "updateLines" in obj, get: obj => obj.updateLines }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _updateThickness_decorators, { kind: "method", name: "updateThickness", static: false, private: false, access: { has: obj => "updateThickness" in obj, get: obj => obj.updateThickness }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _updateHitThickness_decorators, { kind: "method", name: "updateHitThickness", static: false, private: false, access: { has: obj => "updateHitThickness" in obj, get: obj => obj.updateHitThickness }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _updateColor_decorators, { kind: "method", name: "updateColor", static: false, private: false, access: { has: obj => "updateColor" in obj, get: obj => obj.updateColor }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            svg = __runInitializers(this, _instanceExtraInitializers);
            line;
            hitLine;
            startHandle;
            endHandle;
            setupUIElements() {
                super.setupUIElements();
                //The svg's viewport size is set in CSS (1px + visible overflow): a 0-sized svg doesn't render at all.
                this.svg = core.element({ tag: "svg", namespace: core.SvgNamespace });
                this.line = core.element({ tag: "line", namespace: core.SvgNamespace });
                this.hitLine = core.element({ tag: "line", namespace: core.SvgNamespace });
                core.gradum(this.hitLine).setAttribute("stroke", "transparent").setAttribute("pointer-events", "stroke");
                this.startHandle = StickyLineHandle.create({ classes: "handle" });
                this.endHandle = StickyLineHandle.create({ classes: "handle" });
                for (const end of ["start", "end"]) {
                    const handle = end === "start" ? this.startHandle : this.endHandle;
                    //A handle is part of the line, not a thing of its own: deleting one deletes the line,
                    //and dragging one moves that end of the line rather than the handle. The handle is put
                    //back where the line says by updateHandles, so the line's two points stay the only
                    //truth and nothing has to be copied back.
                    handle.delete = () => {
                        this.element.delete();
                        //Answered, so the delete tool stops here rather than offering the press on upwards.
                        return true;
                    };
                    handle.move = (delta) => this.element.moveEnd(end, delta);
                    core.gradum(handle).metadata.set(false, core.MetadataKey.selectable);
                }
            }
            setupUILayout() {
                super.setupUILayout();
                core.gradum(this.svg).addChild([this.line, this.hitLine]);
                core.gradum(this).addChild([this.svg, this.startHandle, this.endHandle]);
            }
            updateHandles() {
                //Both points read before either handle is moved, so that writing the first cannot cost this
                //effect its hold on the second.
                const { start, end } = this.model;
                this.startHandle.position = new core.Point(start);
                this.endHandle.position = new core.Point(end);
            }
            updateLines() {
                this.updateLine(this.line);
                this.updateLine(this.hitLine);
            }
            updateThickness() {
                core.gradum(this.line).setAttribute("stroke-width", this.model.thickness);
                this.startHandle.style.borderWidth = this.model.thickness + "px";
                this.endHandle.style.borderWidth = this.model.thickness + "px";
            }
            updateHitThickness() {
                core.gradum(this.hitLine).setAttribute("stroke-width", this.model.hitThickness);
            }
            updateColor() {
                core.gradum(this.line).setAttribute("stroke", this.model.color);
                this.startHandle.style.borderColor = this.model.color;
                this.endHandle.style.borderColor = this.model.color;
            }
            updateLine(line) {
                line.setAttribute("x1", String(this.model.start.x));
                line.setAttribute("y1", String(this.model.start.y));
                line.setAttribute("x2", String(this.model.end.x));
                line.setAttribute("y2", String(this.model.end.y));
            }
        };
    })();

    let StickyLineModel = (() => {
        let _classSuper = core.GradumModel;
        let _start_decorators;
        let _start_initializers = [];
        let _start_extraInitializers = [];
        let _end_decorators;
        let _end_initializers = [];
        let _end_extraInitializers = [];
        let _thickness_decorators;
        let _thickness_initializers = [];
        let _thickness_extraInitializers = [];
        let _hitThickness_decorators;
        let _hitThickness_initializers = [];
        let _hitThickness_extraInitializers = [];
        let _color_decorators;
        let _color_initializers = [];
        let _color_extraInitializers = [];
        return class StickyLineModel extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _start_decorators = [core.dataSignal()];
                _end_decorators = [core.dataSignal()];
                _thickness_decorators = [core.signal];
                _hitThickness_decorators = [core.signal];
                _color_decorators = [core.signal];
                __esDecorate(null, null, _start_decorators, { kind: "field", name: "start", static: false, private: false, access: { has: obj => "start" in obj, get: obj => obj.start, set: (obj, value) => { obj.start = value; } }, metadata: _metadata }, _start_initializers, _start_extraInitializers);
                __esDecorate(null, null, _end_decorators, { kind: "field", name: "end", static: false, private: false, access: { has: obj => "end" in obj, get: obj => obj.end, set: (obj, value) => { obj.end = value; } }, metadata: _metadata }, _end_initializers, _end_extraInitializers);
                __esDecorate(null, null, _thickness_decorators, { kind: "field", name: "thickness", static: false, private: false, access: { has: obj => "thickness" in obj, get: obj => obj.thickness, set: (obj, value) => { obj.thickness = value; } }, metadata: _metadata }, _thickness_initializers, _thickness_extraInitializers);
                __esDecorate(null, null, _hitThickness_decorators, { kind: "field", name: "hitThickness", static: false, private: false, access: { has: obj => "hitThickness" in obj, get: obj => obj.hitThickness, set: (obj, value) => { obj.hitThickness = value; } }, metadata: _metadata }, _hitThickness_initializers, _hitThickness_extraInitializers);
                __esDecorate(null, null, _color_decorators, { kind: "field", name: "color", static: false, private: false, access: { has: obj => "color" in obj, get: obj => obj.color, set: (obj, value) => { obj.color = value; } }, metadata: _metadata }, _color_initializers, _color_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            //The line itself. Everything else about it — where its handles are, where the line is drawn,
            //what it holds and where along it — follows from these two.
            start = __runInitializers(this, _start_initializers, { x: 0, y: 0 });
            end = (__runInitializers(this, _start_extraInitializers), __runInitializers(this, _end_initializers, { x: 0, y: 0 }));
            //Not stored: nothing yet lets anyone change them, so there is no value to keep.
            thickness = (__runInitializers(this, _end_extraInitializers), __runInitializers(this, _thickness_initializers, 2));
            hitThickness = (__runInitializers(this, _thickness_extraInitializers), __runInitializers(this, _hitThickness_initializers, 10));
            color = (__runInitializers(this, _hitThickness_extraInitializers), __runInitializers(this, _color_initializers, "black"));
            constructor() {
                super(...arguments);
                __runInitializers(this, _color_extraInitializers);
            }
        };
    })();

    function styleInject(css, ref) {
      if ( ref === void 0 ) ref = {};
      var insertAt = ref.insertAt;

      if (typeof document === 'undefined') { return; }

      var head = document.head || document.getElementsByTagName('head')[0];
      var style = document.createElement('style');
      style.type = 'text/css';

      if (insertAt === 'top') {
        if (head.firstChild) {
          head.insertBefore(style, head.firstChild);
        } else {
          head.appendChild(style);
        }
      } else {
        head.appendChild(style);
      }

      if (style.styleSheet) {
        style.styleSheet.cssText = css;
      } else {
        style.appendChild(document.createTextNode(css));
      }
    }

    var css_248z = ".sticky-line>svg{height:1px;left:0;overflow:visible;pointer-events:none;top:0;touch-action:none;width:1px}.sticky-line>*,.sticky-line>svg{position:absolute}.sticky-line>.handle{border:1px solid #000;border-radius:50%}.sticky-line-handle{background:#fff;box-sizing:border-box;left:0;position:absolute;top:0}";
    styleInject(css_248z);

    /**
     * @internal
     * @description Find whether two objects visually overlap on screen.
     *
     * Each is measured with `gradum(object).getRect()`, so a line, a card and a painted text are asked the
     * same question and answer it in the same space. A rotated or segment-shaped box comes out right, since
     * the rectangle compares its own shape.
     *
     * @param {object} obj1 - First object.
     * @param {object} obj2 - Second object.
     * @return {boolean} Whether they overlap.
     */
    function overlaps(obj1, obj2) {
        if (!obj1 || !obj2)
            return false;
        const r1 = core.gradum(obj1, true).getRect(), r2 = core.gradum(obj2, true).getRect();
        return !!r1 && !!r2 && r1.overlaps(r2);
    }
    /**
     * @internal
     * @description Which of a pool of objects overlap the given one. The object itself never counts.
     * @param {object} object - The object to check against.
     * @param {object[]} pool - What to check.
     * @return {object[]} Those that overlap it.
     */
    function findOverlaps(object, pool) {
        return pool.filter(entry => entry !== object && overlaps(entry, object));
    }

    //How close to its spot on the line an object has to be before it is left alone. Solvers run several times
    //per pointer event, so without it every pass would rewrite a position that is already right.
    const Epsilon = 0.25;
    let StickyLineConstrainer = (() => {
        let _classSuper = core.GradumConstrainer;
        let _instanceExtraInitializers = [];
        let _ensureAlignment_decorators;
        return class StickyLineConstrainer extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _ensureAlignment_decorators = [core.solver()];
                __esDecorate(this, null, _ensureAlignment_decorators, { kind: "method", name: "ensureAlignment", static: false, private: false, access: { has: obj => "ensureAlignment" in obj, get: obj => obj.ensureAlignment }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            constrainerName = (__runInitializers(this, _instanceExtraInitializers), "stickyLine");
            //Derived from the class name this would be `stickyLine` too, now that an empty derivation falls
            //back to the element's name. Said outright anyway, so the two cannot drift apart.
            keyName = "stickyLine";
            /**
             * @description Where each held object sits along the line, as a fraction from the start handle to the
             * end one. Remembered so an object rides the line when the line moves, rather than being re-projected
             * onto whatever part of it ends up nearest.
             */
            positions = new WeakMap();
            /**
             * @description Where the line was when it last placed each held object. While it is still there, an
             * object found away from its spot was moved by something else, such as a pusher.
             */
            placedOn = new WeakMap();
            /**
             * @description The copies standing on the line for the objects being dragged.
             */
            feedforwards = new Map();
            initialize() {
                super.initialize();
                //Holds only the objects on the line. The line itself triggers the solve as well, so that moving it,
                //or one of its handles, carries those objects along.
                this.objectList.list = [];
                this.triggerList.add(this.element);
                //An object the line lets go of keeps nothing of its stay: no spot to return to, and no feedforward.
                this.onObjectListChange.add((object, status) => {
                    if (status === "added")
                        return;
                    this.positions.delete(object);
                    this.placedOn.delete(object);
                    this.dropFeedforward(object);
                });
            }
            ensureAlignment(properties) {
                const { target, eventTarget, eventType, toolName, manager } = properties;
                //Objects are moved by drag events. A plain move also arrives mid-drag, and would snap the dragged object.
                if (eventType === core.GradumEventName.move)
                    return;
                //Only the objects the line holds. The line itself is solved first when it is moved, and is skipped here.
                //An object dragged off the line leaves the list mid-event, but the queue it was already in still
                //carries it. Without this, the pass that follows would snap it straight back.
                if (!target || typeof target !== "object" || !this.objectList.has(target))
                    return;
                //The line's own two points rather than the handles': the handles follow them, and during a drag they
                //follow a frame behind, where a solver runs several times within the one event.
                const start = new core.Point(this.model.start);
                const end = new core.Point(this.model.end);
                const anchor = core.gradum(target, true).getRect({ space: core.Space.scaled })?.origin;
                if (!anchor)
                    return;
                //The object being dragged stays under the pointer, and its feedforward goes on the line instead.
                //Resizing and rotating don't carry an object off the line, so those still act on the object itself.
                //Dragging one selected object drags them all, so each of them counts.
                const selection = manager.contextManager;
                const acted = target === eventTarget || (selection.has(target) && selection.has(eventTarget));
                const dragged = acted && toolName === "select"
                    && (eventType === core.GradumEventName.dragStart || eventType === core.GradumEventName.drag);
                //An object keeps its spot along the line, so that moving the line carries it. Dragging the object is
                //what changes the spot, and the last one is where it lands on release. So does anything else moving
                //it while the line stays put: a pusher shoving it along takes it to a new spot, rather than seeing it
                //snap back, and one shoving it off the line takes it away.
                const lineAt = `${start.x},${start.y},${end.x},${end.y}`;
                const spotOf = (position) => start.add(end.sub(start).mul(position));
                const movedByOther = !dragged && this.placedOn.get(target) === lineAt
                    && this.positions.has(target) && core.Point.dist(anchor, spotOf(this.positions.get(target))) >= Epsilon;
                if (movedByOther && !overlaps(this.element, target)) {
                    this.objectList.remove(target);
                    return;
                }
                if (dragged || movedByOther || !this.positions.has(target))
                    this.positions.set(target, core.closestPointOnSegment(anchor, start, end).positionOnSegment(start, end));
                const position = this.positions.get(target);
                if (typeof position !== "number")
                    return;
                const destination = spotOf(position);
                this.placedOn.set(target, lineAt);
                if (dragged)
                    this.feedforwards.set(target, this.feedforwardOf(target));
                else
                    this.dropFeedforward(target);
                const placed = dragged ? this.feedforwards.get(target) : target;
                //Facing is part of the constraint, so it is put back whether or not the object has drifted.
                this.applyRotation(placed, Math.atan2(end.y - start.y, end.x - start.x));
                const current = core.gradum(placed, true).getRect({ space: core.Space.scaled })?.origin;
                if (current && core.Point.dist(current, destination) < Epsilon)
                    return;
                this.applyPosition(placed, destination);
            }
            /**
             * @description The copy that stands on the line while the object is dragged, beside the object: under the same
             * parent, whether that is an element or something the object is painted in.
             * @param {object} target - The dragged object.
             * @return {object} Its copy.
             * @protected
             */
            feedforwardOf(target) {
                return core.gradum(target).feedforward({ parent: core.gradum(target, true).parent });
            }
            /**
             * @description Take away the copy standing on the line for an object, once it is no longer dragged there.
             * @param {object} target - The object.
             * @protected
             */
            dropFeedforward(target) {
                this.feedforwards.get(target)?.remove?.();
                this.feedforwards.delete(target);
            }
            applyRotation(object, angle) {
                //If the object has no rotation field --> return.
                if (!object || typeof object !== "object" || !("rotation" in object))
                    return false;
                if (object.rotation !== angle)
                    object.rotation = angle;
                return true;
            }
            applyPosition(object, position) {
                //If the object has no position field --> return.
                if (!object || typeof object !== "object" || !("position" in object))
                    return false;
                if (object.position instanceof core.Point)
                    object.position = position;
                else
                    object.position = position.object;
                return true;
            }
        };
    })();

    let StickyLine = (() => {
        let _classSuper = core.GradumElement;
        let _start_decorators;
        let _start_initializers = [];
        let _start_extraInitializers = [];
        let _end_decorators;
        let _end_initializers = [];
        let _end_extraInitializers = [];
        let _startHandle_decorators;
        let _startHandle_initializers = [];
        let _startHandle_extraInitializers = [];
        let _endHandle_decorators;
        let _endHandle_initializers = [];
        let _endHandle_extraInitializers = [];
        return class StickyLine extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _start_decorators = [core.expose("model")];
                _end_decorators = [core.expose("model")];
                _startHandle_decorators = [core.expose("view", false)];
                _endHandle_decorators = [core.expose("view", false)];
                __esDecorate(this, null, _startHandle_decorators, { kind: "accessor", name: "startHandle", static: false, private: false, access: { has: obj => "startHandle" in obj, get: obj => obj.startHandle, set: (obj, value) => { obj.startHandle = value; } }, metadata: _metadata }, _startHandle_initializers, _startHandle_extraInitializers);
                __esDecorate(this, null, _endHandle_decorators, { kind: "accessor", name: "endHandle", static: false, private: false, access: { has: obj => "endHandle" in obj, get: obj => obj.endHandle, set: (obj, value) => { obj.endHandle = value; } }, metadata: _metadata }, _endHandle_initializers, _endHandle_extraInitializers);
                __esDecorate(null, null, _start_decorators, { kind: "field", name: "start", static: false, private: false, access: { has: obj => "start" in obj, get: obj => obj.start, set: (obj, value) => { obj.start = value; } }, metadata: _metadata }, _start_initializers, _start_extraInitializers);
                __esDecorate(null, null, _end_decorators, { kind: "field", name: "end", static: false, private: false, access: { has: obj => "end" in obj, get: obj => obj.end, set: (obj, value) => { obj.end = value; } }, metadata: _metadata }, _end_initializers, _end_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            static defaultProperties = {
                model: StickyLineModel,
                view: StickyLineView,
                constrainers: StickyLineConstrainer,
                origin: new core.Point(500, 300),
            };
            /**
             * The line's two ends, and the only thing it is. The handles are how they are shown and
             * dragged, so they are read from here rather than asked of the view.
             */
            start = __runInitializers(this, _start_initializers, void 0);
            end = (__runInitializers(this, _start_extraInitializers), __runInitializers(this, _end_initializers, void 0));
            #startHandle_accessor_storage = (__runInitializers(this, _end_extraInitializers), __runInitializers(this, _startHandle_initializers, void 0));
            get startHandle() { return this.#startHandle_accessor_storage; }
            set startHandle(value) { this.#startHandle_accessor_storage = value; }
            #endHandle_accessor_storage = (__runInitializers(this, _startHandle_extraInitializers), __runInitializers(this, _endHandle_initializers, void 0));
            get endHandle() { return this.#endHandle_accessor_storage; }
            set endHandle(value) { this.#endHandle_accessor_storage = value; }
            get position() {
                return core.Point.midPoint(this.start, this.end);
            }
            set position(value) {
                this.move(value.sub(this.position));
            }
            initialize() {
                super.initialize();
                core.gradum(this).metadata.set(true, core.MetadataKey.modifiable);
                core.gradum(this).metadata.set(false, core.MetadataKey.selectable);
            }
            move(delta) {
                this.moveEnd("start", delta);
                this.moveEnd("end", delta);
            }
            /**
             * @description Move one end of the line, which is what dragging its handle does.
             *
             * @param {"start" | "end"} end - Which end to move.
             * @param {Point} delta - How far to move it.
             */
            moveEnd(end, delta) {
                this[end] = new core.Point(this[end]).add(delta).object;
            }
            delete() {
                this.remove();
            }
            getBoundingClientRect() {
                return core.GradumRect.fromSegment(new core.Point(this.start), new core.Point(this.end), 10);
            }
            constructor() {
                super(...arguments);
                __runInitializers(this, _endHandle_extraInitializers);
            }
        };
    })();
    core.define(StickyLine, "sticky-line");

    /** @description The name the sticky-lines substrate is registered under. */
    const StickyLinesSubstrateName = "stickyLines";

    /**
     * @template {object} [ElementType=object] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Draws a sticky line by dragging, on any element that has the sticky-lines substrate. An element
     * with a `createStickyLine(start, end)` method makes the line itself (see {@link StickyLineHost}). Otherwise
     * the line is added to it as a child.
     */
    let AddStickyLineTool = (() => {
        let _classSuper = core.GradumTool;
        let _instanceExtraInitializers = [];
        let _dragStart_decorators;
        let _drag_decorators;
        let _dragEnd_decorators;
        return class AddStickyLineTool extends _classSuper {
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
            toolName = (__runInitializers(this, _instanceExtraInitializers), "addStickyLine"); //Define the tool name
            currentStickyLine;
            dragStart(e, target) {
                //Store plain {x, y} objects (.object), per the position field convention.
                const point = e.scaledPosition.object;
                this.currentStickyLine = this.createLine(target, point);
                if (this.currentStickyLine)
                    return core.Propagation.stopPropagation;
            }
            drag(e) {
                if (this.currentStickyLine) {
                    this.currentStickyLine.end = e.scaledPosition.object;
                    return core.Propagation.stopPropagation;
                }
            }
            dragEnd() {
                this.currentStickyLine = undefined;
            }
            /**
             * @description The line to draw on the target, starting and ending at the point, if lines can go there.
             * @param {object} target - The object the drag started on.
             * @param {Coordinate} point - Where it started.
             * @return {StickyLine} The new line, or `undefined` when the target takes no lines.
             * @protected
             */
            createLine(target, point) {
                if (!target)
                    return;
                if ("createStickyLine" in target && typeof target?.createStickyLine === "function")
                    return target.createStickyLine(point, point);
                if (!(target instanceof Element) || !core.gradum(target).getConstrainer(StickyLinesSubstrateName))
                    return;
                return StickyLine.create({ parent: target, data: { start: point, end: point } });
            }
        };
    })();

    /**
     * @template {object} [ElementType=object] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Decides which line holds what: a line picks up whatever it comes to cover, or is dragged or
     * pushed onto it, and lets go of what is dragged or pushed off it. Where a line then puts what it holds is the
     * line's own business.
     *
     * Add it to the element the lines and objects are children of. When they sit deeper, extend it and
     * override {@link StickyLinesSubstrateConstrainer.createObjectList}, and
     * {@link StickyLinesSubstrateConstrainer.canBeHeld} for what a line may pick up.
     */
    let StickyLinesSubstrateConstrainer = (() => {
        let _classSuper = core.GradumConstrainer;
        let _instanceExtraInitializers = [];
        let _refreshStickyLinesLists_decorators;
        return class StickyLinesSubstrateConstrainer extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _refreshStickyLinesLists_decorators = [core.solver()];
                __esDecorate(this, null, _refreshStickyLinesLists_decorators, { kind: "method", name: "refreshStickyLinesLists", static: false, private: false, access: { has: obj => "refreshStickyLinesLists" in obj, get: obj => obj.refreshStickyLinesLists }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            constrainerName = (__runInitializers(this, _instanceExtraInitializers), StickyLinesSubstrateName);
            //The name a lookup uses is the piece's key, derived from the class name — `stickyLinesSubstrate`
            //here. Said outright so the two cannot drift apart as the class is renamed.
            keyName = StickyLinesSubstrateName;
            defaultQueue = [];
            /**
             * @description Whether a line may pick up this entry of the object list, which isn't a line. Override it
             * to leave out containers or decorations listed with the objects.
             * @param {object} entry - The entry.
             * @return {boolean} Whether a line can hold it.
             * @protected
             */
            canBeHeld(entry) {
                //Not what something else places, such as the middles of an object list.
                return core.gradum(entry).metadata?.get(core.MetadataKey.modifiable) !== false;
            }
            refreshStickyLinesLists(properties) {
                const type = properties.eventType;
                //Nothing here moves on a move event: objects and lines alike are moved by the tools, on the drag
                //events. A move only ever arrives mid-drag naming the object already under way without saying so,
                //and acting on it would have the line take hold of the object itself halfway through the gesture.
                if (type === core.GradumEventName.move)
                    return;
                const target = properties.target;
                if (!target || core.gradum(target).isFeedforward)
                    return;
                const lines = [];
                const objects = [];
                for (const entry of this.objectList) {
                    if (core.gradum(entry).isFeedforward)
                        continue;
                    if (entry instanceof StickyLine) {
                        lines.push(entry);
                        continue;
                    }
                    if (this.canBeHeld(entry))
                        objects.push(entry);
                }
                //A line that moves has to be asked the other way around: which objects does it now cover? Asking
                //only which lines cover the object would leave a line sweeping across the canvas picking up nothing.
                //It only ever picks up here, never lets go: what it holds travels with it, so an object leaves a
                //line by being dragged off it — which is the other branch, where the object is the one that moved.
                if (target instanceof StickyLine) {
                    for (const object of findOverlaps(target, objects))
                        this.hold(target, object);
                    return;
                }
                const overlaps = findOverlaps(target, lines);
                for (const line of lines) {
                    if (overlaps.includes(line))
                        this.hold(line, target);
                    else
                        this.release(line, target);
                }
                //A line holds whatever is on it, however it got there: dragged, or pushed there by a pusher. One not
                //dragged is placed straight away, as the line does for what it carries.
                for (const line of lines) {
                    const held = core.gradum(line).getConstrainerObjectList();
                    for (const object of findOverlaps(line, objects)) {
                        if (object === target || held.has(object))
                            continue;
                        this.hold(line, object);
                        core.gradum(line).getConstrainer("stickyLine")?.solve({ eventTarget: object });
                    }
                }
            }
            /**
             * @description Have the line hold the object. The line itself does the placing, and stands a copy
             * on itself while the object is being dragged.
             * @param {object} line - The line doing the holding.
             * @param {object} object - The object it should hold.
             * @protected
             */
            hold(line, object) {
                core.gradum(line).getConstrainerObjectList().add(object);
            }
            /**
             * @description Have the line let go of the object. What it was keeping for it — its spot along the
             * line, and any copy standing there — goes when the list does.
             * @param {object} line - The line letting go.
             * @param {object} object - The object it should let go of.
             * @protected
             */
            release(line, object) {
                core.gradum(line).getConstrainerObjectList().remove(object);
            }
        };
    })();

    exports.AddStickyLineTool = AddStickyLineTool;
    exports.StickyLine = StickyLine;
    exports.StickyLineConstrainer = StickyLineConstrainer;
    exports.StickyLineHandle = StickyLineHandle;
    exports.StickyLineModel = StickyLineModel;
    exports.StickyLineView = StickyLineView;
    exports.StickyLinesSubstrateConstrainer = StickyLinesSubstrateConstrainer;
    exports.StickyLinesSubstrateName = StickyLinesSubstrateName;

    return exports;

})({}, GradumCore);
