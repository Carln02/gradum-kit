import {describe, it, expect, beforeEach, vi} from "vitest";
import {GradumElement} from "../../gradumElement/gradumElement";
import {GradumConstrainer} from "../constrainer/constrainer";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import {define} from "../../decorators/define/define";
import {checker, mutator, solver} from "../../decorators/constrainer";
import {div} from "../../elementCreation/basicElements";
import {ConstrainerCallbackProperties} from "../../gradumFunctions/constrainer/constrainer.types";

class LifeHost extends GradumElement {}
define(LifeHost, "test-constrainer-life-host");

const log: string[] = [];

class LifeConstrainer extends GradumConstrainer<Node> {
    public constrainerName = "life";
    public defaultQueue: object[] = [];

    public onActivate() {log.push("on");}
    public onDeactivate() {log.push("off");}

    @solver() protected first() {log.push("first");}
    @solver() protected second() {log.push("second");}
    @checker() protected refuse(): boolean {log.push("check"); return false;}
    @mutator() protected half(properties: any) {return properties.value / 2;}
}

const setup = () => {
    const host = LifeHost.create({parent: document.body, constrainers: LifeConstrainer}) as any;
    const child = div({parent: host});
    const constrainer = gradum(host).getConstrainer("life") as LifeConstrainer;
    return {host, child, constrainer};
};

//What the dispatcher does for an event on the child.
const trigger = (child: Element) => {
    const properties = (): ConstrainerCallbackProperties => ({event: new Event("click"), eventTarget: child});
    const allowed = gradum(child).checkConstrainersForEvent(properties());
    gradum(child).solveConstrainersForEvent(properties());
    return allowed;
};

beforeEach(() => {log.length = 0;});

describe("turning a constrainer on and off", () => {
    it("does not announce creation", () => {
        expect(setup().constrainer.active).toBe(true);
        expect(log).toEqual([]);
    });

    it("calls onActivate and onDeactivate on every change, and only on changes", () => {
        const {host, constrainer} = setup();
        constrainer.active = false;
        constrainer.active = false;
        constrainer.active = true;
        constrainer.active = true;
        gradum(host).deactivateConstrainer("life");
        gradum(host).activateConstrainer("life");
        gradum(host).toggleConstrainer("life");
        expect(log).toEqual(["off", "on", "off", "on", "off"]);
    });

    it("fires the delegates", () => {
        const {host} = setup();
        const on = vi.fn(), off = vi.fn();
        gradum(host).onConstrainerActivate("life").add(on);
        gradum(host).onConstrainerDeactivate("life").add(off);
        gradum(host).deactivateConstrainer("life").activateConstrainer("life");
        expect([on.mock.calls.length, off.mock.calls.length]).toEqual([1, 1]);
    });

    it("activateOnlyConstrainer turns the others off and leaves the given one alone", () => {
        const {host} = setup();
        gradum(host).makeConstrainer("other");
        gradum(host).activateOnlyConstrainer("life");
        expect(gradum(host).activeConstrainers).toEqual(["life"]);
        gradum(host).activateOnlyConstrainer("other");
        expect(gradum(host).activeConstrainers).toEqual(["other"]);
        expect(log).toEqual(["off"]);
    });
});

describe("removing a constrainer", () => {
    it("stops its solvers, checkers and mutators", () => {
        const {host, child, constrainer} = setup();
        expect(trigger(child)).toBe(false);
        expect(log).toEqual(["check", "first", "second"]);

        log.length = 0;
        gradum(host).removeConstrainer("life");
        expect(log).toEqual(["off"]);
        expect(trigger(child)).toBe(true);
        constrainer.solve({eventTarget: child});
        expect(constrainer.check()).toBe(true);
        expect(constrainer.mutate({mutation: "half", value: 4})).toBeUndefined();
        expect(log).toEqual(["off"]);
        expect(gradum(host).constrainersNames).toEqual([]);
    });

    it("does not call onDeactivate if it was already off", () => {
        const {host, constrainer} = setup();
        constrainer.active = false;
        log.length = 0;
        gradum(host).removeConstrainer(constrainer);
        expect(log).toEqual([]);
    });

    it("can be added again, with each solver running once", () => {
        const {host, child, constrainer} = setup();
        gradum(host).removeConstrainer("life").addConstrainer(constrainer);
        log.length = 0;
        trigger(child);
        expect(log).toEqual(["check", "first", "second"]);
        log.length = 0;
        constrainer.active = false;
        expect(log).toEqual(["off"]);
    });

    it("stops the session in progress when a solver removes it", () => {
        class SelfRemovingConstrainer extends GradumConstrainer<Node> {
            public constrainerName = "selfRemoving";
            @solver() protected a(properties: ConstrainerCallbackProperties) {
                log.push("a");
                gradum(this.element).removeConstrainer(this);
                this.getObjectPasses(properties.target);
            }
            @solver() protected b() {log.push("b");}
        }
        const host = LifeHost.create({parent: document.body, constrainers: SelfRemovingConstrainer}) as any;
        div({parent: host}); div({parent: host});
        (gradum(host).constrainers[0] as GradumConstrainer).solve();
        expect(log).toEqual(["a"]);
    });

    it("leaves a constrainer that took over the name alone", () => {
        const {host, child, constrainer} = setup();
        class SuccessorConstrainer extends GradumConstrainer<Node> {
            public constrainerName = "life";
            @solver() protected next() {log.push("next");}
        }
        gradum(host).addConstrainer(SuccessorConstrainer);
        gradum(host).removeConstrainer(constrainer);
        log.length = 0;
        gradum(host).solveConstrainer({constrainer: "life", eventTarget: child});
        expect(log).toContain("next");
    });
});
