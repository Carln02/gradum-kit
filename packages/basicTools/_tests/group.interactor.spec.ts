import {describe, it, expect, beforeEach, afterEach} from "vitest";
import {gradum, GradumContextManager, GradumEventName} from "@gradum-kit/core";
import {GroupInteractor} from "../group.interactor";

type Group = {acrossLevels: boolean, acrossParents: boolean, manager: any, interact(e: any): void};

class Card extends HTMLElement {}
class Clip extends HTMLElement {}
class Track extends HTMLElement {}
customElements.define("group-card", Card);
customElements.define("group-clip", Clip);
customElements.define("group-track", Track);
const card = (parent: Node = document.body) => parent.appendChild(new Card());
const clip = (parent: Node) => parent.appendChild(new Clip());
let context: GradumContextManager, group: Group, acted: Node[];

//Records which objects the action is repeated on, instead of running it.
function watch(...objects: Node[]) {
    objects.forEach(object => gradum(object).executeAction = (() => acted.push(object)) as any);
}

beforeEach(() => {
    context = new GradumContextManager();
    acted = [];
    group = Object.create(GroupInteractor.prototype) as Group;
    group.acrossLevels = false;
    group.acrossParents = true;
    Object.defineProperty(group, "manager", {value: {contextManager: context}});
});

afterEach(() => context.clear());

const drag = (target: Node) => ({inputEventName: GradumEventName.drag, toolName: "select", target});

describe("GroupInteractor levels", () => {
    it("keeps to the level acted on by default", () => {
        const first = card(), other = card(), inner = clip(first);
        context.add(first).add(other).add(inner);
        watch(first, other, inner);

        group.interact(drag(first));
        expect(acted).toEqual([other]);
        acted = [];
        group.interact(drag(inner));
        expect(acted).toEqual([]);
    });

    it("repeats an action on the whole selection when told to", () => {
        const first = card(), other = card(), inner = clip(first);
        context.add(first).add(other).add(inner);
        watch(first, other, inner);
        group.acrossLevels = true;
        group.interact(drag(first));
        expect(acted).toEqual([other, inner]);
    });

    it("acts on objects whose parents differ by default, and keeps to one kind of parent when told to", () => {
        const first = card(), other = card(), track = document.body.appendChild(new Track());
        const inCard = clip(first), inOther = clip(other), inTrack = clip(track);
        context.add(first).add(track);
        context.set(inCard).add(inOther).add(inTrack);
        expect(context.getLevel(inTrack)).toBe(context.getLevel(inCard));
        watch(inCard, inOther, inTrack);

        group.interact(drag(inCard));
        expect(acted).toEqual([inOther, inTrack]);
        acted = [];
        group.acrossParents = false;
        group.interact(drag(inCard));
        expect(acted).toEqual([inOther]);
    });
});
