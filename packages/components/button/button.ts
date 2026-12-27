import "./button.types";
import "./button.css";
import {GradumRichElement} from "../richElement/richElement";
import {define} from "@gradum-kit/core";
import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {GradumEmitter} from "@gradum-kit/core";
import {ValidTag} from "@gradum-kit/core";

/**
 * @class GradumButton
 * @group Components
 * @category Basics
 *
 * @extends GradumElement
 * @description Button class for creating Gradum button elements.
 */
class GradumButton<
    ElementTag extends ValidTag = any,
    ViewType extends GradumView = GradumView<any, any>,
    DataType extends object = object,
    ModelType extends GradumModel<DataType> = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumRichElement<ElementTag, ViewType, DataType, ModelType, EmitterType> {
}

define(GradumButton);
export {GradumButton};