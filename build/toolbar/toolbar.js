var GradumToolbar = (function (exports, core, basicTools) {
    'use strict';

    /**
     * @internal
     * @description How many lines items take when they wrap like text: each line holds as many as fit in `extent`.
     * @param {number[]} sizes - The items' lengths along the line, margins included.
     * @param {number} extent - The length available for a line.
     * @param {number} gap - The space between two items of a line.
     */
    function countLines(sizes, extent, gap) {
        let lines = 1, used = 0;
        for (const size of sizes) {
            if (used === 0)
                used = size;
            else if (used + gap + size <= extent)
                used += gap + size;
            else {
                lines++;
                used = size;
            }
        }
        return lines;
    }
    /**
     * @internal
     * @description The shortest line length that wraps the items in at most `lines` lines, rounded up to a pixel.
     * @param {number[]} sizes - The items' lengths along the line, margins included.
     * @param {number} lines - The most lines wanted.
     * @param {number} gap - The space between two items of a line.
     */
    function extentForLines(sizes, lines, gap) {
        if (!sizes.length)
            return 0;
        let low = Math.ceil(Math.max(...sizes));
        let high = Math.ceil(sizes.reduce((sum, size) => sum + size, 0) + gap * (sizes.length - 1));
        while (low < high) {
            const middle = Math.floor((low + high) / 2);
            if (countLines(sizes, middle, gap) <= lines)
                high = middle;
            else
                low = middle + 1;
        }
        return low;
    }
    /**
     * @internal
     * @description How many lines of a given thickness fit across a length.
     * @returns {number} At least 1.
     */
    function linesThatFit(available, lineThickness, gap) {
        if (lineThickness <= 0)
            return 1;
        return Math.max(1, Math.floor((available + gap) / (lineThickness + gap)));
    }
    /**
     * @internal
     * @description Where an item dropped at a point would go among items laid out in wrapping lines.
     * @param {LayoutBox[]} boxes - The items' boxes, in their order.
     * @param {Point} point - The point, in the same coordinates.
     * @param {ToolbarOrientation} orientation - Whether lines run across (`horizontal`) or down (`vertical`).
     * @returns {number} The index the item would take, from 0 to `boxes.length`.
     */
    function insertionIndex(boxes, point, orientation) {
        if (!boxes.length)
            return 0;
        const vertical = orientation === "vertical";
        const mainStart = (box) => vertical ? box.top : box.left;
        const mainSize = (box) => vertical ? box.height : box.width;
        const crossStart = (box) => vertical ? box.left : box.top;
        const crossSize = (box) => vertical ? box.width : box.height;
        const [pointMain, pointCross] = vertical ? [point.y, point.x] : [point.x, point.y];
        //A line ends where the next item starts back before the previous one.
        const lines = [];
        boxes.forEach((box, index) => {
            const line = lines[lines.length - 1];
            if (line && mainStart(box) > mainStart(boxes[line[line.length - 1]]))
                line.push(index);
            else
                lines.push([index]);
        });
        //The line across from the point, or the nearest one.
        const span = (line) => {
            const start = Math.min(...line.map(index => crossStart(boxes[index])));
            const end = Math.max(...line.map(index => crossStart(boxes[index]) + crossSize(boxes[index])));
            return pointCross < start ? start - pointCross : pointCross > end ? pointCross - end : 0;
        };
        const line = lines.reduce((best, next) => span(next) < span(best) ? next : best);
        const before = line.find(index => pointMain < mainStart(boxes[index]) + mainSize(boxes[index]) / 2);
        return before ?? line[line.length - 1] + 1;
    }

    /**
     * @template {Toolbar} [ElementType=Toolbar] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Lets a toolbar's tools be dragged into a new order, or into another toolbar of the same
     * {@link Toolbar.dragGroup}. While a tool is carried over it, a faded copy shows where it would land.
     */
    class ToolbarDragAndDropOperator extends basicTools.DragAndDropOperator {
        /** @description Where the carried tool would land, or -1 when none is carried over the toolbar. */
        dropIndex = -1;
        /** @description The faded copy showing where it would land. */
        preview;
        /** @description The class the preview carries. */
        previewClass = "toolbar-drop-preview";
        get container() {
            return this.element.track;
        }
        canDrag(object) {
            return this.element.reorderable && super.canDrag(object);
        }
        accepts(object, from) {
            return this.element.reorderable && object instanceof HTMLElement && super.accepts(object, from);
        }
        dragOver(object, e) {
            const others = this.element.entries.filter(entry => entry !== object);
            //Measured without the preview: where it sits pushes tools across lines, and measuring with it would
            //move the drop each time the preview moves, back and forth around a wrap.
            this.preview?.remove();
            const boxes = others.map(entry => entry.getBoundingClientRect());
            this.dropIndex = insertionIndex(boxes, e.position, this.element.orientation);
            this.showPreview(object, others[this.dropIndex]);
        }
        dragLeave() {
            this.preview?.remove();
            this.preview = undefined;
            this.dropIndex = -1;
        }
        drop(object) {
            const index = this.dropIndex;
            this.dragLeave();
            if (index >= 0)
                this.element.addTool(object, index);
        }
        detach() {
            this.dragLeave();
            return super.detach();
        }
        /** @description Put the preview before a tool, or at the end. */
        showPreview(object, before) {
            this.preview ??= this.createPreview(object);
            if (!this.preview)
                return;
            const reference = before ?? null;
            if (this.preview.nextElementSibling !== reference || this.preview.parentElement !== this.element.track)
                this.element.track.insertBefore(this.preview, reference);
        }
        /** @description The faded copy of the carried tool. Override to show something else. */
        createPreview(object) {
            const preview = core.gradum(object).feedforward({
                type: "toolbarDropPreview",
                classes: this.previewClass,
                cloneOptions: this.cloneOptions
            });
            //A copy of the carried tool, so it would also copy the class that hides the tool while it is carried.
            preview?.classList.remove("drop-pending");
            return preview;
        }
    }

    /**
     * @template {Toolbar} [ElementType=Toolbar] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Lays a toolbar's tools out in as many lines as its size fits, and makes the lines long enough
     * to hold every tool, so what does not fit scrolls. It also keeps the toolbar's minimum size, and turns the
     * mouse wheel into scrolling along the lines.
     */
    class ToolbarLayoutOperator extends core.GradumOperator {
        resizeObserver;
        mutationObserver;
        frame;
        stopFollowing;
        onWheel = (e) => this.scrollAlongLines(e);
        setupChangedCallbacks() {
            super.setupChangedCallbacks();
            const { viewport, track } = this.element;
            if (typeof ResizeObserver !== "undefined") {
                this.resizeObserver = new ResizeObserver(() => this.scheduleLayout());
                this.resizeObserver.observe(viewport);
                Array.from(track.children).forEach(child => this.resizeObserver.observe(child));
            }
            this.mutationObserver = new MutationObserver(records => {
                records.forEach(record => record.addedNodes.forEach(node => {
                    if (node instanceof Element)
                        this.resizeObserver?.observe(node);
                }));
                this.scheduleLayout();
            });
            this.mutationObserver.observe(track, { childList: true });
            viewport.addEventListener("wheel", this.onWheel, { passive: false });
            this.stopFollowing = core.effect(() => {
                this.element.size;
                this.element.orientation;
                this.scheduleLayout();
            });
        }
        detach() {
            this.resizeObserver?.disconnect();
            this.mutationObserver?.disconnect();
            this.stopFollowing?.();
            cancelAnimationFrame(this.frame);
            this.element.viewport.removeEventListener("wheel", this.onWheel);
            return super.detach();
        }
        /** @description Lay out again on the next frame, once whatever changed has settled. */
        scheduleLayout() {
            cancelAnimationFrame(this.frame);
            this.frame = requestAnimationFrame(() => this.layout());
        }
        /** @description Lay the tools out now. */
        layout() {
            const { viewport, track, size } = this.element;
            const vertical = this.element.orientation === "vertical";
            const items = Array.from(track.children).filter(child => child instanceof HTMLElement
                && getComputedStyle(child).display !== "none");
            const boxes = items.map(item => this.outerSize(item));
            const trackStyle = getComputedStyle(track);
            const mainGap = parseFloat(vertical ? trackStyle.rowGap : trackStyle.columnGap) || 0;
            const crossGap = parseFloat(vertical ? trackStyle.columnGap : trackStyle.rowGap) || 0;
            const mainSizes = boxes.map(box => vertical ? box.y : box.x);
            const thickness = Math.max(0, ...boxes.map(box => vertical ? box.x : box.y));
            const availableMain = vertical ? viewport.clientHeight : viewport.clientWidth;
            const availableCross = vertical ? viewport.clientWidth : viewport.clientHeight;
            //Without a size, one line; with one, as many as fit across, and long enough to need no more.
            const lines = size ? linesThatFit(availableCross, thickness, crossGap) : 1;
            const needed = extentForLines(mainSizes, lines, mainGap);
            const extent = size ? Math.max(availableMain, needed) : needed;
            track.style.width = vertical ? "" : `${extent}px`;
            track.style.height = vertical ? `${extent}px` : "";
            this.updateMinimumSize(boxes);
        }
        /** @description A tool's width and height, margins included. */
        outerSize(item) {
            const style = getComputedStyle(item);
            const rect = item.getBoundingClientRect();
            return new core.Point(rect.width + (parseFloat(style.marginLeft) || 0) + (parseFloat(style.marginRight) || 0), rect.height + (parseFloat(style.marginTop) || 0) + (parseFloat(style.marginBottom) || 0));
        }
        /** @description Room for the largest tool, plus the toolbar's own padding, border and scrollbar. */
        updateMinimumSize(boxes) {
            const { viewport } = this.element;
            const style = getComputedStyle(this.element);
            const edges = (sides) => sides.reduce((sum, side) => sum + (parseFloat(style[side]) || 0), 0);
            const scrollbar = new core.Point(viewport.offsetWidth - viewport.clientWidth, viewport.offsetHeight - viewport.clientHeight);
            const minimum = new core.Point(Math.ceil(Math.max(0, ...boxes.map(box => box.x)) + scrollbar.x
                + edges(["paddingLeft", "paddingRight", "borderLeftWidth", "borderRightWidth"])), Math.ceil(Math.max(0, ...boxes.map(box => box.y)) + scrollbar.y
                + edges(["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"])));
            if (!minimum.equals(this.element.minimumSize))
                this.element.minimumSize = minimum;
            this.element.style.minWidth = `${minimum.x}px`;
            this.element.style.minHeight = `${minimum.y}px`;
        }
        /** @description A wheel turned over a horizontal toolbar scrolls it sideways. */
        scrollAlongLines(e) {
            if (this.element.orientation !== "horizontal" || Math.abs(e.deltaY) <= Math.abs(e.deltaX))
                return;
            const { viewport } = this.element;
            if (viewport.scrollWidth <= viewport.clientWidth)
                return;
            viewport.scrollLeft += e.deltaY;
            e.preventDefault();
        }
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

    /** @description A grip on one corner of a toolbar. */
    let ToolbarResizeHandle = (() => {
        let _classSuper = core.GradumElement;
        let _corner_decorators;
        let _corner_initializers = [];
        let _corner_extraInitializers = [];
        return class ToolbarResizeHandle extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _corner_decorators = [core.signal];
                __esDecorate(null, null, _corner_decorators, { kind: "field", name: "corner", static: false, private: false, access: { has: obj => "corner" in obj, get: obj => obj.corner, set: (obj, value) => { obj.corner = value; } }, metadata: _metadata }, _corner_initializers, _corner_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            corner = __runInitializers(this, _corner_initializers, core.Anchor.TopRight);
            initialize() {
                super.initialize();
                core.effect(() => {
                    const corner = core.AnchorPoint.enumToPoint(this.corner);
                    core.gradum(this).setStyles({ left: `${(corner.x + 100) / 2}%`, top: `${(corner.y + 100) / 2}%` });
                    //Diagonal corners resize along one diagonal, the others along the other.
                    core.gradum(this).setStyle("cursor", corner.x * corner.y < 0 ? "nesw-resize" : "nwse-resize");
                });
            }
            constructor() {
                super(...arguments);
                __runInitializers(this, _corner_extraInitializers);
            }
        };
    })();
    core.define(ToolbarResizeHandle, "toolbar-resize-handle");
    /**
     * @template {Toolbar} [ElementType=Toolbar] - The type of the element it is attached to.
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
     * @description Gives a toolbar a grip on each of its {@link Toolbar.resizeCorners}. Dragging one resizes the
     * toolbar, whichever tool is out.
     */
    class ToolbarResizeInteractor extends core.GradumInteractor {
        handles = [];
        setupUIElements() {
            super.setupUIElements();
            this.handles = (this.element.resizeCorners ?? []).map(corner => ToolbarResizeHandle.create({ corner }));
        }
        setupUILayout() {
            super.setupUILayout();
            core.gradum(this).addChild(this.handles);
        }
        setupUIListeners() {
            super.setupUIListeners();
            this.handles.forEach(handle => core.gradum(handle).on(core.DefaultEventName.drag, (e) => {
                this.element.resize(e.deltaPosition, handle.corner);
                return core.Propagation.stopPropagation;
            }));
        }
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

    var css_248z = ".tool-bar{box-sizing:border-box;display:block;overflow:visible;position:relative}.toolbar-viewport{height:100%;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;width:100%}.tool-bar.vertical>.toolbar-viewport{overflow-x:hidden;overflow-y:auto}.toolbar-track{align-content:flex-start;align-items:center;display:flex;flex-direction:row;flex-wrap:wrap;gap:6px}.tool-bar.vertical .toolbar-track{flex-direction:column}.toolbar-track>*{flex:none}.toolbar-drop-preview{opacity:.35;pointer-events:none}.toolbar-track>.drop-pending{display:none!important}.toolbar-divider{background-color:currentColor;border-radius:100px;flex:none;height:1.6em;margin:0 4px;opacity:.2;width:2px}.tool-bar.vertical .toolbar-divider{height:2px;margin:4px 0;width:1.6em}.toolbar-resize-handle{background-color:#fff;border:1px solid rgba(0,0,0,.25);border-radius:50%;height:12px;opacity:0;position:absolute;transform:translate(-50%,-50%);transition:opacity .12s ease;width:12px;z-index:1}.tool-bar:hover>.toolbar-resize-handle{opacity:1}";
    styleInject(css_248z);

    /**
     * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its view.
     * @template {object} [DataType=object] - The type of its data.
     * @template {GradumModel} [ModelType=GradumModel] - The type of its model.
     * @template {GradumEmitter} [EmitterType=GradumEmitter<any>] - The type of its emitter.
     * @description A bar of tools. Its tools wrap into as many lines as its size allows, and scroll when more
     * lines would be needed. It can run horizontally or vertically, be resized from a corner, and, with
     * {@link reorderable}, have its tools dragged into a new order or into another toolbar.
     *
     * The pieces doing each of these are operators and an interactor, so any of them can be replaced or left out.
     */
    let Toolbar = (() => {
        let _classSuper = core.GradumElement;
        let _size_decorators;
        let _size_initializers = [];
        let _size_extraInitializers = [];
        let _minimumSize_decorators;
        let _minimumSize_initializers = [];
        let _minimumSize_extraInitializers = [];
        let _currentOrientation_decorators;
        let _currentOrientation_initializers = [];
        let _currentOrientation_extraInitializers = [];
        return class Toolbar extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _size_decorators = [core.signal];
                _minimumSize_decorators = [core.signal];
                _currentOrientation_decorators = [core.signal];
                __esDecorate(null, null, _size_decorators, { kind: "field", name: "size", static: false, private: false, access: { has: obj => "size" in obj, get: obj => obj.size, set: (obj, value) => { obj.size = value; } }, metadata: _metadata }, _size_initializers, _size_extraInitializers);
                __esDecorate(null, null, _minimumSize_decorators, { kind: "field", name: "minimumSize", static: false, private: false, access: { has: obj => "minimumSize" in obj, get: obj => obj.minimumSize, set: (obj, value) => { obj.minimumSize = value; } }, metadata: _metadata }, _minimumSize_initializers, _minimumSize_extraInitializers);
                __esDecorate(null, null, _currentOrientation_decorators, { kind: "field", name: "currentOrientation", static: false, private: false, access: { has: obj => "currentOrientation" in obj, get: obj => obj.currentOrientation, set: (obj, value) => { obj.currentOrientation = value; } }, metadata: _metadata }, _currentOrientation_initializers, _currentOrientation_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            static defaultProperties = {
                operators: [ToolbarLayoutOperator, ToolbarDragAndDropOperator],
                interactors: ToolbarResizeInteractor
            };
            /**
             * @description The toolbar's width and height, in pixels, or `undefined` to fit one line of its tools.
             * Never smaller than {@link minimumSize}.
             */
            size = __runInitializers(this, _size_initializers, undefined);
            /** @description The smallest size that still shows one tool whole. Kept up to date by the layout. */
            minimumSize = (__runInitializers(this, _size_extraInitializers), __runInitializers(this, _minimumSize_initializers, new core.Point()));
            /** @description Whether its tools can be dragged with the select tool, into a new order or another toolbar. */
            reorderable = (__runInitializers(this, _minimumSize_extraInitializers), true);
            /**
             * @description Toolbars of the same group exchange tools by drag-and-drop. All toolbars share one by default;
             * give one its own to keep its tools to itself.
             */
            dragGroup = "toolbars";
            /** @description The corners it can be resized from. */
            resizeCorners = [core.Anchor.TopRight];
            currentOrientation = __runInitializers(this, _currentOrientation_initializers, "horizontal");
            viewportElement = __runInitializers(this, _currentOrientation_extraInitializers);
            trackElement;
            /** @description The scrolling area. */
            get viewport() {
                return this.viewportElement ??= core.div({ classes: "toolbar-viewport" });
            }
            /** @description The element the tools are laid out in. */
            get track() {
                return this.trackElement ??= core.div({ classes: "toolbar-track", parent: this.viewport });
            }
            /**
             * @description Which way lines of tools run. Switching it swaps the width and height of a set
             * {@link size}, so the toolbar turns rather than changing shape.
             */
            get orientation() {
                return this.currentOrientation;
            }
            set orientation(value) {
                if (value === this.currentOrientation)
                    return;
                const size = this.size;
                this.currentOrientation = value;
                if (size)
                    this.size = new core.Point(size.y, size.x);
            }
            /** @description The tools, in order. Assigning adds them after the ones already there. */
            get entries() {
                return Array.from(this.track.children)
                    .filter(child => child instanceof HTMLElement && !core.gradum(child).isFeedforward);
            }
            set entries(value) {
                value?.forEach(entry => this.addTool(entry));
            }
            setupUILayout() {
                super.setupUILayout();
                this.append(this.viewport);
            }
            initialize() {
                super.initialize();
                core.effect(() => {
                    const vertical = this.orientation === "vertical";
                    core.gradum(this).toggleClass("vertical", vertical).toggleClass("horizontal", !vertical);
                });
                core.effect(() => {
                    const size = this.size;
                    core.gradum(this).setStyles({ width: size ? `${size.x}px` : "", height: size ? `${size.y}px` : "" });
                });
            }
            /**
             * @description Add a tool, or move one already in a toolbar.
             * @param {HTMLElement} tool - The tool, usually an element carrying one.
             * @param {number} [index] - Its place among the other tools. At the end by default.
             */
            addTool(tool, index) {
                const others = this.entries.filter(entry => entry !== tool);
                this.track.insertBefore(tool, others[index ?? others.length] ?? null);
                return this;
            }
            removeTool(tool) {
                if (tool.parentElement === this.track)
                    tool.remove();
                return this;
            }
            /**
             * @description Grow or shrink the toolbar by dragging one of its corners.
             * @param {Point} delta - How far the corner moved, in pixels.
             * @param {Anchor} [corner] - The corner, which says which way each axis grows. The top right by default.
             */
            resize(delta, corner = core.Anchor.TopRight) {
                const direction = core.AnchorPoint.enumToPoint(corner).div(100);
                const rect = this.getBoundingClientRect();
                const current = this.size ?? new core.Point(rect.width, rect.height);
                const next = current.add(delta.x * direction.x, delta.y * direction.y);
                this.size = new core.Point(Math.max(next.x, this.minimumSize.x), Math.max(next.y, this.minimumSize.y));
                return this;
            }
        };
    })();
    core.define(Toolbar, "tool-bar");

    exports.Toolbar = Toolbar;
    exports.ToolbarDragAndDropOperator = ToolbarDragAndDropOperator;
    exports.ToolbarLayoutOperator = ToolbarLayoutOperator;
    exports.ToolbarResizeHandle = ToolbarResizeHandle;
    exports.ToolbarResizeInteractor = ToolbarResizeInteractor;

    return exports;

})({}, GradumCore, GradumBasicTools);
