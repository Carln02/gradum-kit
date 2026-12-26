import {describe, it, expect} from "vitest";
import {Point} from "gradum-kit";
import {Square} from "../square/square";
import {Circle} from "../circle/circle";
import {Triangle} from "../triangle/triangle";

describe("the painted shapes", () => {
    it("keep each shape's own move behaviour", () => {
        const square = Square.create({position: new Point(100, 100)}) as Square;
        const circle = Circle.create({position: new Point(100, 100)}) as Circle;
        const triangle = Triangle.create({position: new Point(100, 100)}) as Triangle;

        for (const shape of [square, circle, triangle]) shape.move(new Point(10, 0));

        expect(square.position.x).toBe(110);
        expect(circle.position.x).toBe(90);    //moves against the drag
        expect(triangle.position.x).toBe(120); //moves double
    });

    it("copy themselves as the same kind of shape, so a preview looks like what it previews", () => {
        const circle = Circle.create({position: new Point(10, 20), size: 80}) as Circle;
        const copy = circle.clone();
        expect(copy).toBeInstanceOf(Circle);
        expect(copy.size).toEqual(new Point(80, 80));
        expect((Triangle.create({}) as Triangle).clone()).toBeInstanceOf(Triangle);
    });
});
