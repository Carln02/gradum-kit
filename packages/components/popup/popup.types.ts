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
    nested?: boolean,
    dismissOpeners?: boolean,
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
 * @description Why something was dismissed by {@link lightDismiss}: a press outside it, the Escape key, or the
 * one it was opened from closing.
 */
type LightDismissReason = "press" | "escape" | "opener";

/**
 * @type {LightDismissOptions}
 * @group Components
 * @category Containers
 *
 * @description How {@link lightDismiss} closes something.
 * @property {(reason: LightDismissReason, e?: Event) => void} onDismiss - Closes it. Called once, after which
 * nothing is listened to anymore. Given the press or key that closed it, and no event when it closes with what it
 * was opened from.
 * @property {boolean} [escape=true] - Whether the Escape key closes it.
 * @property {(e: Event) => boolean} [isInside] - Whether a press is inside it, which leaves it open. Defaults to the
 * press's path going through the element. Give it to count more as inside, such as the button that opens it.
 * @property {Node | null} [openedFrom] - What it was opened from, such as the button pressed. Opened from inside
 * something else shown by {@link lightDismiss}, it belongs to that one. Defaults to the element itself, which belongs
 * to whatever it sits in. `null` keeps it apart, closed on its own by any press outside it.
 * @property {boolean} [dismissOpeners=false] - Whether a press outside it also closes what it was opened from, and
 * what that was opened from, and so on, stopping at the first one the press is inside. By default a press closes
 * only it, and the next press the one below. The Escape key always closes one layer.
 */
type LightDismissOptions = {
    onDismiss: (reason: LightDismissReason, e?: Event) => void,
    escape?: boolean,
    isInside?: (e: Event) => boolean,
    openedFrom?: Node | null,
    dismissOpeners?: boolean,
};

declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-popup": GradumPopup
    }
}

export {GradumPopupProperties, PopupFallbackMode, LightDismissOptions, LightDismissReason};