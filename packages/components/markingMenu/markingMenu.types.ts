import {StatefulReifect} from "@gradum-kit/core";
import {StatefulReifectProperties} from "@gradum-kit/core";
import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {GradumSelectElementProperties} from "../selectElement/selectElement.types";
import {Anchor, InOut} from "@gradum-kit/core";
import {Point} from "@gradum-kit/core";
import {AnchorPoint} from "@gradum-kit/core";
import {GradumMarkingMenu} from "./markingMenu";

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
    hideDelay?: number
}


declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-marking-menu": GradumMarkingMenu
    }
}

export {GradumMarkingMenuProperties};