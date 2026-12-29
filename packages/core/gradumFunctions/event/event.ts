import {
    HitResolver,
    PreventDefaultOptions,
    PreventDefaultsSetting,
    Propagation
} from "./event.types";
import {gradum} from "../gradumFunctions";
import {Gradum} from "../gradumFunctions.types";
import {GradumEventManagerStateProperties} from "../../eventHandling/gradumEventManager/gradumEventManager.types";
import {GradumEventManager} from "../../eventHandling/gradumEventManager/gradumEventManager";
import {GradumEvent} from "../../eventHandling/events/gradumEvent";
import {GradumInteractEventName} from "../../types/eventNaming.types";
import {EventFunctionsUtils} from "./event.utils";
import {GradumSelector} from "../gradumSelector";
import {Listener} from "../../datatypes/listener/listener";
import {ListenerCallback, ListenerOptions} from "../../datatypes/listener/listener.types";
import {ListenerSet} from "../../datatypes/listener/listenerSet";
import {GradumRect} from "../../datatypes/rect/rect";
import {Point} from "../../datatypes/point/point";
import {parentOf, virtualTree} from "../hierarchy/hierarchy.virtual";

const utils = new EventFunctionsUtils();

/**
 * @internal
 * @function containsPoint
 * @description Whether a virtual object covers a screen position: its own `containsPoint` if it has one, otherwise
 * its {@link GradumRect} on the screen, rotation taken into account. Its declared geometry is in the scaled space,
 * so a zoomed canvas's objects are compared where they are drawn.
 */
function containsPoint(object: any, position: Point): boolean {
    if (typeof object?.containsPoint === "function") return !!object.containsPoint(position);
    const selector = gradum(object, true);
    const rect = typeof selector.getRect === "function" ? selector.getRect() : GradumRect.of(object);
    if (!rect) return false;
    const local = position.sub(rect.center).rotate(-(rect.angleRad ?? 0));
    return Math.abs(local.x) <= rect.width / 2 && Math.abs(local.y) <= rect.height / 2;
}

/**
 * @internal
 * @function virtualHitsAt
 * @description The virtual descendants of an object covering a screen position, topmost first: the last child
 * before the first, and a child's own children before the child. Feedforward copies are only shown, so they are
 * skipped.
 */
function virtualHitsAt(parent: object, position: Point): object[] {
    const hits: object[] = [];
    const children = virtualTree.childrenOf(parent);
    for (let index = children.length - 1; index >= 0; index--) {
        const child = children[index];
        if (gradum(child, true).isFeedforward) continue;
        hits.push(...virtualHitsAt(child, position));
        if (containsPoint(child, position)) hits.push(child);
    }
    return hits;
}

/**
 * @internal
 * @function setupEventFunctions
 * @description Install the event functions (`on`, `onTool`, `executeAction`, `preventDefault`, ...) onto the
 * {@link GradumSelector} prototype. Called once by
 * {@link gradumify}; the matching `exclude` option skips it.
 */
