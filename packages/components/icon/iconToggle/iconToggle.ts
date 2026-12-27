import {GradumIcon} from "../icon";
import {define} from "@gradum-kit/core";
import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {auto} from "@gradum-kit/core";
import {gradum} from "@gradum-kit/core";
import {GradumEmitter} from "@gradum-kit/core";
import {DefaultEventName} from "@gradum-kit/core";
import {GradumIconToggleProperties} from "./iconToggle.types";

/**
 * @group Components
 * @category Basics
 */
class GradumIconToggle<
    ViewType extends GradumView = GradumView<any, any>,
    DataType extends object = object,
    ModelType extends GradumModel<DataType> = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumIcon<ViewType, DataType, ModelType, EmitterType> {
     public declare readonly properties: GradumIconToggleProperties;
    /**
     * @description Whether a click that toggles this icon stops propagating, keeping ancestors from also
     * reacting to it.
     */
    public stopPropagationOnClick: boolean = true;

    /**
     * @description Called with the new state whenever the icon is toggled.
     */
    public onToggle: (value: boolean, el: GradumIconToggle) => void;
    private clickListener = () => {
        this.toggle();
        return this.stopPropagationOnClick;
    }

    /**
     * @description Whether the icon is currently toggled on. Assigning fires
     * {@link GradumIconToggle.onToggle}.
     */
    @auto({initialValue: false})
    public set toggled(value: boolean) {
        if (this.onToggle) this.onToggle(value, this);
    }

    /**
     * @description Whether clicking the icon toggles it. Assigning attaches or removes the click listener.
     */
    @auto({initialValue: false})
    public set toggleOnClick(value: boolean) {
        if (value) gradum(this).on(DefaultEventName.click, this.clickListener);
        else gradum(this).removeListener(DefaultEventName.click, this.clickListener);
    }

    /**
     * @function toggle
     * @description Flip the icon's state, firing {@link GradumIconToggle.onToggle}.
     */
    public toggle() {
        this.toggled = !this.toggled;
    }
}

define(GradumIconToggle);
export {GradumIconToggle};