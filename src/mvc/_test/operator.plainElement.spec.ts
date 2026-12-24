import {describe, it, expect} from "vitest";
import {GradumOperator} from "../operator/operator";
import {GradumElement} from "../../gradumElement/gradumElement";
import {define} from "../../decorators/define/define";
import {effect, signal} from "../../decorators/reactivity/reactivity";
import {div} from "../../elementCreation/basicElements";
import {gradum} from "../../gradumFunctions/gradumFunctions";

const tick = () => new Promise(resolve => queueMicrotask(resolve as () => void));

class BadgeOperator extends GradumOperator<Element> {
    public static setups = 0;
    @signal public label: string = "pusher";
    protected badge: HTMLElement;

    protected setupUIElements() {
        super.setupUIElements();
        BadgeOperator.setups++;
        this.badge = div({classes: "badge"});
    }

    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild(this.badge);
    }

    @effect protected updateBadge() {
        this.badge.textContent = this.label;
    }
}

class Card extends GradumElement {}
define(Card, "test-plain-element-card");

const badgesIn = (element: Element) => element.querySelectorAll(".badge").length;

describe("a piece added to a plain element", () => {
    it("is initialized as it is added: UI, listeners and effects", async () => {
        const plain = document.body.appendChild(document.createElement("div"));
        expect(gradum(plain).addOperator(BadgeOperator)).toBe(true);
        expect(badgesIn(plain)).toBe(1);

        const operator = gradum(plain).getOperator("badge") as BadgeOperator;
        operator.label = "spacer";
        await tick();
        expect(plain.querySelector(".badge").textContent).toBe("spacer");
    });

    it("is initialized once when given at creation", () => {
        const before = BadgeOperator.setups;
        const plain = div({parent: document.body, operators: BadgeOperator});
        expect(badgesIn(plain)).toBe(1);
        expect(BadgeOperator.setups - before).toBe(1);
    });

    it("is not initialized again when more pieces are given later", () => {
        const plain = document.body.appendChild(document.createElement("div"));
        gradum(plain).addOperator(BadgeOperator);
        const before = BadgeOperator.setups;
        gradum(plain).setProperties({operators: class OtherOperator extends GradumOperator {}});
        expect(badgesIn(plain)).toBe(1);
        expect(BadgeOperator.setups).toBe(before);
    });

    it("still waits for a Gradum element's own initialization", () => {
        const card = new Card();
        gradum(card).addOperator(BadgeOperator);
        expect(badgesIn(card)).toBe(0);
        card.initialize();
        expect(badgesIn(card)).toBe(1);
    });
});
