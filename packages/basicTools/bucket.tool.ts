import {
    GradumTool,
    GradumEvent,
    toolSignal,
    input,
    gradum,
    effect,
    DefaultEventName,
    Propagation,
    behavior,
    Color,
    GradumEmitter,
    GradumModel,
    GradumView, MetadataKey
} from "@gradum-kit/core";
import {hasTrait} from "./basicTools.utils";

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Bucket tool. Paints the color it holds onto any target with a `color` that is `paintable`, or
 * failing that `modifiable` (see {@link hasTrait}). Clicking an element
 * that carries it opens a color picker, which sets that color.
 */
class BucketTool<
    ElementType extends object = object,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    public toolName = "bucket"; //Define the tool name

    /**
     * @description The color the bucket paints with. Shared by every element carrying the bucket.
     */
    @toolSignal() public color: Color = new Color();

    /**
     * @description The hidden color input the picker opens from, placed in the element carrying the tool. Its
     * defaults are never prevented, so the picker opens inside a container that prevents them.
     */
    protected colorInput: HTMLInputElement;

    /**
     * @description Whether clicking the element that carries the tool opens the color picker. Defaults to true.
     */
    public openPickerOnClick: boolean = true;

    //Equivalent to gradum(tool).addToolBehavior("click", "bucket", (e, el) => {...});
    @behavior() public click(e: GradumEvent, el: Element) {
        if (!BucketTool.isPaintable(el, e, this.element)) return Propagation.propagate;
        if ("color" in el && el.color instanceof Color) {
            el.color = this.color;
            return Propagation.stopPropagation;
        }
    }

    /**
     * @description Whether the tool may paint an object: its `paintable` if set, and otherwise its `modifiable`
     * (see {@link hasTrait}).
     * @param {object} el - The object the tool is applied to.
     * @param {GradumEvent} [e] - The event the tool is applied with, to leave the object alone when the press began
     * on a part of it that prevents modification.
     * @param {object} [carrier] - The element carrying the tool, whose own parts never prevent it.
     * @returns {boolean} Whether the tool applies.
     */
    public static isPaintable(el: object, e?: GradumEvent, carrier?: object): boolean {
        return hasTrait(el, MetadataKey.paintable, e, carrier);
    }

    //Function that sets up sub-elements. Called on creation.
    protected setupUIElements() {
        super.setupUIElements();
        this.colorInput = input({type: "color", style: "visibility: hidden; position: absolute"});
        //Only the tool clicks the input, so its default, opening the picker, is always wanted.
        gradum(this.colorInput).preventDefaults = false;
    }

    //Function that adds the sub-elements to the document. Called on creation.
    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild(this.colorInput);
    }

    //Function that sets up event listeners. Called on creation.
    protected setupUIListeners() {
        super.setupUIListeners();
        gradum(this).on(DefaultEventName.click, this.openPicker);
        gradum(this.colorInput).on(DefaultEventName.input, () => {
            this.color = Color.from(this.colorInput.value)
        });
    }

    /**
     * @description Open the color picker, if {@link openPickerOnClick} allows it.
     */
    protected openPicker = () => {
        if (this.openPickerOnClick) this.colorInput.click()
    };

    @effect private updateBorderColor() {
        gradum(this).setStyle("borderColor", this.color.toString());
    }

    //Called when the tool is removed from its element.
    public detach() {
        gradum(this).removeListener(DefaultEventName.click, this.openPicker)
            .setStyle("borderColor", "", true);
        super.detach();
    }
}

export {BucketTool};
