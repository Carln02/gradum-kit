import {describe, expect, it} from "vitest";
import {div, gradum, MetadataKey} from "@gradum-kit/core";
import {SelectionBoxOperator} from "../selectionBox/selectionBox.operator";
import "../basicTools.types";

const framed = () => {
    const element = div({parent: document.body});
    gradum(element).addOperator(SelectionBoxOperator);
    return {element, operator: gradum(element).getOperator("selectionBox") as SelectionBoxOperator};
};

describe("the selection box operator", () => {
    it("shows a box while its element is selected", () => {
        const {element, operator} = framed();
        gradum(element).selected = true;
        expect(operator.box?.isConnected).toBe(true);
        gradum(element).selected = false;
        expect(operator.box?.isConnected).toBe(false);
        element.remove();
    });

    it("shows none for an element that turns its box off, which is still selected", () => {
        const {element, operator} = framed();
        gradum(element).metadata.set(false, MetadataKey.selectionBox);
        gradum(element).selected = true;
        expect(gradum(element).selected).toBe(true);
        expect(operator.box?.isConnected ?? false).toBe(false);
        element.remove();
    });
});
