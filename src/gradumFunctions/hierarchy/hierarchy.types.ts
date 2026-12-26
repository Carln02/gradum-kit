import {ValidElement, ValidTag} from "../../types/element.types";
import type {GradumView} from "../../mvc/view/view";
import type {GradumHandler} from "../../mvc/handler/handler";
import type {GradumOperator} from "../../mvc/operator/operator";
import type {GradumNodeList} from "../../gradumComponents/datatypes/nodeList/nodeList";

/**
 * @type {ChildHandler}
 * @group GradumSelector
 * @category Hierarchy
 *
 * @description A type that represents all entities that can hold and manage children (an element or a shadow root).
 */
type ChildHandler = Node | ShadowRoot;

/**
 * @type {HierarchyReferenceList}
 * @group GradumSelector
 * @category Hierarchy
 *
 * @description A list of children or siblings that an index is counted in, such as
 * {@link GradumSelector.childrenArray} or {@link GradumSelector.childElements}.
 */
type HierarchyReferenceList = ArrayLike<any> | Iterable<any>;

declare module "../gradumSelector" {
    interface GradumSelector {

        //Readonly fields

        /**
         * @category Hierarchy
         * @description The child handler object associated with the node. It is the node itself (if it is handling
         * its children) or its shadow root (if defined). Set it to change the node where the children are added/
         * removed/queried from when manipulating the node's children.
         */
        childHandler: ChildHandler;

        /**
         * @category Hierarchy
         * @description The parent, of whatever kind: the DOM parent of a node, or the virtual parent of a virtual
         * object (see {@link virtualParent}). This is the climb {@link closest} and {@link GradumEvent.closest}
         * follow, so an object painted inside a canvas still reaches the canvas and everything above it.
         */
        readonly parent: object;

        /**
         * @category Hierarchy
         * @description The parent a virtual object was added to with {@link addChild}. Held weakly, so naming a
         * parent never keeps it alive. Assigning one adds the object to it; assigning `undefined` takes it out.
         *
         * *Note: objects returned by a {@link HitResolver} that have no parent yet become virtual children of
         * the element that reported them.*
         */
        virtualParent: object;

        /**
         * @category Hierarchy
         * @description A live list of every child: virtual children first, then child elements. The end of the
         * list is the top: DOM children always stay over virtual ones.
         */
        readonly children: GradumNodeList<object>;

        /**
         * @category Hierarchy
         * @description A live list of the child elements.
         */
        readonly childElements: GradumNodeList<Element>;

        /**
         * @category Hierarchy
         * @description A live list of the virtual children: objects that are children without being DOM nodes,
         * such as shapes painted on a canvas. Bottom first. The parent holds them, as the DOM holds its nodes.
         */
        readonly virtualChildren: GradumNodeList<object>;

        /**
         * @category Hierarchy
         * @description Static array of every child: virtual children first, then child elements.
         */
        readonly childrenArray: object[];

        /**
         * @category Hierarchy
         * @description Static array of the child elements.
         */
        readonly childElementsArray: Element[];

        /**
         * @category Hierarchy
         * @description Static array of the child nodes, text included.
         */
        readonly childNodesArray: Node[];

        /**
         * @category Hierarchy
         * @description Static array of the virtual children, bottom first.
         */
        readonly virtualChildrenArray: object[];

        /**
         * @category Hierarchy
         * @description Static array of every child of the {@link parent}, this one included.
         */
        readonly siblings: object[];

        /**
         * @category Hierarchy
         * @description Static array of the elements under the parent element, this one included if it is one.
         */
        readonly siblingElements: Element[];

        /**
         * @category Hierarchy
         * @description Static array of the nodes under the parent node, this one included.
         */
        readonly siblingNodes: Node[];

        /**
         * @category Hierarchy
         * @description Static array of the virtual children of the {@link virtualParent}, this one included.
         */
        readonly virtualSiblings: object[];

        //Self manipulation

        /**
         * @function bringToFront
         * @category Hierarchy
         * @description Moves the object just above the last entry of a list of its siblings: to the top of them
         * all by default. A virtual object never goes above DOM children.
         * @param {HierarchyReferenceList} [referenceList=this.siblings] - The siblings to bring it in front of.
         * @returns {this} Itself for chaining.
         */
        bringToFront(referenceList?: HierarchyReferenceList): this;

