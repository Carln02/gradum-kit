import {afterEach, describe, expect, it} from "vitest";
import {$} from "../../gradumFunctions";
import {div} from "../../../elementCreation/basicElements";
import {GradumEventManager} from "../../../eventHandling/gradumEventManager/gradumEventManager";
import {ClickMode} from "../../../eventHandling/gradumEventManager/gradumEventManager.types";
import {GradumTool} from "../../../mvc/tool/tool";
import {behavior} from "../../../decorators/listener/listener";
import {Propagation} from "../../event/event.types";

class PokeTool extends GradumTool {
    public toolName = "standalone-poke";
    public poked: Node[] = [];

    @behavior() public click(e: Event, el: Node) {
        this.poked.push(el);
        return Propagation.stopPropagation;
    }
}

const click = (target: Node) => $(target).executeAction("gradum-click", undefined, new Event("click"));
const manager = GradumEventManager.instance;
afterEach(() => manager.setTool(undefined, ClickMode.left));

describe("a tool that belongs to no component", () => {
    it("can be activated, and acts on what is clicked", () => {
        const tool = (PokeTool.create() as PokeTool).activate();
        expect(tool.active).toBe(true);
        expect(manager.getCurrentToolName(ClickMode.left)).toBe("standalone-poke");

        const target = div({parent: document.body});
        click(target);
        expect(tool.poked).toEqual([target]);
    });

    it("is carried by an element kept off the page, given once", () => {
        const tool = (PokeTool.create() as PokeTool).activate();
        const carrier = tool.element;
        expect(carrier).toBeInstanceOf(Element);
        expect((carrier as Node).isConnected).toBe(false);
        tool.deactivate().activate();
        expect(tool.element).toBe(carrier);
    });

    it("can be put down", () => {
        const tool = (PokeTool.create() as PokeTool).activate();
        tool.deactivate();
        expect(tool.active).toBe(false);
        expect(manager.getCurrentTool(ClickMode.left)).toBeUndefined();
        click(div({parent: document.body}));
        expect(tool.poked).toEqual([]);
    });

    it("gives way to a tool picked from a button, and puts down only its own", () => {
        const tool = (PokeTool.create() as PokeTool).activate();
        const button = div({parent: document.body});
        $(button).makeTool("other");
        manager.setTool(button, ClickMode.left);
        expect(tool.active).toBe(false);

        tool.deactivate();
        expect(manager.getCurrentTool(ClickMode.left)).toBe(button);
    });

    it("activates on a component it belongs to through that component", () => {
        const host = div({parent: document.body});
        const tool = PokeTool.create() as PokeTool;
        $(host).addTool(tool);
        tool.activate();
        expect(tool.element).toBe(host);
        expect(manager.getCurrentTool(ClickMode.left)).toBe(host);
    });

    it("can be made without a class, on an element of its own", () => {
        const poked: Node[] = [];
        const brush = $().makeTool("standalone-brush");
        brush.addToolBehavior("gradum-click", (e: Event, el: Node) => {
            poked.push(el);
            return Propagation.stopPropagation;
        });
        manager.setTool(brush.element, ClickMode.left);
        expect((brush.element as Node).isConnected).toBe(false);

        const target = div({parent: document.body});
        click(target);
        expect(poked).toEqual([target]);
    });
});
