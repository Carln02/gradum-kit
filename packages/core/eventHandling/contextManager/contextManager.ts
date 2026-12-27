import {gradum} from "../../gradumFunctions/gradumFunctions";
import {ValidElement, ValidTag} from "../../types/element.types";
import {GradumModel} from "../../mvc/model/model";
import {GradumEventManager} from "../gradumEventManager/gradumEventManager";
import {Delegate} from "../../datatypes/delegate/delegate";
import {markDirty, signal} from "../../decorators/reactivity/reactivity";
import type {GradumView} from "../../mvc/view/view";
import type {GradumHandler} from "../../mvc/handler/handler";
import type {GradumOperator} from "../../mvc/operator/operator";
import {parentOf} from "../../gradumFunctions/hierarchy/hierarchy.virtual";
import {ContextLevelTarget, ContextOptions} from "./contextManager.types";

/**
 * @class GradumContextManager
 * @group Event Handling
 * @category GradumContextManager
 *
 * @description The objects the user is currently focused on — a selection, made into an object. Tools,
 * operators and shortcuts can read it to know what to act on, and change it to move the focus.
 *
 * Every change takes an optional `updateSelected` flag, defaulting to {@link GradumContextManager.updateSelected}.
 * When set, `gradum(object).selected` follows membership: `true` for objects added, `false` for objects removed.
 *
 * The context can hold a {@link GradumModel} instead of an element, meaning "this object, wherever it is shown".
 * Its `selected` state then applies to every element the model is attached to (`model.attachedElements`, read
 * at the time of the change), so all representations of one object are selected together.
 *
 * Removing a node also removes every node in the context that is inside it (unless
 * {@link GradumContextManager.removeDescendants} or `remove`'s argument turns that off), so the context doesn't
 * hold an object whose container has just left it.
 *
 * A node that leaves the document leaves the context too, unless {@link GradumContextManager.removeOnDetach} is
 * turned off. Moving a node elsewhere in the document keeps it in focus.
 *
 * Every object has a **level**: how deep it sits among the things the user can focus on, so that a card and a
 * clip inside it can be told apart even when both are in focus. A level can be given to one object
 * ({@link GradumContextManager.setLevel}, or `add`'s `level` option), or to a whole class.
 *
 * Where nothing is given, the levels are learned class by class, as objects are added: the first class seen is at
 * 0, a class seen inside it at 1, and one seen around it takes its place, pushing it and what was learned under it
 * one level down. A subclass follows the level of the class it extends until it has to learn its own. See
 * {@link GradumContextManager.getLevel}.
 *
 * To follow the context as a whole, subscribe to {@link GradumContextManager.onChange}, or read
 * {@link GradumContextManager.objects}, {@link GradumContextManager.size} or {@link GradumContextManager.has} in an
 * `@effect`: they are reactive, so the effect runs again whenever the context changes.
 *
 * Each {@link GradumEventManager} has its own, at {@link GradumEventManager.contextManager}. Most applications
 * need only the default one, reached through {@link GradumContextManager.instance}.
 */
class GradumContextManager {
    /**
     * @protected
     * @static
     * @description Every manager that has been created, in creation order.
     */
    protected static managers: GradumContextManager[] = [];

    /**
     * @static
     * @readonly
     * @description The default manager: the {@link GradumEventManager.contextManager} of
     * {@link GradumEventManager.instance}. Both are created on first access, so reading this is always safe.
     */
    public static get instance(): GradumContextManager {
        return GradumEventManager.instance.contextManager;
    }

    /**
     * @static
     * @description Every manager currently registered. Reading gives a copy, so mutating the result does
     * not affect the registry; assign a new array to replace it.
     */
    public static get allManagers(): GradumContextManager[] {
        return [...this.managers];
    }

    public static set allManagers(managers: GradumContextManager[]) {
        this.managers = managers;
    }

    /**
     * @protected
     * @readonly
     * @description The objects currently in focus. Reactive: reading it from an effect subscribes to every change
     * of the context.
     */
    @signal protected readonly context: Set<object> = new Set();

    /**
     * @readonly
     * @description Fired once for every object that enters or leaves the context, with the object and whether it
     * is now in it. Adding an object already there, or removing one that isn't, fires nothing. `set` and `clear`
     * fire once per object they remove or add, removals first.
     *
     * @example
     * ```ts
     * GradumContextManager.instance.onChange.add((object, inContext) => {
     *     if (inContext) presence.broadcast(object);
     * });
     * ```
     */
    public readonly onChange: Delegate<(object: object, inContext: boolean) => void> = new Delegate();

