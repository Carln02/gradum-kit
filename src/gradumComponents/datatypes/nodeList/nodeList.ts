import {NodeListSlot, NodeListType} from "./nodeList.types";
import {Delegate} from "../delegate/delegate";
import {auto} from "../../../decorators/auto/auto";
import {trim} from "../../../utils/computations/misc";

/**
 * @class GradumNodeList
 * @group Components
 * @category Data Structures
 *
 * @template {object} Type - The type of the nodes held in the list.
 * @description A composable, Set-like collection of nodes. A single list can mix individual nodes, live
 * DOM collections ([HTMLCollection](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCollection) or
 * [NodeList](https://developer.mozilla.org/en-US/docs/Web/API/NodeList)), and nested
 * {@link GradumNodeList}s. Iteration resolves all of them in order and de-duplicates, so entries added
 * to a sub-list or to the DOM show up without re-registering anything. Entries are held weakly, so a
 * node removed from the document drops out of the list on its own.
 */
class GradumNodeList<Type extends object = object> {
    private slots: WeakRef<NodeListSlot<Type>>[] = [];

    private ignoredMap: WeakMap<Type, boolean> = new WeakMap();
    private domListObservers: Map<HTMLCollection | NodeListOf<Type & Node>, MutationObserver> = new Map();
    private subNodeListHandlers: Map<GradumNodeList<Type>, (entry: Type, state: "added" | "removed") => void> = new Map();

    /**
     * @description Delegate fired whenever an entry is added to or removed from the list, including entries
     * from nested {@link GradumNodeList}s, `HTMLCollection`s, and `NodeListOf` instances.
     */
    public onChanged: Delegate<(entry: Type, state: "added" | "removed") => void> = new Delegate();

    /**
     * @constructor
     * @param {...(Type | NodeListType<Type>)[]} [values] - Optional initial value(s) to populate the list with.
     */
    public constructor(...values: (Type | NodeListType<Type>)[]) {
        this.add(...values);
    }

    /**
     * @description Whether to watch the live `HTMLCollection`s and `NodeList`s in the list, so that
     * {@link onChanged} also reports the nodes the DOM adds to them or takes out of them. Holds for the collection
     * itself, so a collection that is still empty when this is turned on is watched as well.
     */
    @auto({cancelIfUnchanged: true}) public set observeDomLists(value: boolean) {
        if (value) {
            for (const entry of this.slots) {
                const obj = entry.deref();
                if (this.isDomList(obj)) this.attachObserver(obj);
            }
        } else {
            for (const [, observer] of this.domListObservers) observer.disconnect();
            this.domListObservers.clear();
        }
    }

    /**
     * @description A `Set` snapshot of all entries in this list, without duplicates.
     */
    public get list(): Set<Type> {
        return new Set<Type>(this);
    }

    public set list(value: NodeListType<Type>) {
        if (!value) return;
        this.clear();
        this.addEntry(value);
    }

    /**
     * @description An array snapshot of all entries in this list, without duplicates.
     */
    public get array(): Type[] {
        return Array.from(this);
    }

    /**
     * @description The number of resolved unique entries in this list. For the number of slots, see
     * {@link slotCount}.
     */
    public get size(): number {
        let count = 0;
        for (const _ of this) count++;
        return count;
    }

    /**
     * @description The number of slots in this list. Individual entries, `HTMLCollection`s,
     * `NodeListOf` instances, and nested {@link GradumNodeList}s each count as one slot, regardless
     * of how many entries they contain. For the number of resolved entries, see {@link size}.
     */
    public get slotCount(): number {
        return this.slots.length;
    }

    /**
     * @function isGradumNodeList
     * @description Type guard — returns true if the given value is a {@link GradumNodeList}.
     * @param {any} entry - The value to check.
     * @returns {boolean} Whether the value is a {@link GradumNodeList}.
     * @protected
     */
    protected isGradumNodeList(entry: any): entry is GradumNodeList<Type> {
        return entry instanceof GradumNodeList;
    }

