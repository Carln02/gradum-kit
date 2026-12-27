import {describe, it, expect} from "vitest";
import {GradumTool} from "../tool/tool";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import {div} from "../../elementCreation/basicElements";
import {behavior} from "../../decorators/listener/listener";
import {effect, signal} from "../../decorators/reactivity/reactivity";
import {GradumEventManager} from "../../eventHandling/gradumEventManager/gradumEventManager";
import {ClickMode} from "../../eventHandling/gradumEventManager/gradumEventManager.types";

class PaintTool extends GradumTool {
    public toolName = "paint";
    @signal public color: string = "black";
    public size: number = 1;

    @behavior() public click(_e: Event, target: any) {
        (target.strokes ??= []).push(`${this.color} ${this.size}`);
    }

    @effect protected updateBorder() {
        (this.element as HTMLElement).dataset.color = this.color;
    }
}

const use = (toolName: string) => {
    const target: any = div();
    gradum(target).applyTool(toolName, "gradum-click", new Event("gradum-click"));
    return target.strokes;
};

describe("GradumTool.curry", () => {
    it("assigns the given properties, and leaves the others and the original as they were", () => {
        const Green = PaintTool.curry({toolName: "green", color: "green"});
        const Blue = PaintTool.curry({toolName: "blue", color: "blue", size: 4});
        const [original, green, blue] = [div({tools: PaintTool}), div({tools: Green}), div({tools: Blue})];

        expect(use("paint")).toEqual(["black 1"]);
        expect(use("green")).toEqual(["green 1"]);
        expect(use("blue")).toEqual(["blue 4"]);
        expect([original, green, blue].map(el => el.dataset.color)).toEqual(["black", "green", "blue"]);
    });

    it("generates a different name for each variation when none is given", () => {
        const names = [PaintTool.curry({color: "red"}), PaintTool.curry({color: "pink"}), PaintTool.curry()]
            .map(tool => gradum(div({tools: tool})).getToolName());
        expect(new Set(names).size).toBe(3);
        names.forEach(name => expect(name).toMatch(/^paint-\d+$/));
        expect(use(names[0])).toEqual(["red 1"]);
        expect(use(names[1])).toEqual(["pink 1"]);
    });

    it("gives every instance of an unnamed variation the same name", () => {
        const Red = PaintTool.curry({color: "red"});
        expect(gradum(div({tools: Red})).getToolName()).toBe(gradum(div({tools: Red})).getToolName());
    });

    it("can be curried again", () => {
        const Green = PaintTool.curry({toolName: "green-a", color: "green"});
        div({tools: Green.curry({toolName: "green-b", size: 9})});
        expect(use("green-b")).toEqual(["green 9"]);
    });

    it("lets one element carry several variations", () => {
        const el = div({tools: [PaintTool.curry({toolName: "one"}), PaintTool.curry({toolName: "two"})]});
        expect(gradum(el).getToolNames()).toEqual(["one", "two"]);
        expect(gradum(el).getTool("two")).toBeInstanceOf(PaintTool);
    });

    it("is selected apart from the original", () => {
        const original = div({tools: PaintTool});
        const green = div({tools: PaintTool.curry({toolName: "green-c", color: "green"})});
        GradumEventManager.instance.setTool(green, ClickMode.left);
        expect(gradum(green).selected).toBe(true);
        expect(gradum(original).selected).toBeFalsy();
    });

    it("only accepts properties the tool has", () => {
        //@ts-expect-error Misspelled.
        PaintTool.curry({colour: "green"});
        //@ts-expect-error Wrong type.
        PaintTool.curry({size: "big"});
    });

    describe("and asking what a tool was curried from", () => {
        const toolOf = (el: Element) => gradum(el).tools[0] as GradumTool;

        it("names the closest original, and nothing for a tool that wasn't curried", () => {
            const First = PaintTool.curry({toolName: "of-a"});
            expect(toolOf(div({tools: PaintTool})).curryOf).toBeUndefined();
            expect(toolOf(div({tools: First})).curryOf).toBe("paint");
            expect(toolOf(div({tools: First.curry({toolName: "of-b"})})).curryOf).toBe("of-a");
        });

        it("is set whether or not ignoring is inherited", () => {
            const el = div({tools: PaintTool.curry({toolName: "of-c", inheritIgnore: false})});
            expect([toolOf(el).curryOf, gradum(el).toolIsCurryOf()]).toEqual(["paint", "paint"]);
        });

        it("can be asked of an element, for one of its tools", () => {
            const First = PaintTool.curry({toolName: "of-d"});
            const el = div({tools: [PaintTool, First, First.curry({toolName: "of-e"})]});
            expect(["paint", "of-d", "of-e"].map(name => gradum(el).toolIsCurryOf(name)))
                .toEqual([undefined, "paint", "of-d"]);
            expect(gradum(el).toolIsCurryOf()).toBeUndefined();
        });

        it("gives nothing for a tool the element doesn't have", () => {
            div({tools: PaintTool.curry({toolName: "of-f"})});
            expect(gradum(div({tools: PaintTool})).toolIsCurryOf("of-f")).toBeUndefined();
            expect(gradum(div()).toolIsCurryOf()).toBeUndefined();
        });
    });

    describe("and ignoring the original", () => {
        const ignores = (ignored: string, toolName: string, type?: string) =>
            gradum(div()).ignoreTool(ignored, type).isToolIgnored(toolName, "gradum-click");

        it("covers the variation, but not the other way around", () => {
            div({tools: PaintTool.curry({toolName: "ignore-a"})});
            expect(ignores("paint", "ignore-a")).toBe(true);
            expect(ignores("ignore-a", "ignore-a")).toBe(true);
            expect(ignores("ignore-a", "paint")).toBe(false);
        });

        it("covers only the event type that is ignored", () => {
            div({tools: PaintTool.curry({toolName: "ignore-b"})});
            expect(ignores("paint", "ignore-b", "gradum-click")).toBe(true);
            expect(ignores("paint", "ignore-b", "gradum-drag")).toBe(false);
        });

        it("does not cover a variation that opts out", () => {
            div({tools: PaintTool.curry({toolName: "ignore-c", inheritIgnore: false})});
            expect(ignores("paint", "ignore-c")).toBe(false);
            expect(ignores("ignore-c", "ignore-c")).toBe(true);
        });

        it("covers a variation of a variation, up to one that opts out", () => {
            const First = PaintTool.curry({toolName: "ignore-d"});
            div({tools: First.curry({toolName: "ignore-e"})});
            expect(ignores("paint", "ignore-e")).toBe(true);
            expect(ignores("ignore-d", "ignore-e")).toBe(true);

            const Apart = PaintTool.curry({toolName: "ignore-f", inheritIgnore: false});
            div({tools: Apart.curry({toolName: "ignore-g"})});
            expect(ignores("paint", "ignore-g")).toBe(false);
            expect(ignores("ignore-f", "ignore-g")).toBe(true);
        });

        it("applies when the variation is used", () => {
            div({tools: [PaintTool.curry({toolName: "ignore-h"}),
                PaintTool.curry({toolName: "ignore-i", inheritIgnore: false})]});
            const target: any = div();
            gradum(target).ignoreTool("paint");
            gradum(target).executeAction("gradum-click", "ignore-h", new Event("gradum-click"));
            expect(target.strokes).toBeUndefined();
            gradum(target).executeAction("gradum-click", "ignore-i", new Event("gradum-click"));
            expect(target.strokes).toEqual(["black 1"]);
        });
    });
});