    /**
     * @description The default for every function's `updateSelected` argument: whether adding and removing
     * objects also sets their `gradum(object).selected`. Defaults to `true`.
     */
    public updateSelected: boolean = true;

    /**
     * @description The default for `remove`'s `removeDescendants` argument: whether removing a node also removes
     * every object in the context that is inside it. Defaults to `true`.
     */
    public removeDescendants: boolean = true;

    /**
     * @description Whether a node that leaves the document is also removed from the context, shortly after. A node
     * added to the context before it enters the document stays until it has entered and left it. Models are not
     * affected. Defaults to `true`.
     */
    public removeOnDetach: boolean = true;

    /**
     * @description Whether an object inside another whose level comes from the same class sits one level below
     * it, rather than at the class's level: a card in a card at 1, a card in that one at 2. A level given to the
     * object itself still wins. Defaults to `true`.
     */
    public nestedLevels: boolean = true;

    //Levels given to one object, and to every instance of a class.
    private readonly objectLevels: WeakMap<object, number> = new WeakMap();
    private readonly classLevels: Map<Function, number> = new Map();
    //Levels learned for classes as their instances were added, and the class each was learned under.
    private readonly learnedLevels: Map<Function, number> = new Map();
    private readonly learnedUnder: Map<Function, Function> = new Map();

    private readonly detachObserver: MutationObserver = new MutationObserver(() => this.refreshConnected());
    //The nodes in focus that have been in the document: only those can leave it.
    private connected: WeakSet<Node> = new WeakSet();

    /**
     * @constructor
     * @description Create a context manager and register it in {@link GradumContextManager.allManagers}.
     * To use it by default, assign it to {@link GradumEventManager.contextManager}.
     */
    public constructor() {
        GradumContextManager.managers.push(this);
    }

    /**
     * @readonly
     * @description The objects currently in focus, in the order they were added. A copy: mutating it does
     * not change the context. Reactive, like {@link size} and {@link has}: an `@effect` reading it runs again
     * when the context changes.
     */
    public get objects(): object[] {
        return Array.from(this.context);
    }

    /**
     * @readonly
     * @description How many objects are in focus.
     */
    public get size(): number {
        return this.context.size;
    }

    /**
     * @function has
     * @description Whether an object is in focus.
     * @param {object} object - The object to check.
     * @returns {boolean} `true` if it is in the context.
     */
    public has(object: object): boolean {
        return this.context.has(object);
    }

    /**
     * @function set
     * @description Make one object the whole context: every other object is removed, then this one is added.
     * @param {object} object - The object to focus on.
     * @param {boolean | ContextOptions} [options] - Whether to also deselect the removed objects and select this
     * one (defaulting to {@link updateSelected}), or {@link ContextOptions} that can also give it a level.
     * @returns {this} The manager, for chaining.
     */
    public set(object: object, options?: boolean | ContextOptions): this {
        const updateSelected = this.optionsOf(options).updateSelected;
        //Every other object goes anyway, so there is nothing to cascade, and the one kept is never caught
        //up in its ancestor's removal (which would deselect it only to select it again).
        for (const entry of this.objects) {
            if (entry !== object) this.delete(entry, updateSelected);
        }
        return this.add(object, options);
    }

    /**
     * @function add
     * @description Add an object to the context. Does nothing to the set if it is already there.
     * @param {object} object - The object to add.
     * @param {boolean | ContextOptions} [options] - Whether to also set `gradum(object).selected` to `true`
     * (defaulting to {@link updateSelected}), or {@link ContextOptions} that can also give it a level. Without
     * one, a level is learned for its class (see {@link getLevel}).
     * @returns {this} The manager, for chaining.
     *
     * @example
     * ```ts
     * context.add(card);              //Card is learned at 0
     * context.add(clip);              //Clip, inside it, at 1
     * context.add(clip, {level: 1});  //Or given
     * ```
     */
    public add(object: object, options?: boolean | ContextOptions): this {
        if (!object) return this;
        const {updateSelected, level} = this.optionsOf(options);
        if (level !== undefined) this.setLevel(object, level);
        else this.learnLevel(object);
        const added = !this.context.has(object);
        this.context.add(object);
        if (object instanceof Node) this.watch(object);
        if (updateSelected) this.markSelected(object, true);
        if (added) this.announce(object, true);
        return this;
    }

