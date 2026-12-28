import {
    Anchor,
    AnchorPoint,
    signal,
    effect,
    define,
    GradumElement,
    gradum,
    GradumEmitter,
    GradumModel,
    GradumView
} from "@gradum-kit/core";

/**
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its view.
 * @template {object} [DataType=object] - The type of its data.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter<any>] - The type of its emitter.
 * @description A grip on a {@link SelectionBox}: placed on one of its corners or edges, it applies the tool it
 * carries to the box's target.
 */
class SelectionBoxHandle<
    ViewType extends GradumView = GradumView<any, any>,
    DataType extends object = object,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter<any>
> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    /** @description Where on the box the handle sits. */
    @signal public anchor: Anchor;

    /** @description Whether the handle sits next to its corner, outside the box, rather than centered on it. */
    @signal public outside: boolean = false;

    @effect private updateAnchor() {
        const corner = AnchorPoint.enumToPoint(this.anchor);
        const shift = (side: number) => !this.outside ? -50 : side < 0 ? -100 : 0;
        gradum(this).setStyles({
            left: `${(corner.x + 100) / 2}%`,
            top: `${(corner.y + 100) / 2}%`,
            transform: `translate(${shift(corner.x)}%, ${shift(corner.y)}%)`
        });
    }

    public retarget(target: Node) {
        gradum(this).embedTool(target);
    }
}

define(SelectionBoxHandle, "selection-box-handle");

export {SelectionBoxHandle};
