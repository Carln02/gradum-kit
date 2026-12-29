import {describe, it, expect} from "vitest";
import {GradumView} from "../view/view";
import {GradumOperator} from "../operator/operator";
import {GradumModel} from "../model/model";
import {GradumEmitter} from "../emitter/emitter";

class TrackingOperator extends GradumOperator {
    public setupCalls = 0;
    public listenerCalls = 0;

    protected override setup(): void {
        // called in constructor — track it
    }

    protected override setupChangedCallbacks(): void {
        this.setupCalls++;
    }

    protected override setupUIListeners(): void {
        this.listenerCalls++;
    }
}

describe("GradumOperator", () => {
    it("constructor assigns view, model, and emitter from properties, and no element", () => {
        const element = {id: 1};
        const model = new GradumModel({data: {foo: 1}});
        const emitter = new GradumEmitter(model);
        const view = Object.assign(new GradumView({model, emitter} as any), {element});

        const ctrl = new TrackingOperator({view, model, emitter} as any);

        expect(ctrl.element).toBeUndefined();
        expect(ctrl.view).toBe(view);
        expect(ctrl.model).toBe(model);
        expect(ctrl.emitter).toBe(emitter);
    });

    it("constructor works with no properties at all", () => {
        const ctrl = new TrackingOperator();

        expect(ctrl.element).toBeUndefined();
        expect(ctrl.view).toBeUndefined();
        expect(ctrl.model).toBeUndefined();
        expect(ctrl.emitter).toBeUndefined();
    });

    it("view, model, emitter can be assigned after construction", () => {
        const element = {};
        const model = new GradumModel({data: {}});
        const emitter = new GradumEmitter();
        const view = Object.assign(new GradumView({} as any), {element});

        const ctrl = Object.assign(new TrackingOperator({} as any), {element});
        ctrl.view = view;
        ctrl.model = model;
        ctrl.emitter = emitter;

        expect(ctrl.view).toBe(view);
        expect(ctrl.model).toBe(model);
        expect(ctrl.emitter).toBe(emitter);
    });

    it("initialize() calls setupUIListeners and setupChangedCallbacks", () => {
        const ctrl = Object.assign(new TrackingOperator({} as any), {element: {}});

        expect(ctrl.listenerCalls).toBe(0);
        expect(ctrl.setupCalls).toBe(0);

        ctrl.initialize();

        expect(ctrl.listenerCalls).toBe(1);
        expect(ctrl.setupCalls).toBe(1);
    });

    it("initialize() can be called multiple times", () => {
        const ctrl = Object.assign(new TrackingOperator({} as any), {element: {}});
        ctrl.initialize();
        ctrl.initialize();

        expect(ctrl.setupCalls).toBe(2);
        expect(ctrl.listenerCalls).toBe(2);
    });

    it("keyName can be assigned", () => {
        const ctrl = Object.assign(new TrackingOperator({} as any), {element: {}});
        ctrl.keyName = "myCtrl";
        expect(ctrl.keyName).toBe("myCtrl");
    });

    it("setup() is called during construction", () => {
        // Use a closure instead of a class field to avoid re-initialization after super()
        let setupCalled = false;

        class SetupTrackingOperator extends GradumOperator {
            protected override setup(): void { setupCalled = true; }
        }

        Object.assign(new SetupTrackingOperator({} as any), {element: {}});
        expect(setupCalled).toBe(true);
    });
});