    /**
     * @function isDomList
     * @description Type guard — returns true if the given value is an `HTMLCollection` or
     * `NodeListOf`.
     * @param {any} entry - The value to check.
     * @returns {boolean} Whether the value is a DOM list.
     * @protected
     */
    protected isDomList(entry: any): entry is HTMLCollection | NodeListOf<Type & Node> {
        return entry instanceof NodeList || entry instanceof HTMLCollection;
    }

    /**
     * @function isSet
     * @description Type guard — returns true if the given value is a `Set` or an array.
     * @param {any} entry - The value to check.
     * @returns {boolean} Whether the value is a Set or array.
     * @protected
     */
    protected isSet(entry: any): entry is Set<Type> | Type[] {
        return entry instanceof Set || Array.isArray(entry);
    }

    /**
     * @function isEntry
     * @description Type guard — returns true if the given value is an individual node entry (i.e. not a
     * {@link GradumNodeList}, DOM list, Set, array, or `WeakRef`).
     * @param {any} entry - The value to check.
     * @returns {boolean} Whether the value is an individual entry.
     * @protected
     */
    protected isEntry(entry: any): entry is Type {
        return typeof entry === "object" && entry !== null
            && !this.isGradumNodeList(entry)
            && !this.isDomList(entry)
            && !this.isSet(entry)
            && !(entry instanceof WeakRef);
    }

    /**
     * @description Iterates over all resolved unique entries in slot order, skipping ignored and duplicate
     * entries.
     */
    public* [Symbol.iterator](): IterableIterator<Type> {
        const seen = new Set<Type>();
        for (const slot of this.slots) {
            for (const entry of this.resolveSlot(slot)) {
                if (!this.ignoredMap.get(entry) && !seen.has(entry)) {
                    seen.add(entry);
                    yield entry;
                }
            }
        }
    }

    /**
     * @function resolveSlot
     * @description Expand a single slot into the entries it currently stands for — every entry of a
     * sub-list or DOM list, or the one node of an individual slot. Yields nothing once the slot's
     * referent has been garbage-collected, which is how dead entries leave the list.
     * @param {WeakRef<NodeListSlot<Type>>} slot - The slot to resolve.
     * @returns {IterableIterator<Type>} The entries this slot resolves to, in order.
     * @protected
     */
    protected* resolveSlot(slot: WeakRef<NodeListSlot<Type>>): IterableIterator<Type> {
        const obj = slot.deref();
        if (!obj) return;
        if (this.isGradumNodeList(obj)) yield* obj;
        else if (this.isDomList(obj)) yield* Array.from(obj as any) as Type[];
        else yield obj;
    }

    /**
     * @description Run a callback for each resolved unique entry, in slot order. Ignored and duplicate
     * entries are skipped.
     * @param {(value: Type, set: this) => void} callback - Called once per entry.
     * @param {any} [thisArg] - Value to bind as `this` inside the callback.
     * @returns {this} Itself, allowing for method chaining.
     */
    public forEach(callback: (value: Type, set: this) => void, thisArg?: any): this {
        for (const entry of this) {
            callback.call(thisArg, entry, entry, this);
        }
        return this;
    }

    /**
     * @function add
     * @description Adds one or more entries to the end of the list. Entries may be individual nodes,
     * arrays, `Set`s, `HTMLCollection`s, `NodeListOf` instances, or nested
     * {@link GradumNodeList}s.
     * @param {...(NodeListType<Type> | Type)[]} entries - The entries to add.
     * @returns {this} Itself, allowing for method chaining.
     */
    public add(...entries: (NodeListType<Type> | Type)[]): this {
        entries.forEach(entry => this.addEntry(entry));
        return this;
    }

    /**
     * @function addAt
     * @description Adds one or more entries at the given resolved size index. The index refers to the position
     * among resolved unique entries, not slots. Arrays and `Set`s are expanded inline.
     * @param {number} index - The resolved entry index to insert at.
     * @param {...(NodeListType<Type> | Type)[]} entries - The entries to add.
     * @returns {this} Itself, allowing for method chaining.
     */
    public addAt(index: number, ...entries: (NodeListType<Type> | Type)[]): this {
        return this.addAtSlot(this.sizeIndexToSlotIndex(index), ...entries);
    }

