import {CloneElementOptions, gradum, GradumDragEvent, GradumMovable, GradumOperator, Point, GradumEmitter, GradumModel, GradumView} from "@gradum-kit/core";
import "./dragAndDrop.css";
import {DragAndDrop} from "./dragAndDrop";

/**
 * @template {Element} [ElementType=Element] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Lets objects be dragged out of a container and dropped into one. Attach it to the container: its
 * objects can then be carried away with the select tool, and objects carried over it can be dropped in.
 *
 * Which objects it takes is up to {@link accepts}. By default, its own, and those of containers in the same
 * {@link group}, so that nothing has to be said about the objects themselves.
 *
 * Each step is a method to override, in a subclass: whether an object can be picked up ({@link canDrag}), what
 * follows the pointer ({@link createCopy}), what shows while one is carried over ({@link dragOver},
 * {@link dragLeave}), and what dropping does ({@link drop}). A subclass keeps the key `"dragAndDrop"`, so it
 * replaces the one a component has by default.
 */
class DragAndDropOperator<
    ElementType extends Element = Element,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumOperator<ElementType, ViewType, ModelType, EmitterType> {
    public keyName = "dragAndDrop";

    /** @description How the carried copy is cloned: without the object's tools, so it activates nothing, and
     * with the nodes its fields hold, such as a button's icon, so it looks the same. */
    public cloneOptions: CloneElementOptions = {exclude: ["tools"], deepCloneNodes: true};

    //A group assigned before the operator was attached, written onto the container once it is.
    private heldGroup: string;

    /**
     * @description Containers in the same group exchange objects. Without a group, a container only takes back
     * its own objects. Kept on the container as `dragGroup`, so a component can declare it as one of its fields.
     * Assigned before the operator is attached, it is kept, and written onto the container when it initializes.
     */
    public get group(): string {
        return (this.element as {dragGroup?: string})?.dragGroup ?? this.heldGroup;
    }

    public set group(value: string) {
        if (this.element) (this.element as {dragGroup?: string}).dragGroup = value;
        else this.heldGroup = value;
    }

    public initialize() {
        if (this.heldGroup !== undefined) {
            (this.element as {dragGroup?: string}).dragGroup = this.heldGroup;
            this.heldGroup = undefined;
        }
        super.initialize();
    }

    /** @description The node its objects are in, and are dropped into. The element's child handler. */
    public get container(): Node {
        return gradum(this.element).childHandler ?? this.element;
    }

    /** @description Whether an object can be picked up from this container. By default, any of its objects. */
    public canDrag(object: Node): boolean {
        return object.parentNode === this.container;
    }

    /**
     * @description Whether this container takes an object carried from another, or from itself. By default,
     * from itself or from a container in the same {@link group}, and never a container that holds this one.
     * @param {Node} object - The object carried.
     * @param {DragAndDropOperator} from - The container it was picked up from.
     */
    public accepts(object: Node, from: DragAndDropOperator<any>): boolean {
        if (object.contains(this.element)) return false;
        return from === this || (this.group !== undefined && from.group === this.group);
    }

    /** @description Start carrying one of this container's objects. Override to carry it some other way. */
    public startDrag(object: Node, e: GradumDragEvent): DragAndDrop {
        return new DragAndDrop(object, this, e);
    }

    /**
     * @description Where one of its objects would be dropped: the innermost container under a point, in viewport
     * coordinates. Feedforward copies are seen through, so the copy under the pointer never hides what it is over.
     */
    public containerAt(position: Point): DragAndDropOperator<any> {
        if (typeof document.elementsFromPoint !== "function") return;
        const hit = document.elementsFromPoint(position.x, position.y).find(hit => !gradum(hit).isFeedforward);
        return hit && gradum(hit).closestPiece(DragAndDropOperator);
    }

    /** @description What follows the pointer while one of its objects is carried. By default, a copy of it. */
    public createCopy(object: Node, e: GradumDragEvent): GradumMovable {
        return gradum(object).feedforward({
            type: "dragAndDropCopy",
            wrap: true,
            parent: document.body,
            translation: e.position,
            centerAnchor: true,
            classes: "drag-copy",
            cloneOptions: this.cloneOptions
        }) as GradumMovable;
    }

    /** @description An object it {@link accepts} is carried over it. Called on every move. Nothing by default. */
    public dragOver(object: Node, e: GradumDragEvent): void {}

    /** @description The object carried over it went elsewhere, or was dropped elsewhere. Nothing by default. */
    public dragLeave(object: Node): void {}

    /**
     * @description An object it accepts was released over it. By default, added at the end of its objects.
     * Whatever {@link dragOver} showed is this method's to clear.
     */
    public drop(object: Node, e: GradumDragEvent, from: DragAndDropOperator<any>): void {
        this.dragLeave(object);
        gradum(this.container).addChild(object);
    }
}

export {DragAndDropOperator};
