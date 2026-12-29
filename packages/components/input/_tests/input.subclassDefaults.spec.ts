import {describe, expect, it} from "vitest";
import {define, gradum} from "@gradum-kit/core";
import {GradumInput} from "../input";

class InheritingInput extends GradumInput {}
class OwnDefaultsInput extends GradumInput {
    public static defaultProperties: any = {placeholder: "x"};
}
class EmptyDefaultsInput extends GradumInput {
    public static defaultProperties: any = {};
}
define(InheritingInput, "subclass-defaults-inheriting");
define(OwnDefaultsInput, "subclass-defaults-own");
define(EmptyDefaultsInput, "subclass-defaults-empty");

const interactorKeys = (element: object) => (gradum(element) as any).interactors.map((piece: any) => piece.keyName);
const type = (input: GradumInput) => {
    let fired = 0;
    input.onInput.add(() => fired++);
    const inner = input.element as HTMLInputElement;
    inner.value = "hi";
    inner.dispatchEvent(new Event("input", {bubbles: true}));
    return fired;
};

//A rich element's properties carry an `element` field, its inner element's configuration, and the defaults
//of its classes used to be poured into that instead of the component whenever the class declared its own.
describe("a subclass of an input keeps the pieces its ancestors declare", () => {
    for (const [name, Input] of [["without", InheritingInput], ["with", OwnDefaultsInput], ["with empty", EmptyDefaultsInput]] as const) {
        it(`${name} defaults of its own`, () => {
            const input = (Input as any).create({parent: document.body}) as GradumInput;
            expect(interactorKeys(input)).toEqual(["__input__interactor__"]);
            expect(type(input)).toBe(1);
        });
    }

    it("applies its own defaults too", () => {
        expect((OwnDefaultsInput.create() as any).placeholder).toBe("x");
    });

    it("gives the inner field none of the component's pieces", () => {
        for (const Input of [GradumInput, OwnDefaultsInput]) {
            const input = (Input as any).create() as GradumInput;
            expect(interactorKeys(input.element)).toEqual([]);
        }
    });
});

class TextareaInput extends GradumInput<any> {
    public static defaultProperties: any = {inputTag: "textarea", rows: 4};
}
define(TextareaInput, "subclass-defaults-textarea");

describe("an input's field attributes", () => {
    it("reach the field when given to create, and are read and written on it after", () => {
        for (let n = 0; n < 2; n++) {
            const input = GradumInput.create({placeholder: "Search", maxLength: 5, readOnly: true});
            const field = input.element as HTMLInputElement;
            expect(field).toBeInstanceOf(HTMLInputElement);
            expect([field.placeholder, field.maxLength, field.readOnly]).toEqual(["Search", 5, true]);
            input.placeholder = "Find";
            expect(field.placeholder).toBe("Find");
            expect(input.maxLength).toBe(5);
        }
    });

    it("reach the field when declared in a subclass's defaults, on every instance", () => {
        for (let n = 0; n < 2; n++) {
            const input = OwnDefaultsInput.create() as any;
            expect(input.element).toBeInstanceOf(HTMLInputElement);
            expect(input.element.placeholder).toBe("x");
        }
    });

    it("let a subclass's defaults choose the field's tag", () => {
        const input = TextareaInput.create() as any;
        expect(input.element).toBeInstanceOf(HTMLTextAreaElement);
        expect(input.element.rows).toBe(4);
    });

    it("are set on a field given ready-made", () => {
        const field = document.createElement("input");
        const input = GradumInput.create({input: field, placeholder: "Given"} as any);
        expect(input.element).toBe(field);
        expect(field.placeholder).toBe("Given");
    });
});