    /**
     * @function remove
     * @description Remove an object from the context and, if asked, every object in the context that is inside
     * it (when it is a node). Does nothing if it isn't there.
     * @param {object} object - The object to remove.
     * @param {boolean} [updateSelected=this.updateSelected] - Also set `gradum(...).selected` to `false` on
     * each object removed.
     * @param {boolean} [removeDescendants=this.removeDescendants] - Also remove the objects in the context that
     * are inside it.
     * @returns {this} The manager, for chaining.
     */
    public remove(
        object: object,
        updateSelected: boolean = this.updateSelected,
        removeDescendants: boolean = this.removeDescendants
    ): this {
        if (!this.delete(object, updateSelected)) return this;
        if (!removeDescendants || !(object instanceof Node)) return this;
        for (const entry of this.objects) {
            if (this.isInside(entry, object)) this.delete(entry, updateSelected);
        }
        return this;
    }

    /**
     * @function clear
     * @description Remove every object from the context.
     * @param {boolean} [updateSelected=this.updateSelected] - Also set `gradum(object).selected` to `false` on each.
     * @returns {this} The manager, for chaining.
     */
    public clear(updateSelected: boolean = this.updateSelected): this {
        for (const object of this.objects) this.delete(object, updateSelected);
        return this;
    }

    /**
     * @function apply
     * @description Run a callback on every object in focus, in the order they were added. Iterates over a copy,
     * so the callback may change the context.
     * @param {(object: object, index: number) => void} callback - Called with each object and its index.
     * @returns {this} The manager, for chaining.
     */
    public apply(callback: (object: object, index: number) => void): this {
        this.objects.forEach((object, index) => callback(object, index));
        return this;
    }

    /**
     * @function getLevel
     * @description How deep an object sits among the things the user can focus on, whether or not it is in the
     * context now. The first of:
     * - the level given to the object itself;
     * - the level of its class: given to it or to the nearest class it extends, or else learned for it, or for the
     *   nearest class it extends, when instances were added (see {@link add}). With {@link nestedLevels}, an
     *   object inside another whose level comes from the same class sits one below that object;
     * - one more than the nearest object above it with a level, climbing through virtual parents and shadow
     *   roots, or `0` when there is none.
     *
     * Given a class instead, the level given to it or the nearest class it extends, or else learned for them.
     * @param {ContextLevelTarget} target - The object, or the class.
     * @returns {number} The level. `undefined` only for a class with none.
     */
    public getLevel(target: ContextLevelTarget): number {
        if (typeof target === "function") return this.classLevelOf(this.levelClassOf(target));
        return this.knownLevelOf(target) ?? this.computeLevel(target);
    }

    /**
     * @function setLevel
     * @description Give an object, or every instance of a class and its subclasses, a level. A level given to an
     * object wins over everything else, {@link nestedLevels} included. One given to a class wins over what is
     * learned. Assign `undefined` to take it away again.
     * @param {ContextLevelTarget} target - The object, or the class.
     * @param {number} level - The level, or `undefined` to remove it.
     * @returns {this} The manager, for chaining.
     *
     * @example
     * ```ts
     * context.setLevel(Card, 0).setLevel(Clip, 1);
     * ```
     */
    public setLevel(target: ContextLevelTarget, level: number): this {
        const levels: {set(key: object, value: number): unknown, delete(key: object): unknown} =
            typeof target === "function" ? this.classLevels : this.objectLevels;
        if (level === undefined) levels.delete(target);
        else levels.set(target, level);
        return this;
    }

    /**
     * @function getLevelParent
     * @description The nearest object above another that has a level, given or learned: what the object's level
     * counts from. Wrappers in between are skipped. Climbs through virtual parents and shadow roots.
     * @param {object} object - The object.
     * @returns {object} The object above it, or `undefined` when nothing above it has a level.
     */
    public getLevelParent(object: object): object {
        return this.levelledAncestorOf(object);
    }

    /**
     * @function forgetLevels
     * @description Forget every level learned so far, keeping those given with {@link setLevel}.
     * @returns {this} The manager, for chaining.
     */
    public forgetLevels(): this {
        this.learnedLevels.clear();
        this.learnedUnder.clear();
        return this;
    }

    /**
     * @protected
     * @function computeLevel
     * @description The level of an object whose class has none, given or learned: one more than the nearest object
     * above it with a level, or `0`.
     * @param {object} object - The object.
     * @returns {number} Its level.
     */
    protected computeLevel(object: object): number {
        const above = this.levelledAncestorOf(object);
        return above ? this.knownLevelOf(above) + 1 : 0;
    }