    /**
     * @function addAtSlot
     * @description Adds one or more entries at the given slot index. Subsequent entries are inserted
     * consecutively after the previous one. Arrays and `Set`s are expanded inline, each item
     * occupying the next slot index.
     * @param {number} index - The slot index to insert at.
     * @param {...(NodeListType<Type> | Type)[]} entries - The entries to add.
     * @returns {this} Itself, allowing for method chaining.
     */
    public addAtSlot(index: number, ...entries: (NodeListType<Type> | Type)[]): this {
        entries.forEach(entry => index = this.addEntry(entry, index));
        return this;
    }

    /**
     * @function remove
     * @description Removes one or more entries from the list. Entries may be individual nodes, arrays,
     * `Set`s, `HTMLCollection`s, `NodeListOf` instances, or nested
     * {@link GradumNodeList}s.
     * @param {...(NodeListType<Type> | Type)[]} entries - The entries to remove.
     * @returns {this} Itself, allowing for method chaining.
     */
    public remove(...entries: (NodeListType<Type> | Type)[]): this {
        entries.forEach(entry => this.removeEntry(entry));
        return this;
    }

    /**
     * @function removeAtSlot
     * @description Removes one or more slots starting at the given slot index. Each slot removed may
     * correspond to an individual entry, a DOM list, or a nested {@link GradumNodeList}.
     * @param {number} index - The slot index to start removing from.
     * @param {number} [count=1] - The number of consecutive slots to remove.
     * @returns {this} Itself, allowing for method chaining.
     */
    public removeAtSlot(index: number, count: number = 1): this {
        const toRemove = this.slots.slice(index, index + count)
            .map(s => s.deref()).filter(Boolean);
        for (const slot of toRemove) this.removeEntry(slot);
        return this;
    }

    /**
     * @function move
     * @description Moves an existing entry to the given resolved size index. If the entry is a member of a
     * nested {@link GradumNodeList}, it is moved within that sub-list. If it belongs to a DOM list, it is
     * repositioned in the DOM accordingly.
     * @param {Type} entry - The entry to move.
     * @param {number} index - The resolved entry index to move the entry to.
     * @returns {this} Itself, allowing for method chaining.
     */
    public move(entry: Type, index: number): this {
        const currentSlotIndex = this.slots.findIndex(s => s.deref() === entry);
        if (currentSlotIndex > -1) return this.moveToSlot(entry, this.sizeIndexToSlotIndex(index));

        const container = this.findContainingSlot(entry);
        if (!container) return this;

        if (this.isGradumNodeList(container)) {
            container.move(entry, index);
            return this;
        }

        if (this.isDomList(container)) {
            if (!(entry instanceof Node)) return this;
            const parent = (entry as unknown as Node).parentNode;
            if (!parent) return this;
            const siblings = Array.from(container as any).filter(n => n !== entry) as Node[];
            const ref = siblings[Math.max(0, Math.min(index, siblings.length))] ?? null;
            parent.insertBefore(entry as unknown as Node, ref);
            return this;
        }
    }

    /**
     * @function moveToSlot
     * @description Moves an existing entry to the given slot index.
     * @param {Type} entry - The entry to move.
     * @param {number} index - The slot index to move the entry to.
     * @returns {this} Itself, allowing for method chaining.
     */
    public moveToSlot(entry: Type, index: number): this {
        if (!entry || !this.has(entry)) return this;
        const currentSlotIndex = this.slots.findIndex(s => s.deref() === entry);
        if (currentSlotIndex === -1) return this;

        index = trim(index, this.slots.length, 0, this.slots.length);
        if (currentSlotIndex === index) return this;

        this.slots.splice(currentSlotIndex, 1);
        this.slots.splice(index > currentSlotIndex ? index - 1 : index, 0, new WeakRef(entry));
        return this;
    }

    /**
     * @function has
     * @description Checks whether the given entry or entries are present in the list.
     * - For {@link GradumNodeList}s and DOM lists, checks if they belong to this list.
     * - For arrays and `Set`s, returns true only if every item is present.
     * @param {Type | NodeListType<Type>} entry - The entry or entries to check.
     * @returns {boolean} Whether the entry or entries are present in the list.
     */
    public has(entry: Type | NodeListType<Type>): boolean {
        if (!entry) return false;
        if (this.isGradumNodeList(entry) || this.isDomList(entry))
            return this.slots.some(s => s.deref() === entry);
        if (this.isSet(entry)) {
            const arr = Array.from(entry);
            return arr.length > 0 && arr.every(item => this.has(item));
        }
        if (this.ignoredMap.get(entry)) return false;
        for (const resolved of this) if (resolved === entry) return true;
        return false;
    }

