import {GradumSelector} from "../gradumSelector";
import {MvcFunctionsUtils} from "./mvc.utils";
import {GradumConstrainer} from "../../mvc/constrainer/constrainer";
import {GradumTool} from "../../mvc/tool/tool";
import {GradumInteractor} from "../../mvc/interactor/interactor";
import {GradumHandler} from "../../mvc/handler/handler";
import {GradumOperator} from "../../mvc/operator/operator";
import {GradumEmitter} from "../../mvc/emitter/emitter";
import {GradumModel} from "../../mvc/model/model";
import {GradumView} from "../../mvc/view/view";
import {gradum} from "../gradumFunctions";
import {MvcGenerationProperties, MvcInstanceOrConstructor, MvcProperties} from "./mvc.types";

/**
 * @internal
 * @description The names of the MVC roles an element can hold, in the order they are attached. Used to
 * split MVC entries out of a properties object and to drive the generic add/get/remove paths.
 */
export const MvcFields = ["metadata", "model", "view", "emitter", "operators", "handlers", "interactors", "tools", "constrainers"];
const utils = new MvcFunctionsUtils();

/**
 * @internal
 * @function setupMvcFunctions
 * @description Install the MVC functions (`model`, `view`, `emitter`, and the add/get/remove methods for each
 * role) onto the {@link GradumSelector} prototype. Called once by
 * {@link gradumify}; the matching `exclude` option skips it.
 */
