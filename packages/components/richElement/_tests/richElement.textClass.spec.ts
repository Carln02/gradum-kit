import {describe, expect, it} from "vitest";
import {element} from "@gradum-kit/core";
import {GradumButton} from "../../button/button";
import {GradumInput} from "../../input/input";
import {GradumRichElement} from "../richElement";

const text = (host: Element) => host.querySelectorAll(":scope > .gradum-rich-element-text");

describe("a rich element's text element carries a class", () => {
    it("when built from text", () => {
        const button = GradumButton.create({text: "New project", icon: "plus"} as any) as GradumButton;
        expect(text(button)).toHaveLength(1);
        expect(text(button)[0]).toBe(button.element);
        expect(button.leftIcon?.classList.contains(GradumRichElement.textClass) ?? false).toBe(false);
    });

    it("whatever tag it was built from", () => {
        const button = GradumButton.create({text: "Go", elementTag: "span"} as any) as GradumButton;
        expect(button.element.tagName).toBe("SPAN");
        expect(text(button)).toHaveLength(1);
    });

    it("on an element given ready-made, and only on the one in place", () => {
        const button = GradumButton.create({text: "Go"}) as GradumButton;
        const first = button.element;
        const given = element({tag: "strong", text: "Bold"});
        button.element = given as any;
        expect(given.classList.contains(GradumRichElement.textClass)).toBe(true);
        expect(first.classList.contains(GradumRichElement.textClass)).toBe(false);
        expect(text(button)).toEqual(expect.objectContaining({length: 1}));
    });

    it("still, after its text changes", () => {
        const button = GradumButton.create({text: "Go"}) as GradumButton;
        button.text = "Stop";
        expect(text(button)[0]?.textContent).toBe("Stop");
    });

    it("on an input's field", () => {
        const input = GradumInput.create({placeholder: "Name"} as any) as GradumInput;
        expect(input.element.classList.contains(GradumRichElement.textClass)).toBe(true);
    });

    it("and a labelled input's label and content wrapper carry theirs", () => {
        const input = GradumInput.create({label: "Name"} as any) as any;
        expect(input.querySelector(":scope > .gradum-label-element-label")?.textContent).toBe("Name");
        expect(input.querySelector(":scope > .gradum-label-element-content")).toBe(input.content);
    });
});
