import {describe, it, expect, beforeEach} from "vitest";
import {GradumElement} from "../gradumElement";
import {define} from "../../decorators/define/define";
import {gradum} from "../../gradumFunctions/gradumFunctions";

//Counts what a component adds around `super.initialize()`, which the base class can't guard.
class CountingElement extends GradumElement {
    public label: string;
    public calls: number = 0;
    public labelWhenInitialized: string;

    public initialize() {
        this.calls++;
        super.initialize();
        this.labelWhenInitialized = this.label;
    }
}

define(CountingElement, "initialize-once-element");

describe("an element is initialized once", () => {
    beforeEach(() => document.body.replaceChildren());

    it("when created with a parent in the document", () => {
        const el = CountingElement.create({label: "a", parent: document.body} as any);
        expect(el.calls).toBe(1);
        expect(el.labelWhenInitialized).toBe("a");
    });

    it("when created on its own, then attached", () => {
        const el = CountingElement.create({label: "a"} as any);
        expect(el.calls).toBe(1);
        gradum(document.body).addChild(el);
        expect(el.calls).toBe(1);
    });

    it("when created with a parent that is attached later", () => {
        const parent = document.createElement("div");
        const el = CountingElement.create({parent} as any);
        document.body.appendChild(parent);
        expect(el.calls).toBe(1);
    });

    it("when written in markup", () => {
        document.body.innerHTML = "<initialize-once-element></initialize-once-element>";
        expect((document.body.firstElementChild as CountingElement).calls).toBe(1);
    });

    it("when given more properties later", () => {
        const el = CountingElement.create({label: "a", parent: document.body} as any);
        gradum(el).setProperties({label: "b"} as any);
        expect(el.label).toBe("b");
        expect(el.calls).toBe(1);
    });

    it("and not at all with `initialize: false`, until asked to", () => {
        const el = CountingElement.create({initialize: false} as any);
        expect(el.calls).toBe(0);
        gradum(el).setProperties({});
        expect(el.calls).toBe(1);
    });
});
