import "./hierarchy.types";
import {$} from "../gradumFunctions";
import {HierarchyFunctionsUtils} from "./hierarchy.utils";
import {GradumSelector} from "../gradumSelector";
import {recordOwnedNode, setOwnedNodeRemover} from "../../mvc/operator/operator.ownership";
import {GradumNodeList} from "../../gradumComponents/datatypes/nodeList/nodeList";
import {isVirtual, parentOf, virtualTree} from "./hierarchy.virtual";
import {HierarchyReferenceList} from "./hierarchy.types";

const utils = new HierarchyFunctionsUtils();

/**
 * @internal
 * @function unwrap
 * @description The object a value stands for: a selector's element, or the value itself.
 */
const unwrap = (value: any): any => value instanceof GradumSelector ? value.element : value;

/**
 * @internal
 * @function toArray
 * @description A snapshot of a reference list, whatever kind it is.
 */
const toArray = (list: HierarchyReferenceList): any[] => Array.isArray(list) ? list : list ? Array.from(list as any) : [];

/**
 * @internal
 * @function insertChild
 * @description Put one child under a parent, before a sibling. DOM children always stay above virtual ones, so a
 * sibling of the other kind places the child as close to it as that allows: a virtual child goes to the top of the
 * virtual children, and a DOM child to the bottom of the DOM children. A sibling that is not a child of the parent
 * places the child on top of its kind.
 */
const insertChild = (parent: GradumSelector<any>, child: any, sibling?: object) => {
    const parentObject = parent.element as object;
    if (isVirtual(child)) {
        //Out first, so the sibling's index is the one it has once the child is gone.
        if (child === sibling) return;
        virtualTree.detach(child);
        const siblings = virtualTree.childrenOf(parentObject);
        const index = isVirtual(sibling) ? siblings.indexOf(sibling) : -1;
        virtualTree.insert(parentObject, child, index < 0 ? undefined : index);
        recordOwnedNode(child);
        return;
    }

    const handler = parent.childHandler;
    if (!(handler instanceof Node)) {
        console.warn("A DOM node can only be added to a DOM node, not to", parentObject);
        return;
    }
    let reference: Node = null;
    if (sibling instanceof Node && sibling.parentNode === handler) reference = sibling;
    else if (isVirtual(sibling) && virtualTree.parentOf(sibling) === parentObject) {
        reference = Array.from(handler.childNodes).find(node => node.nodeType === 1 && node !== child) ?? null;
    }
    if (reference === child) return;
    handler.insertBefore(child, reference);
    recordOwnedNode(child);
};

/**
 * @internal
 * @function setupHierarchyFunctions
 * @description Install the hierarchy functions (`addChild`, `closest`, `childHandler`, ...) onto the
 * {@link GradumSelector} prototype. Called once by {@link gradumify}; the matching `exclude` option skips it.
 */
