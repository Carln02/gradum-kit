import {GradumInput} from "../input";
import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {GradumEmitter} from "@gradum-kit/core";
import {signal} from "@gradum-kit/core";
import {ValidElement} from "@gradum-kit/core";
import {GradumProperties} from "@gradum-kit/core";

/**
 * @internal
 * @class GradumObjectInput
 * @description A {@link GradumInput} whose backing `element` accessor is reactive, so effects re-run when
 * the underlying input or textarea node is swapped out. Not currently exported or referenced anywhere.
 */
class GradumObjectInput<
    InputTag extends "input" | "textarea" = "input",
    ValueType = string,
    ViewType extends GradumView = GradumView<any, any>,
    DataType extends object = object,
    ModelType extends GradumModel<DataType> = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter,
> extends GradumInput<InputTag, ValueType, ViewType, DataType, ModelType, EmitterType> {
    /**
     * @description The underlying input element, made reactive so effects re-run when it is swapped out.
     */
    @signal public get element(): ValidElement<InputTag> {
        return super.element;
    }

    public set element(value: GradumProperties<InputTag> | ValidElement<InputTag>) {
        super.element = value;
    }
}