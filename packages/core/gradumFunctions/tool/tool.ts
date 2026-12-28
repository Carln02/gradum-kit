import {GradumSelector} from "../gradumSelector";
import {Delegate} from "../../datatypes/delegate/delegate";
import {GradumEventManager} from "../../eventHandling/gradumEventManager/gradumEventManager";
import {ClickMode} from "../../eventHandling/gradumEventManager/gradumEventManager.types";
import {MakeToolOptions, ToolBehaviorCallback, ToolBehaviorOptions} from "./tool.types";
import {ToolFunctionsUtils} from "./tool.utils";
import {DefaultEventName} from "../../types/eventNaming.types";
import {Propagation} from "../event/event.types";
import {gradum} from "../gradumFunctions";

const utils = new ToolFunctionsUtils();

/**
 * @internal
 * @function setupToolFunctions
 * @description Install the tool functions (`makeTool`, `applyTool`, `embedTool`, ...) onto the
 * {@link GradumSelector} prototype. Called once by {@link gradumify}; the matching `exclude` option skips it.
 */
export function setupToolFunctions() {
    /*
     *
     * Basic tool manipulation
     *
     */

    GradumSelector.prototype.makeTool = function _makeTool(
        this: GradumSelector,
        toolName: string,
        options?: MakeToolOptions
    ): GradumSelector {
        if (!toolName) return this;
        if (!options) options = {};
        if (!options.manager) options.manager = GradumEventManager.instance;

        const manager = options.manager;
        const onForget = (undo: () => void) => utils.onForget(this as any, toolName, manager, undo);
        const addTo = <Type extends (...args: any[]) => void>(delegate: Delegate<Type>, callback: Type) => {
            delegate.add(callback);
            onForget(() => delegate.remove(callback));
        };

        manager.addTool(toolName, this.element, options.key);
        if (options.customActivation && typeof options.customActivation === "function") {
            options.customActivation(this as any, manager);
        } else {
            options.activationEvent ??= DefaultEventName.click;
            options.clickMode ??= ClickMode.left;
            const activate = () => {
                //An embedded tool acts on its target directly, so using it doesn't make it the current tool.
                if (this.isEmbeddedTool(manager)) return Propagation.propagate;
                manager.setTool(this.element, options.clickMode);
                return Propagation.stopPropagation;
            };
            this.on(options.activationEvent, activate, undefined, manager);
            onForget(() => this.removeListener(options.activationEvent, activate, manager));
        }
        utils.saveTool(this, toolName, manager);
        if (options.instance) utils.setOwnToolInstance(this.element, toolName, options.instance, manager);
        if (options.variationOf) utils.setVariationOf(toolName, options.variationOf, manager);
        if (options.curryOf) utils.setCurryOf(toolName, options.curryOf, manager);

        const onActivate = utils.getActivationDelegate(this, toolName, manager);
        const onDeactivate = utils.getDeactivationDelegate(this, toolName, manager);
        if (options.activeClasses) {
            const target = options.activeClassesTarget ?? document.body;
            addTo(onActivate, () => gradum(target).addClass(options.activeClasses));
            addTo(onDeactivate, () => gradum(target).removeClass(options.activeClasses));
        }

        if (options.onActivate) addTo(onActivate, options.onActivate);
        if (options.onDeactivate) addTo(onDeactivate, options.onDeactivate);
        if (options.onEngage) addTo(utils.getEngagementDelegate(this, toolName, manager), options.onEngage);
        if (options.onDisengage) addTo(utils.getDisengagementDelegate(this, toolName, manager), options.onDisengage);

        return this;
    };

    GradumSelector.prototype.unmakeTool = function _unmakeTool(
        this: GradumSelector,
        toolName: string = this.getToolName(),
        manager: GradumEventManager = GradumEventManager.instance
    ): GradumSelector {
        if (toolName) utils.forgetTool(this as any, toolName, manager);
        return this;
    };

    GradumSelector.prototype.isTool = function _isTool(
        this: GradumSelector,
        manager: GradumEventManager = GradumEventManager.instance
    ): boolean {
        return utils.getToolNames(this.element, manager).length > 0;
    }

    GradumSelector.prototype.getToolNames = function _getToolName(
        this: GradumSelector,
        manager: GradumEventManager = GradumEventManager.instance
    ): string[] {
        return utils.getToolNames(this.element, manager);
    }

    GradumSelector.prototype.getToolName = function _getToolName(
        this: GradumSelector,
        manager: GradumEventManager = GradumEventManager.instance
    ): string {
        const toolNames = utils.getToolNames(this.element, manager);
        if (toolNames.length > 0) return toolNames[0];
    }

    GradumSelector.prototype.toolIsCurryOf = function _toolIsCurryOf(
        this: GradumSelector,
        curriedToolName?: string,
        manager: GradumEventManager = GradumEventManager.instance
    ): string {
        const toolNames = utils.getToolNames(this.element, manager);
        const toolName = curriedToolName ?? toolNames[0];
        if (toolNames.includes(toolName)) return utils.getCurryOf(toolName, manager);
    }

    /*
     *
     * Tool activation manipulation
     *
     */

    GradumSelector.prototype.onToolActivate = function _onActivate(
        this: GradumSelector,
        toolName?: string,
        manager: GradumEventManager = GradumEventManager.instance
    ): Delegate<() => void> {
        if (!toolName) toolName = this.getToolName(manager);
        return utils.getActivationDelegate(this, toolName, manager);
    }

    GradumSelector.prototype.onToolDeactivate = function _onDeactivate(
        this: GradumSelector,
        toolName?: string,
        manager: GradumEventManager = GradumEventManager.instance
    ): Delegate<() => void> {
        if (!toolName) toolName = this.getToolName(manager);
        return utils.getDeactivationDelegate(this, toolName, manager);
    }

    GradumSelector.prototype.engageTool = function _engageTool(
        this: GradumSelector,
        toolName: string = this.getToolName(),
        target: Node = this.getEmbeddedToolTarget(),
        manager: GradumEventManager = GradumEventManager.instance
    ): GradumSelector {
        if (toolName) utils.engageTool(this.element, toolName, target, manager);
        return this;
    }

    GradumSelector.prototype.getToolInstance = function _getToolInstance(
        this: GradumSelector,
        toolName: string = this.getToolName(),
        manager: GradumEventManager = GradumEventManager.instance
    ): object {
        return utils.getToolInstance(toolName, manager);
    }

    GradumSelector.prototype.onToolEngage = function _onEngage(
        this: GradumSelector,
        toolName: string = this.getToolName(),
        manager: GradumEventManager = GradumEventManager.instance
    ): Delegate<(target: Node, toolInstance: object) => void> {
        return utils.getEngagementDelegate(this, toolName, manager);
    }

    GradumSelector.prototype.onToolDisengage = function _onDisengage(
        this: GradumSelector,
        toolName: string = this.getToolName(),
        manager: GradumEventManager = GradumEventManager.instance
    ): Delegate<(target: Node, toolInstance: object) => void> {
        return utils.getDisengagementDelegate(this, toolName, manager);
    }

    GradumSelector.prototype.getEngagedTool = function _getEngagedTool(
        this: GradumSelector,
        toolName: string = this.getToolName(),
        manager: GradumEventManager = GradumEventManager.instance
    ): Node {
        return utils.getEngagedTool(toolName, manager);
    }

    /*
     *
     * Tool behavior manipulation
     *
     */

    GradumSelector.prototype.addToolBehavior = function _addToolBehavior(
        this: GradumSelector,
        type: string,
        callback: ToolBehaviorCallback,
        toolName: string = this.getToolName(),
        manager: GradumEventManager = GradumEventManager.instance
    ): GradumSelector {
        if (type && toolName) {
            manager.setupCustomDispatcher?.(type);
            utils.addToolBehavior(toolName, type, callback, manager);
        }
        return this;
    }

    GradumSelector.prototype.hasToolBehavior = function _hasToolBehavior(
        this: GradumSelector,
        type: string,
        toolName: string = this.getToolName(),
        manager: GradumEventManager = GradumEventManager.instance
    ): boolean {
        if (!type || !toolName) return false;
        return utils.getToolBehaviors(toolName, type, manager).length > 0;
    }

    GradumSelector.prototype.removeToolBehavior = function _removeToolBehavior(
        this: GradumSelector,
        type: string,
        callback: ToolBehaviorCallback,
        toolName: string = this.getToolName(),
        manager: GradumEventManager = GradumEventManager.instance
    ): GradumSelector {
        if (type && toolName && callback) utils.removeToolBehavior(toolName, type, callback, manager);
        return this;
    }

    GradumSelector.prototype.removeToolBehaviors = function _removeToolBehaviors(
        this: GradumSelector,
        type: string,
        toolName: string = this.getToolName(),
        manager: GradumEventManager = GradumEventManager.instance
    ): GradumSelector {
        if (type && toolName) utils.removeToolBehaviors(toolName, type, manager);
        return this;
    }

    GradumSelector.prototype.clearToolBehaviors = function _clearToolBehaviors(
        this: GradumSelector,
        manager: GradumEventManager = GradumEventManager.instance
    ): GradumSelector {
        utils.clearToolBehaviors(manager);
        return this;
    }

    /*
     *
     * Embedded tool manipulation
     *
     */

    GradumSelector.prototype.embedTool = function _embedTool(
        this: GradumSelector,
        target: Node,
        manager: GradumEventManager = GradumEventManager.instance
    ): GradumSelector {
        if (this.isTool(manager)) utils.setEmbeddedToolTarget(this.element, target, manager);
        return this;
    }

    GradumSelector.prototype.isEmbeddedTool = function _isEmbeddedTool(
        this: GradumSelector,
        manager: GradumEventManager = GradumEventManager.instance
    ): boolean {
        return !!utils.getEmbeddedToolTarget(this.element, manager);
    }

    GradumSelector.prototype.getEmbeddedToolTarget = function _getEmbeddedToolTarget(
        this: GradumSelector,
        manager: GradumEventManager = GradumEventManager.instance
    ): Node {
        return utils.getEmbeddedToolTarget(this.element, manager);
    }

    /*
     *
     * Apply tool
     *
     */

    GradumSelector.prototype.applyTool = function _applyTool(
        this: GradumSelector,
        toolName: string,
        type: string,
        event: Event,
        originalTarget: Node = this.element as Node,
        manager: GradumEventManager = GradumEventManager.instance
    ): Propagation {
        let propagation = Propagation.propagate;
        const behaviors = utils.getToolBehaviors(toolName, type, manager);

        const options: ToolBehaviorOptions = {};
        options.embeddedTarget = utils.getEmbeddedToolTarget(this.element, manager);
        options.isEmbedded = !!options.embeddedTarget;
        options.originalTarget = originalTarget;
        //Behaviors run on the tool object of the element the tool is used through, when it has one.
        const engaged = utils.getEngagedTool(toolName, manager);
        options.toolInstance = utils.getOwnToolInstance(engaged, toolName, manager);

        for (const behavior of behaviors) {
            propagation = utils.processPropagation(behavior.executeOn(event, this.element, options), propagation, Propagation.propagate);
            if (propagation === Propagation.stopImmediatePropagation) break;
        }

        return propagation;
    }

    GradumSelector.prototype.ignoreTool = function _ignoreTool(
        this: GradumSelector,
        toolName: string,
        type?: string,
        ignore: boolean = true,
        manager: GradumEventManager = GradumEventManager.instance
    ): GradumSelector {
        utils.ignoreTool(this.element, toolName, type, ignore, manager);
        return this;
    }

    GradumSelector.prototype.ignoreAllTools = function _ignoreAllTools(
        this: GradumSelector,
        ignore: boolean = true,
        manager: GradumEventManager = GradumEventManager.instance
    ): GradumSelector {
        utils.getElementData(this.element, manager).ignoreAllTools = ignore;
        return this;
    }

    GradumSelector.prototype.isToolIgnored = function _isToolIgnored(
        this: GradumSelector,
        toolName: string,
        type?: string,
        manager: GradumEventManager = GradumEventManager.instance
    ): boolean {
        if (utils.getElementData(this.element, manager).ignoreAllTools) return true;
        return utils.isToolIgnored(this.element, toolName, type, manager);
    }
}