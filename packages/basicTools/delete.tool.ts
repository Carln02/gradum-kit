import {
    GradumTool, GradumDragEvent, Propagation, behavior, GradumEvent, GradumEmitter, GradumModel, GradumView,
    MetadataKey
} from "@gradum-kit/core";
import {hasTrait} from "./basicTools.utils";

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
class DeleteTool<
    ElementType extends object = object,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    public toolName = "delete"; //Define the tool name
    public activeClasses = "deleting"; //Marks the page while this tool is out

    public radius: number = 12;

    @behavior() public click(e: GradumEvent, el: object) {
        if (!DeleteTool.isDeletable(el, e, this.element)) return Propagation.propagate;
        if ("delete" in el && typeof el.delete === "function") el.delete(e.position);
        else return Propagation.propagate;
        return Propagation.stopPropagation;
    }

    @behavior() public dragStart(e: GradumEvent, el: object) {
        if (!DeleteTool.isDeletable(el, e, this.element)) return Propagation.propagate;
        if ("startDeleteAt" in el && typeof el.startDeleteAt === "function") el.startDeleteAt(e.position);
        else return Propagation.propagate;
        return Propagation.stopPropagation;
    }

    //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "delete", (e, el) => {...});
    @behavior() public drag(e: GradumDragEvent, el: object) {
        if (!DeleteTool.isDeletable(el, e, this.element)) return Propagation.propagate;
        if ("deleteAt" in el && typeof el.deleteAt === "function") el.deleteAt(e.position);
        else return Propagation.propagate;
        return Propagation.stopPropagation;
    }

    @behavior() public dragEnd(e: GradumDragEvent, el: object) {
        if (!DeleteTool.isDeletable(el, e, this.element)) return Propagation.propagate;
        if ("endDeleteAt" in el && typeof el.endDeleteAt === "function") el.endDeleteAt(e.position);
        else return Propagation.propagate;
        return Propagation.stopPropagation;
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
    public static isDeletable(el: object, e?: GradumEvent, carrier?: object): boolean {
        return hasTrait(el, MetadataKey.deletable, e, carrier);
    }
}

export {DeleteTool};
