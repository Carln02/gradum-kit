import {describe, expect, it, vi} from "vitest";
import {GradumElement} from "../../gradumElement/gradumElement";
import {GradumOperator} from "../operator/operator";
import {GradumModel} from "../model/model";
import {define} from "../../decorators/define/define";
import {dataSignal} from "../../decorators/reactivity/reactivity";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import {div} from "../../elementCreation/basicElements";

class Plain extends GradumElement {}
define(Plain, "lazy-model-plain");

class CaptionOperator extends GradumOperator<any> {
    @dataSignal() public caption: string = "none";
}

class Captioned extends GradumElement {
    public static defaultProperties: any = {operators: CaptionOperator};
}
define(Captioned, "lazy-model-captioned");

describe("an element with no model is given a plain one when it needs it", () => {
    it("holds the data given to create", () => {
        const element = Plain.create({data: {a: 1}} as any);
        expect(gradum(element).model).toBeInstanceOf(GradumModel);
        expect(gradum(element).model.get("a")).toBe(1);
    });

    it("holds data assigned once the element is initialized", () => {
        const element = Plain.create();
        expect(gradum(element).model).toBeUndefined();
        gradum(element).data = {b: 2};
        expect(gradum(element).model.get("b")).toBe(2);
    });

    it("gets none while nothing needs one", () => {
        expect(gradum(Plain.create()).model).toBeUndefined();
    });

    it("gets one for a piece's data signal, shared with the element", () => {
        const element = Captioned.create();
        const operator = gradum(element).getOperator("caption") as CaptionOperator;
        expect(operator.caption).toBe("none");
        expect(gradum(element).model).toBeInstanceOf(GradumModel);
        expect(operator.model).toBe(gradum(element).model);

        gradum(element).model.set("shown", "caption");
        expect(operator.caption).toBe("shown");
    });

    it("gets one for a piece's data signal on a plain element too", () => {
        const element = div({parent: document.body});
        const operator = CaptionOperator.create();
        gradum(element).addOperator(operator);
        operator.caption = "written";
        expect(gradum(element).model).toBeInstanceOf(GradumModel);
        expect(gradum(element).model.get("caption")).toBe("written");
        expect(operator.model).toBe(gradum(element).model);
    });

    it("gives a piece's data given to create to the element's data, with the data given to the element", () => {
        const element = Captioned.create({data: {caption: "from data"}} as any);
        const operator = gradum(element).getOperator("caption") as CaptionOperator;
        expect(operator.caption).toBe("from data");
    });

    it("reads the next element's data once moved there, and leaves its value with the first", () => {
        const first = div({parent: document.body});
        const second = div({parent: document.body});
        const operator = CaptionOperator.create();
        gradum(first).addOperator(operator);
        operator.caption = "on first";
        const firstModel = gradum(first).model;

        gradum(first).removeOperator(operator.keyName);
        gradum(second).addOperator(operator);

        expect(operator.caption).toBe("none");
        expect(gradum(second).model).toBeInstanceOf(GradumModel);
        expect(gradum(second).model).not.toBe(firstModel);
        expect(operator.model).toBe(gradum(second).model);
        expect(gradum(first).model).toBe(firstModel);
        expect(firstModel.get("caption")).toBe("on first");

        operator.caption = "on second";
        expect(firstModel.get("caption")).toBe("on first");
        expect(gradum(second).model.get("caption")).toBe("on second");
    });

    it("reads the data of an element that already has a model, once moved there", () => {
        const first = div({parent: document.body});
        const second = Captioned.create({data: {caption: "second's"}} as any);
        const operator = CaptionOperator.create({keyName: "moved"});
        gradum(first).addOperator(operator);
        operator.caption = "on first";

        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        gradum(second).addOperator(operator);    //Moved: taken off the first, with a warning.
        expect(warn).toHaveBeenCalledTimes(1);
        warn.mockRestore();
        expect(operator.caption).toBe("second's");
        expect(gradum(first).model.get("caption")).toBe("on first");
    });
});
