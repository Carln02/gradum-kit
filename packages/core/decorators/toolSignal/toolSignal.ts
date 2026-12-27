import {signalUtils, untrack, utils} from "../reactivity/reactivity";
import {SignalEntry} from "../reactivity/reactivity.types";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import {GradumEventManager} from "../../eventHandling/gradumEventManager/gradumEventManager";

/**
 * @internal
 * @type {ToolSignalMember}
 * @description One {@link toolSignal} of one instance.
 * @property {SignalEntry} entry - What holds its value: an entry of its own until it is connected, then the tool's.
 * @property {string} [toolName] - The tool name given to the decorator.
 * @property {boolean} connected - Whether `entry` is the tool's.
 */
type ToolSignalMember = {
    entry: SignalEntry,
    toolName?: string,
    connected: boolean
};

/**
 * @internal
 * @type {SharedToolSignal}
 * @description One value held by a tool.
 * @property {SignalEntry} entry - What holds the value.
 * @property {boolean} hasValue - Whether it was given a starting value.
 */
type SharedToolSignal = {
    entry: SignalEntry,
    hasValue: boolean
};

/**
 * @internal
 * @type {ToolInstance}
 * @description What is needed from a {@link GradumTool} here. Not imported, as the tool module imports this one.
 */
type ToolInstance = {
    element: object,
    toolName: string,
    manager: GradumEventManager
};

const members: WeakMap<object, Map<PropertyKey, ToolSignalMember>> = new WeakMap();
const sharedSignals: WeakMap<GradumEventManager, Map<string, Map<PropertyKey, SharedToolSignal>>> = new WeakMap();

//Tool instances, and whether their name is settled.
const tools: WeakMap<object, boolean> = new WeakMap();
//Instances that follow the tool of an element that has none yet.
const waiting: WeakMap<object, Set<object>> = new WeakMap();

/**
 * @decorator
 * @function toolSignal
 * @group Decorators
 * @category Signal
 *
 * @description Stage-3 decorator that turns a member into a reactive signal whose value belongs to a tool. It is the
 * same for everything that declares a member of that name for that tool, under the same event manager. Use it for what
 * is about the tool itself, such as the color a bucket paints with, whichever element it is used from.
 *
 * Which tool it belongs to depends on what declares it, unless `toolName` is given:
 * - **On a {@link GradumTool}**: that tool. A variation made with {@link GradumTool.curry} has its own name, and so its
 * own value.
 * - **On anything else** (a {@link GradumElement}, view, operator, interactor...): the first tool of its element. Until
 * the element has one, the value is the instance's own.
 *
 * The first starting value given is the one kept, and whatever comes later takes it on in place of its own. Outside of
 * the tool, declare the member without a starting value to leave it to the tool.
 * @param {string} [toolName] - The name of the tool the value belongs to.
 *
 * @example
 * ```ts
 * class BucketTool extends GradumTool {
 *   public toolName = "bucket";
 *   @toolSignal() public color: string = "black";
 * }
 *
 * //Follows the color of the bucket, and can change it.
 * class ColorPreview extends GradumElement {
 *   @toolSignal("bucket") public color: string;
 *
 *   @effect protected updateColor() { gradum(this).setStyle("backgroundColor", this.color ?? ""); }
 * }
 * ```
 */
function toolSignal(toolName?: string) {
    return function <Type extends object, Value>(
        value:
            | ((initial: Value) => Value)
            | ((this: Type) => Value)
            | ((this: Type, v: Value) => void)
            | { get?: (this: Type) => Value; set?: (this: Type, value: Value) => void },
        context:
            | ClassFieldDecoratorContext<Type, Value>
            | ClassGetterDecoratorContext<Type, Value>
            | ClassSetterDecoratorContext<Type, Value>
            | ClassAccessorDecoratorContext<Type, Value>
    ): any {
        const key = context.name;
        context.addInitializer(function (this: any) {getMember(this, key, toolName)});

        const decorated = signalUtils.signalDecorator(value, context,
            function (this: any) {return getEntry(this, key, toolName).get()},
            function (this: any, v: Value) {getEntry(this, key, toolName).set(v)}
        );
        if (context.kind !== "field") return decorated;
        return function (this: any, initial: Value) {
            getMember(this, key, toolName).entry.set(initial);
            return initial;
        };
    };
}

