import { GradumBaseElement, GradumView, GradumModel, GradumEmitter, GradumTool, GradumEvent, Propagation } from '@gradum-kit/core';

/**
 * @description A row of objects between two ends. The ends are placed by hand; the objects between them are
 * spread out evenly, and blend from one end to the other in every {@link blendedProperties property} the ends share.
 *
 * Nothing here knows what kind of objects they are: {@link createObject} makes them. Each is given a `delete()`
 * that takes it out of the list, so a delete tool removes it as it would any other object.
 */
declare class ObjectList extends GradumBaseElement {
    /** @description How many objects the list holds, the two ends included. */
    count: number;
    /** @description Makes one object of the list, and puts it where it should be. Must be given. */
    createObject: (index: number) => object;
    /**
     * @description The properties the objects between the ends take from them. Only those both ends have, as a
     * `Point`, a `Color` or a number, are blended.
     */
    blendedProperties: string[];
    /** @description The objects, from one end to the other. */
    readonly objects: any[];
    private readonly reifect;
    protected static customCreate(properties: object): object;
    get start(): any;
    get end(): any;
    private updateCount;
    /**
     * @description Take an object out of the list. The objects between the ends spread out again to fill the
     * gap. An end is replaced by its neighbour, which takes its place.
     * @param {object} object - One of the list's objects.
     */
    deleteObject(object: object): void;
    /** @description Give an object everything that places it, so that it can stand in for another. */
    protected copyInto(object: any, other: any): void;
    private adopt;
}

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
declare class AddObjectListTool<ElementType extends object = object, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    toolName: string;
    /** @description The kind of objects in the lists it draws: anything with a static `create(properties)`. */
    objectType: {
        create(properties: object): object;
    };
    protected currentList: ObjectList;
    dragStart(e: GradumEvent, target: Node): Propagation.propagate | Propagation.stopPropagation;
    drag(e: GradumEvent): Propagation.propagate | Propagation.stopPropagation;
    dragEnd(): void;
    /** @description One object of the list, added to the substrate. Override to make it some other way. */
    protected createObject(substrate: Node): object;
}

export { AddObjectListTool, ObjectList };
