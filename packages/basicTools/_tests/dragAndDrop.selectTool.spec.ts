import {afterEach, expect, it} from "vitest";
import {ClickMode, div, gradum, GradumEventManager, MetadataKey} from "@gradum-kit/core";
import {DragAndDropOperator} from "../dragAndDrop/dragAndDrop.operator";
import {SelectTool} from "../select.tool";

const manager = GradumEventManager.instance;
const pointer = (type: string, x: number, y: number = 0) => {
    const event = new MouseEvent(type, {clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true});
    Object.defineProperties(event, {pointerId: {value: 1}, pointerType: {value: "mouse"}});
    document.dispatchEvent(event);
};
const container = () => {
    const element = div({parent: document.body});
    gradum(element).addOperator(DragAndDropOperator);
    (gradum(element).getOperator("dragAndDrop") as DragAndDropOperator).group = "g";
    return element;
};

afterEach(() => {
    manager.setTool(undefined, ClickMode.left);
    manager.contextManager.clear();
    document.body.replaceChildren();
});

it("carries an object with the select tool to where it is let go, though its list is emptied mid-drag", () => {
    SelectTool.create().activate();
    const from = container(), to = container();
    const item = div({parent: from});
    gradum(item).metadata.set(true, MetadataKey.modifiable);

    document.elementFromPoint = () => item;
    document.elementsFromPoint = () => [item, from, document.body];
    pointer("pointerdown", 0);
    pointer("pointermove", 30);
    //The copy follows the pointer for the whole drag: claiming the press must not take it away.
    expect(document.querySelector(".drag-copy")).not.toBeNull();

    from.replaceChildren();
    document.elementFromPoint = () => to;
    document.elementsFromPoint = () => [to, document.body];
    pointer("pointermove", 60);
    expect(document.querySelector(".drag-copy")).not.toBeNull();
    pointer("pointerup", 60);

    expect(to.contains(item)).toBe(true);
    expect(document.querySelector(".drag-copy")).toBeNull();
});