        /**
         * @function sendToBack
         * @category Hierarchy
         * @description Moves the object just below the first entry of a list of its siblings: to the bottom of
         * them all by default. A DOM child never goes below virtual children.
         * @param {HierarchyReferenceList} [referenceList=this.siblings] - The siblings to send it behind.
         * @returns {this} Itself for chaining.
         */
        sendToBack(referenceList?: HierarchyReferenceList): this;

        /**
         * @function remove
         * @category Hierarchy
         * @description Takes the node out of its parent, or the virtual object out of its virtual parent.
         * @returns {this} Itself, allowing for method chaining.
         */
        remove(): this;

        //Parent manipulation

        /**
         * @function addToParent
         * @category Hierarchy
         * @description Add the element to the given parent node
         * @param {object} parent - The parent to attach the element to.
         * @param {number} [index] - The position at which to add the element relative to the parent's child list.
         * Leave undefined to add the element at the end.
         * @param {HierarchyReferenceList} [referenceList=parent.childrenArray] - The child list to
         * use as computation reference for index placement. Defaults to the parent's `childrenArray`.
         * @returns {this} Itself, allowing for method chaining.
         */
        addToParent(parent: object, index?: number, referenceList?: HierarchyReferenceList): this;

        //Child manipulation

        /**
         * @function addChild
         * @category Hierarchy
         * @description Add one or more children to the element.
         * @param {object | object[]} [children] - Array of (or single) child nodes.
         * @param {number} [index] - The position at which to add the child relative to the parent's child list.
         * Leave undefined to add the child at the end.
         * @param {HierarchyReferenceList} [referenceList=this.childrenArray] - The child list to
         * use as computation reference for index placement. Defaults to the node's `childrenArray`.
         * @returns {this} Itself, allowing for method chaining.
         */
        addChild(children?: object | object[], index?: number, referenceList?: HierarchyReferenceList): this;

        /**
         * @function remChild
         * @category Hierarchy
         * @description Remove one or more children from the element.
         * @param {object | object[]} [children] - Array of (or single) child nodes.
         * @returns {this} Itself, allowing for method chaining.
         */
        remChild(children?: object | object[]): this;

        /**
         * @function addChildBefore
         * @category Hierarchy
         * @description Add one or more children to the element before the provided sibling. If the
         * sibling is not found in the parent's children, the nodes will be added to the end of the parent's child list.
         * @param {object | object[]} [children] - Array of (or single) child nodes to insert before sibling.
         * @param {object} [sibling] - The sibling node to insert the children before.
         * @returns {this} Itself, allowing for method chaining.
         */
        addChildBefore(children?: object | object[], sibling?: object): this;

        /**
         * @function removeChildAt
         * @category Hierarchy
         * @description Remove one or more child nodes from the element.
         * @param {number} [index] - The index of the child(ren) to remove.
         * @param {number} [count=1] - The number of children to remove.
         * @param {HierarchyReferenceList} [referenceList=this.childrenArray] - The child list to
         * use as computation reference for index placement and count. Defaults to the node's `childrenArray`.
         * @returns {this} Itself, allowing for method chaining.
         */
        removeChildAt(index?: number, count?: number, referenceList?: HierarchyReferenceList): this;

        /**
         * @function removeAllChildren
         * @category Hierarchy
         * @description Remove all children of the node.
         * @param {HierarchyReferenceList} [referenceList=this.childrenArray] - The child list to
         * representing all the nodes to remove. Defaults to the node's `childrenArray`.
         * @returns {this} Itself, allowing for method chaining.
         */
        removeAllChildren(referenceList?: HierarchyReferenceList): this;

        //Child identification

        /**
         * @function childAt
         * @category Hierarchy
         * @description Returns the child of the parent node at the given index. Any number inputted (including
         * negatives) will be reduced modulo length of the list size.
         * @param {number} [index] - The index of the child to retrieve.
         * @param {HierarchyReferenceList} [referenceList=this.childrenArray] - The child list to
         * use as computation reference for index placement. Defaults to the node's `childrenArray`.
         * @returns {object} The child at the given index, or `null` if the index is invalid.
         */
        childAt(index?: number, referenceList?: HierarchyReferenceList): any;

        /**
         * @function indexOfChild
         * @category Hierarchy
         * @description Returns the index of the given child.
         * @param {object} [child] - The child element to find.
         * @param {HierarchyReferenceList} [referenceList=this.childrenArray] - The child list to
         * use as computation reference for index placement. Defaults to the node's `childrenArray`.
         * @returns {number} The index of the child node in the provided list, or -1 if the child is not found.
         */
        indexOfChild(child?: object, referenceList?: HierarchyReferenceList): number;

