var GradumBasicTools = (function (exports, core) {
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

    //Bucket tool
    let BucketTool = (() => {
        let _classSuper = core.GradumTool;
        let _instanceExtraInitializers = [];
        let _color_decorators;
        let _color_initializers = [];
        let _color_extraInitializers = [];
        let _click_decorators;
        let _updateBorderColor_decorators;
        return class BucketTool extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _color_decorators = [core.toolSignal()];
                _click_decorators = [core.behavior()];
                _updateBorderColor_decorators = [core.effect];
                __esDecorate(this, null, _click_decorators, { kind: "method", name: "click", static: false, private: false, access: { has: obj => "click" in obj, get: obj => obj.click }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _updateBorderColor_decorators, { kind: "method", name: "updateBorderColor", static: false, private: false, access: { has: obj => "updateBorderColor" in obj, get: obj => obj.updateBorderColor }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _color_decorators, { kind: "field", name: "color", static: false, private: false, access: { has: obj => "color" in obj, get: obj => obj.color, set: (obj, value) => { obj.color = value; } }, metadata: _metadata }, _color_initializers, _color_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            toolName = (__runInitializers(this, _instanceExtraInitializers), "bucket"); //Define the tool name
            color = __runInitializers(this, _color_initializers, new core.Color()); //Shared by every element carrying the bucket
            colorInput = __runInitializers(this, _color_extraInitializers);
            openPickerOnClick = true;
            //Equivalent to gradum(tool).addToolBehavior("click", "bucket", (e, el) => {...});
            click(e, el) {
                if ("color" in el && el.color instanceof core.Color) {
                    el.color = this.color;
                    return core.Propagation.stopPropagation;
                }
            }
            //Function that sets up sub-elements. Called on creation.
            setupUIElements() {
                super.setupUIElements();
                this.colorInput = core.input({ type: "color", style: "visibility: hidden; position: absolute" });
            }
            //Function that adds the sub-elements to the document. Called on creation.
            setupUILayout() {
                super.setupUILayout();
                core.gradum(this).addChild(this.colorInput);
            }
            //Function that sets up event listeners. Called on creation.
            setupUIListeners() {
                super.setupUIListeners();
                core.gradum(this).on(core.DefaultEventName.click, this.openPicker);
                core.gradum(this.colorInput).on(core.DefaultEventName.input, () => {
                    this.color = core.Color.from(this.colorInput.value);
                });
            }
            openPicker = () => {
                if (this.openPickerOnClick)
                    this.colorInput.click();
            };
            updateBorderColor() {
                core.gradum(this).setStyle("borderColor", this.color.toString());
            }
            //Called when the tool is removed from its element.
            detach() {
                core.gradum(this).removeListener(core.DefaultEventName.click, this.openPicker)
                    .setStyle("borderColor", "", true);
                super.detach();
            }
        };
    })();

    /**
     * @description Delete tool. Clicking a `"modifiable"` target calls its `delete(position)`. Dragging across one
     * calls `startDeleteAt(position)` when the drag begins, `deleteAt(position)` as it moves, and
     * `endDeleteAt(position)` when it ends. A target only needs the methods for the gestures it supports.
     */
    let DeleteTool = (() => {
        let _classSuper = core.GradumTool;
        let _instanceExtraInitializers = [];
        let _click_decorators;
        let _dragStart_decorators;
        let _drag_decorators;
        let _dragEnd_decorators;
        return class DeleteTool extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _click_decorators = [core.behavior()];
                _dragStart_decorators = [core.behavior()];
                _drag_decorators = [core.behavior()];
                _dragEnd_decorators = [core.behavior()];
                __esDecorate(this, null, _click_decorators, { kind: "method", name: "click", static: false, private: false, access: { has: obj => "click" in obj, get: obj => obj.click }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _dragStart_decorators, { kind: "method", name: "dragStart", static: false, private: false, access: { has: obj => "dragStart" in obj, get: obj => obj.dragStart }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _drag_decorators, { kind: "method", name: "drag", static: false, private: false, access: { has: obj => "drag" in obj, get: obj => obj.drag }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _dragEnd_decorators, { kind: "method", name: "dragEnd", static: false, private: false, access: { has: obj => "dragEnd" in obj, get: obj => obj.dragEnd }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            toolName = (__runInitializers(this, _instanceExtraInitializers), "delete"); //Define the tool name
            activeClasses = "deleting"; //Marks the page while this tool is out
            radius = 12;
            click(e, el) {
                if (!core.gradum(el).metadata?.get("modifiable"))
                    return core.Propagation.propagate;
                if ("delete" in el && typeof el.delete === "function")
                    el.delete(e.position);
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
            dragStart(e, el) {
                if (!core.gradum(el).metadata?.get("modifiable"))
                    return core.Propagation.propagate;
                if ("startDeleteAt" in el && typeof el.startDeleteAt === "function")
                    el.startDeleteAt(e.position);
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
            //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "delete", (e, el) => {...});
            drag(e, el) {
                if (!core.gradum(el).metadata?.get("modifiable"))
                    return core.Propagation.propagate;
                if ("deleteAt" in el && typeof el.deleteAt === "function")
                    el.deleteAt(e.position);
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
            dragEnd(e, el) {
                if (!core.gradum(el).metadata?.get("modifiable"))
                    return core.Propagation.propagate;
                if ("endDeleteAt" in el && typeof el.endDeleteAt === "function")
                    el.endDeleteAt(e.position);
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
        };
    })();

    function styleInject(css, ref) {
      if ( ref === void 0 ) ref = {};
      var insertAt = ref.insertAt;

      if (!css || typeof document === 'undefined') { return; }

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

    var css_248z$1 = ".drag-copy{filter:drop-shadow(0 6px 12px rgb(0 0 0/18%));left:0;opacity:.9;pointer-events:none;position:fixed;top:0;z-index:1000}";
    styleInject(css_248z$1);

    /**
     * @description One drag-and-drop gesture, from picking an object up to letting it go. A copy follows the pointer,
     * the container under it is told while it would take the object, and gets it when it is let go there. The object
     * stays where it is until then.
     *
     * While a container would take it, the object carries {@link pendingClass}, so its own container can hide it
     * and make room for the preview of where it would land.
     */
    class DragAndDrop {
        /** @description Class on the object while a container would take it. */
        pendingClass = "drop-pending";
        object;
        copy;
        from;
        /** @description The container that would take the object if it were let go now, if any. */
        target;
        constructor(object, from, e) {
            this.object = object;
            this.from = from;
            this.copy = from.createCopy(object, e);
            this.move(e);
        }
        move(e) {
            if (this.copy)
                this.copy.position = e.position;
            const under = this.from.containerAt(e.position);
            const target = under?.accepts(this.object, this.from) ? under : undefined;
            if (target !== this.target)
                this.target?.dragLeave(this.object);
            this.target = target;
            target?.dragOver(this.object, e);
            core.gradum(this.object).toggleClass(this.pendingClass, !!target);
        }
        /** @description Let go: the container under the pointer gets the object, if it takes it. */
        end(e) {
            this.move(e);
            this.target?.drop(this.object, e, this.from);
            this.copy?.remove();
            this.target = undefined;
            core.gradum(this.object).toggleClass(this.pendingClass, false);
        }
    }

    /**
     * @description Lets objects be dragged out of a container and dropped into one. Attach it to the container: its
     * objects can then be carried away with the select tool, and objects carried over it can be dropped in.
     *
     * Which objects it takes is up to {@link accepts}. By default, its own, and those of containers in the same
     * {@link group}, so that nothing has to be said about the objects themselves.
     *
     * Each step is a method to override, in a subclass: whether an object can be picked up ({@link canDrag}), what
     * follows the pointer ({@link createCopy}), what shows while one is carried over ({@link dragOver},
     * {@link dragLeave}), and what dropping does ({@link drop}). A subclass keeps the key `"dragAndDrop"`, so it
     * replaces the one a component has by default.
     */
    class DragAndDropOperator extends core.GradumOperator {
        keyName = "dragAndDrop";
        /** @description How the carried copy is cloned: without the object's tools, so it activates nothing, and
         * with the nodes its fields hold, such as a button's icon, so it looks the same. */
        cloneOptions = { exclude: ["tools"], deepCloneNodes: true };
        /**
         * @description Containers in the same group exchange objects. Without a group, a container only takes back
         * its own objects. Kept on the container as `dragGroup`, so a component can declare it as one of its fields.
         */
        get group() {
            return this.element.dragGroup;
        }
        set group(value) {
            this.element.dragGroup = value;
        }
        /** @description The node its objects are in, and are dropped into. The element's child handler. */
        get container() {
            return core.gradum(this.element).childHandler ?? this.element;
        }
        /** @description Whether an object can be picked up from this container. By default, any of its objects. */
        canDrag(object) {
            return object.parentNode === this.container;
        }
        /**
         * @description Whether this container takes an object carried from another, or from itself. By default,
         * from itself or from a container in the same {@link group}, and never a container that holds this one.
         * @param {Node} object - The object carried.
         * @param {DragAndDropOperator} from - The container it was picked up from.
         */
        accepts(object, from) {
            if (object.contains(this.element))
                return false;
            return from === this || (this.group !== undefined && from.group === this.group);
        }
        /** @description Start carrying one of this container's objects. Override to carry it some other way. */
        startDrag(object, e) {
            return new DragAndDrop(object, this, e);
        }
        /**
         * @description Where one of its objects would be dropped: the innermost container under a point, in viewport
         * coordinates. Feedforward copies are seen through, so the copy under the pointer never hides what it is over.
         */
        containerAt(position) {
            if (typeof document.elementsFromPoint !== "function")
                return;
            const hit = document.elementsFromPoint(position.x, position.y).find(hit => !core.gradum(hit).isFeedforward);
            return hit && core.gradum(hit).closestPiece(DragAndDropOperator);
        }
        /** @description What follows the pointer while one of its objects is carried. By default, a copy of it. */
        createCopy(object, e) {
            return core.gradum(object).feedforward({
                type: "dragAndDropCopy",
                wrap: true,
                parent: document.body,
                translation: e.position,
                centerAnchor: true,
                classes: "drag-copy",
                cloneOptions: this.cloneOptions
            });
        }
        /** @description An object it {@link accepts} is carried over it. Called on every move. Nothing by default. */
        dragOver(object, e) { }
        /** @description The object carried over it went elsewhere, or was dropped elsewhere. Nothing by default. */
        dragLeave(object) { }
        /**
         * @description An object it accepts was released over it. By default, added at the end of its objects.
         * Whatever {@link dragOver} showed is this method's to clear.
         */
        drop(object, e, from) {
            this.dragLeave(object);
            core.gradum(this.container).addChild(object);
        }
    }

    //Repeats what the user does to one selected object on the others.
    let GroupInteractor = (() => {
        let _classSuper = core.GradumInteractor;
        let _instanceExtraInitializers = [];
        let _interact_decorators;
        return class GroupInteractor extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _interact_decorators = [core.listener()];
                __esDecorate(this, null, _interact_decorators, { kind: "method", name: "interact", static: false, private: false, access: { has: obj => "interact" in obj, get: obj => obj.interact }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            keyName = (__runInitializers(this, _instanceExtraInitializers), "group");
            /**
             * @description Whether an action is repeated on selected objects at other levels than the one acted on (see
             * `GradumContextManager.getLevel`). Turned off, dragging a card leaves a selected clip inside it where it is,
             * rather than carrying it along inside a thing that already moves. Defaults to `false`.
             */
            acrossLevels = false;
            /**
             * @description Whether an action is repeated on selected objects whose level parent (see
             * `GradumContextManager.getLevelParent`) is of another class than that of the one acted on. Turned off,
             * dragging a clip in a card leaves a selected clip in a track where it is. Defaults to `true`.
             */
            acrossParents = true;
            #target_accessor_storage = document.body;
            get target() { return this.#target_accessor_storage; }
            set target(value) { this.#target_accessor_storage = value; }
            get context() {
                return this.manager.contextManager;
            }
            //Fires right before any input event. The event itself then takes care of the object it landed on.
            interact(e) {
                const type = e.inputEventName;
                const { original, toolName } = this.findAction(e);
                if (!this.context.has(original) || !toolName)
                    return;
                //Clicks with the select tool are what changes the selection, so they only concern the object clicked.
                if (toolName === "select" && (type === core.GradumEventName.clickStart || type === core.GradumEventName.click))
                    return;
                const level = this.context.getLevel(original);
                const parentClass = this.parentClassOf(original);
                this.context.apply(object => {
                    if (object === original)
                        return;
                    if (!this.acrossLevels && this.context.getLevel(object) !== level)
                        return;
                    if (!this.acrossParents && this.parentClassOf(object) !== parentClass)
                        return;
                    core.gradum(object).executeAction(type, toolName, e, undefined, original, this.manager);
                });
            }
            //The class of what an object's level counts from, if anything.
            parentClassOf(object) {
                return this.context.getLevelParent(object)?.constructor;
            }
            //The selected object the event acts on, if any, and the tool it does so with. A handle acts on its own object, with its own tool.
            findAction(e) {
                let node = e.target;
                let toolName = e.toolName;
                let embedded;
                while (node) {
                    if (!embedded && (embedded = core.gradum(node).getEmbeddedToolTarget(this.manager))) {
                        toolName = core.gradum(node).getToolName(this.manager);
                        node = embedded;
                    }
                    if (this.context.has(node))
                        return { original: node, toolName };
                    node = node.parentNode;
                }
                return {};
            }
        };
    })();

    /**
     * @description Resize tool. Applies to any `"modifiable"` target that has a `resize(delta, anchor, keepRatio)`
     * method, or else a `size` it can add the drag's movement to.
     *
     * A target that needs to know when a drag begins or ends can also have `startResize(position)` and
     * `endResize(position)`.
     */
    let ResizeTool = (() => {
        let _classSuper = core.GradumTool;
        let _instanceExtraInitializers = [];
        let _dragStart_decorators;
        let _drag_decorators;
        let _dragEnd_decorators;
        return class ResizeTool extends _classSuper {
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
            toolName = (__runInitializers(this, _instanceExtraInitializers), "resize"); //Define the tool name
            activeClasses = "resizing"; //Marks the page while this tool is out
            anchor = core.Anchor.Center;
            dragStart(e, el) {
                if (!core.gradum(el).metadata?.get("modifiable"))
                    return core.Propagation.propagate;
                if ("startResize" in el && typeof el.startResize === "function")
                    el.startResize(e.position);
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
            //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "resize", (e, el) => {...});
            drag(e, el) {
                try {
                    if (!core.gradum(el).metadata?.get("modifiable"))
                        return core.Propagation.propagate;
                    if ("resize" in el && typeof el.resize === "function")
                        el.resize(e.deltaPosition, this.anchor, e.keys.includes("Shift"));
                    else if ("size" in el && typeof el.size === "object")
                        el.size = e.deltaPosition.add(el.size);
                    else
                        return core.Propagation.propagate;
                    return core.Propagation.stopPropagation;
                }
                catch (e) {
                    return core.Propagation.stopPropagation;
                }
            }
            dragEnd(e, el) {
                if (!core.gradum(el).metadata?.get("modifiable"))
                    return core.Propagation.propagate;
                if ("endResize" in el && typeof el.endResize === "function")
                    el.endResize(e.position);
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
        };
    })();

    /**
     * @description Rotate tool. Applies to any `"modifiable"` target that has a `rotate(angle, anchor, position)`
     * method, or else a numerical `rotation` it can turn.
     *
     * The angle, in radians, is measured around the anchor of the object the pointer has hold of. It is
     * `undefined` when that object has no box to measure around, which is why the pointer's `position` is
     * given as well: a target can work its own turn out from it.
     *
     * A target that needs to know when a drag begins or ends can also have `startRotate(position)` and
     * `endRotate(position)`.
     */
    let RotateTool = (() => {
        let _classSuper = core.GradumTool;
        let _instanceExtraInitializers = [];
        let _dragStart_decorators;
        let _drag_decorators;
        let _dragEnd_decorators;
        return class RotateTool extends _classSuper {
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
            toolName = (__runInitializers(this, _instanceExtraInitializers), "rotate"); //Define the tool name
            activeClasses = "rotating"; //Marks the page while this tool is out
            anchor = core.Anchor.Center;
            dragStart(e, el) {
                if (!core.gradum(el).metadata?.get("modifiable"))
                    return core.Propagation.propagate;
                if ("startRotate" in el && typeof el.startRotate === "function")
                    el.startRotate(e.position);
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
            //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "rotate", (e, el) => {...});
            drag(e, el, { originalTarget }) {
                try {
                    if (!core.gradum(el).metadata?.get("modifiable"))
                        return core.Propagation.propagate;
                    //Measured around the object the pointer has hold of, so that a whole selection turns by the same angle.
                    //On the screen, where the pointer is.
                    const rect = core.gradum(originalTarget, true).getRect();
                    const angle = rect?.pointAt(this.anchor).angleBetween(e.position.sub(e.deltaPosition), e.position);
                    //No turn to make: the pointer moved straight towards or away from the pivot.
                    if (rect && !angle)
                        return core.Propagation.stopPropagation;
                    if ("rotate" in el && typeof el.rotate === "function")
                        el.rotate(angle, this.anchor, e.position);
                    else if ("rotation" in el && typeof el.rotation === "number" && angle)
                        this.turn(el, angle);
                    else
                        return core.Propagation.propagate;
                    return core.Propagation.stopPropagation;
                }
                catch (e) {
                    return core.Propagation.stopPropagation;
                }
            }
            dragEnd(e, el) {
                if (!core.gradum(el).metadata?.get("modifiable"))
                    return core.Propagation.propagate;
                if ("endRotate" in el && typeof el.endRotate === "function")
                    el.endRotate(e.position);
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
            /**
             * @description Turn a target that only exposes a `rotation`, working the pivot out from its box. Doing
             * here what a target with its own `rotate` does for itself: turn about the anchor, and carry the target
             * round that point when it is not the one the target is positioned from.
             * @param {object} el - The target to turn.
             * @param {number} angle - The angle to turn it by, in radians.
             * @protected
             */
            turn(el, angle) {
                //In the space of the target's own position, which is what gets written back.
                const pivot = core.gradum(el, true).getRect({ space: "scaled" })?.pointAt(this.anchor);
                if (!pivot)
                    return;
                el.rotation += angle;
                const position = core.Point.from(el.position);
                if (position)
                    el.position = pivot.add(position.sub(pivot).rotate(angle));
            }
        };
    })();

    let SelectionBoxHandle = (() => {
        let _classSuper = core.GradumElement;
        let _instanceExtraInitializers = [];
        let _anchor_decorators;
        let _anchor_initializers = [];
        let _anchor_extraInitializers = [];
        let _outside_decorators;
        let _outside_initializers = [];
        let _outside_extraInitializers = [];
        let _updateAnchor_decorators;
        return class SelectionBoxHandle extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _anchor_decorators = [core.signal];
                _outside_decorators = [core.signal];
                _updateAnchor_decorators = [core.effect];
                __esDecorate(this, null, _updateAnchor_decorators, { kind: "method", name: "updateAnchor", static: false, private: false, access: { has: obj => "updateAnchor" in obj, get: obj => obj.updateAnchor }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _anchor_decorators, { kind: "field", name: "anchor", static: false, private: false, access: { has: obj => "anchor" in obj, get: obj => obj.anchor, set: (obj, value) => { obj.anchor = value; } }, metadata: _metadata }, _anchor_initializers, _anchor_extraInitializers);
                __esDecorate(null, null, _outside_decorators, { kind: "field", name: "outside", static: false, private: false, access: { has: obj => "outside" in obj, get: obj => obj.outside, set: (obj, value) => { obj.outside = value; } }, metadata: _metadata }, _outside_initializers, _outside_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            anchor = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _anchor_initializers, void 0));
            outside = (__runInitializers(this, _anchor_extraInitializers), __runInitializers(this, _outside_initializers, false)); //Next to the corner, out of the box, rather than centered on it
            updateAnchor() {
                const corner = core.AnchorPoint.enumToPoint(this.anchor);
                const shift = (side) => !this.outside ? -50 : side < 0 ? -100 : 0;
                core.gradum(this).setStyles({
                    left: `${(corner.x + 100) / 2}%`,
                    top: `${(corner.y + 100) / 2}%`,
                    transform: `translate(${shift(corner.x)}%, ${shift(corner.y)}%)`
                });
            }
            retarget(target) {
                core.gradum(this).embedTool(target);
            }
            constructor() {
                super(...arguments);
                __runInitializers(this, _outside_extraInitializers);
            }
        };
    })();
    core.define(SelectionBoxHandle, "selection-box-handle");

    var css_248z = "selection-box{border:1px dashed #3b82f6;box-sizing:border-box;display:none;left:0;pointer-events:none;position:absolute;top:0;z-index:10}body:not(.selecting) :is(selection-box-handle){display:none}selection-box-handle.rotate-handle{box-sizing:border-box;cursor:grab;height:24px;pointer-events:auto;position:absolute;width:24px}selection-box-handle.rotate-handle:active{cursor:grabbing}selection-box-handle.resize-handle{background-color:#fff;border:1px solid #3b82f6;border-radius:2px;box-sizing:border-box;cursor:pointer;height:10px;pointer-events:auto;position:absolute;width:10px}";
    styleInject(css_248z);

    //Module-level rather than a static: a private static makes TypeScript reduce `Gradum<this>` to `never`.
    const corners = [core.Anchor.TopLeft, core.Anchor.TopRight, core.Anchor.BottomLeft, core.Anchor.BottomRight];
    class SelectionBox extends core.GradumElement {
        resizeHandles = [];
        rotateHandles = [];
        /** @description The object the box frames, if any. */
        target;
        stopTracking;
        initialize() {
            core.gradum(this).showTransition = core.gradum().makeDisplayTransition("block");
            super.initialize();
        }
        clear() {
            this.stopTracking?.();
            this.stopTracking = undefined;
        }
        setupUIElements() {
            super.setupUIElements();
            this.rotateHandles = corners.map(anchor => SelectionBoxHandle.create({ anchor, outside: true, classes: "rotate-handle", tools: RotateTool }));
            this.resizeHandles = corners.map(anchor => SelectionBoxHandle.create({ anchor, classes: "resize-handle", tools: ResizeTool }));
        }
        setupUILayout() {
            super.setupUILayout();
            core.gradum(this).addChild([...this.rotateHandles, ...this.resizeHandles]);
        }
        retarget(target) {
            this.clear();
            this.target = target;
            core.gradum(this).show(!!target);
            if (!target)
                return;
            this.resizeHandles.forEach(handle => handle.retarget(target));
            this.rotateHandles.forEach(handle => handle.retarget(target));
            this.stopTracking = core.effect(() => {
                //On the screen: the box sits in the body, whatever pans or zooms the target.
                const rect = core.gradum(target, true).getRect();
                if (!rect)
                    return;
                core.gradum(this).setStyles({
                    transform: `translate(${rect.topLeft.x}px, ${rect.topLeft.y}px) rotate(${rect.angleRad ?? 0}rad)`,
                    width: `${rect.width}px`,
                    height: `${rect.height}px`,
                });
            });
        }
    }
    core.define(SelectionBox, "selection-box");

    //Select tool
    let SelectTool = (() => {
        let _classSuper = core.GradumTool;
        let _instanceExtraInitializers = [];
        let _clickStart_decorators;
        let _click_decorators;
        let _dragStart_decorators;
        let _dragEnd_decorators;
        let _drag_decorators;
        return class SelectTool extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _clickStart_decorators = [core.behavior()];
                _click_decorators = [core.behavior()];
                _dragStart_decorators = [core.behavior()];
                _dragEnd_decorators = [core.behavior()];
                _drag_decorators = [core.behavior()];
                __esDecorate(this, null, _clickStart_decorators, { kind: "method", name: "clickStart", static: false, private: false, access: { has: obj => "clickStart" in obj, get: obj => obj.clickStart }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _click_decorators, { kind: "method", name: "click", static: false, private: false, access: { has: obj => "click" in obj, get: obj => obj.click }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _dragStart_decorators, { kind: "method", name: "dragStart", static: false, private: false, access: { has: obj => "dragStart" in obj, get: obj => obj.dragStart }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _dragEnd_decorators, { kind: "method", name: "dragEnd", static: false, private: false, access: { has: obj => "dragEnd" in obj, get: obj => obj.dragEnd }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _drag_decorators, { kind: "method", name: "drag", static: false, private: false, access: { has: obj => "drag" in obj, get: obj => obj.drag }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            toolName = (__runInitializers(this, _instanceExtraInitializers), "select"); //Define the tool name
            activeClasses = "selecting"; //Marks the page while this tool is out, which is when the handles show
            /** @description The drag-and-drop under way, if any. */
            dragSession;
            //Pressing an object selects it, or toggles it with shift held. Pressing one that is already selected leaves
            //the others selected, so that they can be dragged together. Pressing the background clears the selection.
            clickStart(e, el) {
                if (this.isOnSelectionBox(e))
                    return core.Propagation.propagate;
                const context = this.manager.contextManager;
                const shift = e.keys.includes("Shift");
                if (this.isSelectable(el)) {
                    if (!shift)
                        context.has(el) || context.set(el);
                    else if (context.has(el))
                        context.remove(el);
                    else
                        context.add(el);
                    return core.Propagation.stopPropagation;
                }
                //The canvas rather than the page, so that picking a tool in the toolbar leaves the selection alone.
                if (core.gradum(el).metadata?.get("substrate") && !shift)
                    context.clear();
            }
            //Released without dragging: only the object clicked stays selected.
            click(e, el) {
                if (this.isOnSelectionBox(e) || e.keys.includes("Shift") || !this.isSelectable(el))
                    return core.Propagation.propagate;
                this.manager.contextManager.set(el);
                return core.Propagation.stopPropagation;
            }
            isSelectable(el) {
                const metadata = core.gradum(el).metadata;
                return !!metadata?.get("modifiable") && metadata.get("selectionBox") !== false;
            }
            isOnSelectionBox(e) {
                return !!core.gradum(e.target).closest(SelectionBox);
            }
            //An object whose container has a drag-and-drop operator letting it go is carried to wherever it is dropped,
            //rather than moved where it is.
            dragStart(e, el) {
                const source = core.gradum(el.parentNode).closestPiece(DragAndDropOperator);
                if (!source?.canDrag(el))
                    return core.Propagation.propagate;
                this.dragSession = source.startDrag(el, e);
                return core.Propagation.stopPropagation;
            }
            dragEnd(e, el) {
                if (this.dragSession?.object !== el)
                    return core.Propagation.propagate;
                this.dragSession.end(e);
                this.dragSession = undefined;
                return core.Propagation.stopPropagation;
            }
            //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "select", (e, el) => {...});
            drag(e, el) {
                if (this.dragSession?.object === el) {
                    this.dragSession.move(e);
                    return core.Propagation.stopPropagation;
                }
                try {
                    if (!core.gradum(el).metadata?.get("modifiable"))
                        return core.Propagation.propagate;
                    if ("move" in el && typeof el.move === "function")
                        el.move(e.deltaPosition);
                    else if ("translate" in el && typeof el.translate === "function")
                        el.translate(e.deltaPosition);
                    else if ("position" in el && typeof el.position === "object")
                        el.position = e.deltaPosition.add(el.position);
                    else
                        return core.Propagation.propagate;
                    return core.Propagation.stopPropagation;
                }
                catch (e) {
                    return core.Propagation.stopPropagation;
                }
            }
        };
    })();

    //Shows a selection box over the element for as long as it is selected.
    class SelectionBoxOperator extends core.GradumOperator {
        keyName = "selectionBox";
        box;
        updateBox = (selected) => {
            if (selected && !this.box)
                this.box = SelectionBox.create();
            if (selected) {
                this.box.retarget(this.element);
                core.gradum(document.body).addChild(this.box);
            }
            else {
                this.box?.clear();
                this.box?.remove();
            }
        };
        setupChangedCallbacks() {
            super.setupChangedCallbacks();
            core.gradum(this.element).onSelected.add(this.updateBox);
        }
        detach() {
            core.gradum(this.element).onSelected.remove(this.updateBox);
            this.updateBox(false);
            return super.detach();
        }
    }

    exports.BucketTool = BucketTool;
    exports.DeleteTool = DeleteTool;
    exports.DragAndDrop = DragAndDrop;
    exports.DragAndDropOperator = DragAndDropOperator;
    exports.GroupInteractor = GroupInteractor;
    exports.ResizeTool = ResizeTool;
    exports.RotateTool = RotateTool;
    exports.SelectTool = SelectTool;
    exports.SelectionBox = SelectionBox;
    exports.SelectionBoxHandle = SelectionBoxHandle;
    exports.SelectionBoxOperator = SelectionBoxOperator;

    return exports;

})({}, GradumCore);
