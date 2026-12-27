import {describe, expect, it, vi} from "vitest";
import {gradum} from "../../gradumFunctions";
import {GradumEventManager} from "../../../eventHandling/gradumEventManager/gradumEventManager";

describe("originalTarget", () => {
    const setup = (toolName: string) => {
        const [tool, a, b] = [0, 1, 2].map(() => document.body.appendChild(document.createElement("div")));
        const behavior = vi.fn();
        gradum(tool).makeTool(toolName).addToolBehavior("click", behavior, toolName);
        return {tool, a, b, behavior};
    };

    it("is the target itself by default", () => {
        const {a, behavior} = setup("original-default");
        gradum(a).executeAction("click", "original-default", new Event("click"));
        expect(behavior.mock.calls[0][1]).toBe(a);
        expect(behavior.mock.calls[0][2].originalTarget).toBe(a);
    });

    it("is the one given when the action is repeated on another object", () => {
        const {a, b, behavior} = setup("original-given");
        gradum(b).executeAction("click", "original-given", new Event("click"), undefined, a, GradumEventManager.instance);
        expect(behavior.mock.calls[0][1]).toBe(b);
        expect(behavior.mock.calls[0][2].originalTarget).toBe(a);
    });

    it("is the embedded target when a tool is used through a handle", () => {
        const {tool, a, behavior} = setup("original-embedded");
        gradum(tool).embedTool(a);
        gradum(tool).executeAction("click", undefined, new Event("click"));
        expect(behavior.mock.calls[0][2].originalTarget).toBe(a);
    });
});
