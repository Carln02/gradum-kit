import {GradumOperator, gradum} from "../../../../../build/gradum-kit.esm";
import {SelectionBox} from "./selectionBox";

//Shows a selection box over the element for as long as it is selected.
export class SelectionBoxOperator extends GradumOperator<Element> {
    public keyName = "selectionBox";
    protected box: SelectionBox;

    protected readonly updateBox = (selected: boolean) => {
        if (selected && !this.box) this.box = SelectionBox.create();
        if (selected) {
            this.box.retarget(this.element);
            gradum(document.body).addChild(this.box);
        } else {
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
