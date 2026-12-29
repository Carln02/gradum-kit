import {GradumInteractorProperties} from "./interactor.types";
import {GradumEventManager} from "../../eventHandling/gradumEventManager/gradumEventManager";
import {GradumView} from "../view/view";
import {ListenerOptions} from "../../datatypes/listener/listener.types";
import {GradumEmitter} from "../emitter/emitter";
import {GradumModel} from "../model/model";
import {GradumOperator} from "../operator/operator";
import {addRegistryCategory, define} from "../../decorators/define/define";
import {reattachListenersAndBehaviors} from "../../decorators/listener/listener";

/**
 * @class GradumInteractor
 * @group MVC
 * @category Interactor
 *
 * @extends GradumOperator
 * @template {object} ElementType - The type of the main component.
 * @template {GradumView} ViewType - The element's MVC view type.
 * @template {GradumModel} ModelType - The element's MVC model type.
 * @template {GradumEmitter} EmitterType - The element's MVC emitter type.
 * @description Class representing an MVC interactor. It holds event listeners to set up on the element itself, or
 * the custom defined target.
 */
class GradumInteractor<
    ElementType extends object = object,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumOperator<ElementType, ViewType, ModelType, EmitterType> {
    /**
     * @description The key of the interactor. Used to retrieve it in the main component. If not set, if the element's
     * class name is MyElement and the interactor's class name is MyElementSomethingInteractor, the key would
     * default to "something".
     */
    public declare keyName: string;

    private declare _target: Node;

    /**
     * @description The node the interactor's `@listener` methods are bound to. Defaults to the element it is
     * attached to, or the node behind it: attached to another element, it listens there.
     *
     * It can be changed at any point: assigning after the interactor has initialized takes the listeners off
     * the old node and binds them to the new one, so an interactor can follow a target that is only known
     * later — a parent assigned during layout, or a node another view creates. Assigning before it initializes
     * simply decides where they will first be bound.
     */
    public get target(): Node {
        if (this._target) return this._target;
        const host = this.element as any;
        return host instanceof Node ? host : host?.element instanceof Node ? host.element : undefined;
    }

    public set target(value: Node) {
        if (this._target === value) return;
        this._target = value;
        //A no-op until the listeners have actually been bound once, so setting a target during construction
        //does not reach forward and bind them before the interactor has initialized.
        reattachListenersAndBehaviors(this);
    }

    /**
     * @readonly
     * @description The name of the tool (if any) to listen for.
     */
    public readonly toolName: string;

    /**
     * @readonly
     * @description The associated event manager. Defaults to `GradumEventManager.instance`.
     */
    public readonly manager: GradumEventManager;

    /**
     *
     * @readonly
     * @description Optional custom options to define per event type.
     */
    public readonly options: ListenerOptions;

    /**
     * @constructor
     * @description Create an interactor, bound to an element when it is attached to one. Anything omitted from
     * `properties` falls back to the value already declared on the instance, then to a default — the event
     * manager to {@link GradumEventManager.instance}, and the listener options to an empty object.
     * @param {GradumInteractorProperties} [properties={}] - The tool name, target, event manager, and listener
     * options.
     */
    public constructor(properties: GradumInteractorProperties<ViewType, ModelType, EmitterType> = {}) {
        super(properties);
        this.manager = properties.manager ?? this.manager ?? GradumEventManager.instance;
        this.toolName = properties.toolName ?? this.toolName ?? undefined;
        this.options = properties.listenerOptions ?? {};

        //Read-only in a subclass that fixes its own target.
        if (properties.target) try {this.target = properties.target} catch {}
    }
}

addRegistryCategory(GradumInteractor);
define(GradumInteractor);
export {GradumInteractor};