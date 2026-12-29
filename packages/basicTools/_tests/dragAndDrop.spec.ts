import {afterEach, describe, expect, it, vi} from "vitest";
import {div, gradum, Point} from "@gradum-kit/core";
import {DragAndDropOperator} from "../dragAndDrop/dragAndDrop.operator";

//The container an object can be picked up from, as the select tool finds it.
const sourceOf = (object: Node) => {
    const source = gradum(object.parentNode).closestPiece(DragAndDropOperator);
    return source?.canDrag(object) ? source : undefined;
};

const at = (x: number, y: number) => ({position: new Point(x, y), deltaPosition: new Point()}) as any;
//jsdom finds nothing under a point: the tests say what is under it.
const pointAt = (element: Element) => document.elementsFromPoint = () => element ? [element] : [];
const container = (group?: string, operator: new (properties: any) => DragAndDropOperator<any> = DragAndDropOperator) => {
    const element = div({parent: document.body});
    gradum(element).addOperator(operator);
    const dragAndDrop = gradum(element).getOperator("dragAndDrop") as DragAndDropOperator;
    dragAndDrop.group = group;
    return {element, dragAndDrop, item: div({parent: element})};
};

afterEach(() => document.body.replaceChildren());

describe("drag and drop", () => {
    it("lets a container's own objects be picked up, and nothing else", () => {
        const {item, dragAndDrop} = container();
        expect(sourceOf(item)).toBe(dragAndDrop);
        expect(sourceOf(div({parent: document.body}))).toBeUndefined();
        //Inside an object of the container, rather than one of them.
        expect(sourceOf(div({parent: item}))).toBeUndefined();
    });

    it("carries a copy under the pointer, and leaves the object where it is until dropped", () => {
        const from = container(), to = container();
        pointAt(undefined);
        const session = from.dragAndDrop.startDrag(from.item, at(10, 20));
        expect(session.copy.parentElement).toBe(document.body);
        expect(session.copy.classList.contains("drag-copy")).toBe(true);

        session.move(at(50, 60));
        expect(session.copy.position.equals(50, 60)).toBe(true);
        const copy = session.copy;
        session.end(at(50, 60));
        expect(copy.isConnected).toBe(false);
        expect(from.item.parentElement).toBe(from.element);
        expect(to.element.children.length).toBe(1);
    });

    it("drops into its own container, or one of the same group", () => {
        const from = container("shapes"), same = container("shapes"), other = container("tools");
        pointAt(other.element);
        const session = from.dragAndDrop.startDrag(from.item, at(0, 0));
        expect(session.target).toBeUndefined();
        expect(from.item.classList.contains("drop-pending")).toBe(false);

        pointAt(same.element);
        session.move(at(5, 5));
        expect(session.target).toBe(same.dragAndDrop);
        expect(from.item.classList.contains("drop-pending")).toBe(true);
        session.end(at(5, 5));
        expect(from.item.parentElement).toBe(same.element);
        expect(from.item.classList.contains("drop-pending")).toBe(false);
    });

    it("keeps a container without a group to itself", () => {
        const from = container(), to = container();
        pointAt(to.element);
        expect(from.dragAndDrop.startDrag(from.item, at(0, 0)).target).toBeUndefined();
        pointAt(from.element);
        expect(from.dragAndDrop.startDrag(from.item, at(0, 0)).target).toBe(from.dragAndDrop);
    });

    it("tells a subclass where an object is carried, and asks it what to take", () => {
        const heard: string[] = [];
        class Logging extends DragAndDropOperator {
            public accepts(object: Node) { return object instanceof HTMLDivElement; }
            public dragOver() { heard.push("over"); }
            public dragLeave() { heard.push("leave"); }
            public drop() { heard.push("drop"); }
        }
        const from = container(), to = container(undefined, Logging);
        pointAt(to.element);
        const session = from.dragAndDrop.startDrag(from.item, at(0, 0));
        pointAt(document.body);
        session.move(at(1, 1));
        pointAt(to.element);
        session.end(at(2, 2));
        expect(heard).toEqual(["over", "leave", "over", "drop"]);
    });
});

describe("a drag-and-drop operator given a group before it is attached", () => {
    it("keeps the group, and writes it onto its container once attached", () => {
        const operator = new DragAndDropOperator();
        operator.group = "cards";
        expect(operator.group).toBe("cards");

        const container = div({parent: document.body});
        gradum(container).addOperator(operator);
        expect((container as any).dragGroup).toBe("cards");
        expect(operator.group).toBe("cards");
        container.remove();
    });
});
