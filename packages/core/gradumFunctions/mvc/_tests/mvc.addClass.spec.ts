import {describe, it, expect} from "vitest";
import {gradum} from "../../gradumFunctions";
import {GradumElement} from "../../../gradumElement/gradumElement";
import {GradumModel} from "../../../mvc/model/model";
import {GradumOperator} from "../../../mvc/operator/operator";
import {GradumHandler} from "../../../mvc/handler/handler";
import {GradumInteractor} from "../../../mvc/interactor/interactor";
import {GradumTool} from "../../../mvc/tool/tool";
import {GradumConstrainer} from "../../../mvc/constrainer/constrainer";
import {define} from "../../../decorators/define/define";
import {div} from "../../../elementCreation/basicElements";

class AddHost extends GradumElement<any, any, GradumModel> {
    public static defaultProperties = {model: GradumModel};
}
define(AddHost, "test-add-class-host");

class TagOperator extends GradumOperator<Node> {
    protected tag: HTMLElement;
    protected setupUIElements() {super.setupUIElements(); this.tag = div({classes: "tag"});}
    protected setupUILayout() {super.setupUILayout(); gradum(this).addChild(this.tag);}
}
class TagHandler extends GradumHandler {}
class TagInteractor extends GradumInteractor {}
class TagTool extends GradumTool {public toolName = "tag";}
class TagConstrainer extends GradumConstrainer {public constrainerName = "tag";}

describe("the add methods accept a class", () => {
    it("creates, links and initializes an operator, which can then be removed", () => {
        const host = AddHost.create({parent: document.body}) as any;
        gradum(host).addOperator(TagOperator);
        const operator = gradum(host).getOperator("tag");
        expect(operator).toBeInstanceOf(TagOperator);
        expect([operator.element, operator.model]).toEqual([host, host.model]);
        expect(host.querySelector(".tag")).not.toBeNull();
        gradum(host).removeOperator("tag");
        expect(host.querySelector(".tag")).toBeNull();
    });

    it("still accepts an instance", () => {
        const host = AddHost.create() as any;
        const operator = Object.assign(new TagOperator(), {element: host});
        gradum(host).addOperator(operator);
        expect(gradum(host).getOperator("tag")).toBe(operator);
    });

    it("works for every other role", () => {
        const host = AddHost.create() as any;
        gradum(host).addHandler(TagHandler);
        gradum(host).addInteractor(TagInteractor);
        gradum(host).addTool(TagTool);
        gradum(host).addConstrainer(TagConstrainer);
        expect(gradum(host).getHandler("tag")).toBeInstanceOf(TagHandler);
        expect(gradum(host).getHandler("tag").model).toBe(host.model);
        expect(gradum(host).getInteractor("tag")).toBeInstanceOf(TagInteractor);
        expect(gradum(host).getTool("tag")).toBeInstanceOf(TagTool);
        expect(gradum(host).getConstrainer("tag")).toBeInstanceOf(TagConstrainer);
    });

    it("initializes a piece added to an element created without any", () => {
        class BareHost extends GradumElement {}
        define(BareHost, "test-add-class-bare-host");
        const host = BareHost.create({parent: document.body}) as any;
        gradum(host).addOperator(TagOperator);
        gradum(host).addTool(TagTool);
        expect(host.querySelector(".tag")).not.toBeNull();
        expect(gradum(host).isTool()).toBe(true);
    });

    it("ignores a missing piece", () => {
        const host = AddHost.create() as any;
        expect(() => gradum(host).addOperator(undefined)).not.toThrow();
        expect(gradum(host).operators).toEqual([]);
    });
});
