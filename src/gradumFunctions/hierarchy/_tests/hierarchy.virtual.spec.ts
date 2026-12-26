import {describe, it, expect, vi, beforeEach, afterEach} from "vitest";
import {gradum} from "../../gradumFunctions";
import {div} from "../../../elementCreation/basicElements";
import {Point} from "../../../gradumComponents/datatypes/point/point";
import {GradumOperator} from "../../../mvc/operator/operator";
import {GradumElement} from "../../../gradumElement/gradumElement";
import {define} from "../../../decorators/define/define";
import {GradumHeadlessElement} from "../../../gradumElement/gradumHeadlessElement/gradumHeadlessElement";

//A painted object: no DOM node, a box of its own.
class Shape {
    public constructor(public readonly name: string, public position = new Point(), public size = new Point(10, 10)) {}
}

describe("virtual children", () => {
    let canvas: HTMLElement;

    beforeEach(() => {
        canvas = div({parent: document.body});
    });

    afterEach(() => {
        canvas.remove();
        vi.restoreAllMocks();
    });

    it("adds, reads and removes them like elements", () => {
        const a = new Shape("a"), b = new Shape("b");
        gradum(canvas).addChild([a, b]);

        expect(gradum(canvas).virtualChildrenArray).toEqual([a, b]);
        expect(gradum(a).parent).toBe(canvas);
        expect(gradum(a).virtualParent).toBe(canvas);
        expect(gradum(canvas).hasChild([a, b])).toBe(true);
        expect(gradum(canvas).childAt(-1)).toBe(b);
        expect(gradum(canvas).indexOfChild(b)).toBe(1);
        expect(gradum(b).indexInParent()).toBe(1);
        expect(gradum(a).siblings).toEqual([a, b]);
        expect(gradum(a).virtualSiblings).toEqual([a, b]);

        gradum(canvas).remChild(a);
        expect(gradum(canvas).childrenArray).toEqual([b]);
        expect(gradum(a).parent).toBeUndefined();

        gradum(b).remove();
        expect(gradum(canvas).childrenArray).toEqual([]);
    });

    it("lists them before DOM children, which always stay on top", () => {
        const element = div({parent: canvas});
        const a = new Shape("a"), b = new Shape("b");

        gradum(canvas).addChild(a);
        //Asked for above the element: capped at the top of the virtual children.
        gradum(canvas).addChild(b, 2);
        expect(gradum(canvas).childrenArray).toEqual([a, b, element]);
        expect(gradum(canvas).childElementsArray).toEqual([element]);

        //Asked for below a virtual child: kept at the bottom of the elements.
        const other = div();
        gradum(canvas).addChild(other, 0);
        expect(gradum(canvas).childrenArray).toEqual([a, b, other, element]);
        expect(gradum(other).siblingElements).toEqual([other, element]);
    });

    it("inserts at an index counted in any list", () => {
        const a = new Shape("a"), b = new Shape("b"), c = new Shape("c");
        gradum(canvas).addChild([a, b]);
        gradum(canvas).addChild(c, 1, gradum(canvas).virtualChildren);
        expect(gradum(canvas).virtualChildrenArray).toEqual([a, c, b]);

        gradum(canvas).removeChildAt(0, 2);
        expect(gradum(canvas).virtualChildrenArray).toEqual([b]);
        gradum(canvas).removeAllChildren();
        expect(gradum(canvas).childrenArray).toEqual([]);
    });

    it("moves a child out of its old parent", () => {
        const group = new Shape("group"), shape = new Shape("shape");
        gradum(canvas).addChild([group, shape]);
        gradum(group).addChild(shape);

        expect(gradum(canvas).virtualChildrenArray).toEqual([group]);
        expect(gradum(shape).parent).toBe(group);
        expect(gradum(canvas).findInSubTree(shape)).toBe(true);
        expect(gradum(shape).findInParents([group, canvas])).toBe(true);
        expect(gradum(shape).closest(HTMLDivElement)).toBe(canvas);
        expect(gradum(shape).closest("div")).toBe(canvas);
    });

    it("takes a headless element given a parent at creation, and lets it remove itself", () => {
        const shape = GradumHeadlessElement.create({parent: canvas});
        expect(gradum(canvas).virtualChildrenArray).toEqual([shape]);
        shape.remove();
        expect(gradum(canvas).virtualChildrenArray).toEqual([]);
    });

    it("refuses a DOM node under a virtual object", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const shape = new Shape("shape"), element = div();
        gradum(shape).addChild(element);
        expect(warn).toHaveBeenCalled();
        expect(element.parentNode).toBeNull();
    });

    it("ignores a removal of something that is not a child", () => {
        const error = vi.spyOn(console, "error");
        gradum(canvas).remChild([div(), new Shape("stranger")]);
        expect(error).not.toHaveBeenCalled();
    });

    it("brings to front and sends to back, among all siblings or a given list", () => {
        const a = new Shape("a"), b = new Shape("b"), c = new Shape("c");
        const element = div({parent: canvas});
        gradum(canvas).addChild([a, b, c]);

        gradum(a).bringToFront();
        expect(gradum(canvas).childrenArray).toEqual([b, c, a, element]);
        gradum(a).sendToBack();
        expect(gradum(canvas).childrenArray).toEqual([a, b, c, element]);
        gradum(a).bringToFront([a, b]);
        expect(gradum(canvas).childrenArray).toEqual([b, a, c, element]);
        gradum(element).sendToBack();
        expect(gradum(canvas).childrenArray).toEqual([b, a, c, element]);
    });

    it("keeps the children list live", () => {
        const children = gradum(canvas).children;
        const a = new Shape("a");
        gradum(canvas).addChild(a);
        const element = div({parent: canvas});
        expect([...children]).toEqual([a, element]);
        gradum(canvas).remChild(a);
        expect([...children]).toEqual([element]);
        expect(gradum(canvas).children).toBe(children);
    });

    it("are owned by the piece that added them during setup", () => {
        const shape = new Shape("owned");

        class PaintOperator extends GradumOperator<Node> {
            protected setupUILayout() {
                super.setupUILayout();
                gradum(this).addChild(shape);
            }
        }

        class Painting extends GradumElement {
            public static defaultProperties: any = {operators: PaintOperator};
        }

        define(Painting, "test-virtual-painting");
        const painting = Painting.create({parent: canvas}) as Painting;
        expect(gradum(painting).virtualChildrenArray).toEqual([shape]);

        gradum(painting).removeOperator("paint");
        expect(gradum(painting).virtualChildrenArray).toEqual([]);
    });
});

