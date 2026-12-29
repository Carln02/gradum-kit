import {describe, it, expect, vi, afterEach} from "vitest";
import {GradumElement} from "../../gradumElement/gradumElement";
import {GradumOperator} from "../operator/operator";
import {GradumInteractor} from "../interactor/interactor";
import {GradumTool} from "../tool/tool";
import {GradumConstrainer} from "../constrainer/constrainer";
import {GradumHandler} from "../handler/handler";
import {GradumModel} from "../model/model";
import {define} from "../../decorators/define/define";
import {gradum} from "../../gradumFunctions/gradumFunctions";

class Host extends GradumElement<any, any, GradumModel> {
    public static defaultProperties = {model: GradumModel};
}
define(Host, "test-add-replace-host");

class FirstOperator extends GradumOperator {public keyName = "shared";}
class SecondOperator extends GradumOperator {public keyName = "shared";}
class FirstInteractor extends GradumInteractor {
    public keyName = "shared";
}
class SecondInteractor extends GradumInteractor {public keyName = "shared";}
class FirstTool extends GradumTool {public keyName = "shared"; public toolName = "addReplaceFirst";}
class SecondTool extends GradumTool {public keyName = "shared"; public toolName = "addReplaceSecond";}
class FirstConstrainer extends GradumConstrainer {public keyName = "shared"; public constrainerName = "first";}
class SecondConstrainer extends GradumConstrainer {public keyName = "shared"; public constrainerName = "second";}
class FirstHandler extends GradumHandler {public keyName = "shared";}
class SecondHandler extends GradumHandler {public keyName = "shared";}

const roles = [
    {role: "Operator", First: FirstOperator, Second: SecondOperator},
    {role: "Interactor", First: FirstInteractor, Second: SecondInteractor},
    {role: "Tool", First: FirstTool, Second: SecondTool},
    {role: "Constrainer", First: FirstConstrainer, Second: SecondConstrainer},
    {role: "Handler", First: FirstHandler, Second: SecondHandler},
] as const;

const host = () => Host.create({parent: document.body}) as Host;
const silence = () => vi.spyOn(console, "warn").mockImplementation(() => {});
afterEach(() => vi.restoreAllMocks());

describe.each(roles)("adding and replacing a $role", ({role, First, Second}) => {
    const add = (el: object, piece: any): boolean => (gradum(el) as any)["add" + role](piece);
    const replace = (el: object, piece: any): boolean => (gradum(el) as any)["replace" + role](piece);
    const get = (el: object): any => (gradum(el) as any)["get" + role]("shared");

    it("says it added a piece to a free key", () => {
        const el = host();
        expect(add(el, First)).toBe(true);
        expect(get(el)).toBeInstanceOf(First);
    });

    it("keeps the piece there, quietly, when its class is added again", () => {
        const el = host();
        const warn = silence();
        add(el, First);
        const kept = get(el);

        expect(add(el, First)).toBe(true);
        expect(add(el, Object.assign(new (First as any)({}), {element: el}))).toBe(true);
        expect(get(el)).toBe(kept);
        expect(warn).not.toHaveBeenCalled();
    });

    it("refuses a piece of another class at a taken key, and says so", () => {
        const el = host();
        const warn = silence();
        add(el, First);

        expect(add(el, Second)).toBe(false);
        expect(get(el)).toBeInstanceOf(First);
        expect(warn).toHaveBeenCalledTimes(1);
    });

    it("replaces the piece at a key with one of another class", () => {
        const el = host();
        add(el, First);

        expect(replace(el, Second)).toBe(true);
        expect(get(el)).toBeInstanceOf(Second);
    });

    it("replaces with another instance of the same class", () => {
        const el = host();
        add(el, First);
        const previous = get(el);
        const next = role === "Handler" ? new (First as any)() : Object.assign(new (First as any)({}), {element: el});

        expect(replace(el, next)).toBe(true);
        expect(get(el)).toBe(next);
        expect(get(el)).not.toBe(previous);
    });

    it("adds when replacing at a free key", () => {
        const el = host();
        expect(replace(el, First)).toBe(true);
        expect(get(el)).toBeInstanceOf(First);
    });
});

describe("replacing a piece", () => {
    it("detaches the piece it replaces", () => {
        const el = host();
        gradum(el).addInteractor(FirstInteractor);
        const first = gradum(el).getInteractor("shared") as FirstInteractor;
        const detach = vi.spyOn(first, "detach");

        gradum(el).replaceInteractor(SecondInteractor);
        expect(detach).toHaveBeenCalledTimes(1);
    });

});
