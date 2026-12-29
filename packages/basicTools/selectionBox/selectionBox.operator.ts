import {GradumOperator, gradum, GradumEmitter, GradumModel, GradumView, MetadataKey} from "@gradum-kit/core";
import "../basicTools.types";
import {SelectionBox} from "./selectionBox";

/**
 * @template {Element} [ElementType=Element] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Shows a {@link SelectionBox} around its element for as long as the element is selected.
 */
class SelectionBoxOperator<
    ElementType extends Element = Element,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumOperator<ElementType, ViewType, ModelType, EmitterType> {
    public keyName = "selectionBox";

    /**
     * @description The class of box to show, such as a subclass of {@link SelectionBox}. Read when the box is
     * first needed. Any subclass is accepted, whatever its type parameters.
     */
    public boxType: {prototype: SelectionBox<any, any, any, any>, create: typeof SelectionBox.create} = SelectionBox;

    /**
     * @description Properties given to the box when it is created, such as its `placement` or `zIndex`.
     */
    public boxProperties: Partial<Pick<SelectionBox, "placement" | "zIndex">> & Record<string, any> = {};

    /** @description The box, once the element has been selected. */
    public box: SelectionBox;

    protected readonly updateBox = (selected: boolean) => {
        //An element that turns its box off is still selected, only without the box.
        if (selected && gradum(this.element).metadata?.get(MetadataKey.selectionBox) === false) selected = false;
        if (selected && !this.box) this.box = this.boxType.create({...this.boxProperties});
        if (selected) this.box.retarget(this.element);
        else {
            this.box?.clear();
            this.box?.remove();
        }
    };

    protected setupChangedCallbacks() {
        super.setupChangedCallbacks();
        gradum(this.element).onSelected.add(this.updateBox);
    }

    public detach() {
        gradum(this.element).onSelected.remove(this.updateBox);
        this.updateBox(false);
        return super.detach();
    }
}

export {SelectionBoxOperator};
