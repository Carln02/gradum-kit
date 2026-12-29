import {afterEach, describe, expect, it} from "vitest";
import {Axis, div, gradum, MetadataKey, Point, Space} from "@gradum-kit/core";
import {ResizeTool} from "../resize.tool";

const carrier = div();
gradum(carrier).addTool(ResizeTool);
const tool = gradum(carrier).tools.find(entry => entry instanceof ResizeTool) as ResizeTool;

//A drag at a zoom of 50%: the pointer moves 10 on the screen, 20 in the scaled space.
const drag = () => ({
    keys: [], position: new Point(100, 0), scaledPosition: new Point(200, 0),
    deltaPosition: new Point(10, 0), scaledDeltaPosition: new Point(20, 0)
}) as any;

const target = () => {
    const object: Record<string, any> = {calls: []};
    gradum(object).metadata.set(true, MetadataKey.modifiable);
    return object;
};

afterEach(() => tool.space = Space.scaled);

describe("the resize tool", () => {
    it("adds the scaled delta to a size", () => {
        const object = target();
        object.size = new Point(100, 100);
        tool.drag(drag(), object as any);
        expect(object.size).toEqual(new Point(120, 100));
    });

    it("hands the scaled delta and positions to the target's own methods", () => {
        const object = target();
        object.startResize = (position: Point) => object.calls.push(["start", position]);
        object.resize = (delta: Point) => object.calls.push(["resize", delta]);
        object.endResize = (position: Point) => object.calls.push(["end", position]);
        tool.dragStart(drag(), object as any);
        tool.drag(drag(), object as any);
        tool.dragEnd(drag(), object as any);
        expect(object.calls).toEqual([["start", new Point(200, 0)], ["resize", new Point(20, 0)], ["end", new Point(200, 0)]]);
    });

    it("works in screen pixels when its space says so", () => {
        const object = target();
        object.size = new Point(100, 100);
        tool.space = Space.screen;
        tool.drag(drag(), object as any);
        expect(object.size).toEqual(new Point(110, 100));
    });

    it("uses the settings of the grip it is used through", () => {
        //Two grips on one object, carrying the same tool with their own settings and no copying between them.
        const object = div({parent: document.body}) as unknown as HTMLElement & {size: Point};
        gradum(object).metadata.set(true, MetadataKey.modifiable);
        object.size = new Point(100, 100);
        const grip = (axis: Axis, space: Space) => {
            const element = div({parent: document.body});
            const resize = Object.assign(new ResizeTool({customActivation: () => {}} as any), {element});
            resize.initialize();
            Object.assign(resize, {axis, space});
            gradum(element).embedTool(object);
            return element;
        };
        const wide = grip(Axis.horizontal, Space.screen);
        const tall = grip(Axis.vertical, Space.scaled);
        const dragWith = (element: Node) => {
            const event = Object.assign(new Event("gradum-drag"), {
                keys: [], deltaPosition: new Point(10, 10), scaledDeltaPosition: new Point(20, 20)
            });
            gradum(element).executeAction("gradum-drag", undefined, event, {});
        };

        dragWith(wide);
        expect(object.size).toEqual(new Point(110, 100));
        dragWith(tall);
        expect(object.size).toEqual(new Point(110, 120));
        dragWith(wide);
        expect(object.size).toEqual(new Point(120, 120));
    });
});
