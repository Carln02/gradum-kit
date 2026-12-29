import {describe, expect, it} from "vitest";
import {GradumElement} from "../../gradumElement/gradumElement";
import {GradumView} from "../view/view";
import {GradumInteractor} from "../interactor/interactor";
import {GradumOperator} from "../operator/operator";
import {define} from "../../decorators/define/define";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import {listener} from "../../decorators/listener/listener";

const calls: string[] = [];

class PressInteractor extends GradumInteractor<Node> {
    public pressed = 0;

    protected setupUIElements() {
        super.setupUIElements();
        calls.push("interactor elements");
    }

    public initialize() {
        super.initialize();
        calls.push("interactor initialize");
    }

    @listener({type: "test-press"}) protected press() {
        this.pressed++;
    }
}

class BadgeOperator extends GradumOperator<Node> {
    public badge: HTMLElement;

    protected setupUIElements() {
        super.setupUIElements();
        this.badge = document.createElement("span");
    }

    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild(this.badge);
    }
}

//Adds what its element should carry, as a view wiring up its element does.
class WiringView extends GradumView {
    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addOperator(BadgeOperator);
    }

    protected setupUIListeners() {
        super.setupUIListeners();
        gradum(this).addInteractor(PressInteractor);
    }
}

class Wired extends GradumElement {
    public static defaultProperties: any = {view: WiringView};
}

define(Wired, "test-wired-during-pass");

describe("a piece added while its element initializes", () => {
    it("is initialized in the same pass, every phase, once", () => {
        calls.length = 0;
        const element = Wired.create({parent: document.body}) as Wired;
        const interactor = gradum(element).getInteractor("press") as PressInteractor;
        expect(calls).toEqual(["interactor elements", "interactor initialize"]);

        element.dispatchEvent(new Event("test-press"));
        expect(interactor.pressed).toBe(1);

        const operator = gradum(element).getOperator("badge") as BadgeOperator;
        expect(operator.badge.parentNode).toBe(element);
        element.remove();
    });

    it("works the same when the view is set after the element initialized", () => {
        calls.length = 0;
        const element = Wired.create({parent: document.body, view: GradumView}) as Wired;
        element.view = WiringView as any;
        expect(calls).toEqual(["interactor elements", "interactor initialize"]);
        element.dispatchEvent(new Event("test-press"));
        expect((gradum(element).getInteractor("press") as PressInteractor).pressed).toBe(1);
        element.remove();
    });
});