        /**
         * @function hasChild
         * @category Hierarchy
         * @description Identify whether one or more children belong to this parent node.
         * @param {object | object[]} [children] - Array of (or single) child nodes.
         * @returns {boolean} A boolean indicating whether the provided nodes belong to the parent or not.
         */
        hasChild(children?: object | object[]): boolean;

        /**
         * @function findInSubTree
         * @category Hierarchy
         * @description Finds whether one or more children belong to this node.
         * @param {object | object[]} [children] - The child or children to check.
         * @returns {boolean} True if the children belong to the node, false otherwise.
         */
        findInSubTree(children?: object | object[]): boolean;

        //Parent identification

        /**
         * @function findInParents
         * @category Hierarchy
         * @description Finds whether this node is within the given parent(s).
         * @param {object | object[]} [parents] - The parent(s) to check.
         * @returns {boolean} True if the node is within the given parents, false otherwise.
         */
        findInParents(parents?: object | object[]): boolean;

        /**
         * @function indexInParent
         * @category Hierarchy
         * @description Finds whether one or more children belong to this node.
         * @param {HierarchyReferenceList} [referenceList=this.siblings] - The siblings list to use as computation
         * reference for index placement. Defaults to the node's `siblings`.
         * @returns {boolean} True if the children belong to the node, false otherwise.
         */
        indexInParent(referenceList?: HierarchyReferenceList): number;

        /**
         * @overload
         * @function closest
         * @category Hierarchy
         * @description Finds the closest ancestor of the current element (or the current element itself) that matches
         * that is an instance of the element associated with the given tag name.
         * @param {Type} type - The (valid) tag name.
         * @returns {Element} The matching ancestor element, or null if no match is found.
         */
        closest<Tag extends ValidTag>(type: Tag): ValidElement<Tag>;

        /**
         * @overload
         * @function closest
         * @category Hierarchy
         * @description Finds the closest ancestor of the current element (or the current element itself) that matches
         * the provided CSS selector.
         * @param {Type} type - The (valid) CSS selector string.
         * @returns {Element} The matching ancestor element, or null if no match is found.
         */
        closest<Tag extends string>(type: Tag): Element;

        /**
         * @overload
         * @function closest
         * @category Hierarchy
         * @template {Element} Type - The type of element to find.
         * @description Finds the closest ancestor of the current element (or the current element itself) that is an
         * instance of the given class.
         * @param {new (...args: any[]) => Type} type - The class to match.
         * @returns {Element} The matching ancestor element, or null if no match is found.
         */
        closest<Type extends object>(type: new (...args: any[]) => Type): Type;

        /**
         * @overload
         * @function closest
         * @category Hierarchy
         * @description Finds the nearest element — the current one or an ancestor — holding a piece of the given
         * class: a view, operator, interactor, tool, constrainer, or handler. Matches by class, whatever key the piece
         * is attached under, and climbs through virtual parents too, so it works from an object that is painted rather
         * than placed in the DOM. For the piece itself, use {@link closestPiece}.
         * @param {new (...args: any[]) => GradumView | GradumOperator | GradumHandler} type - The piece class to match.
         * @returns {Element} The element holding the matching piece, or null if no match is found.
         */
        closest(type: new (...args: any[]) => GradumView | GradumOperator | GradumHandler): Element;

        /**
         * @function closestPiece
         * @category Hierarchy
         * @template {GradumView | GradumOperator | GradumHandler} Type - The kind of piece to find.
         * @description Finds the nearest piece of the given class — view, operator, interactor, tool, constrainer, or
         * handler — attached to the current element or one of its ancestors. The same search as {@link closest} with
         * a piece class, returning the piece rather than the element holding it.
         * @param {new (...args: any[]) => Type} type - The piece class to match.
         * @returns {Type} The nearest matching piece, or null if no match is found.
         *
         * @example
         * ```ts
         * const substrate = gradum(card).closestPiece(PhysicsSubstrateConstrainer);
         * ```
         */
        closestPiece<Type extends GradumView | GradumOperator | GradumHandler>(type: new (...args: any[]) => Type): Type;
    }
}

export {ChildHandler, HierarchyReferenceList};
