import {gradum} from "../../gradumFunctions/gradumFunctions";
import {ValidElement, ValidTag} from "../../types/element.types";
import {GradumModel} from "../../mvc/model/model";
import {GradumEventManager} from "../gradumEventManager/gradumEventManager";
import {Delegate} from "../../gradumComponents/datatypes/delegate/delegate";
import {markDirty, signal} from "../../decorators/reactivity/reactivity";
import type {GradumView} from "../../mvc/view/view";
import type {GradumHandler} from "../../mvc/handler/handler";
import type {GradumOperator} from "../../mvc/operator/operator";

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
     * @param {boolean} [updateSelected=this.updateSelected] - Also deselect the removed objects and select this one.
     * @returns {this} The manager, for chaining.
     */
    public set(object: object, updateSelected: boolean = this.updateSelected): this {
        //Every other object goes anyway, so there is nothing to cascade, and the one kept is never caught
        //up in its ancestor's removal (which would deselect it only to select it again).
        for (const entry of this.objects) {
            if (entry !== object) this.delete(entry, updateSelected);
        }
        return this.add(object, updateSelected);
    }

    /**
     * @function add
     * @description Add an object to the context. Does nothing to the set if it is already there.
     * @param {object} object - The object to add.
     * @param {boolean} [updateSelected=this.updateSelected] - Also set `gradum(object).selected` to `true`.
     * @returns {this} The manager, for chaining.
     */
    public add(object: object, updateSelected: boolean = this.updateSelected): this {
        if (!object) return this;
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