/**
 * @internal
 * @function holdToolSignals
 * @description Have a tool instance keep its {@link toolSignal}s to itself until {@link shareToolSignals} is called.
 * While it is being built, it may not have its final name yet.
 * @param {ToolInstance} tool - The tool instance.
 */
export function holdToolSignals(tool: ToolInstance) {
    tools.set(tool, false);
}

/**
 * @internal
 * @function shareToolSignals
 * @description Connect the {@link toolSignal}s of a tool instance, and of whatever was waiting for its element to have
 * a tool.
 * @param {ToolInstance} tool - The tool instance, once it has its final name.
 */
export function shareToolSignals(tool: ToolInstance) {
    if (tools.get(tool)) return;
    tools.set(tool, true);
    connectAll(tool);

    const followers = waiting.get(tool.element);
    waiting.delete(tool.element);
    followers?.forEach(follower => connectAll(follower));
}

/**
 * @internal
 * @function getToolSignals
 * @description The current values of the {@link toolSignal}s that belong to a tool.
 * @param {ToolInstance} tool - The tool instance.
 * @returns {Record<string, any>} The values, by member name.
 */
export function getToolSignals(tool: ToolInstance): Record<string, any> {
    const values: Record<string, any> = {};
    //One declared with a tool name of its own is about another tool.
    members.get(tool)?.forEach((member, key) => {
        if (!member.toolName) values[key as string] = getEntry(tool, key).get();
    });
    return values;
}

function getMember(target: object, key: PropertyKey, toolName?: string): ToolSignalMember {
    if (!members.has(target)) members.set(target, new Map());
    const byKey = members.get(target);
    if (!byKey.has(key)) byKey.set(key, {entry: utils.createSignalEntry(), toolName, connected: false});
    return byKey.get(key);
}

function getEntry(target: object, key: PropertyKey, toolName?: string): SignalEntry {
    const member = getMember(target, key, toolName);
    connect(target, key, member);
    return member.entry;
}

function connectAll(target: object) {
    members.get(target)?.forEach((member, key) => connect(target, key, member));
}

function connect(target: object, key: PropertyKey, member: ToolSignalMember) {
    if (member.connected || tools.get(target) === false) return;
    untrack(() => {
        const {toolName, manager} = findTool(target, member.toolName);
        if (!toolName) return;
        member.connected = true;

        const own = member.entry;
        //An accessor keeps its starting value to itself until it is written.
        const value = own.get() ?? target[key];
        const shared = getShared(manager, toolName, key);
        member.entry = shared.entry;
        if (!shared.hasValue && value !== undefined) {
            if (shared.entry.get() === undefined) shared.entry.set(value);
            shared.hasValue = true;
        }
        own.emit(); //Whatever read the instance's own value has to read the tool's instead.
    });
}

function getShared(manager: GradumEventManager, toolName: string, key: PropertyKey): SharedToolSignal {
    if (!sharedSignals.has(manager)) sharedSignals.set(manager, new Map());
    const byTool = sharedSignals.get(manager);
    if (!byTool.has(toolName)) byTool.set(toolName, new Map());
    const byKey = byTool.get(toolName);
    if (!byKey.has(key)) byKey.set(key, {entry: utils.createSignalEntry(), hasValue: false});
    return byKey.get(key);
}

function findTool(target: object, toolName?: string): {toolName?: string, manager?: GradumEventManager} {
    const given = (target as any).manager;
    const manager = given instanceof GradumEventManager ? given : GradumEventManager.instance;
    if (tools.has(target)) return {toolName: toolName ?? (target as ToolInstance).toolName, manager};
    if (toolName) return {toolName, manager};

    const element = gradum(target).element;
    const tool: ToolInstance = gradum(element).tools[0];
    if (tool) {
        //Connected first, so that its starting value is there to be read.
        shareToolSignals(tool);
        return {toolName: tool.toolName, manager: tool.manager};
    }

    toolName = gradum(element as Node).getToolName(manager);
    if (!toolName) {
        if (!waiting.has(element)) waiting.set(element, new Set());
        waiting.get(element).add(target);
    }
    return {toolName, manager};
}

export {toolSignal};
