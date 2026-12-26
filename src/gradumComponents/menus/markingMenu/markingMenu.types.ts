import {StatefulReifect} from "../../wrappers/statefulReifect/statefulReifect";
import {StatefulReifectProperties} from "../../wrappers/statefulReifect/statefulReifect.types";
import {GradumView} from "../../../mvc/view/view";
import {GradumModel} from "../../../mvc/model/model";
import {GradumSelectElementProperties} from "../../basics/selectElement/selectElement.types";
import {Anchor, InOut} from "../../../types/enums.types";
import {Point} from "../../datatypes/point/point";
import {AnchorPoint} from "../../datatypes/anchorPoint/anchorPoint";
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


declare module "../../../types/element.types" {
    interface GradumElementTagNameMap {
        "gradum-marking-menu": GradumMarkingMenu
    }
}

export {GradumMarkingMenuProperties};