export function setupHierarchyFunctions() {
    setOwnedNodeRemover(node => virtualTree.detach(node));
    const define = (name: string, get: (this: GradumSelector) => any, set?: (this: GradumSelector, value: any) => void) =>
        Object.defineProperty(GradumSelector.prototype, name, {get, set, configurable: false, enumerable: true});

    //Readonly fields

    /**
     * @description The child handler object associated with the node. It is the node itself (if it is handling
     * its children) or its shadow root (if defined). Set it to change the node where the children are added/removed/
     * queried from when manipulating the node's children.
     */
    Object.defineProperty(GradumSelector.prototype, "childHandler", {
        set: function (value?: Node) {
            if (value instanceof GradumSelector) value = value.element;
            utils.data(this).childHandler = value;
        },
        get: function () {
            const childHandler = utils.data(this).childHandler;
            if (childHandler) return childHandler;
            if (this.element instanceof Element && this.element.shadowRoot) return this.element.shadowRoot;
            return this.element;
        },
        configurable: false,
        enumerable: true
    });

    //Parents

    /** @description The parent, of whatever kind: the DOM parent of a node, the virtual parent of an object. */
    define("parent", function () {
        return parentOf(this.element);
    });

    /** @description The parent a virtual object was added to. Assigning one adds the object to it. */
    define("virtualParent", function () {
        return virtualTree.parentOf(this.element);
    }, function (value: object) {
        if (!isVirtual(this.element)) return console.warn("Only a virtual object has a virtual parent:", this.element);
        value = unwrap(value);
        if (value) $(value, true).addChild(this.element);
        else virtualTree.detach(this.element);
    });

    //Children

    /** @description A live list of every child, elements and virtual objects alike, virtual ones first. */
    define("children", function () {
        const data = utils.data(this.element);
        const handler = this.childHandler;
        if (data.children && data.childrenHandler === handler) return data.children;
        const virtual = virtualTree.listOf(this.element);
        const elements = handler instanceof Element || handler instanceof ShadowRoot ? handler.children : undefined;
        //Held here as well: a list holds what it is made of only weakly.
        data.childrenSources = [virtual, elements];
        data.childrenHandler = handler;
        return data.children = elements ? new GradumNodeList<object>(virtual, elements) : new GradumNodeList<object>(virtual);
    });

    /** @description A live list of the child elements. */
    define("childElements", function () {
        const data = utils.data(this.element);
        const handler = this.childHandler;
        if (data.childElements && data.childElementsHandler === handler) return data.childElements;
        const elements = handler instanceof Element || handler instanceof ShadowRoot ? handler.children : undefined;
        data.childElementsSource = elements;
        data.childElementsHandler = handler;
        return data.childElements = elements ? new GradumNodeList<Element>(elements) : new GradumNodeList<Element>();
    });

    /** @description A live list of the virtual children, bottom first. */
    define("virtualChildren", function () {
        return virtualTree.listOf(this.element);
    });

    /** @description Every child, elements and virtual objects alike: virtual ones first, then elements. */
    define("childrenArray", function () {
        return [...this.virtualChildrenArray, ...this.childElementsArray];
    });

    /** @description The child elements. */
    define("childElementsArray", function () {
        return this.childNodesArray.filter((node: Node) => node.nodeType === 1);
    });

    /** @description The child nodes, text included. */
    define("childNodesArray", function () {
        const nodes = this.element ? this.childHandler?.childNodes : undefined;
        return nodes ? Array.from(nodes) : [];
    });

    /** @description The virtual children, bottom first. */
    define("virtualChildrenArray", function () {
        return [...virtualTree.childrenOf(this.element)];
    });

    //Siblings

    /** @description Every child of the parent, this one included, elements and virtual objects alike. */
    define("siblings", function () {
        const parent = parentOf(this.element);
        return parent ? $(parent, true).childrenArray : [];
    });

    /** @description The elements under the parent element, this one included if it is one. */
    define("siblingElements", function () {
        const parent = this.element?.parentElement;
        return parent ? $(parent).childElementsArray : [];
    });

    /** @description The nodes under the parent node, this one included. */
    define("siblingNodes", function () {
        const parent = this.element?.parentNode;
        return parent ? $(parent).childNodesArray : [];
    });

    /** @description The virtual children of the virtual parent, this one included. */
    define("virtualSiblings", function () {
        const parent = virtualTree.parentOf(this.element);
        return parent ? [...virtualTree.childrenOf(parent)] : [];
    });

    //Self manipulation

    GradumSelector.prototype.bringToFront = function _bringToFront(
        this: GradumSelector, referenceList: HierarchyReferenceList = this.siblings): GradumSelector {
        const parent = parentOf(this.element);
        const list = toArray(referenceList);
        const last = list[list.length - 1];
        if (!parent || !last || last === this.element) return this;
        const all = $(parent, true).childrenArray;
        const index = all.indexOf(last);
        if (index >= 0) insertChild($(parent, true) as GradumSelector<any>, this.element, all[index + 1]);
        return this;
    };

    GradumSelector.prototype.sendToBack = function _sendToBack(
        this: GradumSelector, referenceList: HierarchyReferenceList = this.siblings): GradumSelector {
        const parent = parentOf(this.element);
        const first = toArray(referenceList)[0];
        if (!parent || !first || first === this.element) return this;
        if ($(parent, true).childrenArray.includes(first)) insertChild($(parent, true) as GradumSelector<any>, this.element, first);
        return this;
    };

    /**
     * @description Takes the node out of its parent, or the virtual object out of its virtual parent.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.remove = function _remove(this: GradumSelector): GradumSelector {
        const element = this.element;
        if (element instanceof Node) element.parentNode?.removeChild(element);
        else if (element) virtualTree.detach(element);
        return this;
    };

    //Child manipulation

    GradumSelector.prototype.addChild = function _addChild(
        this: GradumSelector, children?: object | object[], index?: number,
        referenceList: HierarchyReferenceList = this.childrenArray): GradumSelector {
        if (!this.element || !children) return this;
        const list = toArray(referenceList);
        if (index !== undefined && (index < 0 || index > list.length)) index = undefined;
        return this.addChildBefore(children, index === undefined ? undefined : list[index]);
    };

    GradumSelector.prototype.addChildBefore = function _addChildBefore(
        this: GradumSelector, children?: object | object[], sibling?: object): GradumSelector {
        if (!this.element || !children) return this;
        sibling = unwrap(sibling);
        try {
            for (const child of Array.isArray(children) ? children : [children]) {
                if (child) insertChild(this, unwrap(child), sibling);
            }
        } catch (e) {
            console.error(e);
        }
        return this;
    };

    /**
     * @description Remove one or more children. Anything that is not a child is left alone.
     * @param {object | object[]} [children] - The child or children to remove.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.remChild = function _remChild(this: GradumSelector, children?: object | object[]): GradumSelector {
        if (!this.element || !children) return this;
        for (let child of Array.isArray(children) ? children : [children]) {
            child = unwrap(child);
            if (!child) continue;
            if (child instanceof Node) {
                if (child.parentNode === this.childHandler) this.childHandler.removeChild(child);
            } else if (virtualTree.parentOf(child) === this.element) virtualTree.detach(child);
        }
        return this;
    };

    GradumSelector.prototype.removeChildAt = function _removeChildAt(
        this: GradumSelector, index?: number, count: number = 1,
        referenceList: HierarchyReferenceList = this.childrenArray
    ): GradumSelector {
        const list = toArray(referenceList);
        if (!this.element || index === undefined || index < 0 || index >= list.length) return this;
        return this.remChild(list.slice(index, index + count));
    };

    GradumSelector.prototype.removeAllChildren = function _removeAllChildren(
        this: GradumSelector, referenceList: HierarchyReferenceList = this.childrenArray): GradumSelector {
        if (!this.element) return this;
        return this.remChild(toArray(referenceList));
    };

    //Child identification

    GradumSelector.prototype.childAt = function _childAt(
        this: GradumSelector, index?: number,
        referenceList: HierarchyReferenceList = this.childrenArray
    ): object {
        const list = toArray(referenceList);
        if (!this.element || index === undefined || list.length === 0) return null;
        if (index >= list.length) index = list.length - 1;
        while (index < 0) index += list.length;
        return list[index];
    };

    GradumSelector.prototype.indexOfChild = function _indexOfChild(
        this: GradumSelector, child?: object,
        referenceList: HierarchyReferenceList = this.childrenArray
    ): number {
        if (!this.element || !child) return -1;
        return toArray(referenceList).indexOf(unwrap(child));
    };

    GradumSelector.prototype.hasChild = function _hasChild(this: GradumSelector, children?: object | object[]): boolean {
        if (!this.element || !children) return false;
        const nodes = this.element instanceof Node ? Array.from(this.element.childNodes) as object[] : [];
        return (Array.isArray(children) ? children : [children]).every(child => {
            child = unwrap(child);
            return isVirtual(child) ? virtualTree.parentOf(child) === this.element : nodes.includes(child);
        });
    };

    /**
     * @description The nearest object, from this one up through its parents, DOM and virtual, that holds a piece of
     * the given class, with that piece. Shared by {@link GradumSelector.closest} and {@link GradumSelector.closestPiece}.
     * @param {object} start - Where to start.
     * @param {new (...args: any[]) => object} type - The piece class to match.
     * @returns {[object, object] | undefined} The holder and its piece, or `undefined` if none is found.
     */
    const findClosestPiece = (start: object, type: new (...args: any[]) => object): [object, object] | undefined => {
        if (typeof type !== "function" || type === Element || type.prototype instanceof Element) return undefined;
        for (let node = start; node; node = parentOf(node)) {
            const piece = $(node, true).findPiece(type);
            if (piece) return [node, piece];
        }
        return undefined;
    };

    /**
     * @description Finds the closest ancestor of the current object (or the object itself) that matches the provided
     * type, climbing through DOM and virtual parents alike. Accepts a class (matched via `instanceof`), a string, or
     * the class of an MVC piece. A string is first resolved to a constructor via `customElements` (so
     * `"my-component"` matches any element that is an `instanceof MyComponent`); if no custom element is registered
     * for that name it is matched as a CSS selector. A piece class matches the nearest object holding a piece of
     * that class.
     * @param {string | (new (...args: any[]) => object)} type - Custom-element tag name, CSS selector, class, or
     * piece class to match.
     * @returns {object | null} The matching ancestor, or null if no match is found.
     */
    GradumSelector.prototype.closest = function _closest(
        this: GradumSelector,
        type: string | (new (...args: any[]) => object)
    ): any {
        if (!this.element || !type) return null;

        //Any other class may be a piece's. If no piece of it is found, it is matched as a class below.
        const holder = typeof type === "function" ? findClosestPiece(this.element, type)?.[0] : undefined;
        if (holder) return holder;

        const ctor = typeof type === "string" ? customElements.get(type) : type;
        const matches = (node: object) => ctor ? node instanceof ctor
            : node instanceof Element && node.matches(type as string);
        for (let node = this.element as object; node; node = parentOf(node)) if (matches(node)) return node;
        return null;
    };

    GradumSelector.prototype.closestPiece = function _closestPiece(
        this: GradumSelector,
        type: new (...args: any[]) => object
    ): any {
        if (!this.element || !type) return null;
        return findClosestPiece(this.element, type)?.[1] ?? null;
    };

    //Parent identification

    GradumSelector.prototype.findInParents = function _findInParents(this: GradumSelector, parents?: object | object[]): boolean {
        if (!parents || !this.element) return false;
        const wanted = (Array.isArray(parents) ? parents : [parents]).map(unwrap);
        let count = 0;
        for (let node = this.element as object; node && count < wanted.length; node = parentOf(node)) {
            if (wanted.includes(node)) count++;
        }
        return count === wanted.length;
    };

    GradumSelector.prototype.findInSubTree = function _findInSubTree(this: GradumSelector, children?: object | object[]): boolean {
        if (!children || !this.element) return false;
        const wanted = (Array.isArray(children) ? children : [children]).map(unwrap);
        let count = 0;

        const recur = (node: object) => {
            if (wanted.includes(node)) count++;
            if (count >= wanted.length) return;
            virtualTree.childrenOf(node).forEach(recur);
            if (node instanceof Node) node.childNodes.forEach(recur);
        };

        recur(this.element);
        return count >= wanted.length;
    };

    GradumSelector.prototype.indexInParent = function _indexInParent(
        this: GradumSelector, referenceList: HierarchyReferenceList = this.siblings): number {
        if (!referenceList || !this.element) return -1;
        return toArray(referenceList).indexOf(this.element);
    };

    //Parent manipulation

    GradumSelector.prototype.addToParent = function _addToParent(
        this: GradumSelector,
        parent?: object,
        index?: number,
        referenceList?: HierarchyReferenceList
    ): GradumSelector {
        if (!this.element || !parent) return this;
        $(unwrap(parent), true).addChild(this.element, index, referenceList);
        return this;
    };
}
