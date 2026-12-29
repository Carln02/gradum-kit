import {GradumSelector} from "../gradumSelector";
import {GradumModel} from "../../mvc/model/model";
import {GradumView} from "../../mvc/view/view";
import {GradumEmitter} from "../../mvc/emitter/emitter";
import {GradumOperator} from "../../mvc/operator/operator";
import {GradumInteractor} from "../../mvc/interactor/interactor";
import {GradumTool} from "../../mvc/tool/tool";
import {GradumConstrainer} from "../../mvc/constrainer/constrainer";
import {KeyType} from "../../types/basic.types";
import {GradumHandler} from "../../mvc/handler/handler";
import {MvcManyInstancesOrConstructors} from "./mvc.types";
import {disposeEffect, initializeEffects, applyHeldData} from "../../decorators/reactivity/reactivity";

/**
 * @internal
 * @type {MvcData}
 * @description The MVC pieces bound to one element — model, view, emitter, and the operator, interactor,
 * tool, and constrainer maps — plus the two callbacks the element registers on its emitter so model
 * changes reach it. Created on first access and kept per element.
 * @property {GradumModel<object>} [metadata] - The element's key-value store, created on first access.
 * @property {GradumModel} [model] - The bound model, if one was set.
 * @property {GradumView} [view] - The bound view, if one was set.
 * @property {GradumEmitter} [emitter] - The bound emitter, if one was set.
 * @property {Map<string, GradumOperator>} operators - Operators by key name.
 * @property {Map<string, GradumInteractor>} interactors - Interactors by key name.
 * @property {Map<string, GradumTool>} tools - Tools by key name.
 * @property {Map<string, GradumConstrainer>} constrainers - Constrainers by key name.
 * @property {boolean} [initialized] - Whether the element's pieces have been initialized. What tells a piece
 * handed over later that it has missed that pass and has to initialize itself.
 * @property {(value: any, key: string) => void} emitterCallback - Relays named emitter events to the element.
 * @property {(value: any, ...keys: KeyType[]) => void} emitterKeyCallback - Relays key-path events to the element.
 */
type MvcData = {
    metadata?: GradumModel<object>;
    model?: GradumModel;
    view?: GradumView;
    emitter?: GradumEmitter;
    operators: Map<string, GradumOperator>;
    interactors: Map<string, GradumInteractor>;
    tools: Map<string, GradumTool>;
    constrainers: Map<string, GradumConstrainer>;
    initialized?: boolean;
    unbound?: boolean;
    emitterCallback: (value: any, key: string) => void;
    emitterKeyCallback: (value: any, ...keys: KeyType[]) => void;
};

/**
 * @internal
 * @description Key under which a raw DOM node stores the {@link GradumProxiedElement} wrapping it, so MVC
 * pieces are constructed against the public wrapper rather than the underlying node.
 */
export const proxyWrapperSymbol = Symbol("__proxyWrapper__");

/**
 * @internal
 * @class MvcFunctionsUtils
 * @description Shared helpers and per-element state behind the MVC functions on {@link GradumSelector}.
 */
export class MvcFunctionsUtils {
    private dataMap = new WeakMap<object, MvcData>;

    public peek(element: object): MvcData | undefined {
        if (element instanceof GradumSelector) element = element.element;
        if (element instanceof GradumModel) element = element.attachedElements[0];
        return element ? this.dataMap.get(element) : undefined;
    }

    public data(element: object): MvcData {
        if (element instanceof GradumSelector) element = element.element;
        if (element instanceof GradumModel) element = element.attachedElements[0];
        if (!element) return;
        let entry = this.dataMap.get(element);
        if (!entry) {
            entry = {
                emitter: new GradumEmitter(),
                operators: new Map(), constrainers: new Map(), interactors: new Map(), tools: new Map(),
                emitterCallback: (key: string, ...values: any[]) => entry.emitter?.fire(key, ...values),
                emitterKeyCallback: (value: any, ...keys: KeyType[]) => entry.emitter?.fireKey(value, ...keys)
            };
            this.dataMap.set(element, entry);
        }
        return entry;
    }

    public attachModel(element: object, model: GradumModel, attach: boolean = true) {
        if (!element || !model) return;
        model.trackAttachment(element, attach);
    }

    public updateModel(element: object, model: GradumModel, attach: boolean = true) {
        if (!element || !model) return;
        const mvc = this.peek(element);
        if (!mvc) return;
        if (attach) {
            if (!model.onKeyChanged.has(mvc.emitterKeyCallback)) model.onKeyChanged.add(mvc.emitterKeyCallback);
            model.fireCallbackHook = mvc.emitterCallback;
        } else {
            model.onKeyChanged.remove(mvc.emitterKeyCallback);
            //The hook holds one element's callback at a time. Detaching another element sharing the model must
            //not cut off the one it points to; detaching the one it points to hands it to a remaining element.
            if (model.fireCallbackHook === mvc.emitterCallback) {
                const remaining = model.attachedElements.find(other => other !== element);
                model.fireCallbackHook = remaining ? this.peek(remaining)?.emitterCallback : undefined;
            }
        }
    }

