var GradumToolglass = (function (exports, core, components) {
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

    //Pressing on a filled slot acts on the object under it, with the slot's tool. A drag stays with the object it began on.
    let ToolglassApplyInteractor = (() => {
        let _classSuper = core.GradumInteractor;
        let _instanceExtraInitializers = [];
        let _interact_decorators;
        return class ToolglassApplyInteractor extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _interact_decorators = [core.listener()];
                __esDecorate(this, null, _interact_decorators, { kind: "method", name: "interact", static: false, private: false, access: { has: obj => "interact" in obj, get: obj => obj.interact }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            keyName = (__runInitializers(this, _instanceExtraInitializers), "apply");
            //On the way down, so that the slot has its target before its tool acts.
            options = { capture: true };
            interact(e) {
                if (e.inputEventName !== core.GradumEventName.clickStart)
                    return;
                const slot = this.element.slots.find(slot => slot.contains(e.target));
                if (!slot?.tool)
                    return;
                //While editing, a slot acts on nothing.
                core.gradum(slot).embedTool(this.element.editing ? undefined
                    : document.elementsFromPoint(e.position.x, e.position.y).find(element => !this.element.contains(element)));
            }
        };
    })();

    //In edit mode, drags a copy of anything that carries a tool. Dropped on a slot, it gives the slot its tool.
    //What a slot holds can be dragged to another one, or out of the toolglass to empty the slot.
    let ToolglassEditInteractor = (() => {
        let _classSuper = core.GradumInteractor;
        let _instanceExtraInitializers = [];
        let _interact_decorators;
        let _dragStart_decorators;
        let _drag_decorators;
        let _dragEnd_decorators;
        return class ToolglassEditInteractor extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _interact_decorators = [core.listener()];
                _dragStart_decorators = [core.listener()];
                _drag_decorators = [core.listener()];
                _dragEnd_decorators = [core.listener()];
                __esDecorate(this, null, _interact_decorators, { kind: "method", name: "interact", static: false, private: false, access: { has: obj => "interact" in obj, get: obj => obj.interact }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _dragStart_decorators, { kind: "method", name: "dragStart", static: false, private: false, access: { has: obj => "dragStart" in obj, get: obj => obj.dragStart }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _drag_decorators, { kind: "method", name: "drag", static: false, private: false, access: { has: obj => "drag" in obj, get: obj => obj.drag }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _dragEnd_decorators, { kind: "method", name: "dragEnd", static: false, private: false, access: { has: obj => "dragEnd" in obj, get: obj => obj.dragEnd }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            keyName = (__runInitializers(this, _instanceExtraInitializers), "edit");
            #target_accessor_storage = document;
            //Caught on the way down, so that neither the current tool nor the one being dragged acts.
            get target() { return this.#target_accessor_storage; }
            set target(value) { this.#target_accessor_storage = value; }
            options = { capture: true };
            dragged;
            //Comes before each input event, for others to react to it.
            interact(e) {
                if (this.dragged || (e.inputEventName === core.GradumEventName.dragStart && this.findElementWithTool(e)))
                    return core.Propagation.stopPropagation;
            }
            //Only a drag it takes is stopped. Caught on the way down, stopping any other would keep it from every tool.
            dragStart(e) {
                this.dragged = this.findElementWithTool(e);
                if (this.dragged)
                    return core.Propagation.stopPropagation;
            }
            drag(e) {
                if (!this.dragged)
                    return;
                core.gradum(this.dragged).feedforward({
                    wrap: true,
                    parent: document.body,
                    classes: "toolglass-preview",
                    centerAnchor: true,
                    position: e.position,
                    cloneOptions: { exclude: ["tools"], deepCloneNodes: true }
                });
                this.highlight(this.element.getSlotAt(e.position));
                return core.Propagation.stopPropagation;
            }
            dragEnd(e) {
                if (!this.dragged)
                    return;
                const from = this.element.slots.find(slot => slot === this.dragged);
                const to = this.element.getSlotAt(e.position);
                if (!from)
                    to?.fill(this.dragged);
                else if (!to)
                    from.clear();
                else if (to !== from)
                    to.take(from);
                this.dragged = undefined;
                this.highlight(undefined);
                return core.Propagation.stopPropagation;
            }
            highlight(slot) {
                this.element.slots.forEach(entry => core.gradum(entry).toggleClass("targeted", entry === slot));
            }
            findElementWithTool(e) {
                if (!this.element.editing)
                    return;
                let node = e.target;
                while (node && !core.gradum(node).isTool(this.manager))
                    node = node.parentElement;
                return node;
            }
        };
    })();

    //Space held shows the toolglass at the cursor until released. Released over the edit button, it stays, to be edited.
    //Space pressed twice pins it, and unpins it. While pinned, a single press brings it to the cursor.
    let ToolglassKeyInteractor = (() => {
        let _classSuper = core.GradumInteractor;
        let _instanceExtraInitializers = [];
        let _keyPressed_decorators;
        let _keyReleased_decorators;
        return class ToolglassKeyInteractor extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _keyPressed_decorators = [core.listener()];
                _keyReleased_decorators = [core.listener()];
                __esDecorate(this, null, _keyPressed_decorators, { kind: "method", name: "keyPressed", static: false, private: false, access: { has: obj => "keyPressed" in obj, get: obj => obj.keyPressed }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _keyReleased_decorators, { kind: "method", name: "keyReleased", static: false, private: false, access: { has: obj => "keyReleased" in obj, get: obj => obj.keyReleased }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            keyName = (__runInitializers(this, _instanceExtraInitializers), "key");
            #target_accessor_storage = document;
            get target() { return this.#target_accessor_storage; }
            set target(value) { this.#target_accessor_storage = value; }
            doublePressDelay = 300;
            lastPress = -Infinity;
            held = false;
            keyPressed(e) {
                if (e.keyPressed !== " " || this.isTyping())
                    return;
                e.preventDefault(); //Space would otherwise scroll the page
                if (e.repeat)
                    return;
                const now = performance.now();
                const isDoublePress = now - this.lastPress < this.doublePressDelay;
                this.lastPress = isDoublePress ? -Infinity : now; //A third press starts over
                if (isDoublePress)
                    this.element.pinned = !this.element.pinned;
                this.held = !isDoublePress && !this.element.pinned;
                const position = e.position ?? new core.Point(window.innerWidth / 2, window.innerHeight / 2);
                if (isDoublePress && !this.element.pinned)
                    this.element.show(false);
                else
                    this.element.show(true, position);
            }
            keyReleased(e) {
                if (e.keyReleased !== " " || !this.held)
                    return;
                this.held = false;
                if (this.element.isOnEditButton(e.position))
                    this.element.editing = true;
                if (!this.element.pinned)
                    this.element.show(false);
            }
            isTyping() {
                const active = document.activeElement;
                return !!active && (active.isContentEditable || active.matches("input, textarea, select"));
            }
        };
    })();

    //Has the tool of an element, or a curried one that keeps the settings the tool had. Shows the element's icon, or
    //else the icon named after the tool, or else the tool's name. Long pressing it in edit mode shows a button that curries
    //its tool.
    let ToolglassSlot = (() => {
        let _classSuper = components.GradumRichElement;
        let _instanceExtraInitializers = [];
        let _longPress_decorators;
        let _clickStart_decorators;
        let _dragStart_decorators;
        return class ToolglassSlot extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _longPress_decorators = [core.listener()];
                _clickStart_decorators = [core.listener({ target: document, options: { capture: true } })];
                _dragStart_decorators = [core.listener({ target: document, options: { capture: true } })];
                __esDecorate(this, null, _longPress_decorators, { kind: "method", name: "longPress", static: false, private: false, access: { has: obj => "longPress" in obj, get: obj => obj.longPress }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _clickStart_decorators, { kind: "method", name: "clickStart", static: false, private: false, access: { has: obj => "clickStart" in obj, get: obj => obj.clickStart }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _dragStart_decorators, { kind: "method", name: "dragStart", static: false, private: false, access: { has: obj => "dragStart" in obj, get: obj => obj.dragStart }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            static defaultProperties = { elementTag: "span" };
            curryButton = __runInitializers(this, _instanceExtraInitializers);
            get tool() {
                return core.gradum(this).tools[0];
            }
            get curried() {
                return !!this.tool?.curryOf;
            }
            fill(source) {
                const toolName = core.gradum(source).getToolName();
                const icon = source.leftIcon ?? source.querySelector(".gradum-icon");
                this.replaceTool(core.gradum(source).tools[0]?.constructor ?? core.GradumTool, toolName);
                this.leftIcon = (icon ? core.gradum(icon).clone() : this.createIcon(toolName));
                this.text = "";
            }
            take(slot) {
                const { tool, leftIcon, text } = slot;
                slot.clear();
                this.replaceTool(tool.constructor, tool.toolName);
                this.leftIcon = leftIcon;
                this.text = text;
            }
            clear() {
                this.replaceTool(undefined);
                this.leftIcon = undefined;
                this.text = "";
            }
            curry() {
                const Tool = this.tool.constructor;
                this.replaceTool(Tool.curry(this.tool.toolSignals));
            }
            setupUIElements() {
                super.setupUIElements();
                this.curryButton = components.GradumButton.create({ text: "Curry", classes: "toolglass-curry" });
            }
            setupUILayout() {
                super.setupUILayout();
                core.gradum(this).addChild(this.curryButton);
            }
            setupUIListeners() {
                super.setupUIListeners();
                core.gradum(this.curryButton).on(core.DefaultEventName.click, () => {
                    this.curry();
                    return core.Propagation.stopPropagation;
                });
            }
            longPress() {
                const toolglass = core.gradum(this).closest("demo-toolglass");
                if (!toolglass?.editing || !this.canCurry())
                    return;
                //Past the slot, seen from the center of the toolglass.
                const { x, y, width, height } = this.getBoundingClientRect();
                const offset = new core.Point(x + width / 2, y + height / 2).sub(toolglass.center).mul(0.9);
                core.gradum(this.curryButton).setStyles({ left: `calc(50% + ${offset.x}px)`, top: `calc(50% + ${offset.y}px)` }, true);
                this.showCurry(true);
                return core.Propagation.stopPropagation;
            }
            //Only a tool with settings has something to keep, and a curried one has kept them already.
            canCurry() {
                return !this.curried && Object.keys(this.tool?.toolSignals ?? {}).length > 0;
            }
            showCurry(value) {
                core.gradum(this.curryButton).toggleClass("shown", value);
            }
            //Pressing anywhere else, or dragging, puts the button away.
            clickStart(e) {
                if (!this.curryButton.contains(e.target))
                    this.showCurry(false);
            }
            dragStart() {
                this.showCurry(false);
            }
            //A tool belongs to the element it was created for, so a slot always gets one of its own.
            replaceTool(Tool, toolName) {
                this.showCurry(false);
                if (this.tool)
                    core.gradum(this).removeTool(this.tool);
                //Clicking a slot doesn't pick its tool up: it is used by acting through it.
                if (Tool)
                    core.gradum(this).addTool(new Tool({ element: this, toolName, customActivation: () => { } }));
                core.gradum(this).toggleClass("filled", !!Tool);
            }
            createIcon(toolName) {
                const icon = components.GradumIcon.create({ icon: toolName, onFailed: () => {
                        //The slot it is in by now, if any.
                        const slot = icon.parentElement;
                        if (!slot)
                            return;
                        slot.leftIcon = undefined;
                        slot.text = core.camelToSentenceCase(toolName);
                    } });
                return icon;
            }
        };
    })();
    core.define(ToolglassSlot, "demo-toolglass-slot");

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

    var css_248z = ".demo-toolglass{-webkit-user-select:none;-moz-user-select:none;user-select:none;z-index:10}.toolglass-slot{align-items:center;background-color:hsla(0,0%,100%,.7);border:1px solid var(--line);border-radius:50%;box-shadow:0 4px 12px rgb(0 0 0/8%);box-sizing:border-box;display:flex;height:56px;justify-content:center;width:56px}.toolglass-slot:not(.filled){border-color:var(--muted);border-style:dashed}.toolglass-slot.targeted,.toolglass-slot:hover{background-color:var(--hover)}.toolglass-slot>.gradum-icon{display:block;height:20px;width:20px}.toolglass-slot svg{fill:var(--muted)}.toolglass-slot>span{font-size:10px;line-height:1.1;padding:4px;text-align:center}.toolglass-slot>span:empty{display:none}.toolglass-preview>demo-handle{background:url(assets/resize.svg) 50%/contain no-repeat;border:none;height:20px;margin:0;opacity:.5;width:20px}.toolglass-preview>demo-handle.rotate-handle{background-image:url(assets/rotate.svg)}.editing .toolglass-slot.filled{cursor:grab}.toolglass-edit{background-color:var(--surface);border:1px solid var(--line);border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.12);box-sizing:border-box;cursor:pointer;height:30px;left:100px;padding:6px;position:absolute;top:0;transform:translate(-50%,-50%);width:30px}.toolglass-edit .gradum-icon{display:block;height:16px;margin:0;width:16px}.toolglass-edit svg{fill:var(--muted);stroke:none}.toolglass-edit:hover{background-color:var(--hover)}.editing>.toolglass-edit{background-color:var(--active)}.toolglass-curry{background-color:var(--surface);border:1px solid var(--line);border-radius:100px;box-shadow:0 2px 6px rgba(0,0,0,.12);box-sizing:border-box;color:var(--text);cursor:pointer;display:none;padding:6px 10px;position:absolute;transform:translate(-50%,-50%);-webkit-user-select:none;-moz-user-select:none;user-select:none;white-space:nowrap}.toolglass-curry>*{font-size:13px;font-weight:500;line-height:1;margin:0}.editing .toolglass-curry.shown{display:block}.toolglass-curry:hover{background-color:var(--active)}.toolglass-preview{opacity:.5;pointer-events:none;z-index:20}.toolglass-preview *{pointer-events:none!important}.toolglass-handle{background-color:var(--surface);border:1px solid var(--muted);border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.12);box-sizing:border-box;cursor:grab;display:none;height:32px;position:absolute;transform:translate(-50%,-50%);width:32px}.pinned>.toolglass-handle{display:block}.toolglass-handle:active{cursor:grabbing}";
    styleInject(css_248z);

    //A ring of slots, each holding a tool that acts on what is under it. Shown while space is held, or pinned on screen,
    //where a handle moves it around. In edit mode, tools are dragged onto its slots.
    let Toolglass = (() => {
        let _classSuper = components.GradumMarkingMenu;
        let _instanceExtraInitializers = [];
        let _set_pinned_decorators;
        let _set_editing_decorators;
        let _updateState_decorators;
        return class Toolglass extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _set_pinned_decorators = [core.signal, core.auto({ initialValue: false })];
                _set_editing_decorators = [core.signal, core.auto({ initialValue: false })];
                _updateState_decorators = [core.effect];
                __esDecorate(this, null, _set_pinned_decorators, { kind: "setter", name: "pinned", static: false, private: false, access: { has: obj => "pinned" in obj, set: (obj, value) => { obj.pinned = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_editing_decorators, { kind: "setter", name: "editing", static: false, private: false, access: { has: obj => "editing" in obj, set: (obj, value) => { obj.editing = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _updateState_decorators, { kind: "method", name: "updateState", static: false, private: false, access: { has: obj => "updateState" in obj, get: obj => obj.updateState }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            static defaultProperties = {
                interactors: [ToolglassKeyInteractor, ToolglassApplyInteractor, ToolglassEditInteractor],
                semiMajor: 44,
                semiMinor: 44,
                angleSkew: 0
            };
            slotCount = (__runInitializers(this, _instanceExtraInitializers), 6);
            set pinned(value) {
                if (!value)
                    this.editing = false;
            }
            get pinned() { return; }
            //Editing takes a toolglass that stays.
            set editing(value) {
                if (value)
                    this.pinned = true;
            }
            get editing() { return; }
            ring;
            handle;
            editButton;
            get slots() {
                return this.entries;
            }
            getSlotAt(position) {
                const element = document.elementFromPoint(position.x, position.y);
                return this.slots.find(slot => slot.contains(element));
            }
            isOnEditButton(position) {
                return !!position && this.editButton.contains(document.elementFromPoint(position.x, position.y));
            }
            setupUIElements() {
                super.setupUIElements();
                this.ring = core.div({ classes: "toolglass-ring" });
                this.handle = core.div({ classes: "toolglass-handle" });
                this.editButton = components.GradumButton.create({ leftIcon: "edit", classes: "toolglass-edit" });
            }
            setupUILayout() {
                super.setupUILayout();
                core.gradum(this).addChild([this.ring, this.handle, this.editButton]);
                this.select.parent = this.ring;
                this.entries = Array.from({ length: this.slotCount }, () => ToolglassSlot.create({ classes: "toolglass-slot" }));
            }
            setupUIListeners() {
                super.setupUIListeners();
                core.gradum(this.handle).on(core.DefaultEventName.drag, (e) => {
                    this.position = this.position.add(e.deltaPosition);
                    return core.Propagation.stopPropagation;
                });
                core.gradum(this.editButton).on(core.DefaultEventName.click, () => {
                    this.editing = !this.editing;
                    return core.Propagation.stopPropagation;
                });
            }
            updateState() {
                core.gradum(this).toggleClass("pinned", this.pinned).toggleClass("editing", this.editing);
                if (!this.editing)
                    this.slots.forEach(slot => slot.showCurry(false));
            }
        };
    })();
    core.define(Toolglass, "demo-toolglass");

    exports.Toolglass = Toolglass;
    exports.ToolglassApplyInteractor = ToolglassApplyInteractor;
    exports.ToolglassEditInteractor = ToolglassEditInteractor;
    exports.ToolglassKeyInteractor = ToolglassKeyInteractor;
    exports.ToolglassSlot = ToolglassSlot;

    return exports;

})({}, GradumCore, GradumComponents);
