import {Anchor, AnchorPoint, define, div, effect, gradum, GradumElement, Point, signal, GradumEmitter, GradumModel, GradumView} from "@gradum-kit/core";
import {ToolbarOrientation} from "./toolbar.types";
import {ToolbarLayoutOperator} from "./toolbar.layoutOperator";
import {ToolbarDragAndDropOperator} from "./toolbar.dragAndDropOperator";
import {ToolbarResizeInteractor} from "./toolbar.resizeInteractor";
import "./toolbar.css";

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
class Toolbar<
    ViewType extends GradumView = GradumView<any, any>,
    DataType extends object = object,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter<any>
> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    public static defaultProperties: any = {
        operators: [ToolbarLayoutOperator, ToolbarDragAndDropOperator],
        interactors: ToolbarResizeInteractor
    };

    /**
     * @description The toolbar's width and height, in pixels, or `undefined` to fit one line of its tools.
     * Never smaller than {@link minimumSize}.
     */
    @signal public size: Point = undefined;
    /** @description The smallest size that still shows one tool whole. Kept up to date by the layout. */
    @signal public minimumSize: Point = new Point();
    /** @description Whether its tools can be dragged with the select tool, into a new order or another toolbar. */
    public reorderable: boolean = true;
    /**
     * @description Toolbars of the same group exchange tools by drag-and-drop. All toolbars share one by default;
     * give one its own to keep its tools to itself.
     */
    public dragGroup: string = "toolbars";
    /** @description The corners it can be resized from. */
    public resizeCorners: Anchor[] = [Anchor.TopRight];

    @signal protected currentOrientation: ToolbarOrientation = "horizontal";
    private viewportElement: HTMLElement;
    private trackElement: HTMLElement;

    /** @description The scrolling area. */
    public get viewport(): HTMLElement {
        return this.viewportElement ??= div({classes: "toolbar-viewport"});
    }

    /** @description The element the tools are laid out in. */
    public get track(): HTMLElement {
        return this.trackElement ??= div({classes: "toolbar-track", parent: this.viewport});
    }

    /**
     * @description Which way lines of tools run. Switching it swaps the width and height of a set
     * {@link size}, so the toolbar turns rather than changing shape.
     */
    public get orientation(): ToolbarOrientation {
        return this.currentOrientation;
    }

    public set orientation(value: ToolbarOrientation) {
        if (value === this.currentOrientation) return;
        const size = this.size;
        this.currentOrientation = value;
        if (size) this.size = new Point(size.y, size.x);
    }

    /** @description The tools, in order. Assigning adds them after the ones already there. */
    public get entries(): HTMLElement[] {
        return Array.from(this.track.children)
            .filter(child => child instanceof HTMLElement && !gradum(child).isFeedforward) as HTMLElement[];
    }

    public set entries(value: HTMLElement[]) {
        value?.forEach(entry => this.addTool(entry));
    }

    protected setupUILayout() {
        super.setupUILayout();
        this.append(this.viewport);
    }

    public initialize() {
        super.initialize();
        effect(() => {
            const vertical = this.orientation === "vertical";
            gradum(this).toggleClass("vertical", vertical).toggleClass("horizontal", !vertical);
        });
        effect(() => {
            const size = this.size;
            gradum(this).setStyles({width: size ? `${size.x}px` : "", height: size ? `${size.y}px` : ""});
        });
    }

    /**
     * @description Add a tool, or move one already in a toolbar.
     * @param {HTMLElement} tool - The tool, usually an element carrying one.
     * @param {number} [index] - Its place among the other tools. At the end by default.
     */
    public addTool(tool: HTMLElement, index?: number): this {
        const others = this.entries.filter(entry => entry !== tool);
        this.track.insertBefore(tool, others[index ?? others.length] ?? null);
        return this;
    }

    public removeTool(tool: HTMLElement): this {
        if (tool.parentElement === this.track) tool.remove();
        return this;
    }

    /**
     * @description Grow or shrink the toolbar by dragging one of its corners.
     * @param {Point} delta - How far the corner moved, in pixels.
     * @param {Anchor} [corner] - The corner, which says which way each axis grows. The top right by default.
     */
    public resize(delta: Point, corner: Anchor = Anchor.TopRight): this {
        const direction = AnchorPoint.enumToPoint(corner).div(100);
        const rect = this.getBoundingClientRect();
        const current = this.size ?? new Point(rect.width, rect.height);
        const next = current.add(delta.x * direction.x, delta.y * direction.y);
        this.size = new Point(Math.max(next.x, this.minimumSize.x), Math.max(next.y, this.minimumSize.y));
        return this;
    }
}

define(Toolbar, "tool-bar");

export {Toolbar};
