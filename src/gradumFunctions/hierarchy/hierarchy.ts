import "./hierarchy.types";
import {$} from "../gradumFunctions";
import {HierarchyFunctionsUtils} from "./hierarchy.utils";
import {GradumSelector} from "../gradumSelector";
import {recordOwnedNode} from "../../mvc/operator/operator.ownership";
import {ValidElement, ValidTag} from "../../types/element.types";

const utils = new HierarchyFunctionsUtils();

/**
 * @internal
 * @function setupHierarchyFunctions
 * @description Install the DOM hierarchy functions (`addChild`, `closest`, `childHandler`, ...) onto the
 * {@link GradumSelector} prototype. Called once by {@link gradumify}; the matching `exclude` option skips it.
 */
export function setupHierarchyFunctions() {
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

    /**
     * @description Static array of all the child nodes of the node.
     */
    Object.defineProperty(GradumSelector.prototype, "childNodesArray", {
        get: function () {
            if (!this.element) return [];
            return Array.from(this.childHandler?.childNodes) || [];
        },
        configurable: false,
        enumerable: true
    });

    /**
     * @description Static array of all the child elements of the node.
     */
    Object.defineProperty(GradumSelector.prototype, "childrenArray", {
        get: function () {
            return this.childNodesArray.filter((node: Node) => node.nodeType === 1);
        },
        configurable: false,
        enumerable: true
    });

    /**
     * @description Static array of all the sibling nodes (including the node itself) of the node.
     */
    Object.defineProperty(GradumSelector.prototype, "siblingNodes", {
        get: function () {
            const parent = this.element?.parentNode;
            if (!parent) return [];
            return $(parent).childNodesArray || [];
        },
        configurable: false,
        enumerable: true
    });

    /**
     * @description Static array of all the sibling elements (including the element itself, if it is one) of the node.
     */
    Object.defineProperty(GradumSelector.prototype, "siblings", {
        get: function () {
            const parent = this.element?.parentElement;
            if (!parent) return [];
            return $(parent).childrenArray || [];
        },
        configurable: false,
        enumerable: true
    });

    //Self manipulation

    GradumSelector.prototype.bringToFront = function _bringToFront(this: GradumSelector): GradumSelector {
        const parent = this.element?.parentNode;
        if (!parent) return this;
        $(parent).addChild(this.element);
        return this;
    }

    GradumSelector.prototype.sendToBack = function _sendToBack(this: GradumSelector): GradumSelector {
        const parent = this.element?.parentNode;
        if (!parent) return this;
        $(parent).addChild(this.element, 0);
        return this;
    }

    /**
     * @description Removes the node from the document.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.remove = function _remove(this: GradumSelector): GradumSelector {
        this.element?.parentNode?.removeChild(this.element);
        return this;
    };

    //Child manipulation

    /**
     * @description Add one or more children to the referenced parent node.
     * @param {Node | Node[]} [children] - Array of (or single) child nodes.
     * @param {number} [index] - The position at which to add the child relative to the parent's child list.
     * Leave undefined to add the child at the end.
     * @param {Node[] | NodeListOf<Node>} [referenceList=this.childrenArray] - The child list to
     * use as computation reference for index placement. Defaults to the node's `childrenArray`.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.addChild = function _addChild(
        this: GradumSelector, children?: Node | Node[], index?: number,
        referenceList: Node[] | NodeListOf<Node> = this.childrenArray): GradumSelector {
        if (!this.element || !children) return this;

        if (index !== undefined && (index < 0 || index > referenceList.length)) index = undefined;

        if (index != undefined) this.addChildBefore(children, referenceList[index]);
        else try {
            // Try to append every provided child (according to its type)
            if (!Array.isArray(children)) children = [children];
            children.forEach((child: Element) => {
                if (!child) return;
                if (child instanceof GradumSelector) child = child.element;
                this.childHandler.appendChild(child);
                recordOwnedNode(child);
                //TODO
                // if (child["__outName"] && !this[child["__outName"]]) this[child["__outName"]] = child;
            });
        } catch (e) {
            console.error(e);
        }

        return this;
    };

    /**
     * @description Remove one or more children from the referenced parent node.
     * @param {Node | Node[]} [children] - Array of (or single) child nodes.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.remChild = function _remChild(this: GradumSelector, children?: Node | Node[]): GradumSelector {
        if (!this.element || !children) return this;

        // Try to remove every provided child (according to its type)
        try {
            if (!Array.isArray(children)) children = [children];
            children.forEach(child => {
                if (!child) return;
                if (child instanceof GradumSelector) child = child.element;
                this.childHandler.removeChild(child);
            });
        } catch (e) {
            console.error(e);
        }

        return this;
    };

    /**
     * @description Add one or more children to the referenced parent node before the provided sibling. If the
     * sibling is not found in the parent's children, the nodes will be added to the end of the parent's child list.
     * @param {Node | Node[]} [children] - Array of (or single) child nodes to insert before sibling.
     * @param {Node} [sibling] - The sibling node to insert the children before.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.addChildBefore = function _addChildBefore
    (this: GradumSelector, children?: Node | Node[], sibling?: Node): GradumSelector {
        if (!this.element || !children) return this;
        if (!sibling) return this.addChild(children);

        // Try to append every provided child (according to its type)
        try {
            if (!Array.isArray(children)) children = [children];
            children.forEach((child: Element) => {
                if (!child) return;
                if (child instanceof GradumSelector) child = child.element;
                this.childHandler.insertBefore(child, sibling);
                recordOwnedNode(child);
            });
        } catch (e) {
            console.error(e);
        }

        return this;
    };

    /**
     * @description Remove one or more child nodes from the referenced parent node.
     * @param {number} [index] - The index of the child(ren) to remove.
     * @param {number} [count=1] - The number of children to remove.
     * @param {Node[] | NodeListOf<Node>} [referenceList=this.childrenArray] - The child list to
     * use as computation reference for index placement and count. Defaults to the node's `childrenArray`.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.removeChildAt = function _removeChildAt(
        this: GradumSelector, index?: number, count: number = 1,
        referenceList: Node[] | NodeListOf<Node> = this.childrenArray
    ): GradumSelector {
        if (!this.element || index === undefined || index < 0) return this;

        if (index >= referenceList.length) return this;

        // Try to remove every provided child (according to its type)
        try {
            for (let i = index + count - 1; i >= index; i--) {
                if (i >= referenceList.length) continue;
                this.removeChild(referenceList[i]);
            }
        } catch (e) {
            console.error(e);
        }

        return this;
    };

    /**
     * @description Remove all children of the node.
     * @param {Node[] | NodeListOf<Node>} [referenceList=this.childrenArray] - The child list to
     * representing all the nodes to remove. Defaults to the node's `childrenArray`.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.removeAllChildren = function _removeAllChildren(
        this: GradumSelector, referenceList: Node[] | NodeListOf<Node> = this.childrenArray): GradumSelector {
        if (!this.element) return this;

        try {
            for (let i = 0; i < referenceList.length; i++) this.removeChild(referenceList[i]);
        } catch (e) {
            console.error(e);
        }

        return this;
    };

    //Child identification

    /**
     * @description Returns the child of the parent node at the given index. Any number inputted (including negatives)
     * will be reduced modulo length of the list size.
     * @param {number} [index] - The index of the child to retrieve.
     * @param {Node[] | NodeListOf<Node>} [referenceList=this.childrenArray] - The child list to
     * use as computation reference for index placement. Defaults to the node's `childrenArray`.
     * @returns {Node | Element | null} The child at the given index, or `null` if the index is invalid.
     */
    GradumSelector.prototype.childAt = function _childAt(
        this: GradumSelector, index?: number,
        referenceList: Node[] | NodeListOf<Node> = this.childrenArray
    ): Node {
        if (!this.element || index === undefined) return null;

        if (index >= referenceList.length) index = referenceList.length - 1;
        while (index < 0) index += referenceList.length;
        return referenceList[index];
    };

    /**
     * @description Returns the index of the given child.
     * @param {Node} [child] - The child element to find.
     * @param {Node[] | Element[] | NodeListOf<Node>} [referenceList=this.childrenArray] - The child list to
     * use as computation reference for index placement. Defaults to the node's `childrenArray`.
     * @returns {number} The index of the child node in the provided list, or -1 if the child is not found.
     */
    GradumSelector.prototype.indexOfChild = function _indexOfChild(
        this: GradumSelector, child?: Node,
        referenceList: Node[] | NodeListOf<Node> = this.childrenArray
    ): number {
        if (!this.element || !child) return -1;
        if (!(referenceList instanceof Array)) referenceList = Array.from(referenceList);
        return referenceList.indexOf(child);
    };

    /**
     * @description Identify whether one or more children belong to this parent node.
     * @param {Node | Node[]} [children] - Array of (or single) child nodes.
     * @returns {boolean} A boolean indicating whether the provided nodes belong to the parent or not.
     */
    GradumSelector.prototype.hasChild = function _hasChild(this: GradumSelector, children?: Node | Node[]): boolean {
        if (!this.element || !children) return false;

        const nodesArray = Array.from(this.element?.childNodes) as Node[];
        if (children instanceof Node) return nodesArray.includes(children);

        for (const child of children) {
            if (!nodesArray.includes(child)) return false;
        }
        return true;
    };

    /**
     * @description The nearest object, from this one up through its parents and hit parents, that holds a piece of
     * the given class, with that piece. Shared by {@link GradumSelector.closest} and {@link GradumSelector.closestPiece}.
     * @param {object} start - Where to start.
     * @param {new (...args: any[]) => object} type - The piece class to match.
     * @returns {[object, object] | undefined} The holder and its piece, or `undefined` if none is found.
     */
    const findClosestPiece = (start: object, type: new (...args: any[]) => object): [object, object] | undefined => {
        if (typeof type !== "function" || type === Element || type.prototype instanceof Element) return undefined;
        for (let node = start; node; node = $(node, true).getParent()) {
            const piece = $(node, true).findPiece(type);
            if (piece) return [node, piece];
        }
        return undefined;
    };

    /**
     * @description Finds the closest ancestor of the current element (or the current element itself) that matches the
     * provided type. Accepts an element constructor (matched via `instanceof`), a string, or the class of an MVC piece.
     * A string is first resolved to a constructor via `customElements` (so `"my-component"` matches any element that
     * is an `instanceof MyComponent`); if no custom element is registered for that name it falls back to a native
     * CSS-selector walk via `Element.closest()`. A piece class matches the nearest element holding a piece of that
     * class, climbing through hit parents as well, so it can start from a painted object.
     * @param {string | (new (...args: any[]) => object)} type - Custom-element tag name, CSS selector, element
     * constructor, or piece class to match.
     * @returns {Element | null} The matching ancestor element, or null if no match is found.
     */
    GradumSelector.prototype.closest = function _closest(
        this: GradumSelector,
        type: string | (new (...args: any[]) => object)
    ): any {
        if (!this.element || !type) return null;

        //Any other class may be a piece's. If no piece of it is found, it is matched as an element class below.
        const holder = typeof type === "function" ? findClosestPiece(this.element, type)?.[0] : undefined;
        if (holder) return holder;

        if (!(this.element instanceof Element)) return null;
        if (typeof type === "string") {
            const ctor = customElements.get(type);
            if (ctor) {
                let el: Element = this.element;
                while (el && !(el instanceof ctor)) el = el.parentElement;
                return el || null;
            }
            return this.element.closest(type);
        }

        let el: Element = this.element;
        while (el && !(el instanceof type)) el = (el as Element).parentElement;
        return el || null;
    };

    /**
     * @description Finds the nearest piece of the given class attached to the current element or one of its
     * ancestors, climbing through hit parents as well. Same search as {@link GradumSelector.closest}, returning the
     * piece instead of the element holding it.
     * @param {new (...args: any[]) => object} type - The piece class to match.
     * @returns {object | null} The matching piece, or null if no match is found.
     */
    GradumSelector.prototype.closestPiece = function _closestPiece(
        this: GradumSelector,
        type: new (...args: any[]) => object
    ): any {
        if (!this.element || !type) return null;
        return findClosestPiece(this.element, type)?.[1] ?? null;
    };

    //Parent identification

    /**
     * @description Finds whether this node is within the given parent(s).
     * @param {Node | Node[]} [parents] - The parent(s) to check.
     * @returns {boolean} True if the node is within the given parents, false otherwise.
     */
    GradumSelector.prototype.findInParents = function _findInParents(this: GradumSelector, parents?: Node | Node[]): boolean {
        if (!parents || !this.element) return false;
        if (parents instanceof Node) parents = [parents];

        let element = this.element;
        let count = 0;

        while (element && count < parents.length) {
            if (parents.includes(element)) count++;
            element = element.parentNode;
        }

        return count === parents.length;
    };

    /**
     * @description Finds whether one or more children belong to this node.
     * @param {Node | Node[]} [children] - The child or children to check.
     * @returns {boolean} True if the children belong to the node, false otherwise.
     */
    GradumSelector.prototype.findInSubTree = function _findInSubTree(this: GradumSelector, children?: Node | Node[]): boolean {
        if (!children || !this.element) return false;
        if (children instanceof Node) children = [children];
        let count = 0;

        const recur = (node: Node) => {
            if (children.includes(node)) count++;
            if (count >= children.length) return;
            node.childNodes.forEach(child => recur(child));
        };

        recur(this.element);
        return count >= children.length;
    };

    /**
     * @description Finds whether one or more children belong to this node.
     * @param {Node[]} [referenceList=this.siblings] - The siblings list to use as computation
     * reference for index placement. Defaults to the node's `siblings`.
     * @returns {boolean} True if the children belong to the node, false otherwise.
     */
    GradumSelector.prototype.indexInParent = function _indexInParent(
        this: GradumSelector, referenceList: Node[] = this.siblings as Node[]): number {
        if (!referenceList || !this.element) return -1;
        return referenceList.indexOf(this.element);
    };

    //Parent manipulation

    /**
     * @description Add one or more children to the referenced parent node.
     * @param {Node} [parent] - Array of (or single) child nodes.
     * @param {number} [index] - The position at which to add the child relative to the parent's child list.
     * Leave undefined to add the child at the end.
     * @param {Node[] | NodeListOf<Node>} [referenceList=this.childrenArray] - The child list to
     * use as computation reference for index placement. Defaults to the node's `childrenArray`.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.addToParent = function _addToParent(
        this: GradumSelector,
        parent?: Node,
        index?: number,
        referenceList?: Node[] | NodeListOf<Node>
    ): GradumSelector {
        if (!this.element || !parent) return this;
        $(parent).addChild(this.element, index, referenceList);
        return this;
    };
}