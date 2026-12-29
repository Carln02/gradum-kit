import {describe, it, expect} from "vitest";
import {GradumView} from "../view/view";
import {GradumEmitter} from "../emitter/emitter";
import {GradumModel} from "../model/model";

class ProbeView extends GradumView {
    public calls: string[] = [];

    protected override setupChangedCallbacks(): void { this.calls.push("changed"); }
    protected override setupUIElements(): void { this.calls.push("elements"); }
    protected override setupUILayout(): void { this.calls.push("layout"); }
    protected override setupUIListeners(): void { this.calls.push("listeners"); }
}

describe("GradumView", () => {
    it("constructor assigns model and emitter, and no element: that comes with attaching", () => {
        const model = new GradumModel({data: {a: 1}});
        const emitter = new GradumEmitter(model);

        const view = new GradumView({model, emitter} as any);

        expect(view.element).toBeUndefined();
        expect(view.model).toBe(model);
        expect(view.emitter).toBe(emitter);
    });

    it("constructor works with no properties at all", () => {
        const view = new GradumView();

        expect(view.element).toBeUndefined();
        expect(view.model).toBeUndefined();
        expect(view.emitter).toBeUndefined();
    });

    it("model and emitter can be set after construction", () => {
        const element = {};
        const model = new GradumModel({data: {}});
        const emitter = new GradumEmitter();

        const view = Object.assign(new GradumView({} as any), {element});
        view.model = model;
        view.emitter = emitter;

        expect(view.model).toBe(model);
        expect(view.emitter).toBe(emitter);
    });

    it("initialize() calls setup methods in the correct order", () => {
        const element = {};
        const model = new GradumModel({data: {}});
        const emitter = new GradumEmitter(model);

        const view = Object.assign(new ProbeView({model, emitter} as any), {element});
        view.initialize();

        // elements → layout → listeners → changed
        expect(view.calls).toEqual(["elements", "layout", "listeners", "changed"]);
    });

    it("initialize() can be called multiple times (each call re-runs setup)", () => {
        const element = {};
        const view = Object.assign(new ProbeView({} as any), {element});

        view.initialize();
        view.initialize();

        // Each initialize re-runs all four setup methods
        expect(view.calls).toHaveLength(8);
    });

    it("setup() is called during construction (before initialize)", () => {
        // Use a closure instead of a class field to avoid re-initialization after super()
        let setupCalled = false;

        class SetupTrackingView extends GradumView {
            protected override setup(): void { setupCalled = true; }
            protected override setupUIElements(): void {}
            protected override setupUILayout(): void {}
            protected override setupUIListeners(): void {}
            protected override setupChangedCallbacks(): void {}
        }

        Object.assign(new SetupTrackingView({} as any), {element: {}});
        expect(setupCalled).toBe(true);
    });
});