    /**
     * @protected
     * @function learnLevel
     * @description Learn from an object being added, unless a level is given to it or its class:
     * - a class with nothing learned, by itself or by a class it extends, goes one below the nearest object above
     *   it with a level, or at `0`;
     * - a subclass keeps following the class it extends while that is deep enough, and otherwise learns its own
     *   level, one below the object above it;
     * - a class learned no deeper than the object above goes one below it, with every class learned under it. Not
     *   when the object is inside one of the same class: that is a nesting, which {@link nestedLevels} decides;
     * - the classes of the objects in focus inside it, learned no deeper than it, go one below it.
     * @param {object} object - The object being added.
     */
    protected learnLevel(object: object): void {
        const type = object.constructor;
        if (typeof type !== "function" || this.objectLevels.has(object) || this.givenClassOf(type)) return;

        const above = this.levelledAncestorOf(object);
        const minimum = above ? this.knownLevelOf(above) + 1 : 0;
        const nested = this.hasAncestorOfClass(object, type);
        const source = this.learnedClassOf(type);

        if (!source) this.learn(type, minimum, above);
        else if (nested) {
            //Inside one of its own kind: a nesting, not a reason to move the class.
        } else if (source !== type) {
            //A subclass following the class it extends: kept while it fits.
            if (this.learnedLevels.get(source) < minimum) this.learn(type, minimum, above);
        } else if (this.learnedLevels.get(type) < minimum) {
            this.shiftLearned(type, minimum - this.learnedLevels.get(type));
            this.linkUnder(type, above);
        }

        //Found around objects already in focus: those go under it.
        const level = this.classLevelOf(this.levelClassOf(type));
        for (const entry of this.objects) {
            const inner = entry.constructor;
            if (inner === type || typeof inner !== "function" || this.objectLevels.has(entry)) continue;
            const innerSource = this.givenClassOf(inner) ? undefined : this.learnedClassOf(inner);
            if (!innerSource || !this.isAbove(object, entry)) continue;
            const innerLevel = this.learnedLevels.get(innerSource);
            if (innerLevel > level) continue;
            if (innerSource === inner) this.shiftLearned(inner, level + 1 - innerLevel, type);
            else this.learnedLevels.set(inner, level + 1);
            this.learnedUnder.set(inner, type);
        }
    }

    /**
     * @private
     * @function learn
     * @description Learn a level for a class, under the class of the object above it, if that was learned too.
     */
    private learn(type: Function, level: number, above: object): void {
        this.learnedLevels.set(type, level);
        this.linkUnder(type, above);
    }

    /** @private @description Record a learned class as learned under the class the object above it follows. */
    private linkUnder(type: Function, above: object): void {
        const outer = above && !this.givenClassOf(above.constructor) ? this.learnedClassOf(above.constructor) : undefined;
        if (outer && outer !== type) this.learnedUnder.set(type, outer);
    }

    /**
     * @private
     * @function shiftLearned
     * @description Move a learned class, and every class learned under it, by the same number of levels.
     */
    private shiftLearned(type: Function, by: number, stop?: Function): void {
        const moved = new Set<Function>([type]);
        //Following each class's chain up, so that a class learned under one already moved moves as well.
        for (const candidate of this.learnedLevels.keys()) {
            const seen = new Set<Function>();
            for (let up = this.learnedUnder.get(candidate); up && !seen.has(up) && up !== stop; up = this.learnedUnder.get(up)) {
                seen.add(up);
                if (up === type) moved.add(candidate);
            }
        }
        moved.delete(stop);
        moved.forEach(entry => this.learnedLevels.set(entry, this.learnedLevels.get(entry) + by));
    }

    /**
     * @private
     * @function knownLevelOf
     * @description The level given to an object, or else that of its class, nesting included; `undefined` when its
     * class has none.
     */
    private knownLevelOf(object: object): number {
        if (this.objectLevels.has(object)) return this.objectLevels.get(object);
        const type = this.levelClassOf(object.constructor);
        if (!type) return undefined;
        const level = this.classLevelOf(type);
        if (!this.nestedLevels) return level;

        //Inside an object whose level comes from the same class: one below whatever is above it.
        let sameClass = false;
        for (let node = this.parentOf(object); node && !sameClass; node = this.parentOf(node))
            sameClass = !this.objectLevels.has(node) && this.levelClassOf(node.constructor) === type;
        if (!sameClass) return level;
        return Math.max(level, this.knownLevelOf(this.levelledAncestorOf(object)) + 1);
    }