    public updateView(element: object, view: GradumView, attach: boolean = true) {
        if (!view || !element) return;
        const mvc = this.peek(element);
        if (!mvc) return;
        view.element = attach ? this.host(element) : undefined;
        view.emitter = attach ? mvc.emitter : undefined;
        view.model = attach ? mvc.model : undefined;
        if (attach) applyHeldData(view);
    }

    public updateEmitter(element: object, emitter: GradumEmitter, attach: boolean = true) {
        if (!emitter || !element) return;
        const mvc = this.peek(element);
        if (!mvc) return;
        emitter.model = attach ? mvc.model : undefined;
    }

    public updateOperator(element: object, operator: GradumOperator, attach: boolean = true) {
        if (!operator || !element) return;
        const mvc = this.peek(element);
        if (!mvc) return;
        operator.element = attach ? this.host(element) : undefined;
        operator.emitter = attach ? mvc.emitter : undefined;
        operator.model = attach ? mvc.model : undefined;
        operator.view = attach ? mvc.view : undefined;
        if (attach) applyHeldData(operator);
    }

    public updateHandler(element: object, handler: GradumHandler, attach: boolean = true) {
        if (!element || !handler) return;
        const mvc = this.peek(element);
        if (!mvc) return;
        handler.model = attach ? mvc.model : undefined;
    }

    public updateInteractor(element: object, interactor: GradumInteractor, attach: boolean = true) {
        if (!element || !interactor) return;
        const mvc = this.peek(element);
        if (!mvc) return;
        interactor.element = attach ? this.host(element) : undefined;
        interactor.model = attach ? mvc.model : undefined;
        interactor.view = attach ? mvc.view : undefined;
        interactor.emitter = attach ? mvc.emitter : undefined;
        if (attach) applyHeldData(interactor);
    }

    public updateTool(element: object, tool: GradumTool, attach: boolean = true) {
        if (!element || !tool) return;
        const mvc = this.peek(element);
        if (!mvc) return;
        tool.element = attach ? this.host(element) : undefined;
        tool.model = attach ? mvc.model : undefined;
        tool.view = attach ? mvc.view : undefined;
        tool.emitter = attach ? mvc.emitter : undefined;
        if (attach) applyHeldData(tool);
    }

    public updateConstrainer(element: object, constrainer: GradumConstrainer, attach: boolean = true) {
        if (!element || !constrainer) return;
        const mvc = this.peek(element);
        if (!mvc) return;
        constrainer.element = attach ? this.host(element) : undefined;
        constrainer.model = attach ? mvc.model : undefined;
        constrainer.view = attach ? mvc.view : undefined;
        constrainer.emitter = attach ? mvc.emitter : undefined;
        if (attach) applyHeldData(constrainer);
    }

    public linkPieces(element: object) {
        if (!element) return;
        const mvc = this.peek(element);
        if (!mvc) return;
        this.updateModel(element, mvc.model);
        this.updateEmitter(element, mvc.emitter);
        this.updateView(element, mvc.view);
        mvc.operators.forEach(operator => this.updateOperator(element, operator));
        mvc.model?.handlers.forEach(handler => this.updateHandler(element, handler));
        mvc.interactors.forEach(interactor => this.updateInteractor(element, interactor));
        mvc.tools.forEach(tool => this.updateTool(element, tool));
        mvc.constrainers.forEach(constrainer => this.updateConstrainer(element, constrainer));
    }

    /**
     * @function unbindPieces
     * @description Tear down whatever on an initialized element is bound to its current view and model, ahead of
     * either one being replaced or removed: the view (or `view`, when given) and every operator and interactor are
     * detached — their DOM, listeners, emitter subscriptions, effects and observers — and the effects of the element,
     * its tools and its constrainers are disposed. {@link bindPieces} builds them again.
     * @param {object} element - The element.
     * @param {GradumView} [view] - The view to detach, when it is not (or no longer) the one on record.
     */
    public unbindPieces(element: object, view: GradumView = this.peek(element)?.view) {
        const mvc = this.peek(element);
        if (!mvc) return;
        view?.detach?.();
        mvc.operators.forEach(operator => operator.detach());
        mvc.interactors.forEach(interactor => interactor.detach());
        [element, ...mvc.tools.values(), ...mvc.constrainers.values()].forEach(piece => disposeEffect(piece));
    }

