import {afterEach, describe, expect, it} from "vitest";
import {div, gradum, GradumEventManager, MetadataKey, Point, Propagation, Space} from "@gradum-kit/core";
import "../basicTools.types";
import {SelectTool} from "../select.tool";
import {SelectionBox} from "../selectionBox/selectionBox";

const carrier = div();
gradum(carrier).addTool(SelectTool);
const tool = gradum(carrier).tools.find(entry => entry instanceof SelectTool) as SelectTool;
const context = () => GradumEventManager.instance.contextManager;

//A press, or a drag that moves the screen by 10 and the scaled space by 20, as at a zoom of 50%.
//The path a dispatch gives an event: from where it began up through its ancestors, innermost first.
const pathOf = (node: any) => {
    const path: object[] = [];
    for (; node; node = node.parentNode ?? node.host) path.push(node);
    return path;
};
const press = (target: Node, keys: string[] = []) => ({target, keys, dispatchPath: pathOf(target)}) as any;
const drag = (target: Node) => ({target, keys: [], dispatchPath: pathOf(target), deltaPosition: new Point(10, 0),
    scaledDeltaPosition: new Point(20, 0)}) as any;

const card = (traits: Record<string, any> = {modifiable: true}) => {
    const element = div({parent: document.body}) as HTMLElement & Record<string, any>;
    for (const [key, value] of Object.entries(traits)) gradum(element).metadata.set(value, MetadataKey[key]);
    return element;
};

afterEach(() => {
    context().clear();
    document.body.replaceChildren();
    tool.space = Space.scaled;
});

describe("the select tool's drag", () => {
    it("moves a position in the scaled space", () => {
        const object = card();
        object.position = new Point(0, 0);
        tool.drag(drag(object), object);
        expect(object.position).toEqual(new Point(20, 0));

        tool.space = Space.screen;
        tool.drag(drag(object), object);
        expect(object.position).toEqual(new Point(30, 0));
    });

    it("hands the scaled delta to move, translate and translateBy", () => {
        //Plain objects, as painted ones are: a DOM element's own `translate` is a boolean.
        for (const method of ["move", "translate", "translateBy"]) {
            const object: Record<string, any> = {};
            gradum(object).metadata.set(true, MetadataKey.modifiable);
            let given: Point;
            object[method] = (delta: Point) => given = delta;
            expect(tool.drag(drag(object as any), object as any)).toBe(Propagation.stopPropagation);
            expect(given).toEqual(new Point(20, 0));
        }
    });

    it("leaves the object still when the press began in a text field", () => {
        const object = card();
        object.position = new Point(0, 0);
        const field = document.createElement("input");
        object.append(field);
        expect(tool.drag(drag(field), object)).toBe(Propagation.propagate);
        expect(object.position).toEqual(new Point(0, 0));

        tool.textEntryHoldsDrags = false;
        tool.drag(drag(field), object);
        tool.textEntryHoldsDrags = true;
        expect(object.position).toEqual(new Point(20, 0));
    });

    it("leaves an object marked not movable still, and moves one marked movable", () => {
        const fixed = card({modifiable: true, movable: false});
        fixed.position = new Point(0, 0);
        expect(tool.drag(drag(fixed), fixed)).toBe(Propagation.propagate);
        const loose = card({modifiable: false, movable: true});
        loose.position = new Point(0, 0);
        tool.drag(drag(loose), loose);
        expect(loose.position).toEqual(new Point(20, 0));
    });

    it("leaves the object still when the press began on a part that keeps it", () => {
        const object = card();
        object.position = new Point(0, 0);
        const slider = div({parent: object});
        const knob = div({parent: slider});
        gradum(slider).metadata.set(true, MetadataKey.preventModification);
        expect(tool.drag(drag(knob), object)).toBe(Propagation.propagate);
        expect(object.position).toEqual(new Point(0, 0));
    });
});

describe("the select tool's selection", () => {
    it("reads selectable, and modifiable when it is not set", () => {
        expect(SelectTool.isSelectable(card({modifiable: true}))).toBe(true);
        expect(SelectTool.isSelectable(card({modifiable: false}))).toBe(false);
        expect(SelectTool.isSelectable(card({modifiable: false, selectable: true}))).toBe(true);
        expect(SelectTool.isSelectable(card({modifiable: true, selectable: false}))).toBe(false);
    });

    it("leaves the selection alone when the press is on the selection box", () => {
        const object = card();
        const canvas = card({substrate: true});
        context().set(object);
        const box = SelectionBox.create({parent: canvas}) as SelectionBox;
        tool.clickStart(press(box.resizeHandles[0]), canvas);
        expect(context().has(object)).toBe(true);
    });

    it("reselects the only object selected when it is clicked again", () => {
        const object = card();
        let opened = 0;
        let received: unknown;
        object.onReselect = (e: unknown) => {
            opened++;
            received = e;
        };

        tool.clickStart(press(object), object);
        tool.click(press(object), object);
        expect(opened).toBe(0);

        tool.clickStart(press(object), object);
        const again = press(object);
        expect(tool.click(again, object)).toBe(Propagation.stopPropagation);
        expect(opened).toBe(1);
        expect(received).toBe(again);
    });

    it("does not reselect an object pressed among others", () => {
        const [first, second] = [card(), card()];
        let opened = 0;
        first.onReselect = () => opened++;
        context().set(first);
        context().add(second);
        tool.clickStart(press(first), first);
        tool.click(press(first), first);
        expect(opened).toBe(0);
    });
});
