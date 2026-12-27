import {describe, expect, expectTypeOf, it} from "vitest";
import {GradumNumericalInput} from "../numericalInput/numericalInput";

//The types are checked by `npm run typecheck`.
describe("the value of a created numerical input", () => {
    it("reads as a number, and takes numbers and strings", () => {
        const input = GradumNumericalInput.create({label: "Number"});
        expectTypeOf(input.value).toEqualTypeOf<number>();

        input.multiplier = 100;
        input.value = 0.5;
        expect(input.element.value).toBe("50");
        expect(input.value).toBe(0.5);
        input.value = "2";
        expect(input.value).toBe(2);
    });
});