describe("the default hit resolver", () => {
    let canvas: HTMLElement;

    beforeEach(() => {
        canvas = div({parent: document.body});
    });

    afterEach(() => canvas.remove());

    it("is absent without virtual children", () => {
        expect(gradum(canvas).hitResolver).toBeUndefined();
    });

    it("reports the children under the point, topmost first, nested ones before their parent", () => {
        const bottom = new Shape("bottom", new Point(0, 0), new Point(50, 50));
        const group = new Shape("group", new Point(20, 20), new Point(50, 50));
        const inner = new Shape("inner", new Point(25, 25), new Point(10, 10));
        const away = new Shape("away", new Point(200, 200));
        gradum(canvas).addChild([bottom, group, away]);
        gradum(group).addChild(inner);

        expect(gradum(canvas).hitResolver(new Point(30, 30), undefined)).toEqual([inner, group, bottom]);
    });

    it("uses a child's own containsPoint, and skips feedforward copies", () => {
        const round = Object.assign(new Shape("round"), {containsPoint: (point: Point) => point.x < 5});
        const copy = new Shape("copy", new Point(0, 0), new Point(100, 100));
        gradum(copy, true).metadata.set(true, "feedforward");
        gradum(canvas).addChild([round, copy]);

        expect(gradum(canvas).hitResolver(new Point(2, 2), undefined)).toEqual([round]);
        expect(gradum(canvas).hitResolver(new Point(8, 8), undefined)).toEqual([]);
    });

    it("gives way to a resolver of the element's own", () => {
        const resolver = () => [];
        gradum(canvas).addChild(new Shape("a"));
        gradum(canvas).hitResolver = resolver;
        expect(gradum(canvas).hitResolver).toBe(resolver);
    });
});
