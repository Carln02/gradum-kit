import {StatefulReifect} from "@gradum-kit/core";
import {StatefulReifectProperties} from "@gradum-kit/core";
import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {GradumSelectElementProperties} from "../selectElement/selectElement.types";
import {Anchor, InOut} from "@gradum-kit/core";
import {Point} from "@gradum-kit/core";
import {AnchorPoint} from "@gradum-kit/core";
import {GradumMarkingMenu} from "./markingMenu";
import {PopupFallbackMode} from "../popup/popup.types";

/**
 * @group Components
 * @category Menus
 */
type GradumMarkingMenuProperties<
    ValueType = string,
    SecondaryValueType = string,
    EntryType extends HTMLElement = HTMLElement,
    ViewType extends GradumView = GradumView,
    DataType extends object = object,
    ModelType extends GradumModel = GradumModel
> = GradumSelectElementProperties<ValueType, SecondaryValueType, EntryType, ViewType, DataType, ModelType> & {
    transition?: StatefulReifect<InOut> | StatefulReifectProperties<InOut>,

    anchor?: AnchorPoint | Anchor | Point,

    startAngle?: number,
    endAngle?: number,

    semiMajor?: number,
    semiMinor?: number,
    angleSkew?: number,
    minDragDistance?: number,
    maxAngleFromEntry?: number,
    hideDelay?: number,

    closeOnChoose?: boolean,
    dismissible?: boolean,
    dismissOnEscape?: boolean,
    dismissOpeners?: boolean,
    releaseChooses?: boolean,
    clickChooses?: boolean,
    highlight?: MarkingMenuHighlight,
    exclusive?: boolean,
    releaseOutside?: MarkingMenuReleaseOutside,
    fallbackModes?: PopupFallbackMode | {x: PopupFallbackMode, y: PopupFallbackMode},
    viewportMargin?: number,
}

/**
 * @type {MarkingMenuHighlight}
 * @group Components
 * @category Menus
 *
 * @description What a marking menu highlights while it follows a press: the entry in the pointer's direction,
 * only the entry under the pointer, or nothing. See {@link GradumMarkingMenu.highlight}.
 */
type MarkingMenuHighlight = "direction" | "hover" | "none";

/**
 * @type {MarkingMenuReleaseOutside}
 * @group Components
 * @category Menus
 *
 * @description What releasing a press a marking menu follows does when it chooses no entry: leave the menu open,
 * or close it. See {@link GradumMarkingMenu.releaseOutside}.
 */
type MarkingMenuReleaseOutside = "keep" | "close";

/**
 * @type {MarkingMenuOpening}
 * @group Components
 * @category Menus
 *
 * @description When a {@link GradumMarkingMenuInteractor} opens its menu: as soon as the hold is long enough, or
 * once the held pointer is released.
 */
type MarkingMenuOpening = "hold" | "release";


declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-marking-menu": GradumMarkingMenu
    }
}

export {GradumMarkingMenuProperties, MarkingMenuHighlight, MarkingMenuReleaseOutside, MarkingMenuOpening};