export function setupMvcFunctions() {
    Object.defineProperty(GradumSelector.prototype, "mvc", {
        get(this: GradumSelector): MvcProperties {
            const data = utils.peek(this.element);
            if (!data) return {};
            return {
                model: data.model,
                view: data.view,
                operators: Array.from(data.operators?.values() ?? []),
                handlers: Array.from(data.model?.handlers?.values() ?? []),
                interactors: Array.from(data.interactors?.values() ?? []),
                tools: Array.from(data.tools?.values() ?? []),
                constrainers: Array.from(data.constrainers?.values() ?? []),
            };
        }, configurable: true, enumerable: true,
    });

    // -------------------------------------------------------------------------
    // Singular pieces
    // -------------------------------------------------------------------------

    Object.defineProperty(GradumSelector.prototype, "model", {
        get(this: GradumSelector) {
            return utils.peek(this.element)?.model;
        },
        set(this: GradumSelector, value) {
            if (!this.element) return;
            const mvc = utils.data(this.element);
            const previous = mvc.model;
            const next: GradumModel = !value ? undefined
                : typeof value === "function" ? (value as any).create() : value;
            if (previous === next) return;

            //Once initialized, the view and operators hold effects and observers bound to the previous model.
            //They are torn down first and, if there is a new model, built again against it.
            const live = !!mvc.initialized;
            if (live && !mvc.unbound) utils.unbindPieces(this.element);
            if (previous) {
                utils.updateModel(this.element, previous, false);
                utils.attachModel(this.element, previous, false);
            }
            mvc.model = next;
            if (next) utils.attachModel(this.element, next);
            utils.linkPieces(this.element);
            if (live && next) {
                next.initialize();
                utils.bindPieces(this.element);
            }
            //Left without a model, the element stays torn down until one is attached.
            if (live) mvc.unbound = !next;
        },
        configurable: true, enumerable: true,
    });

    Object.defineProperty(GradumSelector.prototype, "view", {
        get(this: GradumSelector) {
            return utils.peek(this.element)?.view;
        },
        set(this: GradumSelector, value) {
            if (!this.element) return;
            const mvc = utils.data(this.element);
            const previous = mvc.view;
            const next: GradumView = value ? utils.generateInstance(value, this.element) : undefined;
            if (previous === next) return;

            //Operators and interactors may have put their UI inside the previous view's elements, or read them in
            //effects, so they are rebuilt along with the new view.
            const live = !!mvc.initialized;
            if (live && !mvc.unbound) utils.unbindPieces(this.element, previous);
            if (previous) utils.updateView(this.element, previous, false);
            mvc.view = next;
            utils.linkPieces(this.element);
            //An element whose model was detached stays torn down; attaching a model builds everything.
            if (live && !mvc.unbound) utils.bindPieces(this.element);
        },
        configurable: true, enumerable: true,
    });

    Object.defineProperty(GradumSelector.prototype, "emitter", {
        get(this: GradumSelector) {
            return utils.peek(this.element)?.emitter;
        },
        set(this: GradumSelector, value) {
            if (!this.element) return;
            utils.data(this.element).emitter = utils.generateInstance(value);
            utils.linkPieces(this.element);
        },
        configurable: true, enumerable: true,
    });

    // -------------------------------------------------------------------------
    // Data
    // -------------------------------------------------------------------------

    Object.defineProperty(GradumSelector.prototype, "data", {
        get(this: GradumSelector) {
            return utils.peek(this.element)?.model?.data;
        },
        set(this: GradumSelector, value) {
            if (!this.element) return;
            const mvc = utils.data(this.element);
            if (!mvc.model) return;
            mvc.model.data = value;
        },
        configurable: true, enumerable: true,
    });

    Object.defineProperty(GradumSelector.prototype, "metadata", {
        get(this: GradumSelector) {
            if (!this.element) return undefined;
            const mvc = utils.data(this.element);
            if (!mvc) return undefined;
            //Created on first read, so metadata is usable on any element — with or without a model.
            mvc.metadata ??= GradumModel.create({initialize: true});
            return mvc.metadata;
        },
        set(this: GradumSelector, value: GradumModel<object> | object) {
            if (!this.element) return;
            const mvc = utils.data(this.element);
            if (!mvc) return;
            if (value instanceof GradumModel) mvc.metadata = value;
            else mvc.metadata = GradumModel.create({data: value ?? {}, initialize: true});
        },
        configurable: true, enumerable: true,
    });

    Object.defineProperty(GradumSelector.prototype, "dataId", {
        get(this: GradumSelector) {
            return utils.peek(this.element)?.model?.id;
        },
        set(this: GradumSelector, value) {
            if (!this.element) return;
            const mvc = utils.data(this.element);
            if (!mvc.model) return;
            mvc.model.id = value;
        },
        configurable: true, enumerable: true,
    });

    Object.defineProperty(GradumSelector.prototype, "dataIndex", {
        get(this: GradumSelector) {
            return Number.parseInt(this.dataId);
        },
        set(this: GradumSelector, value) {
            this.dataId = value;
        },
        configurable: true, enumerable: true,
    });

    Object.defineProperty(GradumSelector.prototype, "dataSize", {
        get(this: GradumSelector) {
            return utils.peek(this.element)?.model?.dataSize;
        },
        configurable: true, enumerable: true,
    });

    // -------------------------------------------------------------------------
    // Collections
    // -------------------------------------------------------------------------

    Object.defineProperty(GradumSelector.prototype, "operators", {
        get(this: GradumSelector) {
            return Array.from(utils.peek(this.element)?.operators.values() ?? []);
        },
        set(this: GradumSelector, value) {
            if (!this.element) return;
            utils.generateInstances(value, this.element).forEach(instance => this.addOperator(instance));
            utils.linkPieces(this.element);
        },
        configurable: true, enumerable: true,
    });

    Object.defineProperty(GradumSelector.prototype, "handlers", {
        get(this: GradumSelector) {
            return Array.from(utils.peek(this.element)?.model?.handlers.values() ?? []);
        },
        set(this: GradumSelector, value) {
            if (!this.element) return;
            utils.generateInstances(value).forEach(instance => this.addHandler(instance));
        },
        configurable: true, enumerable: true,
    });

    Object.defineProperty(GradumSelector.prototype, "interactors", {
        get(this: GradumSelector) {
            return Array.from(utils.peek(this.element)?.interactors.values() ?? []);
        },
        set(this: GradumSelector, value) {
            if (!this.element) return;
            utils.generateInstances(value, this.element).forEach(instance => this.addInteractor(instance));
            utils.linkPieces(this.element);
        },
        configurable: true, enumerable: true,
    });

    Object.defineProperty(GradumSelector.prototype, "tools", {
        get(this: GradumSelector) {
            return Array.from(utils.peek(this.element)?.tools.values() ?? []);
        },
        set(this: GradumSelector, value) {
            if (!this.element) return;
            utils.generateInstances(value, this.element).forEach(instance => this.addTool(instance));
            utils.linkPieces(this.element);
        },
        configurable: true, enumerable: true,
    });

    Object.defineProperty(GradumSelector.prototype, "constrainers", {
        get(this: GradumSelector) {
            return Array.from(utils.peek(this.element)?.constrainers.values() ?? []);
        },
        set(this: GradumSelector, value) {
            if (!this.element) return;
            utils.generateInstances(value, this.element).forEach(instance => this.addConstrainer(instance));
            utils.linkPieces(this.element);
        },
        configurable: true, enumerable: true,
    });

    // -------------------------------------------------------------------------
    // Main methods
    // -------------------------------------------------------------------------

    GradumSelector.prototype.setMvc = function (this: GradumSelector, properties: MvcGenerationProperties): GradumSelector {
        const mvc = utils.data(this.element);
        for (const [key, value] of Object.entries(gradum(properties).extract(MvcFields))) {
            try {this[key] = value;} catch {}
        }
        if (!mvc.emitter) mvc.emitter = new GradumEmitter();
        if (properties.data && mvc.model) mvc.model.setDataWithoutInitializing(properties.data);
        if (properties.initialize === undefined || properties.initialize) this.initializeMvc();
        return this;
    };

    GradumSelector.prototype.initializeMvc = function (this: GradumSelector): GradumSelector {
        if (!this.element) return this;
        //Created if missing: an element without any piece yet still has to be known as initialized, or the
        //pieces added to it later would never initialize themselves.
        const mvc = utils.data(this.element);
        if (!mvc) return this;
        //Each UI phase runs across the view and every operator before the next starts, so an operator's
        //layout can use the elements the view (or another operator) created.
        const uiPieces = [mvc.view, ...mvc.operators.values(), ...mvc.interactors.values(),
            ...mvc.tools.values(), ...mvc.constrainers.values()];
        uiPieces.forEach(piece => piece?.initializeUIElements?.());
        uiPieces.forEach(piece => piece?.initializeUILayout?.());
        mvc.view?.initialize();
        mvc.operators.forEach(operator => operator.initialize());
        mvc.interactors.forEach(interactor => interactor.initialize());
        mvc.tools.forEach(tool => tool.initialize());
        mvc.constrainers.forEach(constrainer => constrainer.initialize());
        //Before the model's own initialize, so that anything it does can rely on its handlers being live.
        mvc.model?.handlers.forEach(handler => handler.initialize?.());
        mvc.model?.initialize();
        mvc.initialized = true;
        return this;
    }

    GradumSelector.prototype.getMvcDifference = function (
        this: GradumSelector,
        properties: MvcGenerationProperties = {}
    ): MvcGenerationProperties<any, any, any, any> {
        const difference: MvcGenerationProperties = {};

        const toConstructor = <Type>(x: any): (new (...args: any[]) => Type) => {
            if (!x) return;
            if (typeof x === "function") return x;
            if (typeof x === "object") return x.constructor;
        };

        const toConstructorList = <Type>(x: any): (new (...args: any[]) => Type)[] => {
            if (!x) return [];
            const arr = Array.isArray(x) ? x : [x];
            return arr.map(toConstructor).filter(Boolean) as any;
        };

        const processField = (field: string) => {
            if (!this[field]) return;
            const current = toConstructor(this[field]);
            const external = toConstructor(properties[field]);
            if (current === external) return;
            difference[field] = current;
        };

        const processArray = (field: string) => {
            if (!this[field] || this[field].length === 0) return;
            const current = new Set(toConstructorList(this[field]));
            const external = new Set(toConstructorList(properties[field] ?? []));
            const result = [];
            for (const entry of current) if (!external.has(entry)) result.push(entry);
            if (result.length > 0) difference[field] = result;
        };

        processField("view");
        processField("model");
        processField("emitter");
        processArray("operators");
        processArray("handlers");
        processArray("interactors");
        processArray("tools");
        processArray("constrainers");
        return difference;
    }


    // -------------------------------------------------------------------------
    // Manipulations
    // -------------------------------------------------------------------------

    GradumSelector.prototype.removeView = function (this: GradumSelector) {
        if (this.element) this.view = undefined;
        return this;
    };

    GradumSelector.prototype.removeModel = function (this: GradumSelector) {
        if (this.element) this.model = undefined;
        return this;
    };

    GradumSelector.prototype.getOperator = function (this: GradumSelector, key: string) {
        return utils.peek(this.element)?.operators.get(key);
    };

    GradumSelector.prototype.addOperator = function (this: GradumSelector, piece: MvcInstanceOrConstructor<GradumOperator>) {
        if (!this.element) return this;
        const operator = utils.generateInstance<GradumOperator>(piece, this.element);
        if (!operator) return this;
        if (!operator.keyName) operator.keyName =
            utils.extractClassEssenceName(this.element, operator.constructor as new (...args: any[]) => any, "Operator");
        const data = utils.data(this.element);
        if (utils.keyIsTaken(data.operators, operator.keyName, operator, "operator")) return this;
        data.operators.set(operator.keyName, operator);
        utils.updateOperator(this.element, operator);
        //A piece added to an element that has already initialized has missed the pass that would
        //have initialized it, so it does its own — otherwise it would sit there bound to nothing.
        if (data.initialized) operator.initialize?.();
        return this;
    };

    GradumSelector.prototype.removeOperator = function (this: GradumSelector, keyOrInstance: string | GradumOperator) {
        if (!this.element) return this;
        utils.removeInstance(this.element, "operator", keyOrInstance);
        return this;
    };

    GradumSelector.prototype.getHandler = function (this: GradumSelector, key: string) {
        return utils.peek(this.element)?.model?.handlers.get(key);
    };

    GradumSelector.prototype.addHandler = function (this: GradumSelector, piece: MvcInstanceOrConstructor<GradumHandler>) {
        if (!this.element) return this;
        const handler = utils.generateInstance<GradumHandler>(piece);
        if (!handler) return this;
        if (!handler.keyName) handler.keyName =
            utils.extractClassEssenceName(this.element, handler.constructor as new (...args: any[]) => any, "Handler");
        const data = utils.data(this.element);
        if (utils.keyIsTaken(data.model?.handlers, handler.keyName, handler, "handler")) return this;
        data.model?.handlers.set(handler.keyName, handler);
        utils.updateHandler(this.element, handler);
        //A piece added to an element that has already initialized has missed the pass that would
        //have initialized it, so it does its own — otherwise it would sit there bound to nothing.
        if (data.initialized) handler.initialize?.();
        return this;
    };

    GradumSelector.prototype.removeHandler = function (this: GradumSelector, keyOrInstance: string | GradumHandler) {
        if (!this.element) return this;
        utils.removeInstance(this.element, "handler", keyOrInstance);
        return this;
    };

    GradumSelector.prototype.getInteractor = function (this: GradumSelector, key: string) {
        return utils.peek(this.element)?.interactors.get(key);
    };

    GradumSelector.prototype.addInteractor = function (this: GradumSelector, piece: MvcInstanceOrConstructor<GradumInteractor>) {
        if (!this.element) return this;
        const interactor = utils.generateInstance<GradumInteractor>(piece, this.element);
        if (!interactor) return this;
        if (!interactor.keyName) interactor.keyName =
            utils.extractClassEssenceName(this.element, interactor.constructor as any, "Interactor");
        const data = utils.data(this.element);
        if (utils.keyIsTaken(data.interactors, interactor.keyName, interactor, "interactor")) return this;
        data.interactors.set(interactor.keyName, interactor);
        utils.updateInteractor(this.element, interactor);
        //A piece added to an element that has already initialized has missed the pass that would
        //have initialized it, so it does its own — otherwise it would sit there bound to nothing.
        if (data.initialized) interactor.initialize?.();
        return this;
    };

    GradumSelector.prototype.removeInteractor = function (this: GradumSelector, keyOrInstance: string | GradumInteractor) {
        if (!this.element) return this;
        utils.removeInstance(this.element, "interactor", keyOrInstance);
        return this;
    };

    GradumSelector.prototype.getTool = function (this: GradumSelector, key: string) {
        return utils.peek(this.element)?.tools.get(key);
    };

    GradumSelector.prototype.addTool = function (this: GradumSelector, piece: MvcInstanceOrConstructor<GradumTool>) {
        if (!this.element) return this;
        const tool = utils.generateInstance<GradumTool>(piece, this.element);
        if (!tool) return this;
        if (!tool.keyName) tool.keyName =
            utils.extractClassEssenceName(this.element, tool.constructor as any, "Tool");
        const data = utils.data(this.element);
        if (utils.keyIsTaken(data.tools, tool.keyName, tool, "tool")) return this;
        data.tools.set(tool.keyName, tool);
        utils.updateTool(this.element, tool);
        //A piece added to an element that has already initialized has missed the pass that would
        //have initialized it, so it does its own — otherwise it would sit there bound to nothing.
        if (data.initialized) tool.initialize?.();
        return this;
    };

    GradumSelector.prototype.removeTool = function (this: GradumSelector, keyOrInstance: string | GradumTool) {
        if (!this.element) return this;
        utils.removeInstance(this.element, "tool", keyOrInstance);
        return this;
    };

    GradumSelector.prototype.getConstrainer = function (this: GradumSelector, key: string) {
        return utils.peek(this.element)?.constrainers.get(key);
    };

    GradumSelector.prototype.addConstrainer = function (this: GradumSelector, piece: MvcInstanceOrConstructor<GradumConstrainer>) {
        if (!this.element) return this;
        const constrainer = utils.generateInstance<GradumConstrainer>(piece, this.element);
        if (!constrainer) return this;
        if (!constrainer.keyName) constrainer.keyName =
            utils.extractClassEssenceName(this.element, constrainer.constructor as any, "Constrainer");
        const data = utils.data(this.element);
        if (utils.keyIsTaken(data.constrainers, constrainer.keyName, constrainer, "constrainer")) return this;
        data.constrainers.set(constrainer.keyName, constrainer);
        utils.updateConstrainer(this.element, constrainer);
        //A piece added to an element that has already initialized has missed the pass that would
        //have initialized it, so it does its own — otherwise it would sit there bound to nothing.
        if (data.initialized) constrainer.initialize?.();
        return this;
    };

    GradumSelector.prototype.removeConstrainer = function (this: GradumSelector, keyOrInstance: string | GradumConstrainer) {
        if (!this.element) return this;
        utils.removeInstance(this.element, "constrainer", keyOrInstance);
        return this;
    };
}
