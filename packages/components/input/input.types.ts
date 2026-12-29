import {GradumRichElementProperties} from "../richElement/richElement.types";
import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {GradumProperties} from "@gradum-kit/core";
import {GradumEmitter} from "@gradum-kit/core";
import {ValidElement} from "@gradum-kit/core";
import {GradumInput} from "./input";

/**
 * @type {GradumInputProperties}
 * @group Components
 * @category Basics
 *
 * @template {"input" | "textarea"} InputTag - The tag of the inner input element.
 * @template ValueType - The type the input's string value is converted to and from.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Properties to initialize a {@link GradumInput}. Extends
 * {@link GradumRichElementProperties} without `element` and `elementTag`, which the input sets itself.
 * @property {InputTag} [inputTag="input"] - Whether the field is an `input` or a `textarea`.
 * @property {GradumProperties<InputTag> | ValidElement<InputTag>} [input] - Properties for the inner input
 * element, or an existing element to use instead of creating one.
 * @property {string} [label] - Text of the label shown next to the field.
 * @property {boolean} [locked=false] - Whether the field rejects user edits.
 * @property {boolean} [dynamicVerticalResize=false] - Whether the field grows to fit its content as the
 * user types. Meant for `textarea`.
 * @property {boolean} [fitContent=false] - Whether the field is only as wide as its value, growing and
 * shrinking as it changes.
 * @property {boolean} [plain=false] - Whether the field is drawn as plain text — no box, no border,
 * inheriting colour, font and alignment.
 * @property {RegExp | string} [inputRegexCheck] - Pattern the value must match while typing. Input that
 * would break the match is rejected as it is entered.
 * @property {RegExp | string} [blurRegexCheck] - Pattern the value must match when the field loses focus.
 * @property {boolean} [selectTextOnFocus=false] - Whether focusing the field selects all of its text.
 * @property {ValueType} [value] - Initial value of the field.
 * @property {string} [type] - Value of the input's `type` attribute.
 * @property {string} [placeholder] - Text shown while the field is empty.
 * @property {string} [name] - The field's name, as submitted with a form. Defaults to a random one.
 * @property {string} [pattern] - Value of the input's `pattern` attribute.
 * @property {string} [size] - Value of the input's `size` attribute.
 * @property {string} [autocomplete] - What the browser may fill the field with, such as `"email"`, or `"off"`.
 * @property {string} [inputMode] - Which virtual keyboard to show, such as `"numeric"`.
 * @property {number} [minLength] - The fewest characters accepted.
 * @property {number} [maxLength] - The most characters that can be typed.
 * @property {boolean} [readOnly] - Whether the value can be read and selected but not edited.
 * @property {boolean} [disabled] - Whether the field is disabled: greyed out, unfocusable and left out of a form.
 * @property {boolean} [required] - Whether a form needs the field filled in.
 * @property {boolean} [spellcheck] - Whether the browser checks the field's spelling.
 * @property {number} [rows] - Visible lines, for a `textarea`.
 * @property {number} [cols] - Visible width in characters, for a `textarea`.
 * Each of these is set on the inner field, and stays readable and writable on the input.
 */
type GradumInputProperties<
    InputTag extends "input" | "textarea" = "input",
    ValueType = string,
    ViewType extends GradumView = GradumView,
    DataType extends object = object,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter,
> = Omit<GradumRichElementProperties<InputTag, ViewType, DataType, ModelType, EmitterType>, "element" | "elementTag"> & {
    inputTag?: InputTag;
    input?: GradumProperties<InputTag> | ValidElement<InputTag>,
    label?: string,

    locked?: boolean,
    dynamicVerticalResize?: boolean,
    fitContent?: boolean,
    plain?: boolean,

    inputRegexCheck?: RegExp | string,
    blurRegexCheck?: RegExp | string,

    selectTextOnFocus?: boolean,

    value?: ValueType,
    type?: string,
    placeholder?: string,
    name?: string,
    pattern?: string,
    size?: string,
    autocomplete?: string,
    inputMode?: string,
    minLength?: number,
    maxLength?: number,
    readOnly?: boolean,
    disabled?: boolean,
    required?: boolean,
    spellcheck?: boolean,
    rows?: number,
    cols?: number,
};


declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-input": GradumInput
    }
}

export {GradumInputProperties};