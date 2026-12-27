import {Reifect} from "@gradum-kit/core";
import {StatelessReifectProperties} from "@gradum-kit/core";
import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {GradumElementProperties} from "@gradum-kit/core";
import {Direction, Range} from "@gradum-kit/core";
import {PartialRecord} from "@gradum-kit/core";
import {GradumEmitter} from "@gradum-kit/core";
import {GradumSelectWheel} from "./selectWheel";

/**
 * @group Components
 * @category Menus
 */
type GradumSelectWheelProperties<
    ValueType = string,
    SecondaryValueType = string,
    EntryType extends HTMLElement = HTMLElement,
    ViewType extends GradumView = GradumView,
    DataType extends object = object,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> = GradumElementProperties<ViewType, DataType, ModelType, EmitterType> & {
    direction?: Direction,
    reifect?: Reifect | StatelessReifectProperties,

    generateCustomStyling?: (properties: GradumSelectWheelStylingProperties)
        => string | PartialRecord<keyof CSSStyleDeclaration, string | number>;

    size?: number | Record<Range, number>,
    opacity?: Record<Range, number>,
    scale?: Record<Range, number>,

    alwaysOpen?: boolean,
}

/**
 * @group Components
 * @category Menus
 */
type GradumSelectWheelStylingProperties = {
    element: HTMLElement,
    translationValue: number,
    scaleValue: number,
    opacityValue: number,
    size: Record<Range, number>,
    defaultComputedStyles: PartialRecord<keyof CSSStyleDeclaration, string | number>
};


declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-select-wheel": GradumSelectWheel
    }
}

export {GradumSelectWheelProperties, GradumSelectWheelStylingProperties};