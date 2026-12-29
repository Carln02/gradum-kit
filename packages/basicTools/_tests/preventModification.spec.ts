import {describe, expect, it} from "vitest";
import {div, gradum, MetadataKey, Point} from "@gradum-kit/core";
import {hasTrait, isModificationPrevented} from "../basicTools.utils";
import {ResizeTool} from "../resize.tool";
import {RotateTool} from "../rotate.tool";
import {BucketTool} from "../bucket.tool";
import {DeleteTool} from "../delete.tool";

//A card holding a slider that keeps presses to itself, and a knob inside the slider.
const card = () => {
    const object = div({parent: document.body});
    gradum(object).metadata.set(true, MetadataKey.modifiable);
    const slider = div({parent: object});
    gradum(slider).metadata.set(true, MetadataKey.preventModification);
    const knob = div({parent: slider});
    return {object, slider, knob};
};
//The path a dispatch gives an event: from where it began up through its ancestors, innermost first.
const pathOf = (node: any) => {
    const path: object[] = [];
    for (; node; node = node.parentNode ?? node.host) path.push(node);
    return path;
};
const pressOn = (target: Node) => ({target, keys: [], dispatchPath: pathOf(target)}) as any;

describe("a part that prevents modification", () => {
    it("keeps every tool from changing the object around it", () => {
        const {object, knob} = card();
        const e = pressOn(knob);
        expect(hasTrait(object, MetadataKey.resizable, e)).toBe(false);
        expect(RotateTool.isRotatable(object, e)).toBe(false);
        expect(BucketTool.isPaintable(object, e)).toBe(false);
        expect(DeleteTool.isDeletable(object, e)).toBe(false);
    });

    it("leaves the object to the tools when the press began elsewhere on it", () => {
        const {object} = card();
        const e = pressOn(object);
        expect(hasTrait(object, MetadataKey.resizable, e)).toBe(true);
        expect(DeleteTool.isDeletable(object)).toBe(true);
    });

    it("still lets the tool it carries apply, like the selection box's grips", () => {
        const {object, slider, knob} = card();
        const grip = div({parent: slider});
        expect(isModificationPrevented(pressOn(grip), object, grip)).toBe(false);
        expect(isModificationPrevented(pressOn(knob), object, grip)).toBe(true);

        const resize = Object.assign(new ResizeTool({} as any), {element: grip});
        const sized = object as HTMLElement & {size?: Point};
        sized.size = new Point(100, 100);
        const drag = (target: Node) => ({target, keys: [], dispatchPath: pathOf(target), deltaPosition: new Point(10, 0),
            scaledDeltaPosition: new Point(10, 0)}) as any;
        resize.drag(drag(knob), object);
        expect(sized.size).toEqual(new Point(100, 100));
        resize.drag(drag(grip), object);
        expect(sized.size).toEqual(new Point(110, 100));
    });

    it("works for painted objects, which are in the event's path but not in the DOM", () => {
        //A canvas painting a shape with a handle, as a hit resolver reports them: the handle, then the shape.
        const canvas = div({parent: document.body});
        const shape = {};
        const handle = {};
        gradum(shape).metadata.set(true, MetadataKey.modifiable);
        gradum(handle).metadata.set(true, MetadataKey.preventModification);
        const e = {target: canvas, keys: [], dispatchPath: [handle, shape, ...pathOf(canvas)]} as any;

        expect(hasTrait(shape, MetadataKey.resizable, e)).toBe(false);
        expect(hasTrait(shape, MetadataKey.resizable, {...e, dispatchPath: [shape, ...pathOf(canvas)]})).toBe(true);
    });
});
