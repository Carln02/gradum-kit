import {afterEach, describe, expect, it, vi} from "vitest";
import {div, gradum, GradumDragEvent, GradumEventManager, GradumMap, Point} from "@gradum-kit/core";
import {DragAndDropOperator} from "../dragAndDrop/dragAndDrop.operator";
import {DropTargetOperator} from "../dragAndDrop/dropTarget.operator";
import {DragAndDrop} from "../dragAndDrop/dragAndDrop";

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

describe("cancelling a drag", () => {
    it("puts the object down where it was when cancelled, and drops nothing after", () => {
        const from = container("g"), to = container("g");
        const left = vi.spyOn(to.dragAndDrop, "dragLeave");
        const dropped = vi.spyOn(to.dragAndDrop, "drop");
        pointAt(to.element);
        const session = from.dragAndDrop.startDrag(from.item, at(0, 0));
        const copy = session.copy;
        expect(session.target).toBe(to.dragAndDrop);

        session.cancel();
        expect(session.finished).toBe(true);
        expect(left).toHaveBeenCalledWith(from.item);
        expect(copy.isConnected).toBe(false);
        expect(from.item.classList.contains("drop-pending")).toBe(false);

        session.move(at(5, 5));
        session.end(at(5, 5));
        expect(dropped).not.toHaveBeenCalled();
        expect(session.target).toBeUndefined();
        expect(from.item.parentElement).toBe(from.element);
    });

    it("cancels on Escape, without letting the press reach anything else", () => {
        const from = container("g"), to = container("g");
        pointAt(to.element);
        const session = from.dragAndDrop.startDrag(from.item, at(0, 0));
        const heard = vi.fn();
        document.addEventListener("keydown", heard, {capture: true});

        document.dispatchEvent(new KeyboardEvent("keydown", {key: "Enter", bubbles: true}));
        expect(session.finished).toBe(false);
        document.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
        expect(session.finished).toBe(true);
        expect(heard).toHaveBeenCalledTimes(1);

        //Once over, it no longer listens.
        document.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
        expect(heard).toHaveBeenCalledTimes(2);
        document.removeEventListener("keydown", heard, {capture: true});
    });

    it("stops listening for Escape once dropped", () => {
        const from = container("g"), to = container("g");
        pointAt(to.element);
        const session = from.dragAndDrop.startDrag(from.item, at(0, 0));
        session.end(at(0, 0));
        const leave = vi.spyOn(to.dragAndDrop, "dragLeave");
        document.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
        expect(leave).not.toHaveBeenCalled();
        expect(to.element.contains(from.item)).toBe(true);
    });
});

describe("a drag and drop started during a press", () => {
    const manager = GradumEventManager.instance;
    const pointer = (type: string, x: number, y: number = 0) => {
        const event = new MouseEvent(type, {clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true});
        Object.defineProperties(event, {pointerId: {value: 1}, pointerType: {value: "mouse"}});
        document.dispatchEvent(event);
    };
    const started = (x: number, y: number) => ({position: new Point(x, y), deltaPosition: new Point(), eventManager: manager,
        origins: new GradumMap([[1, new Point(x, y)]])}) as any;

    afterEach(() => pointer("pointerup", 0));

    it("follows the pointer and drops where it is let go, though the object left the page", () => {
        const from = container("g"), to = container("g");
        document.elementFromPoint = () => from.item;
        pointAt(undefined);
        pointer("pointerdown", 0);
        const session = from.dragAndDrop.startDrag(from.item, started(0, 0));
        expect(manager.pressOwner).toBe(session);

        //The list it came from is filled again under the drag.
        from.element.replaceChildren();
        pointAt(to.element);
        pointer("pointermove", 40, 50);
        expect(session.copy.position.equals(40, 50)).toBe(true);
        expect(session.target).toBe(to.dragAndDrop);

        pointer("pointerup", 40, 50);
        expect(session.finished).toBe(true);
        expect(to.element.contains(from.item)).toBe(true);
    });

    it("gives what it is over a drag event at the pointer", () => {
        const from = container("g"), to = container("g");
        const over = vi.spyOn(to.dragAndDrop, "dragOver");
        document.elementFromPoint = () => from.item;
        pointAt(undefined);
        pointer("pointerdown", 0);
        from.dragAndDrop.startDrag(from.item, started(0, 0));
        pointAt(to.element);
        pointer("pointermove", 7, 8);
        const e = over.mock.calls.at(-1)[1];
        expect(e).toBeInstanceOf(GradumDragEvent);
        expect(e.position.equals(7, 8)).toBe(true);
    });

    it("puts the object down when the browser takes the press away", () => {
        const from = container("g"), to = container("g");
        document.elementFromPoint = () => from.item;
        pointAt(to.element);
        pointer("pointerdown", 0);
        const session = from.dragAndDrop.startDrag(from.item, started(0, 0));
        pointer("pointercancel", 0);
        expect(session.finished).toBe(true);
        expect(to.element.contains(from.item)).toBe(false);
    });
});

describe("a drop target that holds nothing", () => {
    class BinDropTarget extends DropTargetOperator {
        public dropped: Node[] = [];

        public drop(object: Node) {
            this.dropped.push(object);
        }
    }

    const bin = () => {
        const element = div({parent: document.body});
        gradum(element).addOperator(BinDropTarget);
        return {element, target: gradum(element).getOperator("dropTarget") as BinDropTarget};
    };

    it("is given what is dropped on it, with one method written, and leaves it where it was", () => {
        const from = container(), {element, target} = bin();
        pointAt(element);
        const session = from.dragAndDrop.startDrag(from.item, at(0, 0));
        expect(session.target).toBe(target);
        expect(from.item.classList.contains("drop-pending")).toBe(true);
        session.end(at(0, 0));
        expect(target.dropped).toEqual([from.item]);
        expect(from.item.parentElement).toBe(from.element);
    });

    it("is found inside, and takes whatever is carried, from any container", () => {
        const from = container("shapes"), {element, target} = bin();
        const icon = div({parent: element});
        pointAt(icon);
        expect(from.dragAndDrop.startDrag(from.item, at(0, 0)).target).toBe(target);
    });

    it("lets nothing be picked up from it", () => {
        const {element} = bin();
        expect(sourceOf(div({parent: element}))).toBeUndefined();
    });

    it("takes nothing it is inside of", () => {
        const from = container(), {element, target} = bin();
        from.item.append(element);
        pointAt(element);
        expect(from.dragAndDrop.startDrag(from.item, at(0, 0)).target).toBeUndefined();
        expect(target.dropped).toEqual([]);
    });
});

describe("finding the drop target", () => {
    it("is the drag's, and a container's own drag can find it some other way", () => {
        const fixed = container("g");
        class FixedDrag extends DragAndDrop {
            public targetAt() {
                return fixed.dragAndDrop;
            }
        }
        class FixedSource extends DragAndDropOperator {
            public startDrag(object: Node, e: any) {
                return new FixedDrag(object, this, e);
            }
        }
        const from = container("g", FixedSource);
        pointAt(undefined);
        const session = from.dragAndDrop.startDrag(from.item, at(0, 0));
        expect(session.target).toBe(fixed.dragAndDrop);
        session.end(at(0, 0));
        expect(fixed.element.contains(from.item)).toBe(true);
    });
});
