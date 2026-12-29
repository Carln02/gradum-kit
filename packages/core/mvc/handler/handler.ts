import {disposeEffect, initializeEffects} from "../../decorators/reactivity/reactivity";
import {GradumModel} from "../model/model";
import {addRegistryCategory, define} from "../../decorators/define/define";
import {createPiece, curryPiece} from "../view/piece";
import {GradumPieceProperties} from "../view/view.types";

/**
 * @class GradumHandler
 * @group MVC
 * @category Handler
 *
 * @template {GradumModel} ModelType - The element's MVC model type.
 * @description Holds model-level logic that would otherwise crowd the model itself. A handler sees only
 * `this.model` — no element and no view — so use it for computations and edits over the model's data, and
 * reach for a {@link GradumOperator} when the DOM is involved. Register one with the `@handler` decorator.
 */
class GradumHandler<ModelType extends GradumModel = GradumModel> {
    /**
     * @description The key of the handler. Used to retrieve it in the main component. If not set, if the element's
     * class name is MyElement and the handler's class name is MyElementSomethingHandler, the key would
     * default to "something".
     */
    public keyName: string;

    /**
     * @description The model this handler operates on. Assigned by the MVC wiring when the handler is
     * registered, so it is set by the time `initialize` runs.
     */
    public model: ModelType;

    /**
     * @readonly
     * @description Whether {@link GradumHandler.initialize} has run.
     */
    public initialized: boolean = false;

    /**
     * @function create
     * @static
     * @description Build a handler with the given values, attached to nothing yet. It does nothing until it is
     * added to an element or a model, which gives it its model, and initializes it as a handler listed by class
     * would be. The values are assigned after the handler's own field initializers, so they win over them.
     * @template {{prototype: object}} This - The class `create` is called on.
     * @param {GradumPieceProperties} [properties={}] - The values to assign, by field name.
     * @returns {object} The handler, typed as the class this was called on.
     * @example
     * ```ts
     * Notes.create({handlers: NotesHandler.create({limit: 20})});
     * ```
     */
    public static create<This extends {prototype: object}>(
        this: This, properties: GradumPieceProperties<This["prototype"]> = {}
    ): This["prototype"] {
        return createPiece(this as any, properties);
    }

    /**
     * @function curry
     * @static
     * @description The class with some of its values set in advance: a subclass, used wherever the class is, whose
     * instances each start with those values. Suits a class position, such as `defaultProperties`, where each
     * element needs its own instance. It keeps the class's name, so its instances are given the same key.
     * @template {{prototype: object}} This - The class `curry` is called on.
     * @param {GradumPieceProperties} [properties={}] - The values each instance starts with, by field name.
     * @returns {This} The subclass.
     * @example
     * ```ts
     * static defaultProperties = {handlers: NotesHandler.curry({limit: 20})};
     * ```
     */
    public static curry<This extends {prototype: object} & (new (...args: any[]) => object)>(
        this: This, properties: GradumPieceProperties<This["prototype"]> = {}
    ): This {
        return curryPiece(this, properties);
    }

    /**
     * @constructor
     * @description Create a handler. Handlers are normally constructed without arguments — the MVC wiring
     * binds {@link GradumHandler.model} when the handler is registered on its model.
     * @param {ModelType} [model] - The model to bind. Omit it to let the MVC wiring bind one on registration.
     */
    public constructor(model?: ModelType) {
        if (model) this.model = model;
        this.setup();
    }

    /**
     * @function setup
     * @description Called in the constructor. Use for setup that should happen at instantiation,
     * before `this.initialize()` is called.
     * @protected
     */
    protected setup(): void {}

    /**
     * @function initialize
     * @description Starts the handler's `@effect` methods. Called by the MVC wiring once the handler's
     * model is bound; there is no need to call it by hand.
     *
     * Not done in the constructor: a method decorator registers its effect as the instance is built, after
     * the base constructor has run, so effects started there would be started before there were any — and
     * before {@link GradumHandler.model} was bound for them to read.
     */
    public initialize(): void {
        if (this.initialized) return;
        this.initialized = true;
        initializeEffects(this);
    }

    /**
     * @function detach
     * @description Stops the handler's `@effect` methods, so a handler removed from a model stops
     * recomputing against the model it is about to lose. Called for you when the handler is removed;
     * initializing it again starts them.
     *
     * A handler sees no element and no view, so there is nothing else of its to take back.
     */
    public detach(): void {
        if (!this.initialized) return;
        this.initialized = false;
        disposeEffect(this);
    }
}

addRegistryCategory(GradumHandler);
define(GradumHandler);
export {GradumHandler};