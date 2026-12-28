import {
    gradum,
    GradumDragEvent,
    GradumEvent,
    GradumEventName,
    GradumInteractor,
    listener,
    Propagation,
    GradumEmitter,
    GradumModel,
    GradumView
} from "@gradum-kit/core";
import type {Toolglass} from "./toolglass";
import type {ToolglassSlot} from "./toolglass.slot";

//In edit mode, drags a copy of anything that carries a tool. Dropped on a slot, it gives the slot its tool.
//What a slot holds can be dragged to another one, or out of the toolglass to empty the slot.
class ToolglassEditInteractor<
    ElementType extends Toolglass = Toolglass,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumInteractor<ElementType, ViewType, ModelType, EmitterType> {
    public keyName = "edit";

    //Caught on the way down, so that neither the current tool nor the one being dragged acts.
    public accessor target: Node = document;
    public options = {capture: true};

    protected dragged: HTMLElement;

    //Comes before each input event, for others to react to it.
    @listener() protected interact(e: GradumEvent) {
        if (this.dragged || (e.inputEventName === GradumEventName.dragStart && this.findElementWithTool(e)))
            return Propagation.stopPropagation;
    }

    //Only a drag it takes is stopped. Caught on the way down, stopping any other would keep it from every tool.
    @listener() protected dragStart(e: GradumDragEvent) {
        this.dragged = this.findElementWithTool(e);
        if (this.dragged) return Propagation.stopPropagation;
    }

    @listener() protected drag(e: GradumDragEvent) {
        if (!this.dragged) return;
        gradum(this.dragged).feedforward({
            wrap: true,
            parent: document.body,
            classes: "toolglass-preview",
            centerAnchor: true,
            position: e.position,
            cloneOptions: {exclude: ["tools"], deepCloneNodes: true}
        });
        this.highlight(this.element.getSlotAt(e.position));
        return Propagation.stopPropagation;
    }

    @listener() protected dragEnd(e: GradumDragEvent) {
        if (!this.dragged) return;
        const from = this.element.slots.find(slot => slot === this.dragged);
        const to = this.element.getSlotAt(e.position);
        if (!from) to?.fill(this.dragged);
        else if (!to) from.clear();
        else if (to !== from) to.take(from);

        this.dragged = undefined;
        this.highlight(undefined);
        return Propagation.stopPropagation;
    }

    protected highlight(slot: ToolglassSlot) {
        this.element.slots.forEach(entry => gradum(entry).toggleClass("targeted", entry === slot));
    }

    protected findElementWithTool(e: GradumEvent): HTMLElement {
        if (!this.element.editing) return;
        let node = e.target as HTMLElement;
        while (node && !gradum(node).isTool(this.manager)) node = node.parentElement;
        return node;
    }
}

export {ToolglassEditInteractor};
