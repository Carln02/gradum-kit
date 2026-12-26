import {describe, it, expect, beforeEach, afterEach} from "vitest";
import {gradum, GradumEventName, Point} from "gradum-kit";
import {Canvas} from "../canvas/canvas";
import {Square} from "../square/square";
import {StickyLine} from "../../../../demoPackages/stickyLines/stickyLine";
import {PhysicsSubstrateConstrainer} from "../../../../demoPackages/physics/physics.substrateConstrainer";

const fire = (target: object, eventType: string) =>
    gradum(target).solveConstrainersForEvent({event: new Event(eventType), eventType, toolName: "select", eventTarget: target as any});

describe("the packages on painted shapes", () => {
    let canvas: Canvas, line: StickyLine, square: Square;

    beforeEach(() => {
        canvas = Canvas.create({parent: document.body}) as Canvas;
        line = StickyLine.create({parent: canvas, data: {start: {x: 0, y: 300}, end: {x: 1000, y: 300}}}) as StickyLine;
        square = Square.create({position: new Point(400, 100), size: new Point(100, 100)}) as Square;
        gradum(canvas).addChild(square);
    });
    afterEach(() => canvas.remove());

    const dragTo = (x: number, y: number) => {
        square.position = new Point(x, y);
        fire(square, GradumEventName.drag);
    };
    const copies = () => gradum(canvas).virtualChildrenArray.filter(obj => gradum(obj).isFeedforward);

    it("lets a line pick up a painted square, and paints its copy on the line during a drag", () => {
        dragTo(400, 280);
        dragTo(450, 320);
        expect(gradum(line).getConstrainerObjectList().has(square)).toBe(true);
        expect(square.position).toEqual(new Point(450, 320));
        expect(copies()).toHaveLength(1);
        expect((copies()[0] as Square).position.y).toBeCloseTo(300);
    });

    it("lands the square on the line and takes the copy off the canvas", () => {
        dragTo(400, 280);
        dragTo(450, 320);
        fire(square, GradumEventName.dragEnd);
        expect(square.position.y).toBeCloseTo(300);
        dragTo(450, 100);
        expect(copies()).toHaveLength(0);
    });

    it("finds a painted square's physics substrate through the canvas", () => {
        expect(gradum(square).closestPiece(PhysicsSubstrateConstrainer)?.physicalObjectOf(square)).toBe(square);
    });
});