    /**
     * @function clear
     * @description Clears all entries from the list, firing {@link onChanged} for every resolved entry.
     * @returns {this} Itself, allowing for method chaining.
     */
    public clear(): this {
        for (const entry of this) this.onChanged.fire(entry, "removed");
        for (const [_, observer] of this.domListObservers) observer.disconnect();
        this.domListObservers.clear();
        for (const [subNodeList, handler] of this.subNodeListHandlers) subNodeList.onChanged.remove(handler);
        this.subNodeListHandlers.clear();
        this.slots = [];
        this.ignoredMap = new WeakMap();
        return this;
    }

    /**
     * @function addEntry
     * @description Add one value of any accepted shape. Arrays and sets are expanded so each item takes
     * its own slot; everything else occupies a single slot. Values already present are ignored, and
     * sub-lists and DOM lists start being watched from here.
     * @param {Type | NodeListType<Type>} entry - The entry to add.
     * @param {number} [index] - The slot index to insert at. Defaults to the end of the slot array.
     * @returns {number} The next available slot index after this insertion, for consecutive chaining.
     * @protected
     */
    protected addEntry(entry: Type | NodeListType<Type>, index?: number): number {
        if (index === undefined) index = this.slots.length;
        if (!entry) return index;

        if (this.isSet(entry)) {
            for (const item of entry) index = this.addEntry(item, index);
            return index;
        }

        if (this.isEntry(entry) && !this.has(entry)) {
            this.ignoredMap.delete(entry);
            return this.insertOrRemoveSlot(entry, "added", index);
        }

        if (this.slots.some(s => s.deref() === entry)) return index;
        index = this.insertOrRemoveSlot(entry, "added", index);

        if (this.isGradumNodeList(entry)) {
            const handler = (subEntry, state) => {
                if (state === "added" && this.ignoredMap.get(subEntry)) return;
                this.onChanged.fire(subEntry, state);
            };
            this.subNodeListHandlers.set(entry, handler);
            entry.onChanged.add(handler);
        } else if (this.isDomList(entry) && this.observeDomLists) this.attachObserver(entry);
        return index;
    }

    /**
     * @function removeEntry
     * @description Remove one value of any accepted shape. Arrays and sets are expanded and removed
     * item by item. An individual entry stays suppressed even if a sub-list or DOM list it belongs to
     * still resolves to it, and sub-lists and DOM lists stop being watched from here.
     * @param {Type | NodeListType<Type>} entry - The entry to remove.
     * @protected
     */
    protected removeEntry(entry: Type | NodeListType<Type>): void {
        if (!entry) return;

        if (this.isSet(entry)) {
            for (const item of entry) this.removeEntry(item);
            return;
        }

        if (this.isEntry(entry)) {
            if (this.has(entry)) {
                this.ignoredMap.set(entry, true);
                this.insertOrRemoveSlot(entry, "removed");
            }
            return;
        }

        if (this.isGradumNodeList(entry)) {
            const handler = this.subNodeListHandlers.get(entry);
            if (handler) {
                entry.onChanged.remove(handler);
                this.subNodeListHandlers.delete(entry);
            }
        } else if (this.isDomList(entry)) {
            const observer = this.domListObservers.get(entry);
            if (observer) {
                observer.disconnect();
                this.domListObservers.delete(entry);
            }
        }
        this.insertOrRemoveSlot(entry, "removed");
    }

