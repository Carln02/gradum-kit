import {GradumDragEvent, GradumEmitter, GradumModel, GradumOperator, GradumView} from "@gradum-kit/core";
import type {DragAndDropOperator} from "./dragAndDrop.operator";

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
class DropTargetOperator<
    ElementType extends Element = Element,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumOperator<ElementType, ViewType, ModelType, EmitterType> {
    public keyName = "dropTarget";

    /**
     * @description Whether it takes an object carried from a container. By default, anything but a container that
     * holds it.
     * @param {Node} object - The object carried.
     * @param {DragAndDropOperator} from - The container it was picked up from.
     */
    public accepts(object: Node, from: DragAndDropOperator<any>): boolean {
        return !object.contains(this.element);
    }

    /** @description An object it {@link accepts} is carried over it. Called on every move. Nothing by default. */
    public dragOver(object: Node, e: GradumDragEvent): void {}

    /** @description The object carried over it went elsewhere, or was dropped elsewhere. Nothing by default. */
    public dragLeave(object: Node): void {}

    /**
     * @description An object it accepts was released over it. Nothing by default. Whatever {@link dragOver} showed is
     * this method's to clear.
     * @param {Node} object - The object dropped.
     * @param {GradumDragEvent} e - The release.
     * @param {DragAndDropOperator} from - The container it was picked up from.
     */
    public drop(object: Node, e: GradumDragEvent, from: DragAndDropOperator<any>): void {}
}

export {DropTargetOperator};
