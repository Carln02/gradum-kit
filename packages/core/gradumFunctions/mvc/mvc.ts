import {GradumSelector} from "../gradumSelector";
import {MvcFunctionsUtils, proxyWrapperSymbol} from "./mvc.utils";
import {GradumConstrainer} from "../../mvc/constrainer/constrainer";
import {GradumTool} from "../../mvc/tool/tool";
import {GradumInteractor} from "../../mvc/interactor/interactor";
import {GradumHandler} from "../../mvc/handler/handler";
import {GradumOperator} from "../../mvc/operator/operator";
import {GradumEmitter} from "../../mvc/emitter/emitter";
import {GradumModel} from "../../mvc/model/model";
import {GradumView} from "../../mvc/view/view";
import {gradum} from "../gradumFunctions";
import {provideElementModels} from "../../decorators/reactivity/reactivity";
import {MvcGenerationProperties, MvcInstanceOrConstructor, MvcProperties} from "./mvc.types";

/**
 * @internal
 * @description The names of the MVC roles an element can hold, in the order they are attached. Used to
 * split MVC entries out of a properties object and to drive the generic add/get/remove paths.
 */
export const MvcFields = ["metadata", "model", "view", "emitter", "operators", "handlers", "interactors", "tools", "constrainers"];
const utils = new MvcFunctionsUtils();

//A model made for a data signal goes on the element, where its pieces share it.
provideElementModels({
    get: element => utils.peek(element)?.model,
    set: (element, model) => {gradum(element).model = model;}
});

//The pieces initialized as they were added to a plain element, which the element's initialization pass skips.
const initializedPieces = new WeakSet<object>();
//The elements whose pieces are being applied by `setProperties`, which initializes them itself once it is done.
const pendingPasses = new WeakSet<object>();

/**
 * @internal
 * @function withPendingPass
 * @description Run a callback that adds pieces to an element whose initialization pass comes right after: the
 * pieces wait for that pass instead of initializing as they are added.
 * @param {object} element - The element.
 * @param {() => void} callback - What adds the pieces.
 */
export function withPendingPass(element: object, callback: () => void): void {
    if (!element || pendingPasses.has(element)) return callback();
    pendingPasses.add(element);
    try { callback(); } finally { pendingPasses.delete(element); }
}

/**
 * @description Whether an element initializes its pieces itself: a Gradum element whose own `initialize()` is still
 * to come, or one being set up by `setProperties`. A plain element has no such pass, so its pieces are
 * initialized as they are added.
 */
