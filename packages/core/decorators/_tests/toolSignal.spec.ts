import {describe, it, expect} from "vitest";
import {GradumTool} from "../../mvc/tool/tool";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import {div} from "../../elementCreation/basicElements";
import {effect, signal} from "../reactivity/reactivity";
import {toolSignal} from "../toolSignal/toolSignal";
import {define} from "../define/define";
import {GradumElement} from "../../gradumElement/gradumElement";
import {GradumOperator} from "../../mvc/operator/operator";
import {auto} from "../auto/auto";
import {behavior} from "../listener/listener";
import {GradumEventManager} from "../../eventHandling/gradumEventManager/gradumEventManager";

const tick = () => new Promise(resolve => setTimeout(resolve, 10));

class PaintTool extends GradumTool {
    @toolSignal() public color: string = "black"; //Before the name on purpose: the order should not matter
    public toolName = "signal-paint";
    @signal public size: number = 1;
    public colorWhenBuilt: string;
    public runs: number = 0;

    @behavior() public click(_e: Event, target: any) {target.color = this.color}

    protected setupUIElements() {
        super.setupUIElements();
        this.colorWhenBuilt = this.color;
    }

    @effect protected updateBorder() {
        this.runs++;
        (this.element as HTMLElement).dataset.color = this.color;
    }
}

//Every test uses its own tool name, as the values outlive the elements.
const make = (Tool: any, properties: object = {}) => {
    const element = div({tools: Tool, ...properties});
    const name = gradum(element).getToolName();
    return {element, tool: (gradum(element).getTool(name) ?? gradum(element).getTool("paint")) as PaintTool, shown: () => element.dataset.color};
};
const paint = (toolName: string) => {
    const target: any = div();
    gradum(target).applyTool(toolName, "gradum-click", new Event("gradum-click"));
    return target.color;
};

describe("@toolSignal", () => {
    it("is shared by every instance of a tool, effects and behaviors included", async () => {
        const Tool = PaintTool.curry({toolName: "shared"});
        const [a, b] = [make(Tool), make(Tool)];
        b.tool.color = "red";
        await tick();
        expect([a.tool.color, b.tool.color]).toEqual(["red", "red"]);
        expect([a.shown(), b.shown()]).toEqual(["red", "red"]);
        expect(paint("shared")).toBe("red");

        a.tool.color = "pink";
        await tick();
        expect([a.shown(), b.shown()]).toEqual(["pink", "pink"]);
        expect(b.tool.runs).toBe(3);
    });

    it("leaves other signals to each instance", () => {
        const Tool = PaintTool.curry({toolName: "own-size"});
        const [a, b] = [make(Tool), make(Tool)];
        a.tool.size = 5;
        expect(b.tool.size).toBe(1);
    });

    it("gives a later instance the current value, from the moment it builds its UI", () => {
        const Tool = PaintTool.curry({toolName: "later", color: "green"});
        const a = make(Tool);
        a.tool.color = "red";
        const b = make(Tool);
        expect(a.tool.color).toBe("red");
        expect(b.tool.color).toBe("red");
        expect(b.tool.colorWhenBuilt).toBe("red");
        expect(b.shown()).toBe("red");
    });

    it("is separate for the original tool and each of its variations", async () => {
        const original = make(PaintTool);
        const green = make(PaintTool.curry({toolName: "green", color: "green"}));
        const unnamed = make(PaintTool.curry({color: "blue"}));
        expect([original, green, unnamed].map(({tool}) => tool.color)).toEqual(["black", "green", "blue"]);
        original.tool.color = "red";
        await tick();
        expect([original, green, unnamed].map(({shown}) => shown())).toEqual(["red", "green", "blue"]);
        expect(paint("green")).toBe("green");
    });

    it("is separate for each event manager", () => {
        const manager = GradumEventManager.create();
        const [elementA, elementB] = [div(), div()];
        const a = Object.assign(new PaintTool({manager} as any), {element: elementA});
        const b = Object.assign(new PaintTool({manager: GradumEventManager.create()} as any), {element: elementB});
        a.initialize();
        b.initialize();
        a.color = "red";
        expect(b.color).toBe("black");
    });

    it("rewires an effect that read an instance before it was initialized", async () => {
        const Tool = PaintTool.curry({toolName: "early"});
        const a = make(Tool);
        a.tool.color = "red";
        const early = Object.assign(new Tool({} as any), {element: div()});
        const seen: string[] = [];
        const stop = effect(() => {seen.push(early.color)});
        early.initialize();
        await tick();
        a.tool.color = "pink";
        await tick();
        expect(seen).toEqual(["black", "red", "pink"]);
        (stop as any)?.();
    });

    it("works on accessors, and with @auto", async () => {
        class AccessorTool extends GradumTool {
            public toolName = "accessors";
            @toolSignal() public accessor width: number = 2;
            @toolSignal() @auto({defaultValue: 1, preprocessValue: (v: number) => Math.min(v, 10)})
            public set opacity(value: number) {}
            public get opacity(): number {return}
        }
        const [a, b] = [div({tools: AccessorTool}), div({tools: AccessorTool})]
            .map(el => gradum(el).getTool("accessor") as AccessorTool);
        expect([a.width, b.width, a.opacity, b.opacity]).toEqual([2, 2, 1, 1]);
        a.width = 7;
        b.opacity = 50;
        expect([a.width, b.width, a.opacity, b.opacity]).toEqual([7, 7, 10, 10]);
    });
});

