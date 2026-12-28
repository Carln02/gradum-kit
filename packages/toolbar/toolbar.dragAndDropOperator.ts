import {gradum, GradumDragEvent, GradumEmitter, GradumModel, GradumView} from "@gradum-kit/core";
import type {Toolbar} from "./toolbar";
import {insertionIndex} from "./toolbar.layout";
import {DragAndDropOperator} from "@gradum-kit/basic-tools";

/**
 * @template {Toolbar} [ElementType=Toolbar] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Lets a toolbar's tools be dragged into a new order, or into another toolbar of the same
 * {@link Toolbar.dragGroup}. While a tool is carried over it, a faded copy shows where it would land.
 */
class ToolbarDragAndDropOperator<
    ElementType extends Toolbar = Toolbar,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends DragAndDropOperator<ElementType, ViewType, ModelType, EmitterType> {
    /** @description Where the carried tool would land, or -1 when none is carried over the toolbar. */
    public dropIndex: number = -1;
    /** @description The faded copy showing where it would land. */
    public preview: HTMLElement;
    /** @description The class the preview carries. */
    public previewClass = "toolbar-drop-preview";

    public get container(): Node {
        return this.element.track;
    }

    public canDrag(object: Node): boolean {
        return this.element.reorderable && super.canDrag(object);
    }

    public accepts(object: Node, from: DragAndDropOperator<any>): boolean {
        return this.element.reorderable && object instanceof HTMLElement && super.accepts(object, from);
    }

    public dragOver(object: Node, e: GradumDragEvent) {
        const others = this.element.entries.filter(entry => entry !== object);
        //Measured without the preview: where it sits pushes tools across lines, and measuring with it would
        //move the drop each time the preview moves, back and forth around a wrap.
        this.preview?.remove();
        const boxes = others.map(entry => entry.getBoundingClientRect());
        this.dropIndex = insertionIndex(boxes, e.position, this.element.orientation);
        this.showPreview(object as HTMLElement, others[this.dropIndex]);
    }

    public dragLeave() {
        this.preview?.remove();
        this.preview = undefined;
        this.dropIndex = -1;
    }

    public drop(object: Node) {
        const index = this.dropIndex;
        this.dragLeave();
        if (index >= 0) this.element.addTool(object as HTMLElement, index);
    }

    public detach() {
        this.dragLeave();
        return super.detach();
    }

    /** @description Put the preview before a tool, or at the end. */
    protected showPreview(object: HTMLElement, before?: HTMLElement) {
        this.preview ??= this.createPreview(object);
        if (!this.preview) return;
        const reference = before ?? null;
        if (this.preview.nextElementSibling !== reference || this.preview.parentElement !== this.element.track)
            this.element.track.insertBefore(this.preview, reference);
    }

    /** @description The faded copy of the carried tool. Override to show something else. */
    protected createPreview(object: HTMLElement): HTMLElement {
        const preview = gradum(object).feedforward({
            type: "toolbarDropPreview",
            classes: this.previewClass,
            cloneOptions: this.cloneOptions
        });
        //A copy of the carried tool, so it would also copy the class that hides the tool while it is carried.
        preview?.classList.remove("drop-pending");
        return preview;
    }
}

export {ToolbarDragAndDropOperator};
