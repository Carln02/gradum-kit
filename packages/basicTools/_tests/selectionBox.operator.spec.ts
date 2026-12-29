import {describe, expect, it} from "vitest";
import {define, div, gradum, MetadataKey} from "@gradum-kit/core";
import {SelectionBoxOperator} from "../selectionBox/selectionBox.operator";
import {SelectionBox} from "../selectionBox/selectionBox";
import "../basicTools.types";

//A plain subclass, given to `boxType` without widening its type parameters (TDB-63).
class FramingBox extends SelectionBox {}
define(FramingBox, "framing-box");
class FramingBoxOperator extends SelectionBoxOperator {
    public boxType = FramingBox;
}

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

    it("builds the box from a subclass given to boxType", () => {
        const element = div({parent: document.body});
        gradum(element).addOperator(FramingBoxOperator);
        const operator = gradum(element).getOperator("selectionBox") as FramingBoxOperator;
        gradum(element).selected = true;
        expect(operator.box).toBeInstanceOf(FramingBox);
        gradum(element).selected = false;
        element.remove();
    });
});
