import {afterEach, expect, it} from "vitest";
import {ClickMode, div, gradum, GradumEventManager, GradumEventName, MetadataKey} from "@gradum-kit/core";
import {SelectTool} from "../select.tool";

const manager = GradumEventManager.instance;
afterEach(() => {
    manager.contextManager.clear();
    manager.setTool(undefined, ClickMode.left);
    document.body.replaceChildren();
});

it("selects what is pressed, activated with nothing on the page carrying it", () => {
    const tool = (SelectTool.create() as SelectTool).activate();
    const object = div({parent: document.body});
    gradum(object).metadata.set(true, MetadataKey.modifiable);

    gradum(object).executeAction(GradumEventName.clickStart, undefined, {target: object, keys: []} as any);
    expect(manager.contextManager.has(object)).toBe(true);
    expect((tool.element as Node).isConnected).toBe(false);
});
