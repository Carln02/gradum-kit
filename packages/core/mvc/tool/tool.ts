import {GradumView} from "../view/view";
import {GradumEventManager} from "../../eventHandling/gradumEventManager/gradumEventManager";
import {CurryToolProperties, GradumToolProperties} from "./tool.types";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import {ClickMode} from "../../eventHandling/gradumEventManager/gradumEventManager.types";
import {DefaultEventName, DefaultEventNameEntry} from "../../types/eventNaming.types";
import {GradumEmitter} from "../emitter/emitter";
import {GradumModel} from "../model/model";
import {GradumOperator} from "../operator/operator";
import {getToolSignals, holdToolSignals, shareToolSignals} from "../../decorators/toolSignal/toolSignal";
import {addRegistryCategory, define} from "../../decorators/define/define";
import {reattachListenersAndBehaviors} from "../../decorators/listener/listener";
import {createPiece} from "../view/piece";
import {GradumPieceProperties} from "../view/view.types";

//Numbers the variations that are not given a name.
let curriedCount = 0;

/**
 * @class GradumTool
 * @group MVC
 * @category Tool
 *
 * @extends GradumOperator
 * @template {object} ElementType - The type of the element.
 * @template {GradumView} ViewType - The element's view type, if any.
 * @template {GradumModel} ModelType - The element's model type, if any.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if any.
 * @description A named mode that changes what interacting with an element does. Its `@behavior` methods run
 * during the bubble pass of the event loop, from the event's target upwards. On each element they come before
 * the listeners that are not tied to a tool, so a tool can claim an interaction and stop it reaching those
 * listeners and the element's ancestors. Only the active tool for a given click mode receives events, along
 * with any tool embedded in the element.
 */
