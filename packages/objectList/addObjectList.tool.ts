import {behavior, gradum, GradumEvent, GradumTool, Point, Propagation, GradumEmitter, GradumModel, GradumView, MetadataKey} from "@gradum-kit/core";
import {ObjectList} from "./objectList";

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Draws an {@link ObjectList} by dragging on a substrate: one end where the drag starts, the other
 * following the pointer.
 *
 * The kind of objects is up to a subclass, with its own tool name:
 * ```ts
 * class AddSquareListTool extends AddObjectListTool {
 *     public toolName = "addSquareList";
 *     public objectType = Square;
 * }
 * ```
 */
class AddObjectListTool<
    ElementType extends object = object,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    public toolName: string = "addObjectList";
    /** @description The kind of objects in the lists it draws: anything with a static `create(properties)`. */
    public objectType: {create(properties: object): object};
    protected currentList: ObjectList;

    @behavior() public dragStart(e: GradumEvent, target: Node) {
        if (!this.objectType || !gradum(target).metadata.get(MetadataKey.substrate)) return Propagation.propagate;
        this.currentList = ObjectList.create({createObject: () => this.createObject(target)});
        this.currentList.start.position = e.scaledPosition;
        this.currentList.end.position = e.scaledPosition;
        return Propagation.stopPropagation;
    }

    @behavior() public drag(e: GradumEvent) {
        if (!this.currentList) return Propagation.propagate;
        this.currentList.end.position = e.scaledPosition;
        return Propagation.stopPropagation;
    }

    @behavior() public dragEnd() {
        this.currentList = undefined;
    }

    /** @description One object of the list, added to the substrate. Override to make it some other way. */
    protected createObject(substrate: Node): object {
        const object = this.objectType.create({position: new Point()});
        gradum(substrate).addChild(object);
        return object;
    }
}

export {AddObjectListTool};
