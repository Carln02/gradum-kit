import {describe, it, expect, beforeEach, afterEach} from "vitest";
import {GradumContextManager} from "../contextManager";
import {gradum} from "../../../gradumFunctions/gradumFunctions";

class Timeline extends HTMLElement {}
class Card extends HTMLElement {}
class SpecialCard extends Card {}
class Clip extends HTMLElement {}
class Thumb extends HTMLElement {}
class Text extends HTMLElement {}
customElements.define("levels-timeline", Timeline);
customElements.define("levels-card", Card);
customElements.define("levels-special-card", SpecialCard);
customElements.define("levels-clip", Clip);
customElements.define("levels-thumb", Thumb);
customElements.define("levels-text", Text);

let context: GradumContextManager;
const make = <Type extends Node>(type: new () => Type, parent: Node = document.body): Type =>
    parent.appendChild(new type());
const div = (parent: Node = document.body) => parent.appendChild(document.createElement("div"));

beforeEach(() => {
    context = new GradumContextManager();
});

afterEach(() => context.clear());

describe("GradumContextManager given levels", () => {
    it("takes a level given on adding, and keeps it as the object's own", () => {
        const a = div();
        context.add(a, {level: 3});
        expect(context.getLevel(a)).toBe(3);
        context.remove(a);
        expect(context.getLevel(a)).toBe(3);
    });

    it("still reads a boolean as updateSelected", () => {
        const a = div();
        context.add(a, false);
        expect(gradum(a).selected).toBe(false);
        context.set(a, {updateSelected: true, level: 2});
        expect(gradum(a).selected).toBe(true);
        expect(context.getLevel(a)).toBe(2);
    });

    it("gets and sets the level of an instance, and removes it", () => {
        const a = div(), b = make(Clip, a);
        context.setLevel(a, 4);
        expect(context.getLevel(a)).toBe(4);
        expect(context.getLevel(b)).toBe(5);
        context.setLevel(a, undefined);
        expect(context.getLevel(a)).toBe(0);
    });

    it("gives a class's level to its instances and its subclasses' instances", () => {
        const card = make(Card), special = make(SpecialCard);
        context.setLevel(Card, 2);
        expect(context.getLevel(Card)).toBe(2);
        expect(context.getLevel(card)).toBe(2);
        expect(context.getLevel(special)).toBe(2);

        context.setLevel(SpecialCard, 5);
        expect(context.getLevel(special)).toBe(5);
        context.setLevel(card, 7);
        expect(context.getLevel(card)).toBe(7);
    });

    it("puts an object one below the nearest object above it with a level, wrappers aside", () => {
        const card = make(Card), clip = make(Clip, div(card));
        expect(context.getLevel(clip)).toBe(0);
        context.setLevel(Card, 0);
        expect(context.getLevel(clip)).toBe(1);
    });

    it("climbs through shadow roots and virtual parents", () => {
        const host = div(), inside = make(Clip, host.attachShadow({mode: "open"}));
        context.setLevel(host, 1);
        expect(context.getLevel(inside)).toBe(2);

        const canvas = div(), shape = new (class Shape {})();
        gradum(canvas).addChild(shape);
        context.setLevel(canvas, 0);
        expect(context.getLevel(shape)).toBe(1);
    });

    it("learns nothing for a class whose level is given", () => {
        context.setLevel(Card, 3);
        const card = make(Card);
        context.add(card);
        context.setLevel(Card, undefined);
        expect(context.getLevel(Card)).toBeUndefined();
    });
});

