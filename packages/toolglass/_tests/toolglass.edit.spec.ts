import {describe, expect, it} from "vitest";
import {gradum, Propagation} from "@gradum-kit/core";
import {Toolglass} from "../toolglass";

//The edit interactor catches drags on the way down. A drag it stops there reaches no tool at all.
describe("the toolglass's edit interactor", () => {
    it("lets a drag through to the tools when it is not taking it", () => {
        const toolglass = Toolglass.create({parent: document.body}) as Toolglass;
        const edit = gradum(toolglass).getInteractor("edit") as any;
        expect(toolglass.editing).toBe(false);
        expect(edit.dragStart({target: document.body})).not.toBe(Propagation.stopPropagation);
        toolglass.remove();
    });
});
