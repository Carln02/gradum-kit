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
    dismissible?: boolean,
    dismissOnEscape?: boolean,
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

/**
 * @type {LightDismissReason}
 * @group Components
 * @category Containers
 *
 * @description Why something was dismissed by {@link lightDismiss}: a press outside it, or the Escape key.
 */
type LightDismissReason = "press" | "escape";

/**
 * @type {LightDismissOptions}
 * @group Components
 * @category Containers
 *
 * @description How {@link lightDismiss} closes something.
 * @property {(reason: LightDismissReason, e: Event) => void} onDismiss - Closes it. Called once, after which
 * nothing is listened to anymore.
 * @property {boolean} [escape=true] - Whether the Escape key closes it.
 * @property {(e: Event) => boolean} [isInside] - Whether a press is inside it, which leaves it open. Defaults to the
 * press's path going through the element. Give it to count more as inside, such as the button that opens it.
 */
type LightDismissOptions = {
    onDismiss: (reason: LightDismissReason, e: Event) => void,
    escape?: boolean,
    isInside?: (e: Event) => boolean,
};

declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-popup": GradumPopup
    }
}

export {GradumPopupProperties, PopupFallbackMode, LightDismissOptions, LightDismissReason};