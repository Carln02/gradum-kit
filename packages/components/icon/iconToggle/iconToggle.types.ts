import {GradumIconProperties} from "../icon.types";
import {GradumIconToggle} from "./iconToggle";
import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {GradumEmitter} from "@gradum-kit/core";

/**
 * @group Components
 * @category Basics
 */
type GradumIconToggleProperties<
    ViewType extends GradumView = GradumView,
    DataType extends object = object,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> = GradumIconProperties<ViewType, DataType, ModelType, EmitterType> & {
    toggled?: boolean,
    toggleOnClick?: boolean,
    stopPropagationOnClick?: boolean,
    onToggle?: (value: boolean, el: GradumIconToggle) => void,
}

declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-icon-toggle": GradumIconToggle
    }
}

export {GradumIconToggleProperties};