import {afterEach, describe, expect, it, vi} from "vitest";
import {GradumElement} from "../../gradumElement/gradumElement";
import {GradumOperator} from "../operator/operator";
import {GradumInteractor} from "../interactor/interactor";
import {GradumTool} from "../tool/tool";
import {GradumConstrainer} from "../constrainer/constrainer";
import {GradumHandler} from "../handler/handler";
import {GradumModel} from "../model/model";
import {define} from "../../decorators/define/define";
import {listener} from "../../decorators/listener/listener";
import {toolSignal} from "../../decorators/toolSignal/toolSignal";
import {effect} from "../../decorators/reactivity/reactivity";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import {div} from "../../elementCreation/basicElements";

class LabelOperator extends GradumOperator<any> {
    public label: string = "default";
    public phases: string[] = [];
    protected setupUIElements() {super.setupUIElements(); this.phases.push("elements");}
    protected setupUILayout() {super.setupUILayout(); this.phases.push("layout");}
    protected setupUIListeners() {super.setupUIListeners(); this.phases.push("listeners");}
}

class PokeInteractor extends GradumInteractor<any> {
    public pokes: Node[] = [];
    @listener({type: "test-poke"}) protected poke(e: Event) {this.pokes.push(e.target as Node);}
}

class BrushTool extends GradumTool<any> {
    public toolName = "brush";
    public axis: string = "both";
    @toolSignal() public size: number = 1;
}

class RuleConstrainer extends GradumConstrainer<any> {
    public constrainerName = "rule";
}

class NotesHandler extends GradumHandler {
    public limit: number = 10;
    public runs = 0;
    @effect protected count() {this.model?.get("notes"); this.runs++;}
}

class Host extends GradumElement {}
define(Host, "piece-create-host");

class LabelledHost extends GradumElement {
    public static defaultProperties: any = {operators: LabelOperator.curry({label: "curried"})};
}
define(LabelledHost, "piece-create-labelled-host");

const poke = (node: Node) => node.dispatchEvent(new Event("test-poke"));

describe("creating a piece", () => {
    afterEach(() => vi.restoreAllMocks());

    it("builds it configured and inert: no element, no setup phases", () => {
        const operator = LabelOperator.create({label: "given"});
        expect(operator).toBeInstanceOf(LabelOperator);
        expect(operator.label).toBe("given");
        expect(operator.element).toBeUndefined();
        expect(operator.phases).toEqual([]);
    });

    it("attaches it through an element's properties, with its key from its class, and initializes it then", () => {
        const operator = LabelOperator.create({label: "given"});
        const host = Host.create({operators: operator} as any);
        expect(gradum(host).getOperator("label")).toBe(operator);
        expect(operator.element).toBe(host);
        expect(operator.phases).toEqual(["elements", "layout", "listeners"]);
        expect(operator.label).toBe("given");
    });

    it("attaches it through addInteractor, listening on the element", () => {
        const element = div({parent: document.body});
        const interactor = PokeInteractor.create();
        gradum(element).addInteractor(interactor);
        poke(element);
        expect(interactor.pokes).toEqual([element]);
    });

    it("leaves out an element or a model given to create, with a warning", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const operator = LabelOperator.create({element: div(), model: new GradumModel()} as any);
        expect(operator.element).toBeUndefined();
        expect(operator.model).toBeUndefined();
        expect(warn).toHaveBeenCalledTimes(2);
    });

    it("keeps an `active` given to a constrainer for when it is attached", () => {
        const element = div({parent: document.body});
        gradum(element).addConstrainer(RuleConstrainer.create({active: false}));
        expect(gradum(element).activeConstrainers).not.toContain("rule");
    });

    it("configures one carrier's tool, and warns for a tool signal, which belongs to every carrier", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const tool = BrushTool.create({axis: "horizontal"});
        expect(tool.axis).toBe("horizontal");
        expect(warn).not.toHaveBeenCalled();

        BrushTool.create({size: 4});
        expect(warn).toHaveBeenCalledTimes(1);
        expect(warn.mock.calls[0][0]).toContain(`BrushTool.create was given "size"`);
        expect(warn.mock.calls[0][0]).toContain("curry");
    });
});

describe("currying a piece", () => {
    it("gives each element its own instance, starting with the values, under the class's key", () => {
        const first = LabelledHost.create() as LabelledHost;
        const second = LabelledHost.create() as LabelledHost;
        const a = gradum(first).getOperator("label") as LabelOperator;
        const b = gradum(second).getOperator("label") as LabelOperator;
        expect(a).toBeInstanceOf(LabelOperator);
        expect(a).not.toBe(b);
        expect([a.label, b.label]).toEqual(["curried", "curried"]);
    });

    it("lets values given to create win over the curried ones", () => {
        const Curried = LabelOperator.curry({label: "curried"});
        expect(Curried.create({label: "given"}).label).toBe("given");
        expect(Curried.create().label).toBe("curried");
    });
});

describe("a piece is in one place at a time", () => {
    afterEach(() => vi.restoreAllMocks());

    it("is moved, with a warning, when attached to a second element", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const first = div({parent: document.body});
        const second = div({parent: document.body});
        const interactor = PokeInteractor.create();

        gradum(first).addInteractor(interactor);
        gradum(second).addInteractor(interactor);

        expect(warn).toHaveBeenCalledTimes(1);
        expect(warn.mock.calls[0][0]).toContain("PokeInteractor, already attached to another component");
        expect(gradum(first).getInteractor("poke")).toBeUndefined();
        expect(gradum(second).getInteractor("poke")).toBe(interactor);
        poke(first);
        poke(second);
        expect(interactor.pokes).toEqual([second]);
    });

    it("says nothing when attached again where it already is", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const element = div({parent: document.body});
        const operator = LabelOperator.create();
        gradum(element).addOperator(operator);
        gradum(element).addOperator(operator);
        expect(warn).not.toHaveBeenCalled();
    });
});

describe("a handler added to a model by hand", () => {
    it("is found under the key derived from its class, and given the model", () => {
        const model = GradumModel.create({initialize: true});
        const handler = NotesHandler.create({limit: 20});
        model.addHandler(handler);
        expect(model.getHandler("notes")).toBe(handler);
        expect(handler.model).toBe(model);
        expect(handler.limit).toBe(20);
    });

    it("is initialized as it is added to an initialized model", () => {
        const model = GradumModel.create({data: {notes: 1}, initialize: true});
        const handler = NotesHandler.create();
        model.addHandler(handler);
        expect(handler.initialized).toBe(true);
        expect(handler.runs).toBe(1);
    });

    it("is initialized with the model, when added before it initializes", () => {
        const model = GradumModel.create({data: {notes: 1}});
        const handler = NotesHandler.create();
        model.addHandler(handler);
        expect(handler.initialized).toBe(false);
        model.initialize();
        expect(handler.initialized).toBe(true);
        expect(handler.runs).toBe(1);
    });
});
