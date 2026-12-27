import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {GradumElementProperties} from "@gradum-kit/core";
import {GradumEmitter} from "@gradum-kit/core";
import {Coordinate} from "@gradum-kit/core";
import {GradumPopup} from "./popup";

/**
 * @group Components
 * @category Containers
 */
type GradumPopupProperties<
    ViewType extends GradumView = GradumView,
    DataType extends object = object,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> = GradumElementProperties<ViewType, DataType, ModelType, EmitterType> & {
    anchor?: Element,
    popupPosition?: Coordinate,
    anchorPosition?: Coordinate,
    fallbackModes?: PopupFallbackMode | Coordinate<PopupFallbackMode>,
    viewportMargin?: number | Coordinate,
    offsetFromAnchor?: number | Coordinate,
};

/**
 * @group Components
 * @category Containers
 */
enum PopupFallbackMode {
    invert = "invert",
    offset = "offset",
    none = "none"
}

declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-popup": GradumPopup
    }
}

export {GradumPopupProperties, PopupFallbackMode};