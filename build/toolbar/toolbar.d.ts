import { GradumElementProperties, Point, Anchor, GradumView, GradumModel, GradumEmitter, GradumElement, GradumDragEvent, GradumOperator, GradumInteractor } from '@gradum-kit/core';
import { DragAndDropOperator } from '@gradum-kit/basic-tools';

/** @description Which way a toolbar's lines of tools run. */
type ToolbarOrientation = "horizontal" | "vertical";
type ToolbarProperties = GradumElementProperties & {
    entries?: HTMLElement[];
    orientation?: ToolbarOrientation;
    size?: Point;
    reorderable?: boolean;
    dragGroup?: string;
    resizeCorners?: Anchor[];
};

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
declare class Toolbar<ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter<any>> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    static defaultProperties: any;
    /**
     * @description The toolbar's width and height, in pixels, or `undefined` to fit one line of its tools.
     * Never smaller than {@link minimumSize}.
     */
    size: Point;
    /** @description The smallest size that still shows one tool whole. Kept up to date by the layout. */
    minimumSize: Point;
    /** @description Whether its tools can be dragged with the select tool, into a new order or another toolbar. */
    reorderable: boolean;
    /**
     * @description Toolbars of the same group exchange tools by drag-and-drop. All toolbars share one by default;
     * give one its own to keep its tools to itself.
     */
    dragGroup: string;
    /** @description The corners it can be resized from. */
    resizeCorners: Anchor[];
    protected currentOrientation: ToolbarOrientation;
    private viewportElement;
    private trackElement;
    /** @description The scrolling area. */
    get viewport(): HTMLElement;
    /** @description The element the tools are laid out in. */
    get track(): HTMLElement;
    /**
     * @description Which way lines of tools run. Switching it swaps the width and height of a set
     * {@link size}, so the toolbar turns rather than changing shape.
     */
    get orientation(): ToolbarOrientation;
    set orientation(value: ToolbarOrientation);
    /** @description The tools, in order. Assigning adds them after the ones already there. */
    get entries(): HTMLElement[];
    set entries(value: HTMLElement[]);
    protected setupUILayout(): void;
    initialize(): void;
    /**
     * @description Add a tool, or move one already in a toolbar.
     * @param {HTMLElement} tool - The tool, usually an element carrying one.
     * @param {number} [index] - Its place among the other tools. At the end by default.
     */
    addTool(tool: HTMLElement, index?: number): this;
    removeTool(tool: HTMLElement): this;
    /**
     * @description Grow or shrink the toolbar by dragging one of its corners.
     * @param {Point} delta - How far the corner moved, in pixels.
     * @param {Anchor} [corner] - The corner, which says which way each axis grows. The top right by default.
     */
    resize(delta: Point, corner?: Anchor): this;
}

/**
 * @template {Toolbar} [ElementType=Toolbar] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Lets a toolbar's tools be dragged into a new order, or into another toolbar of the same
 * {@link Toolbar.dragGroup}. While a tool is carried over it, a faded copy shows where it would land.
 */
declare class ToolbarDragAndDropOperator<ElementType extends Toolbar = Toolbar, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends DragAndDropOperator<ElementType, ViewType, ModelType, EmitterType> {
    /** @description Where the carried tool would land, or -1 when none is carried over the toolbar. */
    dropIndex: number;
    /** @description The faded copy showing where it would land. */
    preview: HTMLElement;
    /** @description The class the preview carries. */
    previewClass: string;
    get container(): Node;
    canDrag(object: Node): boolean;
    accepts(object: Node, from: DragAndDropOperator<any>): boolean;
    dragOver(object: Node, e: GradumDragEvent): void;
    dragLeave(): void;
    drop(object: Node): void;
    detach(): void;
    /** @description Put the preview before a tool, or at the end. */
    protected showPreview(object: HTMLElement, before?: HTMLElement): void;
    /** @description The faded copy of the carried tool. Override to show something else. */
    protected createPreview(object: HTMLElement): HTMLElement;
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
declare class ToolbarLayoutOperator<ElementType extends Toolbar = Toolbar, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumOperator<ElementType, ViewType, ModelType, EmitterType> {
    protected resizeObserver: ResizeObserver;
    protected mutationObserver: MutationObserver;
    protected frame: number;
    protected stopFollowing: () => void;
    protected readonly onWheel: (e: WheelEvent) => void;
    protected setupChangedCallbacks(): void;
    detach(): void;
    /** @description Lay out again on the next frame, once whatever changed has settled. */
    scheduleLayout(): void;
    /** @description Lay the tools out now. */
    layout(): void;
    /** @description A tool's width and height, margins included. */
    protected outerSize(item: HTMLElement): Point;
    /** @description Room for the largest tool, plus the toolbar's own padding, border and scrollbar. */
    protected updateMinimumSize(boxes: Point[]): void;
    /** @description A wheel turned over a horizontal toolbar scrolls it sideways. */
    protected scrollAlongLines(e: WheelEvent): void;
}

/** @description A grip on one corner of a toolbar. */
declare class ToolbarResizeHandle<ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter<any>> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    corner: Anchor;
    initialize(): void;
}
/**
 * @template {Toolbar} [ElementType=Toolbar] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Gives a toolbar a grip on each of its {@link Toolbar.resizeCorners}. Dragging one resizes the
 * toolbar, whichever tool is out.
 */
declare class ToolbarResizeInteractor<ElementType extends Toolbar = Toolbar, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumInteractor<ElementType, ViewType, ModelType, EmitterType> {
    handles: ToolbarResizeHandle[];
    protected setupUIElements(): void;
    protected setupUILayout(): void;
    protected setupUIListeners(): void;
}

export { Toolbar, ToolbarDragAndDropOperator, ToolbarLayoutOperator, ToolbarResizeHandle, ToolbarResizeInteractor };
export type { ToolbarOrientation, ToolbarProperties };
