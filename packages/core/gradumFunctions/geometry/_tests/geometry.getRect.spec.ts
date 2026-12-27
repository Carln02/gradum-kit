import {afterEach, describe, expect, it, vi} from "vitest";
import {gradum} from "../../gradumFunctions";
import {GradumRect} from "../../../datatypes/rect/rect";
import {Point} from "../../../datatypes/point/point";

//A canvas panned by (100, 50) and zoomed twice: a screen position converts into it as an event's does.
const pan = new Point(100, 50), zoom = 2;
const manager: any = {scaleEventPosition: (p: Point) => p.sub(pan).mul(1 / zoom)};

//A painted object, declaring where it is in the canvas's space.
const card = () => ({position: new Point(10, 20), size: new Point(30, 40)});

function painted(x: number, y: number, width: number, height: number) {
    const el = document.createElement("div");
    vi.spyOn(el, "getBoundingClientRect").mockReturnValue(new DOMRect(x, y, width, height));
    return el;
}

const box = (rect: GradumRect) => rect && [rect.left, rect.top, rect.width, rect.height].map(v => Math.round(v * 1e6) / 1e6);

afterEach(() => vi.restoreAllMocks());

describe("getRect", () => {
    it("gives declared geometry on the screen by default", () => {
        expect(box(gradum(card(), true).getRect({manager}))).toEqual([120, 90, 60, 80]);
    });

    it("gives declared geometry as declared in the scaled space", () => {
        expect(box(gradum(card(), true).getRect({space: "scaled", manager}))).toEqual([10, 20, 30, 40]);
    });

    it("gives a painted box in either space", () => {
        const el = painted(120, 90, 60, 80);
        expect(box(gradum(el).getRect({manager}))).toEqual([120, 90, 60, 80]);
        expect(box(gradum(el).getRect({space: "scaled", manager}))).toEqual([10, 20, 30, 40]);
    });

    it("agrees on the same spot, whichever kind of object answers", () => {
        const a = gradum(card(), true).getRect({manager});
        const b = gradum(painted(120, 90, 60, 80)).getRect({manager});
        expect(box(a)).toEqual(box(b));
    });

    it("reads the source asked for", () => {
        const el = painted(0, 0, 5, 5) as any;
        el.position = new Point(10, 20);
        el.size = new Point(30, 40);
        expect(box(gradum(el).getRect({space: "scaled", manager}))).toEqual([10, 20, 30, 40]);
        expect(box(gradum(el).getRect({source: "painted", manager}))).toEqual([0, 0, 5, 5]);
        expect(gradum(document.createElement("div")).getRect({source: "declared"})).toBeUndefined();
    });

    it("reads an element's own box when its getBoundingClientRect() declares one", () => {
        const el = document.createElement("div");
        vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(1, 2, 3, 4));
        el.getBoundingClientRect = () => new GradumRect({x: 10, y: 20, width: 30, height: 40});
        expect(box(gradum(el).getRect({source: "painted"}))).toEqual([1, 2, 3, 4]);
        expect(box(gradum(el).getRect({source: "declared"}))).toEqual([10, 20, 30, 40]);
    });

    it("asks the rect resolver first, in the scaled space or the one it names", () => {
        const object = card();
        gradum(object, true).rectResolver = () => new GradumRect({x: 0, y: 0, width: 10, height: 10});
        expect(box(gradum(object, true).getRect({manager}))).toEqual([100, 50, 20, 20]);
        gradum(object, true).rectResolver = () => ({rect: new GradumRect({width: 10, height: 10}), space: "screen"});
        expect(box(gradum(object, true).getRect({manager}))).toEqual([0, 0, 10, 10]);
        gradum(object, true).rectResolver = undefined;
        expect(box(gradum(object, true).getRect({space: "scaled", manager}))).toEqual([10, 20, 30, 40]);
    });

    it("lets the resolver decline, and the usual reading answer", () => {
        const object = card();
        gradum(object, true).rectResolver = () => undefined;
        expect(box(gradum(object, true).getRect({space: "scaled", manager}))).toEqual([10, 20, 30, 40]);
    });

    it("gives a rectangle relative to another object's box", () => {
        const container = painted(100, 50, 500, 500);
        expect(box(gradum(card(), true).getRect({space: container, manager}))).toEqual([20, 40, 60, 80]);
    });

    it("doesn't convert when the manager doesn't authorize scaling", () => {
        const off = {...manager, authorizeEventScaling: false};
        expect(box(gradum(card(), true).getRect({manager: off}))).toEqual([10, 20, 30, 40]);
    });

    it("gives nothing for an object with no position or area", () => {
        expect(gradum({}, true).getRect()).toBeUndefined();
    });
});

describe("GradumRect.mapped", () => {
    it("keeps the rotation and the anchor, and comes back exactly", () => {
        const rect = new GradumRect({x: 10, y: 20, width: 30, height: 40, angleDeg: 30});
        const toScreen = (p: Point) => p.mul(zoom).add(pan);
        const there = rect.mapped(toScreen);
        expect(there.angleDeg).toBeCloseTo(30);
        expect(there.width).toBeCloseTo(60);
        expect(there.anchor.value).toEqual(rect.anchor.value);
        const back = there.mapped(manager.scaleEventPosition);
        expect(back.x).toBeCloseTo(10);
        expect(back.y).toBeCloseTo(20);
        expect(back.height).toBeCloseTo(40);
    });

    it("follows a rotation of the space", () => {
        const rect = new GradumRect({width: 30, height: 10});
        expect(rect.mapped(p => p.rotate(Math.PI / 2)).angleDeg).toBeCloseTo(90);
    });
});
