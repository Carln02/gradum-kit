import {describe, expect, it} from "vitest";
import {gradum} from "../../gradumFunctions";

//Styles are applied on the next frame.
const frame = () => new Promise(resolve => setTimeout(resolve, 50));

describe("makeDisplayTransition", () => {
    it("shows with the given display, and hides with none", async () => {
        const element = gradum("div").element as HTMLElement;
        gradum(element).showTransition = gradum().makeDisplayTransition("flex");

        gradum(element).show(false);
        await frame();
        expect(element.style.display).toBe("none");
        expect(gradum(element).isShown).toBe(false);

        gradum(element).show(true);
        await frame();
        expect(element.style.display).toBe("flex");
        expect(gradum(element).isShown).toBe(true);
    });

    it("by default leaves the display to the element's stylesheet when shown", async () => {
        const element = gradum("div").element as HTMLElement;
        gradum(element).showTransition = gradum().makeDisplayTransition();
        gradum(element).show(false);
        await frame();
        gradum(element).show(true);
        await frame();
        expect(element.style.display).toBe("");
    });

    it("gives a new transition each time, so assigning one changes no other element", () => {
        const one = gradum().makeDisplayTransition("block");
        expect(gradum().makeDisplayTransition("block")).not.toBe(one);
        expect(gradum("div").showTransition).not.toBe(one);
    });
});
