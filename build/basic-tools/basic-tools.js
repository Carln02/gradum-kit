/**
 * @typedef {Object} SelectionBoxPlacement
 * @description Where a {@link SelectionBox} sits, and the space it measures its target in:
 * - `"screen"`: in the page's body, over the target as it appears on the screen. It works wherever the target
 *   is, but has to follow it when anything pans or zooms it;
 * - `"beside"`: in the target's own parent, measured in the scaled space (see `GradumEvent.scaledPosition`).
 *   Whatever pans or zooms the parent carries the box along, so this suits a canvas whose objects are placed in
 *   its scaled space;
 * - `"inside"`: in the target itself, covering it. The box takes on the target's own transform and layout, so
 *   it suits targets placed by their container rather than by a position, such as a strip in a timeline. The
 *   target has to be positioned (not `static`) for the box to cover it.
 */

var GradumBasicTools = (function (exports, core) {
    'use strict';

    //Names already set, before the package loaded, are kept.
    core.MetadataKey.resizable ??= "resizable";
    core.MetadataKey.rotatable ??= "rotatable";
    core.MetadataKey.deletable ??= "deletable";
    core.MetadataKey.movable ??= "movable";
    core.MetadataKey.paintable ??= "paintable";
    core.MetadataKey.edgeResizable ??= "edgeResizable";
    core.MetadataKey.preventModification ??= "preventModification";
    core.MetadataKey.selectionBox ??= "selectionBox";

    /**
     * @function isModificationPrevented
     * @description Whether a press began on a part of the object marked `preventModification` (see
     * {@link MetadataKey}), such as a slider in a card or the {@link SelectionBox}, which keeps the tools from changing
     * the object. A press on the element carrying the tool, or inside it, belongs to that tool, so the selection box's
     * grips still resize the object around them.
     * @param {GradumEvent} e - The press, or an event of the gesture it began.
     * @param {object} el - The object the tool is applied to.
     * @param {object} [carrier] - The element carrying the tool in use. A tool gives its `element`.
     * @returns {boolean} Whether the tool should leave the object alone.
     */
    function isModificationPrevented(e, el, carrier) {
        //What the event was dispatched over before reaching the object: the parts of it the press began on.
        const path = e?.dispatchPath ?? [];
        for (const part of path.slice(0, Math.max(path.indexOf(el), 0))) {
            if (part === carrier)
                return false;
            if (core.gradum(part).metadata?.get(core.MetadataKey.preventModification))
                return true;
        }
        return false;
    }
    /**
     * @function hasTrait
     * @description Whether an object allows what a tool does to it, from its metadata: the trait's own key when it is
     * set, such as `deletable`, and otherwise its `modifiable`. So `modifiable` allows every change at once, and each
     * trait can take one back, or grant one to an object that is not modifiable. Read reactively: an effect reading it
     * follows both keys. Keys are named in {@link MetadataKey}.
     *
     * Given the event, it is also `false` when the press began on a part of the object that prevents modification
     * (see {@link isModificationPrevented}).
     * @param {object} el - The object a tool is applied to.
     * @param {string} key - The trait's key, such as `MetadataKey.resizable`.
     * @param {GradumEvent} [e] - The event the tool is applied with.
     * @param {object} [carrier] - The element carrying the tool in use, whose own parts never prevent it.
     * @returns {boolean} Whether the object allows it.
     *
     * @example
     * ```ts
     * gradum(card).metadata.set(true, MetadataKey.modifiable);
     * gradum(card).metadata.set(false, MetadataKey.deletable);
     * hasTrait(card, MetadataKey.resizable); // true
     * hasTrait(card, MetadataKey.deletable); // false
     * ```
     */
    function hasTrait(el, key, e, carrier) {
        if (isModificationPrevented(e, el, carrier))
            return false;
        const metadata = core.gradum(el).metadata;
        if (!metadata)
            return false;
        const trait = metadata.makeSignal(key).value;
        if (trait !== undefined && trait !== null)
            return !!trait;
        return !!metadata.makeSignal(core.MetadataKey.modifiable).value;
    }
    /**
     * @function resizeAxis
     * @description Which way an object can be resized, from its `resizable` (see {@link MetadataKey}): `Axis.horizontal`
     * or `Axis.vertical` for an object that resizes along that axis only, such as a clip in a timeline, `Axis.both` for
     * `true`, and `Axis.none` when it cannot be resized, as {@link hasTrait} answers. The {@link ResizeTool} and the
     * {@link SelectionBox}'s grips both read it. Read reactively.
     * @param {object} el - The object.
     * @param {GradumEvent} [e] - The event a tool is applied with, as {@link hasTrait} takes it.
     * @param {object} [carrier] - The element carrying the tool in use, as {@link hasTrait} takes it.
     * @returns {Axis} The axis the object resizes along.
     *
     * @example
     * ```ts
     * gradum(clip).metadata.set(Axis.horizontal, MetadataKey.resizable);
     * resizeAxis(clip); // Axis.horizontal
     * ```
     */
    function resizeAxis(el, e, carrier) {
        if (!hasTrait(el, core.MetadataKey.resizable, e, carrier))
            return core.Axis.none;
        const trait = core.gradum(el).metadata?.get(core.MetadataKey.resizable);
        return trait === core.Axis.horizontal || trait === core.Axis.vertical || trait === core.Axis.none ? trait : core.Axis.both;
    }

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
     * @template {object} [ElementType=object] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Bucket tool. Paints the color it holds onto any target with a `color` that is `paintable`, or
     * failing that `modifiable` (see {@link hasTrait}). Clicking an element
     * that carries it opens a color picker, which sets that color.
     */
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
            /**
             * @description The color the bucket paints with. Shared by every element carrying the bucket.
             */
            color = __runInitializers(this, _color_initializers, new core.Color());
            /**
             * @description The hidden color input the picker opens from, placed in the element carrying the tool. Its
             * defaults are never prevented, so the picker opens inside a container that prevents them.
             */
            colorInput = __runInitializers(this, _color_extraInitializers);
            /**
             * @description Whether clicking the element that carries the tool opens the color picker. Defaults to true.
             */
            openPickerOnClick = true;
            //Equivalent to gradum(tool).addToolBehavior("click", "bucket", (e, el) => {...});
            click(e, el) {
                if (!BucketTool.isPaintable(el, e, this.element))
                    return core.Propagation.propagate;
                if ("color" in el && el.color instanceof core.Color) {
                    el.color = this.color;
                    return core.Propagation.stopPropagation;
                }
            }
            /**
             * @description Whether the tool may paint an object: its `paintable` if set, and otherwise its `modifiable`
             * (see {@link hasTrait}).
             * @param {object} el - The object the tool is applied to.
             * @param {GradumEvent} [e] - The event the tool is applied with, to leave the object alone when the press began
             * on a part of it that prevents modification.
             * @param {object} [carrier] - The element carrying the tool, whose own parts never prevent it.
             * @returns {boolean} Whether the tool applies.
             */
            static isPaintable(el, e, carrier) {
                return hasTrait(el, core.MetadataKey.paintable, e, carrier);
            }
            //Function that sets up sub-elements. Called on creation.
            setupUIElements() {
                super.setupUIElements();
                this.colorInput = core.input({ type: "color", style: "visibility: hidden; position: absolute" });
                //Only the tool clicks the input, so its default, opening the picker, is always wanted.
                core.gradum(this.colorInput).preventDefaults = false;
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
            /**
             * @description Open the color picker, if {@link openPickerOnClick} allows it.
             */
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
     * @template {object} [ElementType=object] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Delete tool. Clicking a target that is `deletable`, or failing that `modifiable` (see
     * {@link hasTrait}), calls its `delete(position)`. Dragging across one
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
                if (!DeleteTool.isDeletable(el, e, this.element))
                    return core.Propagation.propagate;
                if ("delete" in el && typeof el.delete === "function")
                    el.delete(e.position);
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
            dragStart(e, el) {
                if (!DeleteTool.isDeletable(el, e, this.element))
                    return core.Propagation.propagate;
                if ("startDeleteAt" in el && typeof el.startDeleteAt === "function")
                    el.startDeleteAt(e.position);
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
            //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "delete", (e, el) => {...});
            drag(e, el) {
                if (!DeleteTool.isDeletable(el, e, this.element))
                    return core.Propagation.propagate;
                if ("deleteAt" in el && typeof el.deleteAt === "function")
                    el.deleteAt(e.position);
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
            dragEnd(e, el) {
                if (!DeleteTool.isDeletable(el, e, this.element))
                    return core.Propagation.propagate;
                if ("endDeleteAt" in el && typeof el.endDeleteAt === "function")
                    el.endDeleteAt(e.position);
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
            /**
             * @description Whether the tool may delete an object: its `deletable` if set, and otherwise its `modifiable`
             * (see {@link hasTrait}).
             * @param {object} el - The object the tool is applied to.
             * @param {GradumEvent} [e] - The event the tool is applied with, to leave the object alone when the press began
             * on a part of it that prevents modification.
             * @param {object} [carrier] - The element carrying the tool, whose own parts never prevent it.
             * @returns {boolean} Whether the tool applies.
             */
            static isDeletable(el, e, carrier) {
                return hasTrait(el, core.MetadataKey.deletable, e, carrier);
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

    var css_248z$1 = ".drag-copy{left:0;pointer-events:none;position:fixed;top:0;z-index:1000}";
    styleInject(css_248z$1);

    /**
     * @template {Element} [ElementType=Element] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Something carried by a {@link DragAndDrop} can be dropped on its element, which need not hold
     * anything: a tab, a bin, a back button. What dropping does is up to {@link drop}, the one method to write. By
     * default it takes whatever is carried; {@link accepts} narrows that, and {@link dragOver} and {@link dragLeave} show
     * where it would land.
     *
     * {@link DragAndDropOperator} is the drop target of a container, whose objects can also be picked up, and which puts
     * what is dropped among them.
     *
     * @example
     * ```ts
     * class BinDropTarget extends DropTargetOperator {
     *     public drop(object: Node) {
     *         server.trash((object as ProjectEntry).projectId);
     *     }
     * }
     * GradumButton.create({icon: "trash", operators: BinDropTarget});
     * ```
     */
    class DropTargetOperator extends core.GradumOperator {
        keyName = "dropTarget";
        /**
         * @description Whether it takes an object carried from a container. By default, anything but a container that
         * holds it.
         * @param {Node} object - The object carried.
         * @param {DragAndDropOperator} from - The container it was picked up from.
         */
        accepts(object, from) {
            return !object.contains(this.element);
        }
        /** @description An object it {@link accepts} is carried over it. Called on every move. Nothing by default. */
        dragOver(object, e) { }
        /** @description The object carried over it went elsewhere, or was dropped elsewhere. Nothing by default. */
        dragLeave(object) { }
        /**
         * @description An object it accepts was released over it. Nothing by default. Whatever {@link dragOver} showed is
         * this method's to clear.
         * @param {Node} object - The object dropped.
         * @param {GradumDragEvent} e - The release.
         * @param {DragAndDropOperator} from - The container it was picked up from.
         */
        drop(object, e, from) { }
    }

    /**
     * @description One drag-and-drop gesture, from picking an object up to letting it go. A copy follows the pointer,
     * the drop target under it (see {@link DropTargetOperator}) is told while it would take the object, and gets it when it is let go there. The object
     * stays where it is until then.
     *
     * While a drop target would take it, the object carries {@link pendingClass}, so its own container can hide it
     * and make room for the preview of where it would land.
     *
     * Escape, or {@link cancel}, puts it down without dropping it.
     *
     * Started during a press, it takes the rest of the press from the event manager (see
     * {@link GradumEventManager.claimPress}), so it follows the pointer however the page changes under it: the object
     * can leave the page, as when the list it came from is filled again, and is still dropped where it is let go.
     */
    class DragAndDrop {
        /**
         * @static
         * @readonly
         * @description Fired on every move of every drag and drop, once its target is updated, for things that react to
         * what is carried over them without being a drop target, such as {@link SpringLoadedInteractor}.
         */
        static onMove = new core.Delegate();
        /**
         * @static
         * @readonly
         * @description Fired when a drag and drop is over, dropped or cancelled.
         */
        static onFinish = new core.Delegate();
        /**
         * @static
         * @function elementAt
         * @description The topmost element under a point, in viewport coordinates, seeing through feedforward copies, so
         * the copy under the pointer never hides what it is over.
         * @param {Point} position - The point.
         * @returns {Element} The element, if any.
         */
        static elementAt(position) {
            if (typeof document.elementsFromPoint !== "function")
                return;
            return document.elementsFromPoint(position.x, position.y).find(hit => !core.gradum(hit).isFeedforward);
        }
        /** @description Class on the object while a drop target would take it. */
        pendingClass = "drop-pending";
        object;
        copy;
        from;
        /** @description The drop target that would take the object if it were let go now, if any. */
        target;
        /** @description Whether the gesture is over, dropped or cancelled. Moves and releases after it do nothing. */
        get finished() {
            return this._finished;
        }
        _finished = false;
        //On the window and while capturing, so that Escape puts the object down before anything else hears it, such
        //as a popup that would close too.
        cancelOnEscape = (e) => {
            if (e.key !== "Escape")
                return;
            e.stopPropagation();
            this.cancel();
        };
        //The drag it started from, whose input context the moves followed through the claim are given.
        start;
        last;
        constructor(object, from, e) {
            this.object = object;
            this.from = from;
            this.start = e;
            this.copy = from.createCopy(object, e);
            window.addEventListener("keydown", this.cancelOnEscape, { capture: true });
            this.move(e);
            const manager = e?.eventManager instanceof core.GradumEventManager ? e.eventManager : undefined;
            manager?.claimPress(this, {
                onMove: position => this.move(this.eventAt(position, core.GradumEventName.drag)),
                onRelease: position => this.end(this.eventAt(position, core.GradumEventName.dragEnd)),
                onCancel: () => this.cancel()
            });
        }
        //A drag event at a position, as the manager would have sent the object, for the moves it now hands over itself.
        eventAt(position, eventName) {
            const start = this.start;
            const at = (point) => new core.GradumMap([[0, point]]);
            const event = new core.GradumDragEvent({
                eventName, positions: at(position), previousPositions: at(this.last ?? position),
                origins: start.origins, eventManager: start.eventManager, keys: start.eventManager.currentKeys,
                toolName: start.toolName, clickMode: start.clickMode, inputDevice: start.inputDevice,
                authorizeScaling: start.authorizeScaling, scalePosition: start.scalePosition
            });
            this.last = position;
            return event;
        }
        move(e) {
            if (this._finished)
                return;
            if (this.copy)
                this.copy.position = e.position;
            const under = this.targetAt(e.position);
            const target = under?.accepts(this.object, this.from) ? under : undefined;
            if (target !== this.target)
                this.target?.dragLeave(this.object);
            this.target = target;
            target?.dragOver(this.object, e);
            core.gradum(this.object).toggleClass(this.pendingClass, !!target);
            DragAndDrop.onMove.fire(this, e);
        }
        /**
         * @description The drop target the object would land on at a point, in viewport coordinates: the innermost one
         * under it, a container or not, whether or not it takes the object. Feedforward copies are seen through, so the
         * copy under the pointer never hides what it is over. Override, in a subclass that a container's
         * {@link DragAndDropOperator.startDrag} returns, to find targets some other way.
         * @param {Point} position - The point.
         * @returns {DropTargetOperator} The drop target, if any.
         */
        targetAt(position) {
            const hit = DragAndDrop.elementAt(position);
            return hit && core.gradum(hit).closestPiece(DropTargetOperator);
        }
        /** @description Let go: the drop target under the pointer gets the object, if it takes it. */
        end(e) {
            if (this._finished)
                return;
            this.move(e);
            this.target?.drop(this.object, e, this.from);
            this.finish();
        }
        /**
         * @description Put the object down without dropping it: it stays where it was, the copy goes, and the drop target
         * it was over is told it left. The rest of the gesture then moves and drops nothing. What Escape does.
         */
        cancel() {
            if (this._finished)
                return;
            this.target?.dragLeave(this.object);
            this.finish();
        }
        finish() {
            this._finished = true;
            window.removeEventListener("keydown", this.cancelOnEscape, { capture: true });
            this.copy?.remove();
            this.target = undefined;
            core.gradum(this.object).toggleClass(this.pendingClass, false);
            DragAndDrop.onFinish.fire(this);
        }
    }

    /**
     * @template {Element} [ElementType=Element] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @extends DropTargetOperator
     * @description Lets objects be dragged out of a container and dropped into one. Attach it to the container: its
     * objects can then be carried away with the select tool, and objects carried over it can be dropped in. Something
     * that only takes what is dropped on it, and holds nothing, is a {@link DropTargetOperator}.
     *
     * Which objects it takes is up to {@link accepts}. By default, its own, and those of containers in the same
     * {@link group}, so that nothing has to be said about the objects themselves.
     *
     * Each step is a method to override, in a subclass: whether an object can be picked up ({@link canDrag}), what
     * follows the pointer ({@link createCopy}), what shows while one is carried over ({@link dragOver},
     * {@link dragLeave}), and what dropping does ({@link drop}). A subclass keeps the key `"dragAndDrop"`, so it
     * replaces the one a component has by default.
     */
    class DragAndDropOperator extends DropTargetOperator {
        keyName = "dragAndDrop";
        /** @description How the carried copy is cloned: without the object's tools, so it activates nothing, and
         * with the nodes its fields hold, such as a button's icon, so it looks the same. */
        cloneOptions = { exclude: ["tools"], deepCloneNodes: true };
        //A group assigned before the operator was attached, written onto the container once it is.
        heldGroup;
        /**
         * @description Containers in the same group exchange objects. Without a group, a container only takes back
         * its own objects. Kept on the container as `dragGroup`, so a component can declare it as one of its fields.
         * Assigned before the operator is attached, it is kept, and written onto the container when it initializes.
         */
        get group() {
            return this.element?.dragGroup ?? this.heldGroup;
        }
        set group(value) {
            if (this.element)
                this.element.dragGroup = value;
            else
                this.heldGroup = value;
        }
        initialize() {
            if (this.heldGroup !== undefined) {
                this.element.dragGroup = this.heldGroup;
                this.heldGroup = undefined;
            }
            super.initialize();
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
            if (!super.accepts(object, from))
                return false;
            return from === this || (this.group !== undefined && from.group === this.group);
        }
        /** @description Start carrying one of this container's objects. Override to carry it some other way. */
        startDrag(object, e) {
            return new DragAndDrop(object, this, e);
        }
        /**
         * @description What follows the pointer while one of its objects is carried. By default, a copy of it. The drag
         * removes it once dropped or cancelled, so it should not remove itself when the press ends: the drag ends the
         * press for the rest of the page as it starts.
         */
        createCopy(object, e) {
            return core.gradum(object).feedforward({
                type: "dragAndDropCopy",
                wrap: true,
                parent: document.body,
                translation: e.position,
                centerAnchor: true,
                classes: "drag-copy",
                cloneOptions: this.cloneOptions,
                //The drag takes the press as it starts, which ends it for the rest of the page: a copy that left on the
                //press ending would leave at once. The drag takes it away itself, once dropped or cancelled.
                removeOnPointerRelease: false
            });
        }
        /**
         * @description An object it accepts was released over it. By default, added at the end of its objects.
         * Whatever {@link dragOver} showed is this method's to clear.
         */
        drop(object, e, from) {
            this.dragLeave(object);
            core.gradum(this.container).addChild(object);
        }
    }

    /**
     * @template {Element} [ElementType=Element] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Holding something carried by a {@link DragAndDrop} over the element, for {@link delay}, stands in for
     * pressing it: a tab opens its page, a back button goes back, and the drag goes on, so what is carried can be dropped
     * on the page it opened. Attach it to what should open this way; no component has it by default. The element need not
     * be a container, nor take what is carried.
     *
     * While it waits, the element carries {@link pendingClass}, so the wait can be shown. It presses once per stay: to
     * press again, the carried object leaves and comes back.
     */
    class SpringLoadedInteractor extends core.GradumInteractor {
        keyName = "springLoaded";
        /** @description How long something is held over the element before it is pressed, in milliseconds. Defaults to 700. */
        delay = 700;
        /** @description Class on the element while something is held over it, until it is pressed. */
        pendingClass = "spring-loading";
        timer;
        lastMove;
        //The drag it pressed for, so that staying over it after the press does not press it again.
        pressedFor;
        followMove = (session, e) => {
            if (!this.element.contains(DragAndDrop.elementAt(e.position)))
                return this.reset();
            this.lastMove = e;
            if (this.timer || this.pressedFor === session)
                return;
            core.gradum(this.element).addClass(this.pendingClass);
            this.timer = setTimeout(() => {
                this.timer = undefined;
                core.gradum(this.element).removeClass(this.pendingClass);
                this.pressedFor = session;
                this.press(this.lastMove);
            }, this.delay);
        };
        reset = () => {
            clearTimeout(this.timer);
            this.timer = undefined;
            this.pressedFor = undefined;
            core.gradum(this.element).removeClass(this.pendingClass);
        };
        setupUIListeners() {
            super.setupUIListeners();
            DragAndDrop.onMove.add(this.followMove);
            DragAndDrop.onFinish.add(this.reset);
        }
        /**
         * @description What holding something over the element does once {@link delay} is up. By default, runs the click
         * listeners of the element itself, as a click on it would, under the current tool.
         * @param {GradumDragEvent} e - The last move over the element.
         */
        press(e) {
            const eventName = core.DefaultEventName.click;
            const click = new core.GradumEvent({ eventName, position: e.position, eventManager: e.eventManager });
            core.gradum(this.element).executeAction(eventName, undefined, click, undefined, undefined, e.eventManager);
        }
        detach() {
            DragAndDrop.onMove.remove(this.followMove);
            DragAndDrop.onFinish.remove(this.reset);
            this.reset();
            return super.detach();
        }
    }

    /**
     * @template {object} [ElementType=object] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Repeats what the user does to one selected object on the others, unless one of its
     * {@link canRepeat} checks says no.
     */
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
            /**
             * @description The tools whose clicks change the selection, which are therefore kept to the object clicked:
             * see {@link skipSelectionClicks}. Add the name of a select tool of your own. Defaults to `["select"]`.
             */
            selectionToolNames = ["select"];
            /**
             * @description The check {@link canRepeat} starts with: a press or click with one of the
             * {@link selectionToolNames} changes the selection, so it only concerns the object clicked.
             */
            skipSelectionClicks = (e, toolName) => {
                const type = e.inputEventName;
                return !(this.selectionToolNames.includes(toolName)
                    && (type === core.GradumEventName.clickStart || type === core.GradumEventName.click));
            };
            /**
             * @description Checks run before an action is repeated on the other selected objects. If any returns
             * `false`, the action stays with the object it was made on. Holds {@link skipSelectionClicks} to begin with.
             *
             * @example
             * ```ts
             * const group = gradum(canvas).getInteractor("group") as GroupInteractor;
             * //Deleting stays with the object deleted.
             * group.canRepeat.add((e, toolName) => toolName !== "delete");
             * //Selection clicks are repeated after all.
             * group.canRepeat.remove(group.skipSelectionClicks);
             * ```
             */
            canRepeat = new core.Delegate();
            #target_accessor_storage = document.body;
            get target() { return this.#target_accessor_storage; }
            set target(value) { this.#target_accessor_storage = value; }
            get context() {
                return this.manager.contextManager;
            }
            initialize() {
                super.initialize();
                this.canRepeat.add(this.skipSelectionClicks);
            }
            //Fires right before any input event. The event itself then takes care of the object it landed on.
            interact(e) {
                const type = e.inputEventName;
                const { original, toolName } = this.findAction(e);
                if (!this.context.has(original) || !toolName)
                    return;
                if (!this.canRepeat.every(e, toolName, original))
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
     * @template {object} [ElementType=object] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Resize tool. Applies to any target that is `resizable`, or failing that `modifiable` (see
     * {@link resizeAxis}), and has a `resize(delta, anchor, keepRatio)` method, or else a `size` it can add the
     * drag's movement to. A target `resizable` along one axis only is resized along that axis.
     *
     * A target that needs to know when a drag begins or ends can also have `startResize(position)` and
     * `endResize(position)`. Deltas and positions are in the tool's {@link space}, scaled by default: the space the
     * target's own geometry is in, on a canvas that pans or zooms.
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
            /**
             * @description The point of the target held still while it is resized. Each element carrying the tool has its
             * own.
             */
            anchor = core.Anchor.Center;
            /**
             * @description Which way the tool may change its target, such as only its height for a grip on the top or
             * bottom edge. `Axis.none` keeps it from resizing at all. Defaults to `Axis.both`. Each element carrying the
             * tool has its own.
             */
            axis = core.Axis.both;
            /**
             * @description The space of the deltas and positions handed to the target: `Space.scaled` (the default) or
             * `Space.screen`. See {@link Space}. Each element carrying the tool has its own.
             */
            space = core.Space.scaled;
            /**
             * @description Whether the tool may resize an object: its `resizable` if set, and otherwise its `modifiable`
             * (see {@link resizeAxis}).
             * @param {Node} el - The object the tool is applied to.
             * @param {GradumEvent} [e] - The event the tool is applied with, to leave the object alone when the press began
             * on a part of it that prevents modification, other than the element carrying this tool.
             * @returns {boolean} Whether the tool applies.
             */
            canResize(el, e) {
                return resizeAxis(el, e, this.element) !== core.Axis.none;
            }
            /**
             * @description The change a drag makes to the target's size, kept to the tool's {@link axis} and to the
             * target's own.
             * @param {Point} delta - How far the pointer moved.
             * @param {Axis} [targetAxis=Axis.both] - The way the target can be resized, as {@link resizeAxis} gives it.
             * @returns {Point} The part of it that applies.
             */
            restrict(delta, targetAxis = core.Axis.both) {
                const along = (axis) => (this.axis === core.Axis.both || this.axis === axis)
                    && (targetAxis === core.Axis.both || targetAxis === axis);
                return new core.Point(along(core.Axis.horizontal) ? delta.x : 0, along(core.Axis.vertical) ? delta.y : 0);
            }
            /**
             * @protected
             * @description Where the pointer is, in the tool's {@link space}.
             * @param {GradumEvent} e - The event.
             * @returns {Point} The pointer's position.
             */
            positionOf(e) {
                return this.space === core.Space.screen ? e.position : e.scaledPosition;
            }
            dragStart(e, el) {
                if (!this.canResize(el, e))
                    return core.Propagation.propagate;
                if ("startResize" in el && typeof el.startResize === "function")
                    el.startResize(this.positionOf(e));
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
            //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "resize", (e, el) => {...});
            drag(e, el) {
                try {
                    const axis = resizeAxis(el, e, this.element);
                    if (axis === core.Axis.none)
                        return core.Propagation.propagate;
                    const delta = this.restrict(this.space === core.Space.screen ? e.deltaPosition : e.scaledDeltaPosition, axis);
                    if ("resize" in el && typeof el.resize === "function")
                        el.resize(delta, this.anchor, e.keys.includes("Shift"));
                    else if ("size" in el && typeof el.size === "object")
                        el.size = delta.add(el.size);
                    else
                        return core.Propagation.propagate;
                    return core.Propagation.stopPropagation;
                }
                catch (e) {
                    return core.Propagation.stopPropagation;
                }
            }
            dragEnd(e, el) {
                if (!this.canResize(el, e))
                    return core.Propagation.propagate;
                if ("endResize" in el && typeof el.endResize === "function")
                    el.endResize(this.positionOf(e));
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
        };
    })();

    /**
     * @template {object} [ElementType=object] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Rotate tool. Applies to any target that is `rotatable`, or failing that `modifiable` (see
     * {@link hasTrait}), and has a `rotate(angle, anchor, position)` method, or else a numerical `rotation` it
     * can turn.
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
            /**
             * @description The point of the target held still while it is turned. Each element carrying the tool has its
             * own.
             */
            anchor = core.Anchor.Center;
            /**
             * @description The space of the deltas and positions handed to the target: `Space.scaled` (the default) or
             * `Space.screen`. See {@link Space}. Each element carrying the tool has its own.
             */
            space = core.Space.scaled;
            /**
             * @description Whether the tool may turn an object: its `rotatable` if set, and otherwise its `modifiable`
             * (see {@link hasTrait}).
             * @param {Node} el - The object the tool is applied to.
             * @param {GradumEvent} [e] - The event the tool is applied with, to leave the object alone when the press began
             * on a part of it that prevents modification.
             * @param {object} [carrier] - The element carrying the tool, whose own parts never prevent it.
             * @returns {boolean} Whether the tool applies.
             */
            static isRotatable(el, e, carrier) {
                return hasTrait(el, core.MetadataKey.rotatable, e, carrier);
            }
            dragStart(e, el) {
                if (!RotateTool.isRotatable(el, e, this.element))
                    return core.Propagation.propagate;
                if ("startRotate" in el && typeof el.startRotate === "function")
                    el.startRotate(this.positionOf(e));
                else
                    return core.Propagation.propagate;
                return core.Propagation.stopPropagation;
            }
            //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "rotate", (e, el) => {...});
            drag(e, el, { originalTarget }) {
                try {
                    if (!RotateTool.isRotatable(el, e, this.element))
                        return core.Propagation.propagate;
                    const position = this.positionOf(e);
                    const delta = this.deltaOf(e);
                    const oldPosition = position.sub(delta);
                    if ("rotateBetween" in el && typeof el.rotateBetween === "function")
                        el.rotateBetween(oldPosition, position, this.anchor);
                    //Measured around the object the pointer has hold of, so that a whole selection turns by the same angle.
                    //On the screen, where the pointer is.
                    const rect = core.gradum(originalTarget, true).getRect();
                    const angle = rect?.pointAt(this.anchor).angleBetween(oldPosition, position);
                    //No turn to make: the pointer moved straight towards or away from the pivot.
                    if (rect && !angle)
                        return core.Propagation.stopPropagation;
                    if ("rotate" in el && typeof el.rotate === "function")
                        el.rotate(angle, this.anchor, position);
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
                if (!RotateTool.isRotatable(el, e, this.element))
                    return core.Propagation.propagate;
                if ("endRotate" in el && typeof el.endRotate === "function")
                    el.endRotate(this.positionOf(e));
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
                const pivot = core.gradum(el, true).getRect({ space: core.Space.scaled })?.pointAt(this.anchor);
                if (!pivot)
                    return;
                el.rotation += angle;
                const position = core.Point.from(el.position);
                if (position)
                    el.position = pivot.add(position.sub(pivot).rotate(angle));
            }
            /**
             * @protected
             * @description Where the pointer is, in the tool's {@link space}.
             * @param {GradumEvent} e - The event.
             * @returns {Point} The pointer's position.
             */
            positionOf(e) {
                return this.space === core.Space.screen ? e.position : e.scaledPosition;
            }
            /**
             * @protected
             * @description Where the pointer is, in the tool's {@link space}.
             * @param {GradumDragEvent} e - The event.
             * @returns {Point} The pointer's delta position.
             */
            deltaOf(e) {
                return this.space === core.Space.screen ? e.deltaPosition : e.scaledDeltaPosition;
            }
        };
    })();

    /**
     * @template {object} [ElementType=object] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Select tool. Pressing an object selects it, and dragging moves it, or carries it away when its
     * container lets it go (see {@link DragAndDropOperator}). The traits it reads from its objects' metadata are
     * named in {@link MetadataKey}:
     * - an object is selected if it is `selectable`, or failing that `modifiable` (see {@link hasTrait});
     * - it is moved if it is `movable`, or failing that `modifiable` (see {@link hasTrait}), through the first of
     *   `move(delta)`, `translate(delta)`, `translateBy(delta)` or a `position` it has. The delta is in the {@link space}, scaled by default: the
     *   space the object's own position is in, on a canvas that pans or zooms;
     * - a press that starts on a part of an object marked `preventModification` belongs to that part, and neither
     *   selects nor moves what is around it (see {@link isModificationPrevented}). One that starts in a text field
     *   selects, but does not move;
     * - a click on the only object selected calls its `onReselect(e)`, if it has one, for the object to do whatever
     *   clicking it again means to it: edit it, open it, show more about it...
     */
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
            /**
             * @description The space of the deltas handed to the objects moved: `Space.scaled` (the default) or
             * `Space.screen`. See {@link Space}.
             */
            space = core.Space.scaled;
            /** @description Whether a drag that starts in a text field leaves the object around it still. Defaults to true. */
            textEntryHoldsDrags = true;
            /** @description The drag-and-drop under way, if any. */
            dragSession;
            /** @description Whether the press under way began on the only object selected. */
            pressedTheSelection = false;
            //Pressing an object selects it, or toggles it with shift held. Pressing one that is already selected leaves
            //the others selected, so that they can be dragged together. Pressing the background clears the selection.
            clickStart(e, el) {
                if (isModificationPrevented(e, el, this.element))
                    return core.Propagation.propagate;
                const context = this.manager.contextManager;
                const shift = e.keys.includes("Shift");
                if (SelectTool.isSelectable(el)) {
                    this.pressedTheSelection = !shift && context.size === 1 && context.has(el);
                    if (!shift && !context.has(el))
                        context.set(el);
                    else if (shift && context.has(el))
                        context.remove(el);
                    else if (shift)
                        context.add(el);
                    return core.Propagation.stopPropagation;
                }
                //The canvas rather than the page, so that picking a tool in the toolbar leaves the selection alone.
                if (core.gradum(el).metadata?.get(core.MetadataKey.substrate) && !shift)
                    context.clear();
            }
            //Released without dragging: only the object clicked stays selected, and clicking the only one again reselects it.
            click(e, el) {
                if (isModificationPrevented(e, el, this.element))
                    return core.Propagation.propagate;
                if (e.keys.includes("Shift") || !SelectTool.isSelectable(el))
                    return core.Propagation.propagate;
                this.manager.contextManager.set(el);
                if (this.pressedTheSelection && "onReselect" in el && typeof el.onReselect === "function")
                    el.onReselect(e);
                this.pressedTheSelection = false;
                return core.Propagation.stopPropagation;
            }
            //An object whose container has a drag-and-drop operator letting it go is carried to wherever it is dropped,
            //rather than moved where it is.
            dragStart(e, el) {
                const source = core.gradum(el.parentNode).closestPiece(DragAndDropOperator);
                if (!source?.canDrag(el) || isModificationPrevented(e, el, this.element))
                    return core.Propagation.propagate;
                this.dragSession = source.startDrag(el, e);
                return core.Propagation.stopPropagation;
            }
            dragEnd(e, el) {
                this.pressedTheSelection = false;
                if (this.dragSession?.object !== el || this.dragSession.finished)
                    return core.Propagation.propagate;
                this.dragSession.end(e);
                this.dragSession = undefined;
                return core.Propagation.stopPropagation;
            }
            //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "select", (e, el) => {...});
            drag(e, el) {
                if (this.dragSession?.object === el && !this.dragSession.finished) {
                    this.dragSession.move(e);
                    return core.Propagation.stopPropagation;
                }
                try {
                    if (!this.isMovable(e, el))
                        return core.Propagation.propagate;
                    const delta = this.deltaOf(e);
                    if ("move" in el && typeof el.move === "function")
                        el.move(delta);
                    else if ("translate" in el && typeof el.translate === "function")
                        el.translate(delta);
                    else if ("translateBy" in el && typeof el.translateBy === "function")
                        el.translateBy(delta);
                    else if ("position" in el && typeof el.position === "object")
                        el.position = delta.add(el.position);
                    else
                        return core.Propagation.propagate;
                    return core.Propagation.stopPropagation;
                }
                catch (e) {
                    return core.Propagation.stopPropagation;
                }
            }
            /**
             * @description Whether an object can be selected: its `selectable` if set, and otherwise its `modifiable` (see
             * {@link hasTrait}).
             * @param {Node} el - The object pressed.
             * @param {GradumEvent} [e] - The press, to leave the object alone when it began on a part of it that prevents
             * modification.
             * @param {object} [carrier] - The element carrying the tool, whose own parts never prevent it.
             * @returns {boolean} Whether pressing it selects it.
             */
            static isSelectable(el, e, carrier) {
                return hasTrait(el, core.MetadataKey.selectable, e, carrier);
            }
            /**
             * @description Whether an object can be moved by a drag: it has to be movable (see {@link hasTrait}), and the
             * press must not have begun on a part of it that prevents modification, or, if {@link textEntryHoldsDrags}, in
             * a text field.
             * @param {GradumEvent} e - The drag.
             * @param {Node} el - The object the tool is applied to.
             * @returns {boolean} Whether the drag moves it.
             */
            isMovable(e, el) {
                if (!hasTrait(el, core.MetadataKey.movable, e, this.element))
                    return false;
                if (!this.textEntryHoldsDrags)
                    return true;
                //The parts of the object the drag began on, as the event was dispatched over them.
                const path = e.dispatchPath ?? [];
                return !path.slice(0, Math.max(path.indexOf(el), 0)).some(node => core.isTextEntry(node));
            }
            /**
             * @protected
             * @description The movement of a drag, in the {@link space}.
             * @param {GradumDragEvent} e - The drag.
             * @returns {Point} How far to move the object.
             */
            deltaOf(e) {
                return this.space === core.Space.screen ? e.deltaPosition : e.scaledDeltaPosition;
            }
        };
    })();

    /**
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its view.
     * @template {object} [DataType=object] - The type of its data.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter<any>] - The type of its emitter.
     * @description A grip on a {@link SelectionBox}: placed on one of its corners or edges, it applies the tool it
     * carries to the box's target. It carries its {@link anchor} as a class, such as `anchor-top-left` or
     * `anchor-center-right`, so a stylesheet can address one grip.
     */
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
        let _updateAnchorClass_decorators;
        return class SelectionBoxHandle extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _anchor_decorators = [core.signal];
                _outside_decorators = [core.signal];
                _updateAnchor_decorators = [core.effect];
                _updateAnchorClass_decorators = [core.effect];
                __esDecorate(this, null, _updateAnchor_decorators, { kind: "method", name: "updateAnchor", static: false, private: false, access: { has: obj => "updateAnchor" in obj, get: obj => obj.updateAnchor }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _updateAnchorClass_decorators, { kind: "method", name: "updateAnchorClass", static: false, private: false, access: { has: obj => "updateAnchorClass" in obj, get: obj => obj.updateAnchorClass }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _anchor_decorators, { kind: "field", name: "anchor", static: false, private: false, access: { has: obj => "anchor" in obj, get: obj => obj.anchor, set: (obj, value) => { obj.anchor = value; } }, metadata: _metadata }, _anchor_initializers, _anchor_extraInitializers);
                __esDecorate(null, null, _outside_decorators, { kind: "field", name: "outside", static: false, private: false, access: { has: obj => "outside" in obj, get: obj => obj.outside, set: (obj, value) => { obj.outside = value; } }, metadata: _metadata }, _outside_initializers, _outside_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /** @description Where on the box the handle sits. Also given to the handle as an `anchor-*` class. */
            anchor = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _anchor_initializers, void 0));
            /** @description Whether the handle sits next to its corner, outside the box, rather than centered on it. */
            outside = (__runInitializers(this, _anchor_extraInitializers), __runInitializers(this, _outside_initializers, false));
            updateAnchor() {
                const corner = core.AnchorPoint.enumToPoint(this.anchor);
                const shift = (side) => !this.outside ? -50 : side < 0 ? -100 : 0;
                core.gradum(this).setStyles({
                    left: `${(corner.x + 100) / 2}%`,
                    top: `${(corner.y + 100) / 2}%`,
                    transform: `translate(${shift(corner.x)}%, ${shift(corner.y)}%)`
                });
            }
            //The class naming the anchor, swapped when the anchor changes.
            anchorClass = __runInitializers(this, _outside_extraInitializers);
            updateAnchorClass() {
                const next = this.anchor ? `anchor-${core.camelToKebabCase(this.anchor)}` : undefined;
                if (next === this.anchorClass)
                    return;
                if (this.anchorClass)
                    core.gradum(this).removeClass(this.anchorClass);
                if (next)
                    core.gradum(this).addClass(next);
                this.anchorClass = next;
            }
            retarget(target) {
                core.gradum(this).embedTool(target);
            }
        };
    })();
    core.define(SelectionBoxHandle, "selection-box-handle");

    var css_248z = ".selection-box{box-sizing:border-box;display:none;left:0;pointer-events:none;position:absolute;top:0;z-index:10}body:not(.selecting) :is(.selection-box-handle){display:none}.selection-box-handle.unavailable{display:none}.selection-box-handle{box-sizing:border-box;pointer-events:auto;position:absolute}";
    styleInject(css_248z);

    //Module-level rather than a static: a private static makes TypeScript reduce `Gradum<this>` to `never`.
    const corners = [core.Anchor.TopLeft, core.Anchor.TopRight, core.Anchor.BottomLeft, core.Anchor.BottomRight];
    //Each edge grip, with the one way it resizes.
    const edges = [
        [core.Anchor.TopMiddle, core.Axis.vertical], [core.Anchor.BottomMiddle, core.Axis.vertical],
        [core.Anchor.CenterLeft, core.Axis.horizontal], [core.Anchor.CenterRight, core.Axis.horizontal]
    ];
    /**
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its view.
     * @template {object} [DataType=object] - The type of its data.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter<any>] - The type of its emitter.
     * @description A frame around an object, with grips that resize and rotate it. Point it at an object with
     * {@link retarget}: it places itself according to {@link placement}, and follows the object from then on.
     *
     * It shows only the grips the object supports, read from its metadata as the tools read it (see
     * {@link hasTrait}): the corner resize grips if it is `resizable` every way, the rotate grips if it is
     * `rotatable`, and the edge grips its `edgeResizable` asks for, along the axis it can be resized in (see
     * {@link resizeAxis}). An object resizable along one axis only has that axis's edge grips by default. A grip that does not apply has the class
     * `unavailable`, and is hidden.
     */
    let SelectionBox = (() => {
        let _classSuper = core.GradumElement;
        let _instanceExtraInitializers = [];
        let _target_decorators;
        let _target_initializers = [];
        let _target_extraInitializers = [];
        let _placement_decorators;
        let _placement_initializers = [];
        let _placement_extraInitializers = [];
        let _zIndex_decorators;
        let _zIndex_initializers = [];
        let _zIndex_extraInitializers = [];
        let _updateHandles_decorators;
        let _updatePosition_decorators;
        return class SelectionBox extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _target_decorators = [core.signal];
                _placement_decorators = [core.signal];
                _zIndex_decorators = [core.signal];
                _updateHandles_decorators = [core.effect];
                _updatePosition_decorators = [core.effect];
                __esDecorate(this, null, _updateHandles_decorators, { kind: "method", name: "updateHandles", static: false, private: false, access: { has: obj => "updateHandles" in obj, get: obj => obj.updateHandles }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _updatePosition_decorators, { kind: "method", name: "updatePosition", static: false, private: false, access: { has: obj => "updatePosition" in obj, get: obj => obj.updatePosition }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _target_decorators, { kind: "field", name: "target", static: false, private: false, access: { has: obj => "target" in obj, get: obj => obj.target, set: (obj, value) => { obj.target = value; } }, metadata: _metadata }, _target_initializers, _target_extraInitializers);
                __esDecorate(null, null, _placement_decorators, { kind: "field", name: "placement", static: false, private: false, access: { has: obj => "placement" in obj, get: obj => obj.placement, set: (obj, value) => { obj.placement = value; } }, metadata: _metadata }, _placement_initializers, _placement_extraInitializers);
                __esDecorate(null, null, _zIndex_decorators, { kind: "field", name: "zIndex", static: false, private: false, access: { has: obj => "zIndex" in obj, get: obj => obj.zIndex, set: (obj, value) => { obj.zIndex = value; } }, metadata: _metadata }, _zIndex_initializers, _zIndex_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /** @description The grips that resize the target, one per corner. */
            resizeHandles = (__runInitializers(this, _instanceExtraInitializers), []);
            /** @description The grips that rotate the target, one beside each corner. */
            rotateHandles = [];
            /** @description The grips that resize the target along one axis, one on the middle of each edge. */
            edgeHandles = [];
            /**
             * @description The object the box frames, if any. The box follows the one it is given by {@link retarget}, and
             * stops when it is {@link clear}ed.
             */
            target = __runInitializers(this, _target_initializers, void 0);
            /**
             * @description Where the box sits, and the space it measures its target in: see {@link SelectionBoxPlacement}.
             * Defaults to `"screen"`. Changing it moves a box that has a target.
             */
            placement = (__runInitializers(this, _target_extraInitializers), __runInitializers(this, _placement_initializers, "screen"));
            /**
             * @description The box's z-index, or a function giving it from the target. Without one, the stylesheet's
             * applies, which is 10. Placed `"beside"` its target, the box shares the target's stacking context, so it has
             * to out-rank whatever raises the target, such as being pressed: a function reading the same state keeps it
             * above. A function that reads signals is called again when they change.
             */
            zIndex = (__runInitializers(this, _placement_extraInitializers), __runInitializers(this, _zIndex_initializers, void 0));
            initialize() {
                core.gradum(this).showTransition = core.gradum().makeDisplayTransition("block");
                //A press on the box is for its grips: the other tools leave the selection, and the target, alone.
                core.gradum(this).metadata.set(true, core.MetadataKey.preventModification);
                super.initialize();
            }
            /**
             * @description Stop following the target. The box stays where it is until it is given another.
             */
            clear() {
                this.target = undefined;
            }
            setupUIElements() {
                super.setupUIElements();
                this.rotateHandles = corners.map(anchor => SelectionBoxHandle.create({
                    anchor,
                    outside: true,
                    classes: "rotate-handle",
                    tools: RotateTool
                }));
                this.resizeHandles = corners.map(anchor => this.createResizeGrip(anchor, "resize-handle"));
                this.edgeHandles = edges.map(([anchor, axis]) => this.createResizeGrip(anchor, ["resize-handle", "edge-handle", axis], axis));
            }
            setupUILayout() {
                super.setupUILayout();
                core.gradum(this).addChild([...this.rotateHandles, ...this.resizeHandles, ...this.edgeHandles]);
            }
            createResizeGrip(anchor, classes, axis = core.Axis.both) {
                //Resized about the opposite corner or edge, so the grip follows the pointer.
                const opposite = core.AnchorPoint.pointToEnum(core.AnchorPoint.enumToPoint(anchor).mul(-1));
                return SelectionBoxHandle.create({ anchor, classes, tools: ResizeTool.create({ anchor: opposite, axis }) });
            }
            /**
             * @description Frame another object, or none. The box moves to where {@link placement} puts it for that
             * object, and follows it until the next call or {@link clear}.
             * @param {Node} target - The object to frame. `undefined` hides the box.
             */
            retarget(target) {
                this.target = target;
                core.gradum(this).show(!!target);
                if (!target)
                    return;
                this.handles.forEach(handle => handle.retarget(target));
                //Placed now rather than when the effects next rerun, so the box is in the page as soon as it is retargeted.
                core.initializeEffects(this, "updateHandles");
                core.initializeEffects(this, "updatePosition");
            }
            /** @description All its grips. */
            get handles() {
                return [...this.resizeHandles, ...this.rotateHandles, ...this.edgeHandles];
            }
            //Shows the grips the target supports, and hides the others.
            updateHandles() {
                if (!this.target)
                    return;
                const shown = new Set(this.supportedHandles(this.target));
                this.handles.forEach(handle => core.gradum(handle).toggleClass("unavailable", !shown.has(handle)));
            }
            //Lays the box over the target, where its placement puts it.
            updatePosition() {
                if (!this.target)
                    return;
                const styles = {
                    ...this.measure(this.target, this.placement),
                    zIndex: typeof this.zIndex === "function"
                        ? `${this.zIndex(this.target)}`
                        : this.zIndex === undefined ? "" : `${this.zIndex}`
                };
                //A host that depends on signals moves the box when they change.
                const host = this.hostFor(this.target, this.placement);
                if (host && this.parentNode !== host)
                    core.gradum(host).addChild(this);
                core.gradum(this).setStyles(styles);
            }
            /**
             * @protected
             * @description The grips that apply to a target, from what its metadata says it supports (see
             * {@link MetadataKey}). Read reactively: the grips follow the target's metadata as it changes. Override it
             * to decide from something else, such as the target's own properties.
             * @param {Node} target - The object framed.
             * @returns {SelectionBoxHandle[]} The grips to show. The others are marked `unavailable`.
             */
            supportedHandles(target) {
                const axis = resizeAxis(target);
                //Missing, the edges along the one axis the object resizes in, if there is one.
                const asked = core.gradum(target).metadata?.makeSignal(core.MetadataKey.edgeResizable).value
                    ?? (axis === core.Axis.both ? false : axis);
                const covers = (value, edge) => value === true || value === core.Axis.both || value === edge;
                const handles = [];
                if (axis === core.Axis.both)
                    handles.push(...this.resizeHandles);
                if (hasTrait(target, core.MetadataKey.rotatable))
                    handles.push(...this.rotateHandles);
                handles.push(...this.edgeHandles.filter((_handle, index) => covers(asked, edges[index][1]) && covers(axis, edges[index][1])));
                return handles;
            }
            /**
             * @protected
             * @description The node the box goes in, for a target and a placement. Override it to put the box
             * somewhere else, such as an overlay layer of the application's own. Read reactively: the box moves when a
             * signal read here changes.
             * @param {Node} target - The object framed.
             * @param {SelectionBoxPlacement} placement - The box's {@link placement}.
             * @returns {Node} The node to add the box to, or `undefined` to leave it where it is.
             */
            hostFor(target, placement) {
                if (placement === "inside")
                    return target instanceof Element ? target : undefined;
                if (placement === "beside")
                    return target?.parentNode ?? undefined;
                return document.body;
            }
            /**
             * @protected
             * @description The styles that lay the box over its target, for a placement. Read reactively: the box
             * follows any signal read here, such as the target's position.
             * @param {Node} target - The object framed.
             * @param {SelectionBoxPlacement} placement - The box's {@link placement}.
             * @returns {Record<string, string>} The box's `transform`, `width` and `height`, or `undefined` while the
             * target cannot be measured, which leaves them as they are.
             */
            measure(target, placement) {
                if (placement === "inside")
                    return { transform: "", width: "100%", height: "100%" };
                const rect = core.gradum(target, true).getRect(placement === "beside" ? { space: core.Space.scaled } : undefined);
                if (!rect)
                    return;
                return {
                    transform: `translate(${rect.topLeft.x}px, ${rect.topLeft.y}px) rotate(${rect.angleRad ?? 0}rad)`,
                    width: `${rect.width}px`,
                    height: `${rect.height}px`,
                };
            }
            constructor() {
                super(...arguments);
                __runInitializers(this, _zIndex_extraInitializers);
            }
        };
    })();
    core.define(SelectionBox, "selection-box");

    /**
     * @template {Element} [ElementType=Element] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Shows a {@link SelectionBox} around its element for as long as the element is selected.
     */
    class SelectionBoxOperator extends core.GradumOperator {
        keyName = "selectionBox";
        /**
         * @description The class of box to show, such as a subclass of {@link SelectionBox}. Read when the box is
         * first needed. Any subclass is accepted, whatever its type parameters.
         */
        boxType = SelectionBox;
        /**
         * @description Properties given to the box when it is created, such as its `placement` or `zIndex`.
         */
        boxProperties = {};
        /** @description The box, once the element has been selected. */
        box;
        updateBox = (selected) => {
            //An element that turns its box off is still selected, only without the box.
            if (selected && core.gradum(this.element).metadata?.get(core.MetadataKey.selectionBox) === false)
                selected = false;
            if (selected && !this.box)
                this.box = this.boxType.create({ ...this.boxProperties });
            if (selected)
                this.box.retarget(this.element);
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
    exports.DropTargetOperator = DropTargetOperator;
    exports.GroupInteractor = GroupInteractor;
    exports.ResizeTool = ResizeTool;
    exports.RotateTool = RotateTool;
    exports.SelectTool = SelectTool;
    exports.SelectionBox = SelectionBox;
    exports.SelectionBoxHandle = SelectionBoxHandle;
    exports.SelectionBoxOperator = SelectionBoxOperator;
    exports.SpringLoadedInteractor = SpringLoadedInteractor;
    exports.hasTrait = hasTrait;
    exports.isModificationPrevented = isModificationPrevented;
    exports.resizeAxis = resizeAxis;

    return exports;

})({}, GradumCore);
