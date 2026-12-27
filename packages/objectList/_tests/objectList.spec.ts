import {describe, expect, it} from "vitest";
import {Color, define, gradum, GradumElement, Point, signal} from "@gradum-kit/core";
import {ObjectList} from "../objectList";

const tick = () => new Promise(resolve => setTimeout(resolve, 0));

//Any kind of object will do: this one is a bare element, with a position, a color and a delete().
class Dot extends GradumElement {
    @signal public position = new Point();
    @signal public color = Color.from("#000000");
    public delete() {}
}
define(Dot, "test-dot");

const make = (count = 5) => ObjectList.create({count, createObject: () => Dot.create({parent: document.body})}) as ObjectList;

describe("the object list", () => {
    it("makes its objects through what it is given, and only its ends can be modified", () => {
        const list = make();
        expect(list.objects).toHaveLength(5);
        expect(list.objects.every(object => object instanceof Dot)).toBe(true);
        expect(list.objects.map(object => gradum(object).metadata.get("modifiable")))
            .toEqual([true, false, false, false, true]);
    });

    it("spreads the objects between its ends, in every property they share", async () => {
        const list = make();
        list.start.position = new Point(0, 0);
        list.end.position = new Point(400, 0);
        list.end.color = Color.from("#ffffff");
        await tick();
        expect(list.objects.map(object => object.position.x)).toEqual([0, 100, 200, 300, 400]);
        const middle = list.objects[2].color as Color;
        expect(middle.equals(Color.interpolate(Color.from("#000000"), Color.from("#ffffff"), 0.5))).toBe(true);
    });

    it("takes an object out when it is deleted, its neighbour taking the place of an end", async () => {
        const list = make();
        list.start.position = new Point(0, 0);
        list.end.position = new Point(400, 0);
        await tick();
        const [first, second] = list.objects;
        second.position = new Point(100, 0);

        first.delete();
        await tick();
        expect(list.objects).toHaveLength(4);
        expect(list.objects.includes(first)).toBe(true);
        expect(list.start.position.x).toBe(100);
        expect(list.objects.map(object => object.position.x)).toEqual([100, 200, 300, 400]);
    });

    it("removes the objects it no longer needs", () => {
        const list = make();
        const last = list.end;
        list.count = 2;
        return tick().then(() => {
            expect(list.objects).toHaveLength(2);
            expect(last.isConnected).toBe(false);
        });
    });
});
