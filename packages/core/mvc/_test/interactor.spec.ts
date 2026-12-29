import {describe, it, expect} from "vitest";
import {GradumView} from "../view/view";
import {GradumInteractor} from "../interactor/interactor";
import {GradumOperator} from "../operator/operator";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import {div} from "../../elementCreation/basicElements";
import {listener} from "../../decorators/listener/listener";
import {GradumModel} from "../model/model";
import {GradumEmitter} from "../emitter/emitter";

class DemoInteractor extends GradumInteractor {
    public rand = 0;

    @listener() click(): void { this.rand++; }
}

class MinimalInteractor extends GradumInteractor {}

describe("GradumInteractor", () => {
    it("is a subclass of GradumOperator", () => {
        const element = div({parent: document.body});
        const itc = Object.assign(new MinimalInteractor(), {element});
        expect(itc).toBeInstanceOf(GradumOperator);
    });

    it("constructor assigns view, model, emitter, and no element", () => {
        const element = div({parent: document.body});
        const model = new GradumModel({data: {}});
        const emitter = new GradumEmitter(model);
        const view = Object.assign(new GradumView(), {element});

        const itc = new MinimalInteractor({view, model, emitter} as any);

        expect(itc.element).toBeUndefined();
        expect(itc.view).toBe(view);
        expect(itc.model).toBe(model);
        expect(itc.emitter).toBe(emitter);
    });

    it("has no target before it is attached, and its element's node once it is", () => {
        const element = div({parent: document.body});
        const itc = new MinimalInteractor();
        expect(itc.target).toBeUndefined();
        gradum(element).addInteractor(itc);
        expect(itc.target).toBe(element);
    });

    it("keeps a target it was given over its element", () => {
        const element = div({parent: document.body});
        const other = div({parent: document.body});
        const itc = new MinimalInteractor({target: other} as any);
        gradum(element).addInteractor(itc);
        expect(itc.target).toBe(other);
    });

    it("toolName is set from properties", () => {
        const element = div({parent: document.body});
        const itc = Object.assign(new MinimalInteractor({toolName: "pen"} as any), {element});
        expect(itc.toolName).toBe("pen");
    });

    it("initialize() does not throw", () => {
        const element = div({parent: document.body});
        const itc = Object.assign(new MinimalInteractor(), {element});
        expect(() => itc.initialize()).not.toThrow();
    });

    it("@listener decorator wires click events after initialize()", () => {
        const element = div({parent: document.body});
        const model = new GradumModel({data: {}});
        const emitter = new GradumEmitter(model);
        const view = Object.assign(new GradumView(), {element});

        const itc = Object.assign(new DemoInteractor(), {element});
        itc.view = view;
        itc.model = model;
        itc.emitter = emitter;

        expect(itc.rand).toBe(0);
        itc.initialize();

        gradum(element).executeAction("gradum-click", null, new Event("gradum-click"));
        expect(itc.rand).toBe(1);
    });
});