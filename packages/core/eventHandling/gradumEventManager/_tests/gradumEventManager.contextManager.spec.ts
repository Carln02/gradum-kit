import {describe, expect, it} from "vitest";
import {GradumEventManager} from "../gradumEventManager";
import {GradumContextManager} from "../../contextManager/contextManager";

describe("GradumEventManager.contextManager", () => {
    //First on purpose: nothing has created an event manager yet.
    it("is the default context manager, even when a standalone one came first", () => {
        const standalone = new GradumContextManager();
        expect(GradumContextManager.instance).not.toBe(standalone);
        expect(GradumContextManager.instance).toBe(GradumEventManager.instance.contextManager);
    });

    it("is created with each event manager, and not shared", () => {
        const before = GradumContextManager.allManagers.length;
        const manager = GradumEventManager.create() as GradumEventManager;
        expect(GradumContextManager.allManagers).toHaveLength(before + 1);
        expect(GradumContextManager.allManagers).toContain(manager.contextManager);
        expect(manager.contextManager).not.toBe(GradumContextManager.instance);
    });

    it("can be given at creation, without creating another", () => {
        const context = new GradumContextManager();
        const before = GradumContextManager.allManagers.length;
        const manager = GradumEventManager.create({contextManager: context}) as GradumEventManager;
        expect(manager.contextManager).toBe(context);
        expect(GradumContextManager.allManagers).toHaveLength(before);
    });

    it("can be replaced at any point, which the default follows", () => {
        const previous = GradumEventManager.instance.contextManager;
        const context = new GradumContextManager();
        GradumEventManager.instance.contextManager = context;
        expect(GradumContextManager.instance).toBe(context);
        GradumEventManager.instance.contextManager = previous;
    });
});