class Preview extends GradumElement {
    @toolSignal("outside-paint") public color: string;
    @effect protected show() {this.dataset.color = this.color ?? "none"}
}

define(Preview, "tool-signal-preview");

class Follower extends GradumElement {
    @toolSignal() public color: string;
    public seen: string[] = [];
    @effect protected show() {this.seen.push(this.color)}
}

define(Follower, "tool-signal-follower");

class FollowerOperator extends GradumOperator {
    @toolSignal() public color: string;
}

describe("@toolSignal outside of a tool", () => {
    it("follows the tool it names, made before or after it, and can change its value", async () => {
        const before = Preview.create() as Preview;
        expect(before.dataset.color).toBe("none");

        const bucket = make(PaintTool.curry({toolName: "outside-paint", color: "green"}));
        const after = Preview.create() as Preview;
        await tick();
        expect([before, after].map(el => el.dataset.color)).toEqual(["green", "green"]);

        bucket.tool.color = "red";
        await tick();
        expect([before, after].map(el => el.dataset.color)).toEqual(["red", "red"]);

        after.color = "pink";
        await tick();
        expect(bucket.shown()).toBe("pink");
        expect(before.dataset.color).toBe("pink");
        expect(paint("outside-paint")).toBe("pink");
    });

    it("follows the first tool of its element by default, from the first read", async () => {
        const First = PaintTool.curry({toolName: "first", color: "green"});
        const Second = PaintTool.curry({toolName: "second", color: "blue"});
        const el = Follower.create({tools: [First, Second], operators: FollowerOperator} as any) as Follower;
        const operator = gradum(el).getOperator("follower") as any ?? gradum(el).operators[0];
        expect(el.color).toBe("green");
        expect(operator.color).toBe("green");
        expect(el.seen).toEqual(["green"]);

        make(First).tool.color = "red";
        await tick();
        expect(el.seen).toEqual(["green", "red"]);
        expect(operator.color).toBe("red");
    });

    it("keeps its own value until its element has a tool, then takes on the tool's", async () => {
        const el = Follower.create() as Follower;
        const other = Follower.create() as Follower;
        el.color = "yellow";
        expect(other.color).toBeUndefined();

        const Tool = PaintTool.curry({toolName: "late-tool", color: "green"});
        make(Tool);
        gradum(el).addTool(Tool as any);
        await tick();
        expect(el.color).toBe("green");
        expect(el.seen.at(-1)).toBe("green");
        expect(other.color).toBeUndefined();
    });

    it("also finds a tool made without a class", () => {
        const el = Follower.create() as Follower;
        gradum(el).makeTool("classless");
        make(PaintTool.curry({toolName: "classless", color: "green"}));
        expect(el.color).toBe("green");
    });
});

describe("GradumTool.toolSignals", () => {
    it("gives the current values, which curry() can keep", () => {
        const Tool = PaintTool.curry({toolName: "snapshot"});
        const live = make(Tool);
        live.tool.color = "red";
        expect(live.tool.toolSignals).toEqual({color: "red"});

        const kept = make(Tool.curry({toolName: "kept", ...live.tool.toolSignals}));
        live.tool.color = "blue";
        expect(kept.tool.color).toBe("red");
        expect(paint("kept")).toBe("red");
    });
});
