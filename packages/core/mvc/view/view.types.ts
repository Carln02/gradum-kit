import {GradumModel} from "../model/model";
import {GradumEmitter} from "../emitter/emitter";

/**
 * @group MVC
 * @category Model
 */
type MvcBlocksType<
    Type extends "array" | "map" = "map",
    BlockType extends object = object
> = Type extends "map" ? Map<string, BlockType> : BlockType[];

/**
 * @group MVC
 * @category Model
 */
type MvcBlockKeyType<Type extends "array" | "map" = "map"> = Type extends "map" ? string : number;

/**
 * @group MVC
 * @category Model
 */
type MvcFlatKeyType<B extends "array" | "map"> = B extends "array" ? number : string;

/**
 * @type {GradumViewProperties}
 * @group MVC
 * @category View
 *
 * @template {GradumModel} ModelType - The element's model type.
 * @template {GradumEmitter} EmitterType - The element's emitter type.
 * @description Properties used to construct a {@link GradumView}.
 * @property {ModelType} [model] - The model the view reads from. Omit for a view with no state of its own.
 * @property {EmitterType} [emitter] - The emitter shared with the element and its operators.
 */
type GradumViewProperties<
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter,
> = {
    model?: ModelType,
    emitter?: EmitterType,
};

/**
 * @type {GradumPieceProperties}
 * @group MVC
 * @category View
 *
 * @template {object} Type - The piece.
 * @description What `create` and `curry` take for a view, operator, interactor, tool, constrainer or handler: any of
 * its fields. Not its element, view, model or emitter: a piece is given those when it is attached to an element.
 */
type GradumPieceProperties<Type extends object = object> = Partial<Omit<Type, "element" | "view" | "model" | "emitter">>;

export {GradumViewProperties, GradumPieceProperties, MvcBlockKeyType, MvcBlocksType, MvcFlatKeyType};