class GradumTool<
    ElementType extends object = object,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumOperator<ElementType, ViewType, ModelType, EmitterType> {
    /**
     * @description The key of the tool. Used to retrieve it in the main component. If not set, if the element's
     * class name is MyElement and the tool's class name is MyElementSomethingTool, the key would
     * default to "something".
     */
    public declare keyName: string;

    /**
     * @description The name of the tool.
     */
    public toolName: string;

    /**
     * @readonly
     * @description The names of the tools this one was curried from, closest first. An element that ignores any of
     * them ignores this tool too. Set by {@link GradumTool.curry}.
     */
    public readonly variationOf: string[];

    /**
     * @readonly
     * @description The name of the tool this one was curried from, or `undefined` if it was not made with
     * {@link GradumTool.curry}. For a curry of a curry, it is the closest one.
     */
    public readonly curryOf: string;

    /**
     * @readonly
     * @description The target of this tool. If defined, will embed the tool.
     */
    public readonly embeddedTarget: Node;

    /**
     * @readonly
     * @description The associated event manager. Defaults to `GradumEventManager.instance`.
     */
    public readonly manager: GradumEventManager;

    /**
     * @readonly
     * @description Custom activation event to listen to. Defaults to the default click event name. Ignored while the
     * tool is embedded.
     */
    public readonly activationEvent: DefaultEventNameEntry = DefaultEventName.click;

    /**
     * @readonly
     * @description Click mode that will hold this tool when activated. Defaults to `ClickMode.left`.
     */
    public readonly clickMode: ClickMode = ClickMode.left;

    /**
     * @readonly
     * @description Optional keyboard key to map to this tool. When pressed, it will be set as the current key tool.
     */
    public readonly key: string;

    /**
     * @description CSS class or classes marking that this tool is the active one, added when it is activated and
     * removed when it is not. A tool changes what interacting means, and the page usually has to show it —
     * a different cursor, text that no longer takes a caret — which is a matter for CSS rather than for the
     * tool itself.
     * @example
     * ```ts
     * class EraserTool extends GradumTool {
     *   public toolName = "eraser";
     *   public activeClasses = "erasing";  //body.erasing in the stylesheet
     * }
     * ```
     */
    public activeClasses: string | string[];

    /**
     * @description What carries {@link GradumTool.activeClasses}. Defaults to `document.body`, so a
     * stylesheet can reach anything on the page from it.
     */
    public activeClassesTarget: Element;

    /**
     * @constructor
     * @description Create a tool, carried by an element once it is attached to one. Anything omitted from
     * `properties` falls back to the value already declared on the instance, then to a default — the event
     * manager to {@link GradumEventManager.instance}, the activation event to the default click name, and the
     * click mode to `ClickMode.left`.
     * @param {GradumToolProperties} [properties={}] - The tool name, embedded target, activation event, click
     * mode, mapped key, and the activation and engagement callbacks.
     */
    public constructor(properties: GradumToolProperties<ViewType, ModelType, EmitterType> = {}) {
        super(properties);
        holdToolSignals(this);
        this.toolName = properties.toolName ?? this.toolName ?? undefined;
        if (properties.embeddedTarget) this.embeddedTarget = properties.embeddedTarget;

        if (properties.onActivate) this.onActivate = properties.onActivate;
        if (properties.onDeactivate) this.onDeactivate = properties.onDeactivate;
        if (properties.onEngage) this.onEngage = properties.onEngage;
        if (properties.onDisengage) this.onDisengage = properties.onDisengage;
        if (properties.activationEvent) this.activationEvent = properties.activationEvent;
        if (properties.clickMode) this.clickMode = properties.clickMode;
        if (properties.customActivation) this.customActivation = properties.customActivation;
        if (properties.key) this.key = properties.key;
        if (properties.activeClasses) this.activeClasses = properties.activeClasses;
        if (properties.activeClassesTarget) this.activeClassesTarget = properties.activeClassesTarget;
        this.manager = properties.manager ?? this.manager ?? GradumEventManager.instance;
        this.setup();
    }

    /**
     * @function create
     * @static
     * @override
     * @description Build a tool with the given values, carried by nothing yet: the tool of the element it is
     * attached to, configured for that element. Settings such as `anchor` or `axis` belong to each carrier, so this
     * is the way to give one carrier its own. For a tool with an identity of its own, its own `toolName` and its
     * own {@link toolSignal} values, use {@link GradumTool.curry}.
     *
     * *Note: a {@link toolSignal} given here warns. Those values are shared by every element carrying the tool's
     * name, and the first one to initialize sets them, so the value would be lost on all but the first.*
     * @template {{prototype: object}} This - The class `create` is called on.
     * @param {GradumPieceProperties} [properties={}] - The values to assign, by field name.
     * @returns {object} The tool, typed as the class this was called on.
     * @example
     * ```ts
     * SelectionBoxHandle.create({tools: ResizeTool.create({anchor: Anchor.TopLeft, axis: Axis.horizontal})});
     * ```
     */
    public static create<This extends {prototype: object}>(
        this: This, properties: GradumPieceProperties<This["prototype"]> = {}
    ): This["prototype"] {
        const tool = createPiece(this as any, properties) as GradumTool;
        const shared = Object.keys(tool.toolSignals).filter(key => key in properties);
        if (shared.length) {
            const name = (this as any).name?.replace(/^_+/, "") || "GradumTool";
            console.warn(`Gradum: ${name}.create was given ${shared.map(key => `"${key}"`).join(", ")}, `
                + `${shared.length > 1 ? "tool signals" : "a tool signal"} shared by every element carrying the `
                + `"${tool.toolName}" tool: the value is kept only if no other carrier set it first. Use `
                + `${name}.curry(...) for a tool with values of its own.`);
        }
        return tool;
    }

    /**
     * @static
     * @function curry
     * @template {{prototype: object}} This - The tool class this is called on.
     * @description Create a variation of this tool with some of its properties set in advance. The variation is a
     * tool class of its own, with its own name, so it can be used next to the original and curried again.
     * @param {CurryToolProperties} [properties={}] - The values to assign to each new instance, over the
     * tool's own defaults. A `toolName` is generated from the original's when not given, and `keyName` defaults to
     * the `toolName`. Set `inheritIgnore` to `false` for elements that ignore the original tool to still accept the
     * variation.
     * @returns {This} The new tool class.
     * @example
     * ```ts
     * const GreenPaintTool = BucketTool.curry({toolName: "greenPaint", color: Color.from("#2e9e4f")});
     * GradumButton.create({text: "Green", tools: GreenPaintTool});
     * ```
     */
    public static curry<This extends {prototype: object} & (new (...args: any[]) => object)>(
        this: This, properties: CurryToolProperties<This["prototype"]> = {}
    ): This {
        const {inheritIgnore = true, ...values} = properties as CurryToolProperties<GradumTool>;
        const id = ++curriedCount;
        const Tool = this as unknown as typeof GradumTool;
        return class extends Tool {
            public constructor(...args: any[]) {
                super(...args);
                const toolName = values.toolName ?? `${this.toolName}-${id}`;
                const variationOf = inheritIgnore ? [this.toolName, ...(this.variationOf ?? [])] : [];
                Object.assign(this, {keyName: toolName}, values, {toolName, variationOf, curryOf: this.toolName});
            }
        } as unknown as This;
    }

    /**
     * @readonly
     * @description The current values of this tool's {@link toolSignal}s, by name. Give them to {@link GradumTool.curry}
     * to make a variation that keeps the tool as it is now.
     */
    public get toolSignals(): Record<string, any> {
        return getToolSignals(this);
    }

    /**
     * @function initializeUIElements
     * @override
     * @description Connects the tool's {@link toolSignal}s to those of its other instances, so that its UI is built with
     * their values, then runs {@link setupUIElements}, once.
     */
    public initializeUIElements(): void {
        shareToolSignals(this);
        super.initializeUIElements();
    }

    /**
     * @function initialize
     * @override
     * @description Initialization function that calls {@link GradumSelector.makeTool} on `this.element`, sets it up,
     * and attaches all the defined tool behaviors. `onActivate`, `onDeactivate`, `onEngage` and `onDisengage` are
     * looked up each time they fire, so assigning them after this still takes effect.
     */
    public initialize(): void {
        if (this.toolName) gradum(this).makeTool(this.toolName, {
            onActivate: () => this.onActivate?.(),
            onDeactivate: () => this.onDeactivate?.(),
            onEngage: (target: Node, toolInstance: GradumTool) => this.onEngage?.(target, toolInstance),
            onDisengage: (target: Node, toolInstance: GradumTool) => this.onDisengage?.(target, toolInstance),
            activationEvent: this.activationEvent,
            clickMode: this.clickMode,
            customActivation: typeof this.customActivation === "function" ? this.customActivation.bind(this) : undefined,
            key: this.key,
            variationOf: this.variationOf,
            curryOf: this.curryOf,
            instance: this,
            activeClasses: this.activeClasses,
            activeClassesTarget: this.activeClassesTarget,
            manager: this.manager,
        });

        if (this.embeddedTarget) gradum(this).embedTool(this.embeddedTarget, this.manager);
        super.initialize();
    }

    /**
     * @readonly
     * @description Whether this tool, or another carrying its name, is the current one for its {@link clickMode}.
     */
    public get active(): boolean {
        return !!this.toolName && this.manager.getCurrentToolName(this.clickMode) === this.toolName;
    }

    /**
     * @function activate
     * @description Make this tool the current one for a click mode, as clicking a button that carries it would. A tool
     * that belongs to no component can be activated too: it is given an element of its own first, kept off the page,
     * so a screen can have a tool in hand without a button or anything else to carry it.
     * @param {ClickMode} [clickMode=this.clickMode] - The click mode to hold the tool.
     * @returns {this} Itself, allowing for method chaining.
     * @example
     * ```ts
     * SelectTool.create().activate();   //Objects can be selected and dragged, with no toolbar on the page.
     * ```
     */
    public activate(clickMode: ClickMode = this.clickMode): this {
        if (!this.element) gradum(document.createElement("div")).addTool(this);
        this.manager.setTool(this.element as Node, clickMode);
        return this;
    }

    /**
     * @function deactivate
     * @description Put the tool down: no tool is then current for the click mode, if this one, or another carrying its
     * name, was.
     * @param {ClickMode} [clickMode=this.clickMode] - The click mode that holds the tool.
     * @returns {this} Itself, allowing for method chaining.
     */
    public deactivate(clickMode: ClickMode = this.clickMode): this {
        if (this.toolName && this.manager.getCurrentToolName(clickMode) === this.toolName) {
            this.manager.setTool(undefined, clickMode);
        }
        return this;
    }

    /**
     * @function detach
     * @description Undoes {@link initialize}: the element is no longer this tool. The tool's behaviors keep working
     * for the other elements that carry it. Called for you when the tool is removed from the element.
     */
    public detach(): void {
        if (this.toolName) gradum(this).unmakeTool(this.toolName, this.manager);
        super.detach();
        if (!this.toolName) return;

        //Behaviors are registered once per name. If they were this one's, another element's tool takes over.
        this.manager.getToolsByName(this.toolName).forEach(element => gradum(element).tools.forEach((tool: GradumTool) => {
            if (tool.toolName === this.toolName && tool.manager === this.manager) reattachListenersAndBehaviors(tool);
        }));
    }
}

addRegistryCategory(GradumTool);
define(GradumTool);
export {GradumTool};