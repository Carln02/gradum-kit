import {GradumNodeList} from "../../gradumComponents/datatypes/nodeList/nodeList";

/**
 * @internal
 * @class VirtualTree
 * @description The parent and child links of virtual objects: objects that are children of something without being
 * DOM nodes, such as shapes painted on a canvas. A parent holds its virtual children strongly, as the DOM holds its
 * nodes, and a child holds its parent weakly, so naming a parent never keeps it alive.
 *
 * Read and changed through the hierarchy functions on {@link GradumSelector}: `virtualChildren`, `virtualParent`,
 * `addChild`, `remChild` and the rest.
 */
export class VirtualTree {
    private childrenMap = new WeakMap<object, object[]>();
    private listMap = new WeakMap<object, GradumNodeList<object>>();
    private parentMap = new WeakMap<object, WeakRef<object>>();

    /** @description A parent's virtual children, bottom first. Empty when it has none. */
    public childrenOf(parent: object): readonly object[] {
        return (parent && this.childrenMap.get(parent)) ?? [];
    }

    /** @description A live list of a parent's virtual children, bottom first, created on first use. */
    public listOf(parent: object): GradumNodeList<object> {
        let list = this.listMap.get(parent);
        if (!list) {
            list = new GradumNodeList<object>(...this.childrenOf(parent));
            this.listMap.set(parent, list);
        }
        return list;
    }

    /** @description The parent a virtual object was added to, if it is still there. */
    public parentOf(child: object): object | undefined {
        return (child && this.parentMap.get(child)?.deref()) ?? undefined;
    }

    /**
     * @description Make an object a virtual child of a parent, taking it from its previous parent first.
     * @param {object} parent - The parent.
     * @param {object} child - The object. Never a DOM node.
     * @param {number} [index] - Its place among the parent's virtual children. On top by default.
     */
    public insert(parent: object, child: object, index?: number) {
        this.detach(child);
        let children = this.childrenMap.get(parent);
        if (!children) this.childrenMap.set(parent, children = []);
        if (index === undefined || index < 0 || index > children.length) index = children.length;
        children.splice(index, 0, child);
        this.listMap.get(parent)?.addAt(index, child);
        this.parentMap.set(child, new WeakRef(parent));
    }

    /**
     * @description Take a virtual object from its parent.
     * @returns {boolean} Whether it had one.
     */
    public detach(child: object): boolean {
        const parent = this.parentOf(child);
        this.parentMap.delete(child);
        const children = parent && this.childrenMap.get(parent);
        const index = children?.indexOf(child) ?? -1;
        if (index < 0) return false;
        children.splice(index, 1);
        this.listMap.get(parent)?.remove(child);
        return true;
    }
}

/** @internal */
export const virtualTree = new VirtualTree();

/**
 * @internal
 * @function isVirtual
 * @description Whether a child is a virtual object rather than a DOM node.
 */
export function isVirtual(child: unknown): child is object {
    return !!child && typeof child === "object" && !(child instanceof Node);
}

/**
 * @internal
 * @function parentOf
 * @description One step up the tree, for a DOM node and a virtual object alike: the DOM parent when there is one,
 * otherwise the virtual parent, otherwise the object's own `parent` field.
 * @param {object} node - The node or object to climb from.
 * @returns {object} The parent, or `undefined` at the top of the chain.
 */
export function parentOf(node: any): object | undefined {
    if (!node || typeof node !== "object") return undefined;
    //Window is not a Node, and its `parent` is the parent *window*: itself, at top level. Following that would
    //never end, and nothing sits above it in a dispatch anyway.
    if (typeof Window !== "undefined" && node instanceof Window) return undefined;
    if (node instanceof Node) return node.parentElement ?? node.parentNode ?? virtualTree.parentOf(node) ?? undefined;
    return virtualTree.parentOf(node) ?? node.parent ?? undefined;
}