function hasPassComing(element: object): boolean {
    const host = element?.[proxyWrapperSymbol] ?? element;
    return pendingPasses.has(element) || typeof host?.initialize === "function";
}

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
            const next: GradumView = value ? utils.generateInstance(value) : undefined;
            if (previous === next) return;
            //A view is in one place at a time: one that is another element's view is taken off it first.
            const elsewhere = next?.element;
            if (elsewhere && elsewhere !== utils.host(this.element)) {
                const name = (next.constructor?.name ?? "").replace(/^_+/, "") || "A view";
                console.warn(`Gradum: ${name}, already the view of another element, is being made the view of a new `
                    + `one. It is moved: taken off the first, then attached here.`);
                const owner = utils.peek(elsewhere) ? elsewhere : (elsewhere as any).element;
                if (utils.peek(owner)?.view === next) gradum(owner).view = undefined;
            }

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
            //An element with no model is given a plain one to hold its data, only once it has data to hold.
            if (!mvc.model) {
                if (value !== undefined) this.model = GradumModel.create({data: value});
                return;
            }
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
            utils.pieceList(value).forEach(piece => this.addOperator(piece));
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
            utils.pieceList(value).forEach(piece => this.addHandler(piece));
        },
        configurable: true, enumerable: true,
    });

    Object.defineProperty(GradumSelector.prototype, "interactors", {
        get(this: GradumSelector) {
            return Array.from(utils.peek(this.element)?.interactors.values() ?? []);
        },
        set(this: GradumSelector, value) {
            if (!this.element) return;
            utils.pieceList(value).forEach(piece => this.addInteractor(piece));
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
            utils.pieceList(value).forEach(piece => this.addTool(piece));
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
            utils.pieceList(value).forEach(piece => this.addConstrainer(piece));
            utils.linkPieces(this.element);
        },
        configurable: true, enumerable: true,
    });

    // -------------------------------------------------------------------------
    // Main methods
    // -------------------------------------------------------------------------

    GradumSelector.prototype.setMvc = function (this: GradumSelector, properties: MvcGenerationProperties): GradumSelector {
        const mvc = utils.data(this.element);
        for (const [key, value] of Object.entries(gradum(properties, true).extract(MvcFields))) {
            try {this[key] = value;} catch {}
        }
        if (!mvc.emitter) mvc.emitter = new GradumEmitter();
        //An element with no model is given a plain one to hold its data, only once it has data to hold.
        if (properties.data && !mvc.model) this.model = GradumModel.create({data: properties.data});
        else if (properties.data) mvc.model.setDataWithoutInitializing(properties.data);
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
        //Pieces already initialized — added to a plain element, which initializes them on the spot — are skipped.
        //Read again until none is left: a piece can add others as it initializes, such as a view adding an
        //interactor from its `setupUIListeners`, and those belong to this pass too, phases and all.
        const done = new Set<object>();
        const pending = (piece: object) => piece && !initializedPieces.has(piece) && !done.has(piece);
        const pendingUiPieces = () => [mvc.view, ...mvc.operators.values(), ...mvc.interactors.values(),
            ...mvc.tools.values(), ...mvc.constrainers.values()].filter(pending);
        //Before the model's own initialize, so that anything it does can rely on its handlers being live.
        const pendingHandlers = () => [...(mvc.model?.handlers.values() ?? [])].filter(pending);
        for (let uiPieces = pendingUiPieces(), handlers = pendingHandlers(); uiPieces.length || handlers.length;
             uiPieces = pendingUiPieces(), handlers = pendingHandlers()) {
            [...uiPieces, ...handlers].forEach(piece => done.add(piece));
            uiPieces.forEach(piece => piece.initializeUIElements?.());
            uiPieces.forEach(piece => piece.initializeUILayout?.());
            uiPieces.forEach(piece => piece.initialize());
            handlers.forEach(handler => handler.initialize?.());
        }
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


    /**
     * @description Put a piece on an element, under the key it carries or derives from its class.
     * - The key is free: the piece is added (and initialized, if the element already is).
     * - The key holds this piece, or another instance of its class: it is left as it is, as what was asked for is
     * there already — unless `replace` is set, which puts the given instance in its place.
     * - The key holds a piece of a subclass of this one: it is left as it is, silently. That is a subclass replacing
     * an inherited piece by giving its own the same key.
     * - The key holds a piece of another class: it is left as it is, with a warning — unless `replace` is set,
     * which detaches it and puts the new piece in its place.
     * @returns {boolean} Whether the element now has the piece, or one of its class or a subclass, at that key.
     */
    /**
     * @internal
     * @function movePiece
     * @description Take a piece off the element or model it is attached to, when it is being attached somewhere else,
     * with a warning: a piece belongs to one component at a time. Nothing is done for a piece attached nowhere, or
     * already where it is going.
     * @param {object} element - The element the piece is being attached to.
     * @param {string} kind - The piece's role ("operator", "handler", ...).
     * @param {any} piece - The piece.
     */
    function movePiece(element: object, kind: string, piece: any) {
        const name = (piece.constructor?.name ?? "").replace(/^_+/, "") || "A piece";
        const warn = () => console.warn(`Gradum: ${name}, already attached to another component, is being attached `
            + `to a new one. It is moved: taken off the first, then attached here. To give each its own, create one `
            + `for each, or use ${name}.curry(...) where a class is expected.`);
        if (kind === "handler") {
            const model = utils.data(element).model;
            const previous = piece.model;
            if (!previous || previous === model || previous.handlers?.get(piece.keyName) !== piece) return;
            warn();
            piece.detach?.();
            previous.handlers.delete(piece.keyName);
            piece.model = undefined;
            return;
        }
        const previous = piece.element;
        if (!previous || previous === utils.host(element)) return;
        warn();
        //Recorded under the raw node for a proxied element, whose wrapper is what the piece was given.
        utils.removeInstance(utils.peek(previous) ? previous : (previous as any).element, kind, piece);
    }

    function attachPiece(element: object, kind: string, piece: any, replace: boolean): boolean {
        if (!element || !piece) return false;
        const data = utils.data(element);
        const mapOf = () => kind === "handler" ? data.model?.handlers : data[kind + "s"];
        if (!mapOf()) return false;
        const suffix = kind.charAt(0).toUpperCase() + kind.slice(1);
        //A class already present is what was asked for, and so is a subclass of it under the key the class takes:
        //answer before building an instance only to drop it.
        if (!replace && typeof piece === "function") {
            const entries = Array.from(mapOf().entries()) as [string, any][];
            if (entries.some(([, entry]) => entry?.constructor === piece)) return true;
            const key = entries.some(([, entry]) => entry instanceof piece)
                ? utils.extractClassEssenceName(element, piece, suffix) : undefined;
            if (key !== undefined && mapOf().get(key) instanceof piece) return true;
        }

        const instance = utils.generateInstance<any>(piece);
        if (!instance) return false;
        if (!instance.keyName) instance.keyName = utils.extractClassEssenceName(element, instance.constructor, suffix);

        const existing = mapOf().get(instance.keyName);
        if (existing === instance) return true;
        if (existing !== undefined) {
            if (replace) utils.removeInstance(element, kind, instance.keyName);
            //The same class, or a subclass replacing it by key: what was asked for is there.
            else if (existing instanceof instance.constructor) return true;
            else {
                console.warn(`Gradum: ${instance.constructor?.name} was not added — the ${kind} key "${instance.keyName}" `
                    + `on this element already belongs to ${existing.constructor?.name}. Give one of them a distinct `
                    + `keyName, or replace${suffix}() to swap them.`);
                return false;
            }
        }

        //A piece is in one place at a time: one attached elsewhere is taken off there first.
        movePiece(element, kind, instance);

        mapOf().set(instance.keyName, instance);
        utils["update" + suffix](element, instance);
        //A piece added to an element that has already initialized has missed the pass that would have initialized
        //it, and one added to a plain element has no pass coming at all: either way it does its own.
        if (data.initialized) instance.initialize?.();
        else if (!hasPassComing(element)) {
            instance.initialize?.();
            initializedPieces.add(instance);
        }
        return true;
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

    GradumSelector.prototype.findPiece = function (this: GradumSelector, type: new (...args: any[]) => any) {
        const mvc = utils.peek(this.element);
        if (!mvc || typeof type !== "function") return undefined;
        const pieces = [mvc.view, ...mvc.operators.values(), ...mvc.interactors.values(), ...mvc.tools.values(),
            ...mvc.constrainers.values(), ...(mvc.model?.handlers.values() ?? [])];
        return pieces.find(piece => piece instanceof type) as any;
    };

    GradumSelector.prototype.getOperator = function (this: GradumSelector, key: string) {
        return utils.peek(this.element)?.operators.get(key);
    };

    GradumSelector.prototype.addOperator = function (this: GradumSelector, piece: MvcInstanceOrConstructor<GradumOperator>) {
        return attachPiece(this.element, "operator", piece, false);
    };

    GradumSelector.prototype.replaceOperator = function (this: GradumSelector, piece: MvcInstanceOrConstructor<GradumOperator>) {
        return attachPiece(this.element, "operator", piece, true);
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
        return attachPiece(this.element, "handler", piece, false);
    };

    GradumSelector.prototype.replaceHandler = function (this: GradumSelector, piece: MvcInstanceOrConstructor<GradumHandler>) {
        return attachPiece(this.element, "handler", piece, true);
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
        return attachPiece(this.element, "interactor", piece, false);
    };

    GradumSelector.prototype.replaceInteractor = function (this: GradumSelector, piece: MvcInstanceOrConstructor<GradumInteractor>) {
        return attachPiece(this.element, "interactor", piece, true);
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
        return attachPiece(this.element, "tool", piece, false);
    };

    GradumSelector.prototype.replaceTool = function (this: GradumSelector, piece: MvcInstanceOrConstructor<GradumTool>) {
        return attachPiece(this.element, "tool", piece, true);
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
        return attachPiece(this.element, "constrainer", piece, false);
    };

    GradumSelector.prototype.replaceConstrainer = function (this: GradumSelector, piece: MvcInstanceOrConstructor<GradumConstrainer>) {
        return attachPiece(this.element, "constrainer", piece, true);
    };

    GradumSelector.prototype.removeConstrainer = function (this: GradumSelector, keyOrInstance: string | GradumConstrainer) {
        if (!this.element) return this;
        utils.removeInstance(this.element, "constrainer", keyOrInstance);
        return this;
    };
}
