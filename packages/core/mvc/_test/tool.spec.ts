import {describe, it, expect, beforeEach} from "vitest";
import {GradumTool} from "../tool/tool";
import {GradumOperator} from "../operator/operator";
import {GradumView} from "../view/view";
import {div} from "../../elementCreation/basicElements";
import {$, gradum} from "../../gradumFunctions/gradumFunctions";
import {behavior} from "../../decorators/listener/listener";
import {GradumModel} from "../model/model";
import {GradumEmitter} from "../emitter/emitter";

class DemoTool extends GradumTool {
    public rand = 0;

    @behavior() click(_e: any, _target: any): void { this.rand++; }
}

class MinimalTool extends GradumTool {}

describe("GradumTool", () => {
    //Behaviors live on the manager against a tool name, and the same function is only ever registered once
    //under it — so a tool an earlier test built would otherwise keep answering for "brush" here.
    beforeEach(() => gradum().clearToolBehaviors());

    it("is a subclass of GradumOperator", () => {
        const element = div({parent: document.body});
        const tool = Object.assign(new MinimalTool(), {element});
        expect(tool).toBeInstanceOf(GradumOperator);
    });

    it("constructor assigns view, model, emitter, toolName, and no element", () => {
        const element = div({parent: document.body});
        const model = new GradumModel({data: {}});
        const emitter = new GradumEmitter(model);
        const view = Object.assign(new GradumView({model, emitter} as any), {element});

        const tool = new MinimalTool({view, model, emitter, toolName: "brush"} as any);

        expect(tool.element).toBeUndefined();
        expect(tool.view).toBe(view);
        expect(tool.model).toBe(model);
        expect(tool.emitter).toBe(emitter);
        expect(tool.toolName).toBe("brush");
    });

    it("toolName defaults to undefined when not provided", () => {
        const element = div({parent: document.body});
        const tool = Object.assign(new MinimalTool({} as any), {element});
        expect(tool.toolName).toBeUndefined();
    });

    it("key property is set from properties", () => {
        const element = div({parent: document.body});
        const tool = Object.assign(new MinimalTool({key: "b"} as any), {element});
        expect(tool.key).toBe("b");
    });

    it("initialize() does not throw when toolName is undefined", () => {
        const element = {};
        const tool = Object.assign(new MinimalTool({} as any), {element});
        expect(() => tool.initialize()).not.toThrow();
    });

    it("initialize() does not throw when toolName is set", () => {
        const element = div({parent: document.body});
        const model = new GradumModel({data: {}});
        const emitter = new GradumEmitter(model);
        const view = Object.assign(new GradumView({model, emitter} as any), {element});

        const tool = Object.assign(new DemoTool({view, model, emitter, toolName: "brush"} as any), {element});
        expect(() => tool.initialize()).not.toThrow();
    });

    it("@behavior decorator wires click events after initialize() with a toolName", () => {
        const element = div({parent: document.body});
        const model = new GradumModel({data: {}});
        const emitter = new GradumEmitter(model);
        const view = Object.assign(new GradumView({model, emitter} as any), {element});

        const tool = Object.assign(new DemoTool({view, model, emitter, toolName: "brush"} as any), {element});
        tool.initialize();

        expect(tool.rand).toBe(0);
        $(div()).executeAction("gradum-click", "brush", new Event("gradum-click"));
        expect(tool.rand).toBe(1);
    });

    it("keyName can be assigned explicitly", () => {
        const tool = Object.assign(new MinimalTool({} as any), {element: {}});
        tool.keyName = "myTool";
        expect(tool.keyName).toBe("myTool");
    });
});