import {PopupFallbackMode, GradumPopupProperties} from "./popup.types";
import "./popup.css";
import {lightDismiss} from "./popup.lightDismiss";
import {define} from "@gradum-kit/core";
import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {GradumElement} from "@gradum-kit/core";
import {cache, clearCache} from "@gradum-kit/core";
import {auto} from "@gradum-kit/core";
import {GradumEmitter} from "@gradum-kit/core";
import {div} from "@gradum-kit/core";
import {gradum} from "@gradum-kit/core";
import {Point} from "@gradum-kit/core";
import {DefaultEventName} from "@gradum-kit/core";
import {Axis} from "@gradum-kit/core";
import {Coordinate} from "@gradum-kit/core";
import {effect, signal} from "@gradum-kit/core";

/**
 * @group Components
 * @category Containers
 */
class GradumPopup<
    ViewType extends GradumView = GradumView<any, any>,
    DataType extends object = object,
    ModelType extends GradumModel<DataType> = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    public declare readonly properties: GradumPopupProperties;
    /**
     * @static
     * @description Default properties assigned to a new popup: anchored below its target, kept 4px inside
     * the viewport, and falling back by offsetting horizontally or flipping vertically when it would
     * overflow.
     */
    public static defaultProperties: GradumPopupProperties = {
        popupPosition: {x: 0, y: -100},
        anchorPosition: {x: 0, y: 100},
        viewportMargin: 4,
        offsetFromAnchor: {x: 0, y: 4},
        fallbackModes: {x: PopupFallbackMode.offset, y: PopupFallbackMode.invert}
    }

    /**
     * @static
     * @protected
     * @description The shared container every popup is moved into, appended to the document body on first
     * use. Reparenting popups here keeps them clear of any ancestor that clips or transforms them.
     */
    @auto({defaultValue: div({parent: document.body, id: "gradum-popup-parent-element"})})
    protected static parentElement: HTMLElement;

    /**
     * @description The element this popup positions itself against. Defaults to the document body.
     */
    @signal public anchor: Element = document.body;

    /**
     * @description Which point of the popup is pinned to the anchor, in percentages of its own size —
     * `{x: 0, y: 0}` is its top-left, `{x: 100, y: 100}` its bottom-right. Values are clamped to `0`–`100`.
     */
    @auto({preprocessValue: (value: Coordinate) => new Point(value).bound(0, 100)})
    public set popupPosition(value: Coordinate) {}
    public get popupPosition(): Point {return}

    /**
     * @description Which point of the anchor the popup is pinned to, in percentages of the anchor's size.
     * Values are clamped to `0`–`100`.
     */
    @auto({preprocessValue: (value: Coordinate) => new Point(value).bound(0, 100)})
    public set anchorPosition(value: Coordinate) {}
    public get anchorPosition(): Point {return}

    /**
     * @description The minimum gap in pixels kept between the popup and the viewport edges. Assign a
     * single number to use it for both axes.
     */
    @auto({preprocessValue: (value: Coordinate | number) => new Point(value)})
    public set viewportMargin(value: Coordinate | number) {}
    public get viewportMargin(): Point {return}

    /**
     * @description Extra pixel offset applied after the popup is aligned to its anchor. Assign a single
     * number to use it for both axes.
     */
    @auto({preprocessValue: (value: Coordinate | number) => new Point(value)})
    public set offsetFromAnchor(value: Coordinate | number) {}
    public get offsetFromAnchor(): Point {return}

    /**
     * @description What to do per axis when the popup would overflow the viewport — shift it back into
     * view, or flip it to the anchor's other side. Assign a single mode to use it for both axes.
     */
    @auto({preprocessValue: (value) => typeof value !== "object" ? {x: value, y: value} : value})
    public set fallbackModes(value: PopupFallbackMode | Coordinate<PopupFallbackMode>) {}
    public get fallbackModes(): Coordinate<PopupFallbackMode> {return}

    /**
     * @description Whether a press outside the popup, or the Escape key, hides it. Defaults to `true`. See
     * {@link isInside} for what counts as outside.
     */
    public dismissible: boolean = true;

    /**
     * @description Whether the Escape key hides the popup, when it is {@link dismissible}. Defaults to `true`.
     */
    public dismissOnEscape: boolean = true;

    /**
     * @description Whether this popup, when its {@link anchor} is inside another popup, belongs to that one.
     * Defaults to `true`. A press inside it then counts as inside the other, which stays open, and one press
     * outside both closes only this one, the next closing the other. It also closes when the other does. Set it
     * to `false` for a popup dismissed on its own, by any press outside it.
     */
    public nested: boolean = true;

    /**
     * @description Whether a press outside this {@link nested} popup also closes the popup it was opened from, and
     * that one's opener, and so on, stopping at the first one the press is inside. Defaults to `false`: a press
     * outside closes only this one, and the next press the one below. The Escape key always closes one at a time.
     */
    public dismissOpeners: boolean = false;

    /**
     * @protected
     * @description Stops listening for dismissal, while the popup is shown.
     */
    protected stopDismissal: () => void;

    /**
     * @protected
     * @description Whether a press is on the popup, which leaves it shown when it is {@link dismissible}. A press on
     * the popup or on its {@link anchor}, which usually toggles it, is, and so is one inside a {@link nested} popup
     * opened from it. Override it to count more as inside, such as a toolbar the popup works with.
     * @param {Event} e - The press.
     * @returns {boolean} Whether the press is inside.
     */
    protected isInside(e: Event): boolean {
        const path = e.composedPath();
        return path.includes(this) || path.includes(this.anchor);
    }

    @cache({clearOnNextFrame: true}) protected get rect(): DOMRect {
        return this.getBoundingClientRect();
    }

    @cache({clearOnNextFrame: true}) protected get anchorRect(): DOMRect {
        return this.anchor.getBoundingClientRect();
    }

    @cache({clearOnNextFrame: true}) protected get computedStyle(): CSSStyleDeclaration {
        return window.getComputedStyle(this);
    }

    @cache({clearOnNextFrame: true}) protected get anchorComputedStyle(): CSSStyleDeclaration {
        return window.getComputedStyle(this.anchor);
    }

    @cache({clearOnNextFrame: true}) protected get computedMargins(): Coordinate {
        return {
            x: parseFloat(this.computedStyle.marginLeft) + parseFloat(this.computedStyle.marginRight),
            y: parseFloat(this.computedStyle.marginTop) + parseFloat(this.computedStyle.marginBottom)
        };
    }

    /**
     * @function initialize
     * @description Set the popup up hidden, and move it into the shared popup container so no ancestor can
     * clip or transform it.
     */
    public initialize() {
        super.initialize();
        this.show(false);
        //Taken off the page, it can't be pressed outside of.
        this.onDetach.add(() => this.stopDismissal?.());
        //Made as the module loads, which can be before the body exists, or taken off with the body's content.
        const container = GradumPopup.parentElement;
        if (!container.isConnected && document.body) document.body.appendChild(container);
        if (!this.parentElement) gradum(this).addToParent(container);
    }

    /**
     * @inheritDoc
     */
    protected setupUIListeners(): void {
        super.setupUIListeners();

        document.addEventListener(DefaultEventName.scroll, () => this.show(false), {capture: true, passive: true});
        window.addEventListener(DefaultEventName.resize, () => {if (gradum(this).isShown) this.recomputePosition()}, {passive: true});
    }


    /**
     * @function recomputePosition
     * @description Place the popup against its anchor, now.
     *
     * Runs itself whenever the anchor or the layout it depends on changes, which covers the ordinary case.
     * Call it to place the popup without waiting — after moving the anchor, or after showing the popup by
     * some means of your own — and it will have been placed by the time the call returns.
     *
     * *It used to be reachable only through {@link GradumPopup.show}, which also writes `visibility` and
     * `display` and runs the show transition, so placing an already-shown popup meant showing it again.*
     */
    @effect public recomputePosition() {
        if (!this.anchor) return;
        //Measured fresh. The getters below cache for the rest of this pass and clear on the next frame,
        //which is the right trade while frames are coming — but a tab in the background is given none, and
        //a placement computed from a rect measured before it was last moved is simply wrong.
        clearCache(this);
        gradum(this).setStyles({maxHeight: "", maxWidth: ""}, true);

        const left = this.computeAxis(Axis.horizontal);
        const top = this.computeAxis(Axis.vertical);
        //Written instantly, so this method means "placed" rather than "placed once a frame comes round".
        //A popup opened in a background tab used to be shown unplaced and stay that way.
        gradum(this).setStyles({left: `${left}px`, top: `${top}px`}, true);

        const maxWidth = Math.max(0, Math.min(
            window.innerWidth - 2 * this.viewportMargin.x,
            window.innerWidth - 2 * this.viewportMargin.x - this.computedMargins.x
        ));
        const maxHeight = Math.max(0, Math.min(
            window.innerHeight - 2 * this.viewportMargin.y,
            window.innerHeight - 2 * this.viewportMargin.y - this.computedMargins.y
        ));

        gradum(this).setStyle("maxWidth", `${maxWidth}px`, true);
        gradum(this).setStyle("maxHeight", `${maxHeight}px`, true);
    }

    private computeAxis(direction: Axis): number {
        const axis = direction === Axis.horizontal ? "x" : "y";
        const sizeAxis = direction === Axis.horizontal ? "width" : "height";

        const viewportSize = direction === Axis.horizontal ? window.innerWidth : window.innerHeight;
        const parentStart = this.anchorRect[direction === Axis.horizontal ? "left" : "top"];
        const popupSize = this.rect[sizeAxis] + this.computedMargins[axis];

        const min = this.viewportMargin[axis];
        const max = viewportSize - this.viewportMargin[axis] - popupSize;

        const base = parentStart + (this.anchorRect[sizeAxis] * this.anchorPosition[axis] / 100)
            - (popupSize * this.popupPosition[axis] / 100) + this.offsetFromAnchor[axis];

        const fitsBase = base >= min && base <= max;
        if (fitsBase || this.fallbackModes[axis] === PopupFallbackMode.offset) {
            return Math.min(Math.max(base, min), max);
        }

        const flipped = parentStart + this.anchorRect[sizeAxis] * (1 - this.anchorPosition[axis] / 100)
            - popupSize * (1 - this.popupPosition[axis] / 100) - this.offsetFromAnchor[axis];
        const fitsFlip = flipped >= min && flipped <= max;

        let finalOffset: number;
        if (fitsFlip) finalOffset = flipped;
        else if (fitsBase) finalOffset = base;
        else {
            const pick = Math.abs(base - Math.min(Math.max(base, min), max)) <=
            Math.abs(flipped - Math.min(Math.max(flipped, min), max)) ? base : flipped;
            finalOffset = Math.min(Math.max(pick, min), max);
        }

        return finalOffset;
    }

    /**
     * @function show
     * @description Show or hide the popup. Showing it repositions it against its anchor first, while it is
     * still invisible, so it never appears at a stale position. A {@link dismissible} popup hides itself from then
     * on when the user presses outside it.
     * @param {boolean} b - Whether to show the popup.
     * @returns {this} Itself, allowing for method chaining.
     */
    public show(b: boolean): this {
        if (b) {
            this.style.visibility = "hidden";
            this.style.display = "";
            this.recomputePosition();
            this.style.visibility = "";
            gradum(this).show(true);
            this.stopDismissal?.();
            if (this.dismissible) this.stopDismissal = lightDismiss(this, {
                escape: this.dismissOnEscape,
                isInside: e => this.isInside(e),
                openedFrom: this.nested ? this.anchor : null,
                dismissOpeners: this.dismissOpeners,
                onDismiss: () => this.show(false)
            });
        } else {
            this.stopDismissal?.();
            gradum(this).setStyles({maxHeight: "", maxWidth: ""}, true).show(false);
        }
        return this;
    }
}

//Named outright rather than derived from the class name: a build that renames the class — vitest's
//esbuild pass renames it to `_GradumPopup` — would otherwise derive a tag the browser rejects.
define(GradumPopup, "gradum-popup", "GradumPopup");
export {GradumPopup};