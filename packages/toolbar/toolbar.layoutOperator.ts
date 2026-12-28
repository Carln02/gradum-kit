import {effect, GradumOperator, Point, GradumEmitter, GradumModel, GradumView} from "@gradum-kit/core";
import type {Toolbar} from "./toolbar";
import {extentForLines, linesThatFit} from "./toolbar.layout";

/**
 * @template {Toolbar} [ElementType=Toolbar] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Lays a toolbar's tools out in as many lines as its size fits, and makes the lines long enough
 * to hold every tool, so what does not fit scrolls. It also keeps the toolbar's minimum size, and turns the
 * mouse wheel into scrolling along the lines.
 */
class ToolbarLayoutOperator<
    ElementType extends Toolbar = Toolbar,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumOperator<ElementType, ViewType, ModelType, EmitterType> {
    protected resizeObserver: ResizeObserver;
    protected mutationObserver: MutationObserver;
    protected frame: number;
    protected stopFollowing: () => void;

    protected readonly onWheel = (e: WheelEvent) => this.scrollAlongLines(e);

    protected setupChangedCallbacks() {
        super.setupChangedCallbacks();
        const {viewport, track} = this.element;
        if (typeof ResizeObserver !== "undefined") {
            this.resizeObserver = new ResizeObserver(() => this.scheduleLayout());
            this.resizeObserver.observe(viewport);
            Array.from(track.children).forEach(child => this.resizeObserver.observe(child));
        }
        this.mutationObserver = new MutationObserver(records => {
            records.forEach(record => record.addedNodes.forEach(node => {
                if (node instanceof Element) this.resizeObserver?.observe(node);
            }));
            this.scheduleLayout();
        });
        this.mutationObserver.observe(track, {childList: true});
        viewport.addEventListener("wheel", this.onWheel, {passive: false});
        this.stopFollowing = effect(() => {
            this.element.size;
            this.element.orientation;
            this.scheduleLayout();
        });
    }

    public detach() {
        this.resizeObserver?.disconnect();
        this.mutationObserver?.disconnect();
        this.stopFollowing?.();
        cancelAnimationFrame(this.frame);
        this.element.viewport.removeEventListener("wheel", this.onWheel);
        return super.detach();
    }

    /** @description Lay out again on the next frame, once whatever changed has settled. */
    public scheduleLayout() {
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => this.layout());
    }

    /** @description Lay the tools out now. */
    public layout() {
        const {viewport, track, size} = this.element;
        const vertical = this.element.orientation === "vertical";
        const items = Array.from(track.children).filter(child => child instanceof HTMLElement
            && getComputedStyle(child).display !== "none") as HTMLElement[];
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
    protected outerSize(item: HTMLElement): Point {
        const style = getComputedStyle(item);
        const rect = item.getBoundingClientRect();
        return new Point(
            rect.width + (parseFloat(style.marginLeft) || 0) + (parseFloat(style.marginRight) || 0),
            rect.height + (parseFloat(style.marginTop) || 0) + (parseFloat(style.marginBottom) || 0)
        );
    }

    /** @description Room for the largest tool, plus the toolbar's own padding, border and scrollbar. */
    protected updateMinimumSize(boxes: Point[]) {
        const {viewport} = this.element;
        const style = getComputedStyle(this.element);
        const edges = (sides: string[]) => sides.reduce((sum, side) => sum + (parseFloat(style[side]) || 0), 0);
        const scrollbar = new Point(viewport.offsetWidth - viewport.clientWidth, viewport.offsetHeight - viewport.clientHeight);
        const minimum = new Point(
            Math.ceil(Math.max(0, ...boxes.map(box => box.x)) + scrollbar.x
                + edges(["paddingLeft", "paddingRight", "borderLeftWidth", "borderRightWidth"])),
            Math.ceil(Math.max(0, ...boxes.map(box => box.y)) + scrollbar.y
                + edges(["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"]))
        );
        if (!minimum.equals(this.element.minimumSize)) this.element.minimumSize = minimum;
        this.element.style.minWidth = `${minimum.x}px`;
        this.element.style.minHeight = `${minimum.y}px`;
    }

    /** @description A wheel turned over a horizontal toolbar scrolls it sideways. */
    protected scrollAlongLines(e: WheelEvent) {
        if (this.element.orientation !== "horizontal" || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        const {viewport} = this.element;
        if (viewport.scrollWidth <= viewport.clientWidth) return;
        viewport.scrollLeft += e.deltaY;
        e.preventDefault();
    }
}

export {ToolbarLayoutOperator};