    /**
     * @private
     * @function levelClassOf
     * @description The class a level comes from: the class or nearest class extended with a given level, or else
     * with a learned one.
     */
    private levelClassOf(type: Function): Function {
        if (typeof type !== "function") return undefined;
        return this.givenClassOf(type) ?? this.learnedClassOf(type);
    }

    /** @private @description The level a class has, given or learned. */
    private classLevelOf(type: Function): number {
        return type ? this.classLevels.get(type) ?? this.learnedLevels.get(type) : undefined;
    }

    /** @private @description The class, or nearest class it extends, given a level. */
    private givenClassOf(type: Function): Function {
        for (let entry = type; typeof entry === "function"; entry = Object.getPrototypeOf(entry))
            if (this.classLevels.has(entry)) return entry;
        return undefined;
    }

    /** @private @description The class, or nearest class it extends, with a learned level. */
    private learnedClassOf(type: Function): Function {
        for (let entry = type; typeof entry === "function"; entry = Object.getPrototypeOf(entry))
            if (this.learnedLevels.has(entry)) return entry;
        return undefined;
    }

    /**
     * @private
     * @function levelledAncestorOf
     * @description The nearest object above another that has a level, given or learned.
     */
    private levelledAncestorOf(object: object): object {
        for (let node = this.parentOf(object); node; node = this.parentOf(node))
            if (this.knownLevelOf(node) !== undefined) return node;
        return undefined;
    }

    /** @private @description Whether an object is inside one of exactly the given class. */
    private hasAncestorOfClass(object: object, type: Function): boolean {
        for (let node = this.parentOf(object); node; node = this.parentOf(node))
            if (node.constructor === type) return true;
        return false;
    }

    /**
     * @private
     * @function isAbove
     * @description Whether an object is strictly above another, through virtual parents and shadow roots.
     */
    private isAbove(ancestor: object, object: object): boolean {
        for (let node = this.parentOf(object); node; node = this.parentOf(node))
            if (node === ancestor) return true;
        return false;
    }

    /**
     * @private
     * @function parentOf
     * @description One step up, from a node, a virtual object or a shadow root to its host.
     */
    private parentOf(object: object): object {
        if (object instanceof ShadowRoot) return object.host;
        return parentOf(object);
    }

    /**
     * @private
     * @function optionsOf
     * @description The options of `add` and `set`, with the defaults filled in.
     */
    private optionsOf(options: boolean | ContextOptions): ContextOptions {
        if (typeof options === "boolean") return {updateSelected: options};
        return {...options, updateSelected: options?.updateSelected ?? this.updateSelected};
    }

    /**
     * @function closest
     * @description Find the closest ancestor (or self) matching a type, starting from each object in focus in
     * turn, and return the first match. Same matching as `gradum(el).closest()`.
     * @param {string | (new (...args: any[]) => object)} type - Tag name, CSS selector, element constructor, or the
     * class of an MVC piece, which matches the nearest element holding one.
     * @returns {Element | null} The first match, or `null` if no object in focus has one.
     */
    public closest<Tag extends ValidTag>(type: Tag): ValidElement<Tag> | null;
    public closest<Type extends Element>(type: new (...args: any[]) => Type): Type | null;
    public closest(type: new (...args: any[]) => GradumView | GradumOperator | GradumHandler): Element | null;
    public closest(type: string): Element | null;
    public closest(type: string | (new (...args: any[]) => object)): Element | null {
        for (const object of this.objects) {
            const match = gradum(object).closest(type as any);
            if (match) return match;
        }
        return null;
    }

    /**
     * @function closestPiece
     * @description Find the nearest piece of the given class, starting from each object in focus in turn, and return
     * the first match. Same matching as `gradum(object).closestPiece()`.
     * @param {new (...args: any[]) => Type} type - The piece class to match.
     * @returns {Type | null} The first match, or `null` if no object in focus has one.
     */
    public closestPiece<Type extends GradumView | GradumOperator | GradumHandler>(
        type: new (...args: any[]) => Type
    ): Type | null {
        for (const object of this.objects) {
            const match = gradum(object).closestPiece(type);
            if (match) return match;
        }
        return null;
    }

