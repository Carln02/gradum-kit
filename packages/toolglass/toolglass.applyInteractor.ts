import {gradum, GradumEvent, GradumEventName, GradumInteractor, listener, Point} from "@gradum-kit/core";
import type {Toolglass} from "./toolglass";

//Pressing on a filled slot acts on the object under it, with the slot's tool. A drag stays with the object it began on.
class ToolglassApplyInteractor extends GradumInteractor<Toolglass> {
    public keyName = "apply";

    //On the way down, so that the slot has its target before its tool acts.
    public options = {capture: true};

    @listener() protected interact(e: GradumEvent) {
        if (e.inputEventName !== GradumEventName.clickStart) return;
        const slot = this.element.slots.find(slot => slot.contains(e.target as Node));
        if (!slot?.tool) return;
        //While editing, a slot acts on nothing.
        gradum(slot).embedTool(this.element.editing ? undefined
            : document.elementsFromPoint(e.position.x, e.position.y).find(element => !this.element.contains(element)));
    }
}

export {ToolglassApplyInteractor};
