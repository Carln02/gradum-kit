import {describe, it, expect, beforeEach, afterEach} from "vitest";
import {Coordinate, define, gradum, GradumElement, GradumEventName, GradumRect, Point, signal} from "@gradum-kit/core";
import {StickyLinesSubstrateConstrainer} from "../stickyLines.substrateConstrainer";
import {StickyLine} from "../stickyLine";
import {AddStickyLineTool} from "../addStickyLine.tool";

//Nothing from an application: a host that only has the substrate, and boxes that only have a position.
class Host extends GradumElement {
    public static defaultProperties = {constrainers: StickyLinesSubstrateConstrainer};
}
define(Host, "sticky-test-host");

class Box extends GradumElement {
    @signal public position: Point = new Point();
    public getBoundingClientRect() {
        return new GradumRect({x: this.position.x, y: this.position.y, width: 40, height: 40});
    }
}
define(Box, "sticky-test-box");

const fire = (target: Element, eventType: string) =>
    gradum(target).solveConstrainersForEvent({event: new Event(eventType), eventType, toolName: "select", eventTarget: target});

describe("the sticky lines package on its own", () => {
    let host: Host;
    beforeEach(() => host = Host.create({parent: document.body}) as Host);
    afterEach(() => host.remove());

    it("snaps an object dropped on a line onto it", () => {
        const line = StickyLine.create({parent: host, data: {start: {x: 0, y: 100}, end: {x: 500, y: 100}}}) as StickyLine;
        const box = Box.create({parent: host, position: new Point(200, 90)}) as Box;
        fire(box, GradumEventName.dragEnd);
        fire(box, GradumEventName.dragEnd);
        expect(gradum(line).getConstrainerObjectList().has(box)).toBe(true);
        expect(box.position.y).toBeCloseTo(100);
    });

    describe("an object moved by something other than a drag, such as a pusher", () => {
        const held = () => {
            const line = StickyLine.create({parent: host, data: {start: {x: 0, y: 100}, end: {x: 500, y: 100}}}) as StickyLine;
            const box = Box.create({parent: host, position: new Point(200, 90)}) as Box;
            fire(box, GradumEventName.dragEnd);
            fire(box, GradumEventName.dragEnd);
            return {line, box};
        };

        it("keeps the spot along the line it was moved to, rather than going back", () => {
            const {line, box} = held();
            box.position = new Point(300, box.position.y);
            fire(line, GradumEventName.dragEnd);
            expect(gradum(line).getConstrainerObjectList().has(box)).toBe(true);
            expect(box.position.x).toBeCloseTo(300);
        });

        it("is let go when moved off the line, and stays where it was put", () => {
            const {line, box} = held();
            box.position = new Point(200, 300);
            fire(line, GradumEventName.dragEnd);
            expect(gradum(line).getConstrainerObjectList().has(box)).toBe(false);
            expect(box.position.equals(200, 300)).toBe(true);
        });

        it("is picked up when moved onto a line, as a pusher pushing it would", () => {
            const line = StickyLine.create({parent: host, data: {start: {x: 0, y: 100}, end: {x: 500, y: 100}}}) as StickyLine;
            const pusher = Box.create({parent: host, position: new Point(200, 300)}) as Box;
            const box = Box.create({parent: host, position: new Point(200, 200)}) as Box;
            fire(pusher, GradumEventName.drag);
            box.position = new Point(200, 90);
            fire(pusher, GradumEventName.drag);
            expect(gradum(line).getConstrainerObjectList().has(box)).toBe(true);
            //Placed on the line straight away, as a dropped one would be.
            expect(box.position.y).toBeCloseTo(100);
        });

        it("leaves alone what is marked not modifiable, such as the middles of an object list", () => {
            const line = StickyLine.create({parent: host, data: {start: {x: 0, y: 100}, end: {x: 500, y: 100}}}) as StickyLine;
            const pusher = Box.create({parent: host, position: new Point(200, 300)}) as Box;
            const box = Box.create({parent: host, position: new Point(200, 200)}) as Box;
            gradum(box).metadata.set(false, "modifiable");
            fire(pusher, GradumEventName.drag);
            box.position = new Point(200, 90);
            fire(pusher, GradumEventName.drag);
            expect(gradum(line).getConstrainerObjectList().has(box)).toBe(false);
        });

        it("is still carried when the line itself moves", () => {
            const {line, box} = held();
            line.startHandle.move(new Point(0, 50));
            line.endHandle.move(new Point(0, 50));
            fire(line, GradumEventName.dragEnd);
            expect(box.position.y).toBeGreaterThan(100);
        });
    });

    it("moves an end when its handle is dragged", () => {
        const line = StickyLine.create({parent: host, data: {start: {x: 0, y: 0}, end: {x: 100, y: 0}}}) as StickyLine;
        line.startHandle.move(new Point(10, 20));
        expect(line.start).toEqual({x: 10, y: 20});
    });

    describe("drawing a line", () => {
        const tool = Object.create(AddStickyLineTool.prototype) as any;

        it("adds it to an element that has the substrate", () => {
            const line = tool.createLine(host, {x: 5, y: 5});
            expect(line).toBeInstanceOf(StickyLine);
            expect(line.parentElement).toBe(host);
            expect(line.start).toEqual({x: 5, y: 5});
        });

        it("asks a host that makes its own lines", () => {
            const made: Coordinate[] = [];
            const target = {createStickyLine: (start: Coordinate) => (made.push(start), "line")};
            expect(tool.createLine(target, {x: 1, y: 2})).toBe("line");
            expect(made).toEqual([{x: 1, y: 2}]);
        });

        it("leaves elements without the substrate alone", () => {
            expect(tool.createLine(document.body, {x: 0, y: 0})).toBeUndefined();
        });
    });
});
