var GradumPhysics = (function (exports, core) {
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
     * @description Check if an element is a spacer.
     * @param {object} el - The object to check.
     */
    function isSpacer(el) {
        return hasFlag(el, "isSpacer");
    }
    /**
     * @description Check if an element is a pusher.
     * @param {object} el - The object to check.
     */
    function isPusher(el) {
        return hasFlag(el, "isPusher");
    }
    function toggleIsSpacer(el) {
        setFlag(el, "isSpacer", !isSpacer(el));
    }
    function toggleIsPusher(el) {
        setFlag(el, "isPusher", !isPusher(el));
    }
    /**
     * @internal
     * @description Whether an object carries a flag, wherever it keeps it: its own property first, then
     * its data, then its metadata. The three let a card declare one as a stored property while
     * something painted or brought in from elsewhere carries it as metadata.
     * @param {object} el - The object to ask.
     * @param {PhysicsFlag} flag - Which flag.
     */
    function hasFlag(el, flag) {
        if (!el)
            return false;
        if (flag in el)
            return !!el[flag];
        const model = core.gradum(el).model;
        if (model?.has(flag))
            return !!model.get(flag);
        const metadata = core.gradum(el).metadata;
        //A signal, so that what reads a role, like the badge, hears it change.
        metadata?.makeSignal(flag);
        return !!metadata?.get(flag);
    }
    /**
     * @description Set a flag on an object, putting it back where it was read from.
     * @param {object} el - The object to change.
     * @param {PhysicsFlag} flag - Which flag.
     * @param {boolean} value - What it becomes.
     */
    function setFlag(el, flag, value) {
        if (!el)
            return;
        if (flag in el) {
            el[flag] = value;
            return;
        }
        const model = core.gradum(el).model;
        if (model?.has(flag))
            model.set(value, flag);
        else
            core.gradum(el).metadata?.set(value, flag);
    }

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

    var css_248z = ".physics-badges{display:flex;gap:2px;left:4px;pointer-events:none;position:absolute;top:4px}.physics-badges>*{align-items:center;background:#3b82f6;border-radius:50%;color:#fff;display:flex;font-size:10px;font-weight:700;height:16px;justify-content:center;line-height:1;width:16px}.physics-badges>.spacer{background:#f59e0b}";
    styleInject(css_248z);

    /** @description The key a role badge is attached under. */
    const PhysicsBadgeKey = "physicsBadge";
    /**
     * @template {Element} [ElementType=Element] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Shows in the object's corner that it pushes or spaces, which otherwise looks exactly
     * like any other card.
     *
     * A letter rather than an icon: there is no pusher or spacer in the icon set, and a borrowed one
     * would say less than the initial does.
     *
     * Nothing lists this operator: the physics substrate puts one on everything it holds and takes it
     * off what leaves, so anything that can be given a role can show one.
     */
    let PhysicsBadgeOperator = (() => {
        let _classSuper = core.GradumOperator;
        let _instanceExtraInitializers = [];
        let _updateBadges_decorators;
        return class PhysicsBadgeOperator extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _updateBadges_decorators = [core.effect];
                __esDecorate(this, null, _updateBadges_decorators, { kind: "method", name: "updateBadges", static: false, private: false, access: { has: obj => "updateBadges" in obj, get: obj => obj.updateBadges }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            keyName = (__runInitializers(this, _instanceExtraInitializers), PhysicsBadgeKey);
            badges;
            pusher;
            spacer;
            setupUIElements() {
                super.setupUIElements();
                this.pusher = core.div({ classes: "pusher", text: "P", title: "Pusher: pushes what it meets" });
                this.spacer = core.div({ classes: "spacer", text: "S", title: "Spacer: keeps what it meets away" });
                this.badges = core.div({ classes: "physics-badges" });
            }
            setupUILayout() {
                super.setupUILayout();
                core.gradum(this).addChild(this.badges);
                core.gradum(this.badges).addChild([this.pusher, this.spacer]);
            }
            updateBadges() {
                //Both read before either is shown, and it has to stay that way: `show` ends this run's
                //tracking, so asking for the second role after showing the first leaves this effect never
                //listening for it, and that badge then never appears.
                const pusher = isPusher(this.element);
                const spacer = isSpacer(this.element);
                core.gradum(this.pusher).show(pusher);
                core.gradum(this.spacer).show(spacer);
            }
        };
    })();

    /**
     * @internal
     * @description The shortest push that would separate two elements, by the separating axis theorem: two
     * convex boxes miss each other exactly when some axis exists on which their projections don't overlap, and
     * for rectangles only their four edge normals need testing. Finding no such axis means they intersect, and
     * the axis with the least overlap is the cheapest way out.
     *
     * *Note: replaces the axis-aligned test this used to do, which treated a rotated square as the upright box
     * containing it — so squares collided across a gap at 45°.*
     * @param {object} aObj - The object that would be moved.
     * @param {object} bObj - The object it is being separated from.
     * @return The direction to move `a` in and how far, or `null` when the two do not overlap.
     * @protected
     */
    function mtvAxis(aObj, bObj) {
        const a = boxOf(aObj), b = boxOf(bObj);
        if (!a || !b)
            return null;
        const between = b.center.sub(a.center);
        let best = null;
        for (const axis of [...a.axes, ...b.axes]) {
            const gap = projectedRadius(a, axis) + projectedRadius(b, axis)
                - Math.abs(between.dot(axis));
            //A single axis with no overlap is proof they are apart — nothing more to test.
            if (gap <= 0)
                return null;
            if (best && gap >= best.depth)
                continue;
            //Pointed from b towards a, so it always reads as "the way a moves to get clear".
            best = { normal: between.dot(axis) > 0 ? axis.mul(-1) : axis, depth: gap };
        }
        return best;
    }
    /**
     * @description Find whether object 1 visually overlaps with object 2.
     * @param {object} obj1 - First object.
     * @param {object} obj2 - Second object.
     * @return Whether they overlap.
     * @protected
     */
    //Finds if element a overlaps with b
    /** @internal */
    function overlaps(obj1, obj2) {
        return !!mtvAxis(obj1, obj2);
    }
    /**
     * @internal
     * @description The object as an oriented box: where its center is, how far it reaches along each of its
     * own two axes, and which way those axes point. Rotation is read off `angleRad` when the object reports
     * one — a plain `DOMRect` has no angle, so it comes back axis-aligned.
     * @param {object} obj - The object to measure.
     * @return {OrientedBox} The box, or `undefined` for anything with no area to collide with.
     * @protected
     */
    function boxOf(obj) {
        //In the space of the objects' positions, so that a push measured here moves them by as much.
        const rect = core.gradum(obj, true).getRect({ space: core.Space.scaled });
        if (!rect)
            return undefined;
        //Straight off the rect: it already knows where its centre is for its own anchor, how far it
        //reaches, and which way its axes point once rotated.
        return { center: rect.center, half: rect.half, axes: [rect.xAxis, rect.yAxis] };
    }
    /**
     * @internal
     * @description How far a box reaches from its center along an arbitrary direction. Each of the box's own
     * axes contributes its half-extent scaled by how much of it lies along that direction, which is what makes
     * this work for a rotated box.
     * @param {OrientedBox} box - The box to measure.
     * @param {Point} axis - Unit vector to project onto.
     * @return {number} The reach, in pixels.
     * @protected
     */
    function projectedRadius(box, axis) {
        return box.half.x * Math.abs(box.axes[0].dot(axis))
            + box.half.y * Math.abs(box.axes[1].dot(axis));
    }

    /**
     * @internal @description An object's position as a point, if it has one: a `Point`, or a plain `{x, y}`. */
    function positionOf(object) {
        const position = object.position;
        if (position instanceof core.Point)
            return position;
        if (position && typeof position === "object" && "x" in position && "y" in position)
            return new core.Point(position);
    }
    /**
     * @internal
     * @description Move an object by a delta, keeping its position the kind it was.
     * @returns {boolean} Whether it has a position to move.
     */
    function moveBy(object, delta) {
        const position = positionOf(object);
        if (!position)
            return false;
        const target = object;
        target.position = target.position instanceof core.Point ? position.add(delta) : position.add(delta).object;
        return true;
    }
    /**
     * @internal
     * @description How far the dragged object really moved in each event. A shape need not follow the pointer, as
     * one moving against it, so what it pushes depends on its own movement. It is measured from where the object
     * was after the last event, so that what physics itself moved it by is left out: see {@link shifted}.
     */
    class DragMotion {
        last;
        /**
         * @description How far an object moved in this event. The pointer's movement when nothing is known of it
         * yet: at the start of a drag, or for an object with no position.
         */
        of(object, properties) {
            const pointer = properties.event?.deltaPosition;
            const position = positionOf(object);
            if (!position)
                return pointer;
            const last = this.last;
            //Solvers run several times in one event: it is measured on the first.
            if (last?.object === object && last.event === properties.event)
                return last.delta;
            const known = last?.object === object && properties.eventType !== core.GradumEventName.dragStart;
            const delta = known ? position.sub(last.position) : pointer;
            this.last = { object, event: properties.event, position, delta };
            return delta;
        }
        /** @description Physics moved an object. If it is the dragged one, that isn't the drag moving it. */
        shifted(object, delta) {
            if (this.last?.object === object)
                this.last.position = this.last.position.add(delta);
        }
    }

    /** @description The name the physics substrate is registered under. */
    const PhysicsSubstrateName = "physics";

    /**
     * @template {object} [ElementType=object] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Physics for the objects of the element it is added to: pushers push what they are dragged
     * into, and spacers keep what they meet away. Each object it holds shows its role in a badge.
     *
     * It holds the element's children. For other objects, override `createObjectList`.
     */
    let PhysicsSubstrateConstrainer = (() => {
        let _classSuper = core.GradumConstrainer;
        let _instanceExtraInitializers = [];
        let _spacerSolver_decorators;
        let _pusherSolver_decorators;
        return class PhysicsSubstrateConstrainer extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _spacerSolver_decorators = [core.solver({ priority: 5 })];
                _pusherSolver_decorators = [core.solver({ priority: 10 })];
                __esDecorate(this, null, _spacerSolver_decorators, { kind: "method", name: "spacerSolver", static: false, private: false, access: { has: obj => "spacerSolver" in obj, get: obj => obj.spacerSolver }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _pusherSolver_decorators, { kind: "method", name: "pusherSolver", static: false, private: false, access: { has: obj => "pusherSolver" in obj, get: obj => obj.pusherSolver }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            constrainerName = (__runInitializers(this, _instanceExtraInitializers), PhysicsSubstrateName);
            keyName = PhysicsSubstrateName;
            //Before the other constrainers, so they see where it pushed things in the same event: sticky lines
            //pick up what is pushed onto them.
            priority = 5;
            /** @description Who pushes and who spaces: each object's role, or every object alike. */
            mode = "roles";
            motion = new DragMotion();
            initialize() {
                super.initialize();
                //Only the dragged object, and what it pushes along the way.
                this.defaultQueue = [];
                this.objectList.observeDomLists = true;
                for (const object of this.objectList.array)
                    this.updateBadge(object, "added");
                this.onObjectListChange.add(this.updateBadge);
            }
            detach() {
                this.onObjectListChange.remove(this.updateBadge);
                return super.detach();
            }
            /**
             * @description Whether physics applies to an object: whether it can push, space, be pushed, and show a
             * role. Left out are objects flagged `physicsDisabled`, objects marked not `"modifiable"`, such as the
             * middles of an object list, and feedforward copies. Override it to leave out other things.
             * @param {object} object - The object.
             * @returns {boolean} Whether physics applies to it.
             */
            isPhysical(object) {
                const selector = core.gradum(object);
                return !hasFlag(object, "physicsDisabled") && !selector.isFeedforward
                    && selector.metadata?.get(core.MetadataKey.modifiable) !== false;
            }
            /**
             * @description Which of its objects something belongs to: itself, or the nearest above it that this
             * substrate holds, so a press on a label finds the card it is in.
             * @param {object} el - What was pressed.
             * @returns {object | undefined} The object, or `undefined` if there is none or it isn't physical.
             */
            physicalObjectOf(el) {
                for (let node = el; node; node = core.gradum(node, true).parent) {
                    if (this.objectList?.has(node))
                        return this.isPhysical(node) ? node : undefined;
                }
            }
            /** @description Whether an object pushes what it is dragged into, under the current {@link mode}. */
            pushes(object) {
                return this.mode === "push" || (this.mode === "roles" && isPusher(object));
            }
            /** @description Whether an object keeps what it meets away, under the current {@link mode}. */
            spaces(object) {
                return this.mode === "space" || (this.mode === "roles" && isSpacer(object));
            }
            //Runs first: an object meeting a spacer is bounced back before it pushes anything.
            spacerSolver(properties) {
                this.forEachOverlap(properties, (el, delta, overlap) => {
                    if (!this.spaces(el) && !this.spaces(overlap))
                        return;
                    if (!this.moved(el, this.pushElement(el, overlap, delta, true)))
                        return;
                    //It moved again: what it pushes is worked out anew from here.
                    this.queue.clear();
                });
            }
            pusherSolver(properties) {
                if (!this.pushes(properties.eventTarget))
                    return;
                this.forEachOverlap(properties, (el, delta, overlap) => {
                    //Spacers never budge.
                    if (this.spaces(overlap))
                        return;
                    if (!this.moved(overlap, this.pushElement(el, overlap, delta)))
                        return;
                    //What was pushed pushes in turn.
                    if (!this.queue.has(overlap))
                        this.queue.push(overlap);
                });
            }
            /**
             * @description Call back for each object overlapping the solved one, with how far that one moved: as
             * physics moved it, or, for the dragged object, as the drag did. Nothing is called for an object that
             * didn't move.
             * @param {ConstrainerCallbackProperties} properties - The solving properties.
             * @param {(target: object, delta: Point, overlap: object) => void} callback - Called for each overlap.
             */
            forEachOverlap(properties, callback) {
                const el = properties.target;
                if (!el || typeof el !== "object" || !this.isPhysical(el))
                    return;
                const delta = this.getObjectData(el).movedDelta
                    ?? (el === properties.eventTarget ? this.motion.of(el, properties) : undefined);
                if (!delta)
                    return;
                for (const overlap of this.findOverlaps(el))
                    callback(el, delta, overlap);
            }
            /**
             * @description Separate two overlapping objects by the shortest way out: move `pushed` away from
             * `pusher`, or with `pushBack`, move `pusher` back from `pushed`. A push only happens when the pusher
             * moved towards what it pushes.
             * @param {object} pusher - The object that pushes.
             * @param {object} pushed - The object that is pushed.
             * @param {Point} deltaPosition - How far the pusher moved.
             * @param {boolean} [pushBack=false] - Whether to move the pusher instead.
             * @returns {Point} How far the moved object went, or `undefined` if nothing moved.
             */
            pushElement(pusher, pushed, deltaPosition, pushBack = false) {
                const mtv = pushBack ? mtvAxis(pusher, pushed) : mtvAxis(pushed, pusher);
                if (!mtv || (!pushBack && deltaPosition.dot(mtv.normal) <= 0))
                    return;
                //By the overlap's depth, which is what separates them, whatever the delta.
                const move = mtv.normal.mul(mtv.depth);
                return moveBy(pushBack ? pusher : pushed, move) ? move : undefined;
            }
            /** @description Note that physics moved an object, for the rest of the solve. Returns whether it did. */
            moved(object, delta) {
                if (!delta)
                    return false;
                this.getObjectData(object).movedDelta = delta;
                this.motion.shifted(object, delta);
                return true;
            }
            /**
             * @description The physical objects overlapping a given one.
             * @param {object} obj - The object.
             * @returns {object[]} The objects over it.
             */
            findOverlaps(obj) {
                return Array.from(this.objectList).filter(entry => entry && typeof entry === "object"
                    && entry !== obj && this.isPhysical(entry) && overlaps(entry, obj));
            }
            //Physical DOM objects show their role in a badge while the substrate holds them. Painted ones have no
            //DOM, and show it as they paint.
            updateBadge = (object, status) => {
                if (!(object instanceof Element))
                    return;
                if (status === "removed")
                    core.gradum(object).removeOperator(PhysicsBadgeKey);
                else if (this.isPhysical(object))
                    core.gradum(object).addOperator(PhysicsBadgeOperator);
            };
        };
    })();

    let MakePusherTool = (() => {
        let _classSuper = core.GradumTool;
        let _instanceExtraInitializers = [];
        let _click_decorators;
        return class MakePusherTool extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _click_decorators = [core.behavior()];
                __esDecorate(this, null, _click_decorators, { kind: "method", name: "click", static: false, private: false, access: { has: obj => "click" in obj, get: obj => obj.click }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            toolName = (__runInitializers(this, _instanceExtraInitializers), "makePusher"); //Define tool name
            click(e, target) {
                //The substrate decides what can take a role. Nothing here means the press was on something
                //the canvas does not hold, so let it carry on to whatever is behind.
                const object = core.gradum(target).closestPiece(PhysicsSubstrateConstrainer)?.physicalObjectOf(target);
                if (!object)
                    return;
                toggleIsPusher(object);
                //Answered, or the press would reach the parent and this would undo itself on the way up.
                return core.Propagation.stopPropagation;
            }
        };
    })();

    let MakeSpacerTool = (() => {
        let _classSuper = core.GradumTool;
        let _instanceExtraInitializers = [];
        let _click_decorators;
        return class MakeSpacerTool extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _click_decorators = [core.behavior()];
                __esDecorate(this, null, _click_decorators, { kind: "method", name: "click", static: false, private: false, access: { has: obj => "click" in obj, get: obj => obj.click }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            toolName = (__runInitializers(this, _instanceExtraInitializers), "makeSpacer"); //Define tool name
            click(e, target) {
                //The substrate decides what can take a role. Nothing here means the press was on something
                //the canvas does not hold, so let it carry on to whatever is behind.
                const object = core.gradum(target).closestPiece(PhysicsSubstrateConstrainer)?.physicalObjectOf(target);
                if (!object)
                    return;
                toggleIsSpacer(object);
                //Answered, or the press would reach the parent and this would undo itself on the way up.
                return core.Propagation.stopPropagation;
            }
        };
    })();

    exports.MakePusherTool = MakePusherTool;
    exports.MakeSpacerTool = MakeSpacerTool;
    exports.PhysicsBadgeKey = PhysicsBadgeKey;
    exports.PhysicsBadgeOperator = PhysicsBadgeOperator;
    exports.PhysicsSubstrateConstrainer = PhysicsSubstrateConstrainer;
    exports.PhysicsSubstrateName = PhysicsSubstrateName;
    exports.isPusher = isPusher;
    exports.isSpacer = isSpacer;
    exports.toggleIsPusher = toggleIsPusher;
    exports.toggleIsSpacer = toggleIsSpacer;

    return exports;

})({}, GradumCore);