export function setupEventFunctions() {
    /**
     * @description Initializes a `boundListeners` set in the Node prototype, that will hold all the element's bound
     * listeners.
     */
    Object.defineProperty(GradumSelector.prototype, "boundListeners", {
        get: function (): ListenerSet {
            return utils.getBoundListenersSet(this);
        },
        configurable: true,
        enumerable: true
    });

    /**
     * @description If you want the element to bypass the event manager and allow native events to seep through,
     * you can set this field to a predicate that defines when to bypass the manager.
     * @param {Event} e The event.
     */
    Object.defineProperty(GradumSelector.prototype, "bypassManagerOn", {
        get: function () {
            return utils.data(this)["bypassCallback"];
        },
        set: function (value: (e: Event) => boolean | GradumEventManagerStateProperties) {
            utils.data(this)["bypassCallback"] = value;
        },
        configurable: true,
        enumerable: true
    });

    /**
     * @description Lets an element contribute dispatch targets the DOM cannot see, by reporting the objects
     * it is displaying at a given position. See {@link HitResolver}. An element with virtual children and no
     * resolver of its own reports those under the position.
     */
    Object.defineProperty(GradumSelector.prototype, "hitResolver", {
        get: function (): HitResolver {
            const resolver = utils.peek(this.element)?.hitResolver;
            if (resolver || !virtualTree.childrenOf(this.element).length) return resolver;
            return (position: Point) => virtualHitsAt(this.element, position);
        },
        set: function (value: HitResolver) {
            utils.data(this).hitResolver = value;
        },
        configurable: true,
        enumerable: true
    });

    /**
     * @description Adds an event listener to the element.
     * @param {string} type - The type of the event.
     * @param {string} toolName - The name of the tool. Set to null or undefined to bind a listener not tied to a tool.
     * @param {ListenerCallback} listener - The function that receives a notification.
     * @param {ListenerOptions} [options] - An options object that specifies characteristics
     * about the event listener.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.onTool = function _onTool<Type extends Node>(
        this: Gradum<Type>,
        type: string,
        toolName: string,
        listener: ListenerCallback<Type>,
        options?: ListenerOptions,
        manager: GradumEventManager = GradumEventManager.instance
    ): Gradum<Type> {
        if (this.hasToolListener(type, toolName, listener, manager)) return this;
        manager.setupCustomDispatcher?.(type);
        utils.getBoundListenersSet(this).addListener({
            target: this,
            type,
            toolName,
            callback: listener,
            options,
            manager
        });
        return this;
    };

    /**
     * @description Adds an event listener to the element.
     * @param {string} type - The type of the event.
     * @param {ListenerCallback} listener - The function that receives a notification.
     * @param {ListenerOptions} [options] - An options object that specifies characteristics
     * about the event listener.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.on = function _on<Type extends Node>(
        this: Gradum<Type>,
        type: string,
        listener: ListenerCallback<Gradum<Type>>,
        options?: ListenerOptions,
        manager: GradumEventManager = GradumEventManager.instance
    ): Gradum<Type> {
        return this.onTool(type, undefined, listener, options, manager);
    };

    /**
     * @description Execute the listeners bound on this element for the given `type` and `toolName`. Simulates
     * firing a `type` event on the element with `toolName` active.
     * @param {string} type - The type of the event.
     * @param {string} toolName - The name of the tool. Set to null or undefined to fire listeners not bound
     * to a tool.
     * @param {Event} event - The event to pass as parameter to the listeners.
     * @param {ListenerOptions} [options] - Options object that specifies characteristics about the event
     * listeners to fire.
     * @param {Node} [originalTarget] - The object the action was first performed on, when repeating it on this
     * element.
     * @param {GradumEventManager} [manager] - The associated event manager. Defaults to the first created
     * manager, or a new instantiated one if none already exist.
     * @returns {Propagation} Whether the caller should keep walking the event path, stop the current loop,
     * or stop both loops.
     */
    GradumSelector.prototype.executeAction = function _executeAction(
        this: GradumSelector,
        type: string,
        toolName: string,
        event: Event,
        options?: ListenerOptions,
        originalTarget?: Node,
        manager: GradumEventManager = GradumEventManager.instance
    ): Propagation {
        if (!type) return Propagation.propagate;

        if (!options) options = {};
        gradum(options, true).applyDefaults({checkConstrainers: true, solveConstrainers: true});

        const activeTool = toolName ?? manager.getCurrentToolName();
        //An interact event accompanies another input event. Checkers are told which, and solving is left to that
        //event, which follows right after: solving for both would apply its effects twice.
        const isInteraction = type === GradumInteractEventName.interact;
        const inputType = isInteraction && event instanceof GradumEvent ? event.inputEventName : type;
        const checkedConstrainersFor: Set<Node> = new Set();
        const checkedObjectsToolMap: Map<Node, string> = new Map();
        const firedListeners: Set<Listener> = new Set();
        let propagation: Propagation = Propagation.propagate;

        if (this.bypassManagerOn) utils.bypassManager(this, manager, this.bypassManagerOn(event));

        //Whether a node is inside a subtree that opted out of the given tool. Walks up from it, crossing shadow
        //boundaries, so ignoring a tool on a component also covers the inner nodes a click actually lands on.
        const isInsideIgnoring = (node: Node, tool: string): boolean => {
            while (node) {
                if (gradum(node).isToolIgnored(tool, type, manager)) return true;
                node = node.parentNode ?? (node as unknown as ShadowRoot).host;
            }
            return false;
        };

        //The same, for where the event started. Memoized: it is asked about for each target of the action.
        const originIgnoresCache: Map<string, boolean> = new Map();
        const originIgnoresTool = (tool?: string): boolean => {
            if (!tool) return false;
            if (originIgnoresCache.has(tool)) return originIgnoresCache.get(tool);

            const ignored = isInsideIgnoring((event?.target ?? undefined) as Node, tool);

            originIgnoresCache.set(tool, ignored);
            return ignored;
        };

        const checkConstrainers = (target: Node, tool?: string) => {
            if (!target) return;
            if (propagation === Propagation.stopImmediatePropagation) return;

            if (!checkedConstrainersFor.has(target)) {
                checkedConstrainersFor.add(target);
                if (tool) checkedObjectsToolMap.set(target, tool);

                if (options.checkConstrainers) {
                    const check = this.checkConstrainersForEvent({
                        event, manager,
                        toolName: tool,
                        eventType: inputType,
                        eventTarget: target,
                        eventOptions: options,
                    });
                    if (!check) propagation = Propagation.stopImmediatePropagation;
                }
            }
            //Climbs with parentOf rather than parentNode, so a target contributed by a hit resolver still
            //reaches the constrainers of the element that drew it.
            checkConstrainers(parentOf(target) as Node, tool);
        };

        const runListeners = (target: Node, tool?: string) => {
            if (tool && (gradum(target).isToolIgnored(tool, type, manager) || originIgnoresTool(tool))) return;

            const ts = target instanceof GradumSelector ? target : gradum(target);
            const boundSet = utils.getBoundListenersSet(target);
            //An explicit `capture: false` is the way up of a dispatch, whose way down already ran the capturing ones.
            const entries = options.capture !== false
                ? utils.getBoundListeners({target, type, toolName: tool, options, manager})
                : utils.getBoundListeners({target, type, toolName: tool, options: {...options, capture: undefined}, manager})
                    .filter(entry => !entry.options?.capture);
            checkConstrainers(target, tool);
            if (entries.length === 0) return;

            if (propagation === Propagation.stopImmediatePropagation) return;

            for (const entry of entries) {
                if (firedListeners.has(entry)) continue;
                try {
                    //A listener that returns nothing means "carry on", as a tool behavior already does and
                    //as a DOM listener does. Taking silence for `stopPropagation` made every handler that
                    //ended without a return halt the event without saying so.
                    propagation = utils.processPropagation(entry.executeOn(event, ts), propagation,
                        Propagation.propagate);
                } finally {
                    firedListeners.add(entry);
                    if (entry.options?.once) boundSet.removeListener(entry);
                }
                if (propagation === Propagation.stopImmediatePropagation) return;
            }
        };

        const applyTool = (target: Node, tool?: string) => {
            if (options.capture || !tool) return;
            if (gradum(target).isToolIgnored(tool, type, manager) || originIgnoresTool(tool)) return;
            checkConstrainers(target, tool);
            if (!this.hasToolBehavior(type, tool, manager)) return;
            if (propagation === Propagation.stopImmediatePropagation) return;
            propagation = gradum(target).applyTool(tool, type, event, originalTarget, manager);
        };

        const main = () => {
            //Which element carries the tool in play. A tool the user is holding was picked up on one
            //particular element, and the manager remembers which — so even there, "the resize tool" means a
            //specific one of the elements that are it. Unknown when a caller names a tool directly rather
            //than the user holding it, and then there is nothing to prefer over the one that registered.
            const currentTool = manager.getCurrentTool();
            const activeHost = activeTool && currentTool && manager.getToolName(currentTool) === activeTool
                ? currentTool : undefined;

            if (activeTool) {
                runListeners(this, activeTool);
                if (propagation !== Propagation.propagate) return;
            }

            if (activeHost) gradum(activeHost).engageTool(activeTool, this.element, manager);
            applyTool(this.element, activeTool);
            if (propagation !== Propagation.propagate) return;

            const embeddedTarget = this.getEmbeddedToolTarget(manager);
            const objectTools = this.getToolNames(manager);

            if (embeddedTarget && objectTools.length > 0) {
                //This element is the one the interaction reached, so its tools are the ones being used —
                //said before any of them run, so what a tool is told on engagement is in place by the time
                //its behaviors read it. Only a change is announced, so the many events one gesture takes
                //do not each count as taking the tool up again. Same as above, for tools reached this way
                //rather than by being held.
                for (const toolName of objectTools) this.engageTool(toolName, embeddedTarget, manager);

                //From there it travels like any event does: up from the target until something handles it, or
                //down to it when capturing.
                const tools = objectTools.filter(toolName => !isInsideIgnoring(embeddedTarget, toolName));
                const path: Node[] = [];
                for (let node = embeddedTarget; node; node = parentOf(node) as Node) path.push(node);
                if (options.capture) path.reverse();

                for (const node of path) {
                    //The active tool reaches what is above this element on its own, so it is not applied there twice.
                    const nodeTools = tools.filter(toolName => toolName !== activeTool || node === embeddedTarget
                        || !(event instanceof GradumEvent && event.dispatchPath?.includes(node)));

                    for (const toolName of nodeTools) {
                        runListeners(node, toolName);
                        if (propagation as any === Propagation.stopImmediatePropagation) return;
                    }
                    if (propagation !== Propagation.propagate) return;

                    let applied: Propagation = Propagation.propagate;
                    for (const toolName of nodeTools) {
                        applyTool(node, toolName);
                        if (propagation as any === Propagation.stopImmediatePropagation) return;
                        applied = utils.processPropagation(propagation, applied, Propagation.propagate);
                    }
                    propagation = applied;
                    if (propagation !== Propagation.propagate) return;
                }
            }
            runListeners(this, undefined);
        };

        main();
        if (options.solveConstrainers && !isInteraction) checkedConstrainersFor.forEach(entry =>
            gradum(this).solveConstrainersForEvent({
                event,
                toolName: checkedObjectsToolMap.get(entry),
                eventType: type,
                eventTarget: entry,
                eventOptions: options,
                manager: manager
            }));
        return propagation;
    };

    /**
     * @description Checks if the given event listener is bound to the element (in its boundListeners list).
     * @param {string} type - The type of the event. Set to null or undefined to get all event types.
     * @param {(e: Event, el: this) => void} listener - The function that receives a notification.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {boolean} Whether the element has the given listener.
     */
    GradumSelector.prototype.hasListener = function _hasListener(
        this: Gradum,
        type: string,
        listener: ListenerCallback,
        manager: GradumEventManager = GradumEventManager.instance
    ): boolean {
        return this.hasToolListener(type, undefined, listener, manager);
    }

    /**
     * @description Checks if the given event listener is bound to the element (in its boundListeners list).
     * @param {string} type - The type of the event. Set to null or undefined to get all event types.
     * @param {string} toolName - The name of the tool the listener is attached to. Set to null or undefined
     * to check for listeners not bound to a tool.
     * @param {(e: Event, el: this) => void} listener - The function that receives a notification.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {boolean} Whether the element has the given listener.
     */
    GradumSelector.prototype.hasToolListener = function _hasToolListener(
        this: Gradum,
        type: string,
        toolName: string,
        listener: ListenerCallback,
        manager: GradumEventManager = GradumEventManager.instance
    ): boolean {
        return utils.getBoundListeners({target: this, callback: listener, type, toolName, manager}).length > 0;
    }

    /**
     * @description Checks if the element has bound listeners of the given type (in its boundListeners list).
     * @param {string} type - The type of the event. Set to null or undefined to get all event types.
     * @param {string} toolName - The name of the tool to consider (if any). Set to null or undefined
     * to check for listeners not bound to a tool.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {boolean} Whether the element has the given listener.
     */
    GradumSelector.prototype.hasListenersByType = function _hasListenersByType(
        type: string,
        toolName?: string,
        manager: GradumEventManager = GradumEventManager.instance
    ): boolean {
        return utils.getBoundListeners({target: this, type, toolName, manager}).length > 0;
    }

    /**
     * @description Removes an event listener that is bound to the element (in its boundListeners list).
     * @param {string} type - The type of the event.
     * @param {(e: Event, el: this) => void} listener - The function that receives a notification.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.removeListener = function _removeListener<Type extends Node>(
        this: Gradum<Type>,
        type: string,
        listener: ListenerCallback,
        manager: GradumEventManager = GradumEventManager.instance
    ): Gradum<Type> {
        return this.removeToolListener(type, undefined, listener, manager);
    };

    /**
     * @description Removes an event listener that is bound to the element (in its boundListeners list).
     * @param {string} type - The type of the event.
     * @param {string} toolName - The name of the tool the listener is attached to. Set to null or undefined
     * to check for listeners not bound to a tool.
     * @param {(e: Event, el: this) => void} listener - The function that receives a notification.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.removeToolListener = function _removeToolListener<Type extends Node>(
        this: Gradum<Type>,
        type: string,
        toolName: string,
        listener: ListenerCallback,
        manager: GradumEventManager = GradumEventManager.instance
    ): Gradum<Type> {
        utils.getBoundListenersSet(this).removeMatchingListeners({target: this, type, toolName, callback: listener, manager});
        return this;
    };

    /**
     * @description Removes all event listeners bound to the element (in its boundListeners list) assigned to the
     * specified type.
     * @param {string} type - The type of the event. Set to null or undefined to consider all types.
     * @param {string} toolName - The name of the tool associated (if any). Set to null or undefined
     * to check for listeners not bound to a tool.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.removeListenersByType = function _removeListenersByType(
        this: Gradum,
        type: string,
        toolName?: string,
        manager: GradumEventManager = GradumEventManager.instance
    ): GradumSelector {
        utils.getBoundListenersSet(this).removeMatchingListeners({target: this, type, toolName, manager});
        return this;
    };

    /**
     * @description Removes all event listeners bound to the element (in its boundListeners list).
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.removeAllListeners = function _removeListeners(
        this: GradumSelector,
        manager: GradumEventManager = GradumEventManager.instance
    ): GradumSelector {
        utils.getBoundListenersSet(this).removeMatchingListeners({manager});
        return this;
    };

    GradumSelector.prototype.shouldPreventDefaults = function _shouldPreventDefaults(
        this: GradumSelector, type?: string, e?: Event
    ): boolean {
        return utils.shouldPreventDefaults(this.element, type, e);
    };

    Object.defineProperty(GradumSelector.prototype, "preventDefaults", {
        get(this: GradumSelector) {
            return utils.peek(this.element)?.preventDefaults;
        },
        set(this: GradumSelector, value: PreventDefaultsSetting) {
            if (!this.element) return;
            const options: PreventDefaultOptions = typeof value === "object" && value !== null
                ? value : {on: value as boolean | ((type: string, e: Event) => boolean)};

            //Cleared rather than stored as undefined, so the node goes back to having no opinion and the
            //nearest ancestor with one decides again.
            const decision = options.on ?? true;
            if (value === undefined || value === null) delete utils.data(this.element).preventDefaults;
            else utils.data(this.element).preventDefaults = typeof decision === "function" ? decision : !!decision;

            utils.reachPreventDefaults(this, options);
        },
        configurable: true, enumerable: true,
    });

}