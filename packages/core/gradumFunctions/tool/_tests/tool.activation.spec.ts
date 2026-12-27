import {describe, it, expect, vi} from "vitest";
import {$} from "../../gradumFunctions";
import {div} from "../../../elementCreation/basicElements";
import {GradumEventManager} from "../../../eventHandling/gradumEventManager/gradumEventManager";
import {ClickMode} from "../../../eventHandling/gradumEventManager/gradumEventManager.types";

describe("Tool: activation", () => {
    it("default activation wires a generic listener that calls manager.setTool(toolName)", () => {
        const host = div({id: "act-1"});
        const setToolSpy = vi.spyOn(GradumEventManager.instance, "setTool");

        $(host).makeTool("brush", {activationEvent: "click"});
        $(host).executeAction("click", undefined as any, new Event("click"));

        expect(setToolSpy).toHaveBeenCalledWith(host, expect.anything());
    });

    it("custom activation via options.activateOn is invoked immediately with (selector, manager)", () => {
        const host = div({id: "act-2"});

        const activate = vi.fn();
        $(host).makeTool("brush", {customActivation: activate});

        expect(activate).toHaveBeenCalledTimes(1);
        const [selArg, mgrArg] = activate.mock.calls[0];

        expect(selArg).toHaveProperty("element", host);
        expect(mgrArg).toBe(GradumEventManager.instance);
    });

    describe("of an embedded tool", () => {
        const click = (el: Node, manager: GradumEventManager) =>
            $(el).executeAction("click", undefined as any, new Event("click"), undefined, undefined, manager);

        it("does not happen on click, which goes on to the element's other listeners", () => {
            const manager = GradumEventManager.create();
            const handle = div();
            const listener = vi.fn();
            $(handle).makeTool("brush", {activationEvent: "click", manager});
            $(handle).on("click", listener, undefined, manager);
            $(handle).embedTool(div(), manager);

            click(handle, manager);
            expect(manager.getCurrentTool(ClickMode.left)).toBeUndefined();
            expect(listener).toHaveBeenCalledTimes(1);
        });

        it("leaves the tool in hand, and other elements carrying the same tool, as they were", () => {
            const manager = GradumEventManager.create();
            const [handle, button, select] = [div(), div(), div()];
            $(handle).makeTool("brush", {activationEvent: "click", manager});
            $(button).makeTool("brush", {activationEvent: "click", manager});
            $(select).makeTool("select", {activationEvent: "click", manager});
            $(handle).embedTool(div(), manager);

            click(select, manager);
            click(handle, manager);
            expect(manager.getCurrentToolName(ClickMode.left)).toBe("select");
            click(button, manager);
            expect(manager.getCurrentTool(ClickMode.left)).toBe(button);
        });

        it("can still be set up with a custom activation", () => {
            const manager = GradumEventManager.create();
            const handle = div();
            $(handle).makeTool("brush", {manager, customActivation: () =>
                $(handle).on("click", () => manager.setTool(handle, ClickMode.left), undefined, manager)});
            $(handle).embedTool(div(), manager);

            click(handle, manager);
            expect(manager.getCurrentTool(ClickMode.left)).toBe(handle);
        });
    });
});