describe("GradumContextManager learned levels", () => {
    it("learns the first class added at 0", () => {
        context.add(make(Card));
        expect(context.getLevel(Card)).toBe(0);
    });

    it("learns a class added inside it one below, through wrappers", () => {
        const card = make(Card), clip = make(Clip, div(card));
        context.add(card).add(clip);
        expect(context.getLevel(Clip)).toBe(1);
    });

    it("counts a learned class even when no instance of it is in focus", () => {
        const card = make(Card), other = make(Card), clip = make(Clip, other);
        context.add(card).set(clip);
        expect(context.getLevel(clip)).toBe(1);
    });

    it("learns a sibling's or an unrelated object's class at 0", () => {
        const timeline = div(), card = make(Card, timeline), text = make(Text, timeline), loose = make(Clip);
        context.add(card).add(text).add(loose);
        expect(context.getLevel(Text)).toBe(0);
        expect(context.getLevel(Clip)).toBe(0);
    });

    it("puts a class found around one in focus in its place, and pushes it down", () => {
        const card = make(Card), clip = make(Clip, card);
        context.add(clip);
        expect(context.getLevel(Clip)).toBe(0);
        context.add(card);
        expect(context.getLevel(Card)).toBe(0);
        expect(context.getLevel(Clip)).toBe(1);
    });

    it("pushes down what was learned under the class it pushes", () => {
        const timeline = make(Timeline), card = make(Card, timeline), clip = make(Clip, card), text = make(Text);
        context.add(card).add(clip).add(text);
        context.add(timeline);
        expect(context.getLevel(Timeline)).toBe(0);
        expect(context.getLevel(Card)).toBe(1);
        expect(context.getLevel(Clip)).toBe(2);
        expect(context.getLevel(Text)).toBe(0);
    });

    it("fits a class in between two learned ones", () => {
        const card = make(Card), clip = make(Clip, card), thumb = make(Thumb, clip);
        context.add(card).add(thumb);
        expect(context.getLevel(Thumb)).toBe(1);
        context.add(clip);
        expect(context.getLevel(Card)).toBe(0);
        expect(context.getLevel(Clip)).toBe(1);
        expect(context.getLevel(Thumb)).toBe(2);
    });

    it("moves a learned class under one learned later, once an instance is added inside it", () => {
        const card = make(Card), clip = make(Clip, card);
        context.set(clip).set(card);
        expect(context.getLevel(Card)).toBe(0);
        expect(context.getLevel(Clip)).toBe(0);
        context.set(clip);
        expect(context.getLevel(Clip)).toBe(1);
    });


    it("forgets what it learned, keeping what was given", () => {
        context.setLevel(Text, 4).add(make(Card));
        context.forgetLevels();
        expect(context.getLevel(Card)).toBeUndefined();
        expect(context.getLevel(Text)).toBe(4);
    });
});

describe("GradumContextManager nested levels", () => {
    it("puts an object inside one of the same class one below it, and so on", () => {
        const card = make(Card), inner = make(Card, div(card)), innermost = make(Card, inner);
        context.add(card).add(inner).add(innermost);
        expect(context.getLevel(Card)).toBe(0);
        expect(context.getLevel(card)).toBe(0);
        expect(context.getLevel(inner)).toBe(1);
        expect(context.getLevel(innermost)).toBe(2);
    });

    it("counts what lies in between", () => {
        const card = make(Card), clip = make(Clip, card), inner = make(Card, clip);
        context.add(card).add(clip).add(inner);
        expect(context.getLevel(Clip)).toBe(1);
        expect(context.getLevel(Card)).toBe(0);
        expect(context.getLevel(inner)).toBe(2);
    });

    it("nests within a class given a level too", () => {
        context.setLevel(Card, 3);
        const card = make(Card), inner = make(Card, card);
        expect(context.getLevel(inner)).toBe(4);
    });

    it("keeps nested objects at their class's level when turned off", () => {
        context.nestedLevels = false;
        const card = make(Card), inner = make(Card, card);
        context.add(card).add(inner);
        expect(context.getLevel(inner)).toBe(0);
        expect(context.getLevel(Card)).toBe(0);
    });

    it("lets a level given to one object win over nesting and its class", () => {
        const card = make(Card), inner = make(Card, card);
        context.add(card).add(inner, {level: 7});
        expect(context.getLevel(inner)).toBe(7);
        context.setLevel(Card, 2);
        expect(context.getLevel(inner)).toBe(7);
        expect(context.getLevel(make(Clip, inner))).toBe(8);
    });
});

describe("GradumContextManager learned levels of subclasses", () => {
    it("follows the class it extends while that fits, moving with it", () => {
        const timeline = make(Timeline), card = make(Card, timeline), special = make(SpecialCard, timeline);
        context.add(card).add(special);
        expect(context.getLevel(SpecialCard)).toBe(0);
        context.add(timeline);
        expect(context.getLevel(Card)).toBe(1);
        expect(context.getLevel(SpecialCard)).toBe(1);
    });

    it("learns its own level, from the one it follows, once it sits under it", () => {
        const card = make(Card), special = make(SpecialCard, card);
        context.add(card).add(special);
        expect(context.getLevel(Card)).toBe(0);
        expect(context.getLevel(SpecialCard)).toBe(1);
        expect(context.getLevel(make(SpecialCard))).toBe(1);
    });

    it("learns its own level when one it follows is found around it", () => {
        const loose = make(Card), card = make(Card), special = make(SpecialCard, card);
        context.add(loose).add(special);
        expect(context.getLevel(SpecialCard)).toBe(1);
    });

    it("treats an instance inside one of its own kind as nesting, not as a reason to move", () => {
        const loose = make(Card), special = make(SpecialCard), inner = make(SpecialCard, special);
        context.add(loose).add(special).add(inner);
        expect(context.getLevel(SpecialCard)).toBe(0);
        expect(context.getLevel(Card)).toBe(0);
        expect(context.getLevel(inner)).toBe(1);
    });
});