    /**
     * @protected
     * @description The pieces given to a plural setter, as a list of classes and instances, without building any:
     * each is built as it is added, so one that is not added is never built.
     * @param {MvcManyInstancesOrConstructors<Type>} data - One piece, or several.
     * @returns {(Type | (new (...args: any[]) => Type))[]} The pieces, falsy entries left out.
     */
    public pieceList<Type>(data: MvcManyInstancesOrConstructors<Type>): any[] {
        if (!data) return [];
        return (Array.isArray(data) ? data : [data]).filter(Boolean);
    }

    /**
     * @function bindPieces
     * @description Build again what {@link unbindPieces} tore down, against the element's current view and model:
     * the UI phases run across the view, operators and interactors one phase at a time (as when the element
     * initializes), then each of them initializes, and the effects of the element, its tools and its
     * constrainers start again so they read the new pieces.
     * @param {object} element - The element.
     */
    public bindPieces(element: object) {
        const mvc = this.peek(element);
        if (!mvc) return;
        this.linkPieces(element);
        const uiPieces = [mvc.view, ...mvc.operators.values(), ...mvc.interactors.values()];
        uiPieces.forEach(piece => piece?.initializeUIElements?.());
        uiPieces.forEach(piece => piece?.initializeUILayout?.());
        uiPieces.forEach(piece => piece?.initialize?.());
        [element, ...mvc.tools.values(), ...mvc.constrainers.values()].forEach(piece => initializeEffects(piece));
    }

    public removeInstance(element: object, kind: string, keyOrInstance: string | object) {
        if (!element) return;
        const map = kind === "handler" ? this.peek(element)?.model?.handlers : this.peek(element)?.[kind + "s"];
        if (!map) return;
        const key = typeof keyOrInstance === "string" ? keyOrInstance
            : Array.from(map.entries()).find(([, v]) => v === keyOrInstance)?.[0];
        if (!key) return;
        const instance = map.get(key);
        //Unlinking the model, view and emitter is not enough on its own: the piece's listeners would go on
        //firing, now against the references just taken away from it. It is let go of first, then unlinked.
        instance?.detach?.();
        const methodName = "update" + kind.charAt(0).toUpperCase() + kind.slice(1);
        this[methodName]?.(element, instance, false);
        map.delete(key);
    }

    public generateInstance<Type>(data: MvcManyInstancesOrConstructors<Type>): Type {
        if (!data) return undefined;
        if (typeof data === "function") return new (data as any)();
        return data as Type;
    }

    /**
     * @protected
     * @function host
     * @description The object a piece of an element is given as its `element`: the element itself, or, for the raw
     * node behind a {@link GradumProxiedElement}, the wrapper, so pieces see the public class (such as `FlowEntry`)
     * rather than the internal node.
     * @param {object} element - The element the piece is attached to.
     * @returns {object} The object to give the piece.
     */
    public host(element: object): object {
        return element?.[proxyWrapperSymbol] ?? element;
    }

    /**
     * @protected
     * @function extractClassEssenceName
     * @description Derive the key of an MVC piece from its class name: the name without its role suffix
     * ("Operator", "Tool"...), and without the name of the element's class (or of one of its ancestors) when it
     * starts with it — `MyElementSnapOperator` on `MyElement` gives `snap`. When nothing would be left between the
     * two, as with `StickyLineConstrainer` on `StickyLine`, the element's name is kept: `stickyLine`. Warns if the
     * class has no name to derive a key from.
     * @param {object} element - The element the piece is attached to.
     * @param {new (...args: any[]) => any} constructor - The class of the piece.
     * @param {string} type - The role suffix to strip (e.g., "Operator", "Handler", "Tool", "Constrainer").
     * @returns {string} The key, in camelCase.
     */
    public extractClassEssenceName(element: object, constructor: new (...args: any[]) => any, type: string): string {
        const camel = (name: string) => name.charAt(0).toLowerCase() + name.slice(1);
        const stripSuffix = (name: string) => name.endsWith(type) ? name.slice(0, -type.length) : name;
        //A leading underscore is added by some compilers to decorated classes, and is no part of the name.
        const className = constructor.name.replace(/^_+/, "");
        const target = element[proxyWrapperSymbol] ?? element;

        for (let prototype = Object.getPrototypeOf(target); prototype && prototype.constructor !== Object;
             prototype = Object.getPrototypeOf(prototype)) {
            const name = prototype.constructor.name.replaceAll("_", "");
            if (!name || !className.startsWith(name)) continue;
            //Only a prefix that leaves something behind names the piece; otherwise an ancestor's might.
            const essence = stripSuffix(className.slice(name.length));
            if (essence) return camel(essence);
        }

        const key = camel(stripSuffix(className));
        if (!key) console.warn(`Gradum: a ${type.toLowerCase()} on ${target?.constructor?.name} has no class name `
            + `to derive its key from. Give it a keyName.`);
        return key;
    }
}