    /**
     * @function closestAll
     * @description Find the closest ancestor (or self) matching a type for every object in focus. Objects that
     * share an ancestor yield it once.
     * @param {string | (new (...args: any[]) => object)} type - Tag name, CSS selector, element constructor, or the
     * class of an MVC piece, which matches the nearest element holding one.
     * @returns {Element[]} The distinct matches, in the order of the objects they were found from.
     */
    public closestAll<Tag extends ValidTag>(type: Tag): ValidElement<Tag>[];
    public closestAll<Type extends Element>(type: new (...args: any[]) => Type): Type[];
    public closestAll(type: new (...args: any[]) => GradumView | GradumOperator | GradumHandler): Element[];
    public closestAll(type: string): Element[];
    public closestAll(type: string | (new (...args: any[]) => object)): Element[] {
        const matches = new Set<Element>();
        for (const object of this.objects) {
            const match = gradum(object).closest(type as any);
            if (match) matches.add(match);
        }
        return Array.from(matches);
    }

    /**
     * @protected
     * @function delete
     * @description Remove one object from the set, without touching the objects inside it.
     * @param {object} object - The object to remove.
     * @param {boolean} updateSelected - Also set `gradum(object).selected` to `false`.
     * @returns {boolean} Whether it was in the context.
     */
    protected delete(object: object, updateSelected: boolean): boolean {
        if (!this.context.delete(object)) return false;
        if (object instanceof Node) {
            this.connected.delete(object);
            if (!this.objects.some(entry => entry instanceof Node)) this.detachObserver.disconnect();
        }
        if (updateSelected) this.markSelected(object, false);
        this.announce(object, false);
        return true;
    }

    /**
     * @private
     * @function announce
     * @description Tell the effects reading the context and the subscribers of {@link onChange} that an object
     * entered or left it.
     * @param {object} object - The object.
     * @param {boolean} inContext - Whether it is now in the context.
     */
    private announce(object: object, inContext: boolean): void {
        markDirty(this, "context");
        this.onChange.fire(object, inContext);
    }

    /**
     * @private
     * @function watch
     * @description Start noticing when a node leaves the document, including through a shadow root it is in.
     * @param {Node} node - The node.
     */
    private watch(node: Node): void {
        this.detachObserver.observe(document, {childList: true, subtree: true});
        if (!node.isConnected) return;
        this.connected.add(node);
        for (let root = node.getRootNode(); root instanceof ShadowRoot; root = root.host.getRootNode())
            this.detachObserver.observe(root, {childList: true, subtree: true});
    }

    /**
     * @private
     * @function refreshConnected
     * @description Remove the nodes that have left the document. Runs once the changes are over, so a node that
     * was only moved is already back.
     */
    private refreshConnected(): void {
        for (const object of this.objects) {
            if (!(object instanceof Node)) continue;
            if (object.isConnected) this.watch(object);
            else if (this.removeOnDetach && this.connected.has(object)) this.remove(object);
        }
    }

    /**
     * @protected
     * @function markSelected
     * @description Set `gradum(...).selected` on an object, and, for a model, on every element attached to it.
     * When deselecting, an element that is still in the context, directly or through its model, stays selected.
     * @param {object} object - The object added or removed.
     * @param {boolean} value - Whether it is now selected.
     */
    protected markSelected(object: object, value: boolean): void {
        gradum(object).selected = value || this.isSelectedThroughContext(object);
        if (!(object instanceof GradumModel)) return;
        for (const element of object.attachedElements) {
            gradum(element).selected = value || this.isSelectedThroughContext(element);
        }
    }

    /**
     * @protected
     * @function isSelectedThroughContext
     * @description Whether an object is in the context, directly or through the model it is attached to.
     * @param {object} object - The object.
     * @returns {boolean} `true` if it should stay selected.
     */
    protected isSelectedThroughContext(object: object): boolean {
        if (this.context.has(object)) return true;
        const model = gradum(object).model;
        return !!model && this.context.has(model);
    }

    /**
     * @protected
     * @function isInside
     * @description Whether an object is a node strictly inside another, crossing shadow roots on the way up.
     * @param {object} object - The possible descendant.
     * @param {Node} ancestor - The possible ancestor.
     * @returns {boolean} `true` if `ancestor` contains `object` and is not `object` itself.
     */
    protected isInside(object: object, ancestor: Node): boolean {
        if (!(object instanceof Node) || object === ancestor) return false;
        let node: Node = object;
        while (node) {
            node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
            if (node === ancestor) return true;
        }
        return false;
    }
}

export {GradumContextManager};
