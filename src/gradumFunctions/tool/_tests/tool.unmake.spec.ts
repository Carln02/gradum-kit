import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {gradum} from "../../gradumFunctions";
import {div} from "../../../elementCreation/basicElements";
import {GradumEventManager} from "../../../eventHandling/gradumEventManager/gradumEventManager";
import {ClickMode} from "../../../eventHandling/gradumEventManager/gradumEventManager.types";
import {GradumTool} from "../../../mvc/tool/tool";
import {behavior} from "../../../decorators/listener/listener";
import {Propagation} from "../../event/event.types";

describe("Tool: removing", () => {
    let manager: GradumEventManager;
    let ran: object[];
    let element: HTMLElement;

    class Pen extends GradumTool {
        public toolName = "unmake-pen";
        @behavior() public click() {
            ran.push(this.element);
            return Propagation.stopPropagation;
        }
    }
    class Eraser extends GradumTool {
        public toolName = "unmake-eraser";
    }

    const carrier = (tools: any) => div({parent: document.body, tools} as any) as HTMLElement;
    const click = (target: Node) => gradum(target).executeAction("gradum-click", undefined, new Event("click"));
    const use = () => gradum(div()).applyTool("unmake-pen", "gradum-click", new Event("click"));

    beforeEach(() => {
        manager = GradumEventManager.instance;
        ran = [];
        element = carrier(Pen);
    });
    afterEach(() => {
        document.body.replaceChildren();
        manager.setTool(undefined, ClickMode.left);
    });

    it("leaves room for another tool", () => {
        gradum(element).removeTool("pen");
        expect(gradum(element).isTool()).toBe(false);
        expect(manager.getToolsByName("unmake-pen")).not.toContain(element);

        gradum(element).addTool(Eraser);
        expect(gradum(element).getToolNames()).toEqual(["unmake-eraser"]);
        click(element);
        expect(manager.getCurrentToolName(ClickMode.left)).toBe("unmake-eraser");
    });

    it("can be added back", () => {
        const tool = gradum(element).tools[0] as Pen;
        gradum(element).removeTool(tool).addTool(tool);
        click(element);
        expect(manager.getCurrentTool(ClickMode.left)).toBe(element);
        use();
        expect(ran).toEqual([element]);
    });

    it("stops being the current tool, and no longer activates on click", () => {
        click(element);
        expect(gradum(element).selected).toBe(true);
        gradum(element).removeTool("pen");
        expect(manager.getCurrentTool(ClickMode.left)).toBeUndefined();
        expect(manager.getCurrentTool(ClickMode.none)).toBeUndefined();
        expect(gradum(element).selected).toBe(false);
        click(element);
        expect(manager.getCurrentTool(ClickMode.left)).toBeUndefined();
    });

    it("keeps working for the other elements that carry it", () => {
        const other = carrier(Pen);
        const before = gradum(element).tools[0];
        use();
        expect(ran).toHaveLength(1);
        gradum(element).removeTool(before as GradumTool);
        use();
        expect(ran).toHaveLength(2);
        expect(ran[1]).not.toBe(element);
        click(other);
        expect(manager.getCurrentTool(ClickMode.left)).toBe(other);
    });

    it("undoes makeTool, leaving the element's other tools and callbacks alone", () => {
        const [onActivate, own] = [vi.fn(), vi.fn()];
        const node = div({parent: document.body});
        gradum(node).makeTool("unmake-a", {onActivate, key: "a", customActivation: () => {}}).makeTool("unmake-b");
        gradum(node).onToolActivate("unmake-a").add(own);
        gradum(node).unmakeTool("unmake-a");
        expect(gradum(node).getToolNames()).toEqual(["unmake-b"]);
        expect(manager.setToolByKey("a")).toBe(false);
        gradum(node).makeTool("unmake-a").unmakeTool("unmake-b");
        click(node);
        expect(onActivate).not.toHaveBeenCalled();
        expect(own).toHaveBeenCalledTimes(1);
    });
});
