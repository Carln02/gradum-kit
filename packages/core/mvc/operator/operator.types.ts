import {GradumView} from "../view/view";
import {GradumModel} from "../model/model";
import {GradumEmitter} from "../emitter/emitter";
import {GradumViewProperties} from "../view/view.types";

/**
 * @type {GradumOperatorProperties}
 * @group MVC
 * @category Operator
 *
 * @extends {GradumViewProperties}
 * @template {GradumView} ViewType - The element's view type, if any.
 * @template {GradumModel} ModelType - The element's model type, if any.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if any.
 *
 * @description  Options used to create a new {@link GradumOperator} attached to an element.
 * @property {ViewType} [view] - The MVC view.
 */
type GradumOperatorProperties<
    ViewType extends GradumView = GradumView,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> = GradumViewProperties<ModelType, EmitterType> & {
    view?: ViewType
};

export {GradumOperatorProperties};
