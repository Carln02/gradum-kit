import {GradumTool, GradumEvent, signal, input, gradum, effect, DefaultEventName, Propagation, behavior, Color} from "../../../../build/gradum-kit.esm";

//Bucket tool
export class BucketTool extends GradumTool {
    public toolName = "bucket"; //Define the tool name

    @signal public color: Color = new Color(); //Signal to fire @effect callbacks when the value changes
    private colorInput: HTMLInputElement;

    public openPickerOnClick: boolean = true;

    //Equivalent to gradum(tool).addToolBehavior("click", "bucket", (e, el) => {...});
    @behavior() public click(e: GradumEvent, el: Element) {
        if ("color" in el && el.color instanceof Color) {
            el.color = this.color;
            return Propagation.stopPropagation;
        }
    }

    //Function that sets up sub-elements. Called on creation.
    protected setupUIElements() {
        super.setupUIElements();
        this.colorInput = input({type: "color", style: "visibility: hidden; position: absolute"});
    }

    //Function that adds the sub-elements to the document. Called on creation.
    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild(this.colorInput);
    }

    //Function that sets up event listeners. Called on creation.
    protected setupUIListeners() {
        super.setupUIListeners();
        gradum(this).on(DefaultEventName.click, () => {if (this.openPickerOnClick) this.colorInput.click()});
        gradum(this.colorInput).on(DefaultEventName.input, () => {this.color = Color.from(this.colorInput.value)});
    }

    @effect private updateBorderColor() {
        gradum(this).setStyle("borderColor", this.color.toString());
    }
}