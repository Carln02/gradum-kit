import {describe, it, expect, beforeEach, afterEach} from "vitest";
import {gradum, GradumEventManager, GradumEventName, Point} from "../../../../../build/gradum-kit.esm";
import {Canvas} from "../../canvas/canvas";
import {Square} from "../../square/square";
import {StickyLine} from "../stickyLine";

const fire = (target: Element, eventType: string, toolName = "select") =>
    gradum(target).solveConstrainersForEvent({event: new Event(eventType), eventType, toolName, eventTarget: target});

describe("dragging an object over a sticky line", () => {
    let canvas: Canvas, line: StickyLine, square: Square;

    const addLine = (y: number) => {
        const added = StickyLine.create({parent: canvas}) as StickyLine;
        added.startHandle.position = new Point(0, y);
        added.endHandle.position = new Point(1000, y);
        return added;
    };
    const feedforwards = () => Array.from(canvas.children).filter(el => gradum(el).isFeedforward) as Square[];
    const holds = (held: object, by: StickyLine = line) => gradum(by).getConstrainerObjectList().has(held);
    const dragTo = (x: number, y: number) => {
        square.position = new Point(x, y);
        fire(square, GradumEventName.drag);
    };

    beforeEach(() => {
        canvas = Canvas.create({parent: document.body}) as Canvas;
        line = addLine(300);
        square = Square.create({parent: canvas, size: 100, position: new Point(400, 100)}) as Square;
    });
    afterEach(() => canvas.remove());

    it("leaves the object alone and moves one feedforward along the line", () => {
        dragTo(400, 280);
        dragTo(450, 320);
        fire(square, GradumEventName.move);

        expect(holds(square)).toBe(true);
        expect(square.position).toEqual(new Point(450, 320));
        expect(feedforwards()).toHaveLength(1);
        expect(feedforwards()[0].position.x).toBeCloseTo(450);
        expect(feedforwards()[0].position.y).toBeCloseTo(300);
        expect(holds(feedforwards()[0])).toBe(false);
    });

    it("lands the object where its feedforward was", () => {
        dragTo(400, 280);
        dragTo(600, 310);
        fire(square, GradumEventName.dragEnd);
        expect(square.position.x).toBeCloseTo(600);
        expect(square.position.y).toBeCloseTo(300);
    });

    it("drops the feedforward off the line, and brings it back at the new spot", () => {
        dragTo(400, 280);
        dragTo(400, 100);
        expect(holds(square)).toBe(false);
        expect(feedforwards()).toHaveLength(0);
        expect(square.position).toEqual(new Point(400, 100));

        //The first event puts the object in the line's list, and the line answers from the next one on.
        dragTo(690, 290);
        dragTo(700, 290);
        expect(feedforwards()).toHaveLength(1);
        expect(feedforwards()[0].position.x).toBeCloseTo(700);
    });

    it("keeps a feedforward while moving from one line to another", () => {
        const other = addLine(360);
        dragTo(400, 320);
        expect(holds(square) && holds(square, other)).toBe(true);
        dragTo(400, 390);
        expect(holds(square)).toBe(false);
        expect(feedforwards()).toHaveLength(1);
        expect(feedforwards()[0].position.y).toBeCloseTo(360);
    });

    it("carries what it holds when one of its handles is moved, and holds nothing of its own", () => {
        square.position = new Point(400, 280);
        fire(square, GradumEventName.dragEnd);
        line.startHandle.position = new Point(0, 500);
        line.endHandle.position = new Point(1000, 500);
        gradum(line.startHandle).executeAction(GradumEventName.drag, "select", new Event(GradumEventName.drag));

        expect(square.position.y).toBeCloseTo(500);
        expect([line, line.startHandle, line.endHandle].map(part => holds(part))).toEqual([false, false, false]);
    });

    it("picks up and carries objects when the line is what moves, with no feedforward", () => {
        line.position = new Point(500, 120);
        fire(line, GradumEventName.drag);
        expect(square.position.y).toBeCloseTo(120);

        line.position = new Point(500, 600);
        fire(line, GradumEventName.drag);
        expect(square.position.y).toBeCloseTo(600);
        expect(feedforwards()).toHaveLength(0);
    });

    describe("with several objects selected", () => {
        const context = GradumEventManager.instance.contextManager;
        let second: Square;

        beforeEach(() => {
            second = Square.create({parent: canvas, size: 100, position: new Point(700, 100)}) as Square;
            context.add(square).add(second);
        });
        afterEach(() => context.clear());

        //Both moved, then solved one after the other, the way a drag of the selection goes.
        const dragBoth = (y: number, type: string = GradumEventName.drag) => {
            square.position = new Point(400, y);
            fire(square, type);
            second.position = new Point(700, y);
            fire(second, type);
        };

        it("gives each its own feedforward, and leaves both where they are", () => {
            dragBoth(280);
            dragBoth(320);
            expect([square.position.y, second.position.y]).toEqual([320, 320]);
            expect(feedforwards().map(el => Math.round(el.position.x)).sort()).toEqual([400, 700]);
            for (const el of feedforwards()) expect(el.position.y).toBeCloseTo(300);
        });

        it("drops both feedforwards off the line", () => {
            dragBoth(280);
            dragBoth(320);
            dragBoth(100);
            expect(feedforwards()).toHaveLength(0);
        });

        it("lands both", () => {
            dragBoth(280);
            dragBoth(320);
            fire(square, GradumEventName.dragEnd);
            fire(second, GradumEventName.dragEnd);
            expect([square.position.y, second.position.y].map(Math.round)).toEqual([300, 300]);
        });

        it("still snaps what is on the line and not being dragged", () => {
            dragBoth(280);
            fire(square, GradumEventName.dragEnd);
            context.remove(second);
            second.position = new Point(700, 310);
            dragTo(400, 320);
            expect(second.position.y).toBeCloseTo(300);
            expect(square.position.y).toBe(320);
        });
    });

    it("acts on the object itself when it is rotated", () => {
        dragTo(400, 290);
        fire(square, GradumEventName.dragEnd);
        square.rotation = 1;
        fire(square, GradumEventName.drag, "rotate");
        expect(square.rotation).toBeCloseTo(0);
    });
});
