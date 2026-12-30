import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {DefaultEventName, div, gradum, Point} from "@gradum-kit/core";
import {DragAndDropOperator} from "../dragAndDrop/dragAndDrop.operator";
import {SpringLoadedInteractor} from "../dragAndDrop/springLoaded.interactor";

const at = (x: number, y: number) => ({position: new Point(x, y), deltaPosition: new Point()}) as any;
const pointAt = (element: Element) => document.elementsFromPoint = () => element ? [element] : [];

const source = () => {
    const element = div({parent: document.body});
    gradum(element).addOperator(DragAndDropOperator);
    return {dragAndDrop: gradum(element).getOperator("dragAndDrop") as DragAndDropOperator, item: div({parent: element})};
};
const tab = () => {
    const element = div({parent: document.body});
    gradum(element).addInteractor(SpringLoadedInteractor);
    const pressed = vi.fn();
    gradum(element).on(DefaultEventName.click, pressed);
    return {element, pressed, interactor: gradum(element).getInteractor("springLoaded") as SpringLoadedInteractor};
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
});

describe("a spring-loaded element", () => {
    it("is pressed once something is held over it long enough, and the drag goes on", () => {
        const {dragAndDrop, item} = source(), {element, pressed, interactor} = tab();
        pointAt(element);
        const session = dragAndDrop.startDrag(item, at(0, 0));
        expect(element.classList.contains(interactor.pendingClass)).toBe(true);

        vi.advanceTimersByTime(interactor.delay - 1);
        expect(pressed).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1);
        expect(pressed).toHaveBeenCalledTimes(1);
        expect(element.classList.contains(interactor.pendingClass)).toBe(false);
        expect(session.finished).toBe(false);
    });

    it("presses once per stay, and again after leaving and coming back", () => {
        const {dragAndDrop, item} = source(), {element, pressed, interactor} = tab();
        pointAt(element);
        const session = dragAndDrop.startDrag(item, at(0, 0));
        vi.advanceTimersByTime(interactor.delay);
        session.move(at(1, 1));
        vi.advanceTimersByTime(interactor.delay * 2);
        expect(pressed).toHaveBeenCalledTimes(1);

        pointAt(undefined);
        session.move(at(2, 2));
        pointAt(element);
        session.move(at(3, 3));
        vi.advanceTimersByTime(interactor.delay);
        expect(pressed).toHaveBeenCalledTimes(2);
    });

    it("is not pressed when what is carried leaves, is dropped or is put down first", () => {
        const {dragAndDrop, item} = source(), {element, pressed, interactor} = tab();
        pointAt(element);
        let session = dragAndDrop.startDrag(item, at(0, 0));
        pointAt(undefined);
        session.move(at(1, 1));
        expect(element.classList.contains(interactor.pendingClass)).toBe(false);

        pointAt(element);
        session.move(at(0, 0));
        session.cancel();
        session = dragAndDrop.startDrag(item, at(0, 0));
        session.end(at(0, 0));
        vi.advanceTimersByTime(interactor.delay * 2);
        expect(pressed).not.toHaveBeenCalled();
    });

    it("stops following drags once removed", () => {
        const {dragAndDrop, item} = source(), {element, pressed} = tab();
        gradum(element).removeInteractor("springLoaded");
        pointAt(element);
        dragAndDrop.startDrag(item, at(0, 0));
        vi.advanceTimersByTime(5000);
        expect(pressed).not.toHaveBeenCalled();
    });

    it("is not attached by default", () => {
        const element = div({parent: document.body});
        gradum(element).addOperator(DragAndDropOperator);
        expect(gradum(element).getInteractor("springLoaded")).toBeUndefined();
    });
});