    /**
     * @function insertOrRemoveSlot
     * @description Insert or drop a single slot and announce it, firing {@link onChanged} once per
     * entry the slot resolves to. An out-of-range insertion index is clamped to the ends.
     * @param {NodeListSlot<Type>} slot - The slot value to insert or remove.
     * @param {"added" | "removed"} state - Whether to insert or remove the slot.
     * @param {number} [index] - Slot index for insertion. Ignored on removal.
     * @returns {number} The next available slot index after the operation, for consecutive chaining.
     * @protected
     */
    protected insertOrRemoveSlot(slot: NodeListSlot<Type>, state: "added" | "removed", index?: number): number {
        if (state === "added") {
            index = trim(index, this.slots.length, 0, this.slots.length);
            this.slots.splice(index, 0, new WeakRef(slot));
        } else {
            index = this.slots.findIndex(s => s.deref() === slot);
            if (index !== -1) this.slots.splice(index, 1);
        }

        if (this.isEntry(slot)) this.onChanged.fire(slot, state);
        else for (const entry of this.isDomList(slot) ? Array.from(slot as any) : slot) {
            if (!this.ignoredMap.get(entry as Type)) this.onChanged.fire(entry as Type, state);
        }

        return index + 1;
    }

    /**
     * @function attachObserver
     * @description Watch a DOM list, firing {@link onChanged} for each node it gains or loses. After every batch of
     * DOM changes, the list's members are compared with what they were, so it works for any live collection —
     * `children`, `childNodes`, `getElementsByClassName`... — including one that is still empty. Watches the
     * document, and the shadow roots its nodes are in. Does nothing if the list is already watched.
     * @param {HTMLCollection | NodeListOf<Type & Node>} domList - The DOM list to watch.
     * @protected
     */
    protected attachObserver(domList: HTMLCollection | NodeListOf<Type & Node>): void {
        if (this.domListObservers.has(domList)) return;

        let members = new Set<Type>(Array.from(domList as any) as Type[]);
        const watched = new Set<Node>();
        const watch = (nodes: Iterable<Type>) => {
            for (const node of nodes) {
                const root = node instanceof Node ? node.getRootNode() : undefined;
                if (!(root instanceof ShadowRoot) || watched.has(root)) continue;
                watched.add(root);
                observer.observe(root, {childList: true, subtree: true});
            }
        };

        const observer = new MutationObserver(() => {
            const current = new Set<Type>(Array.from(domList as any) as Type[]);
            for (const node of members) {
                if (!current.has(node) && !this.ignoredMap.get(node)) this.onChanged.fire(node, "removed");
            }
            for (const node of current) {
                if (!members.has(node) && !this.ignoredMap.get(node)) this.onChanged.fire(node, "added");
            }
            members = current;
            watch(current);
        });

        observer.observe(document, {childList: true, subtree: true});
        watched.add(document);
        watch(members);
        this.domListObservers.set(domList, observer);
    }

    /**
     * @function sizeIndexToSlotIndex
     * @description Translate a position among resolved entries into the slot index that holds it. The
     * two differ whenever a slot resolves to more than one entry, as DOM lists and sub-lists do.
     * @param {number} sizeIndex - The resolved entry index, clamped to the current size.
     * @returns {number} The matching slot index.
     * @protected
     */
    protected sizeIndexToSlotIndex(sizeIndex: number): number {
        const size = this.size;
        sizeIndex = trim(sizeIndex, size, 0, size);
        let count = 0;
        for (let i = 0; i < this.slots.length; i++) {
            if (count === sizeIndex) return i;
            for (const _ of this.resolveSlot(this.slots[i])) {
                count++;
                if (count === sizeIndex) return i + 1;
            }
        }
        return this.slots.length;
    }

    /**
     * @function findContainingSlot
     * @description Finds the slot that directly contains or resolves to the given entry.
     * Returns the slot itself if the entry is a direct slot, the nested {@link GradumNodeList}
     * that contains it, or the DOM list that contains it.
     * @param {Type} entry - The entry to locate.
     * @returns {NodeListSlot<Type> | undefined} The containing slot, or undefined if not found.
     * @protected
     */
    protected findContainingSlot(entry: Type): NodeListSlot<Type> {
        for (const slot of this.slots) {
            const obj = slot.deref();
            if (!obj) continue;
            if (obj === entry) return obj;
            if (this.isGradumNodeList(obj) && obj.has(entry)) return obj;
            else if (this.isDomList(obj) && Array.from(obj as any).includes(entry)) return obj;
        }
    }
}

export {GradumNodeList};