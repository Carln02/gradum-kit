import {describe, it, expect, beforeEach, afterEach} from "vitest";
import {define, gradum, GradumElement, GradumEventName, GradumRect, Point, signal} from "@gradum-kit/core";
import {PhysicsSubstrateConstrainer} from "../physics.substrateConstrainer";
import {PhysicsSubstrateName} from "../physics.types";
import {isPusher, isSpacer, toggleIsPusher, toggleIsSpacer} from "../physics.roles";
import {PhysicsBadgeKey} from "../physics.badgeOperator";

//Nothing from an application: a host that only has the substrate, and boxes that only have a position.
class Host extends GradumElement {
    public static defaultProperties = {constrainers: PhysicsSubstrateConstrainer};
}
define(Host, "physics-test-host");

class Box extends GradumElement {
    @signal public position: Point = new Point();
    public getBoundingClientRect() {
        return new GradumRect({x: this.position.x, y: this.position.y, width: 100, height: 100});
    }
}
define(Box, "physics-test-box");

const tick = () => new Promise(resolve => setTimeout(resolve, 0));

describe("the physics package on its own", () => {
    let host: Host, a: Box, b: Box, substrate: PhysicsSubstrateConstrainer;

    //`a` moved right by 10, into `b`.
    const dragA = () => {
        a.position = a.position.add(new Point(10, 0));
        gradum(a).solveConstrainersForEvent({
            event: {deltaPosition: new Point(10, 0)} as any, eventType: GradumEventName.drag,
            toolName: "select", eventTarget: a
        });
    };

    beforeEach(() => {
        host = Host.create({parent: document.body}) as Host;
        a = Box.create({parent: host, position: new Point(0, 0)}) as Box;
        b = Box.create({parent: host, position: new Point(95, 0)}) as Box;
        substrate = gradum(host).getConstrainer(PhysicsSubstrateName) as PhysicsSubstrateConstrainer;
    });
    afterEach(() => host.remove());

    it("holds the host's children, and finds them from inside", () => {
        const label = document.createElement("span");
        a.append(label);
        expect(gradum(label).closestPiece(PhysicsSubstrateConstrainer)).toBe(substrate);
        expect(substrate.physicalObjectOf(label)).toBe(a);
        expect(substrate.physicalObjectOf(document.body)).toBeUndefined();
    });

    it("gives each object a badge showing its roles", async () => {
        await tick();
        const badge = gradum(a).getOperator(PhysicsBadgeKey);
        expect(badge).toBeDefined();
        toggleIsPusher(a);
        toggleIsSpacer(a);
        expect([isPusher(a), isSpacer(a)]).toEqual([true, true]);
        await tick();
        expect(a.querySelector(".pusher")).not.toBeNull();
    });

    it("pushes only what a pusher is dragged into", () => {
        dragA();
        expect(b.position.x).toBe(95);
        toggleIsPusher(a);
        dragA();
        expect(b.position.x).toBeGreaterThanOrEqual(110);
    });

    it("leaves alone what is marked not modifiable, such as the middles of an object list", () => {
        toggleIsPusher(a);
        gradum(b).metadata.set(false, "modifiable");
        dragA();
        expect(b.position.x).toBe(95);
        gradum(b).metadata.set(true, "modifiable");
        dragA();
        expect(b.position.x).toBeGreaterThanOrEqual(120);
    });

    it("leaves feedforward copies alone, which only preview", () => {
        const copy = gradum(b).feedforward({parent: host}) as Box;
        expect(substrate.isPhysical(copy)).toBe(false);
        expect(substrate.isPhysical(b)).toBe(true);
    });

    it("pushes by how the pusher moved, which need not be how the pointer did", () => {
        //Like the demo's circle, which moves against the drag: the pointer goes left, `a` goes right, into `b`.
        toggleIsPusher(a);
        const solve = (eventType: string, pointer: Point) => gradum(a).solveConstrainersForEvent({
            event: {deltaPosition: pointer} as any, eventType, toolName: "select", eventTarget: a
        });
        solve(GradumEventName.dragStart, new Point());
        a.position = a.position.add(new Point(10, 0));
        solve(GradumEventName.drag, new Point(-10, 0));
        expect(b.position.x).toBeGreaterThanOrEqual(110);
    });

    it("lets every object push in push mode", () => {
        substrate.mode = "push";
        dragA();
        expect(b.position.x).toBeGreaterThanOrEqual(110);
    });

    it("keeps every object apart in space mode", () => {
        substrate.mode = "space";
        dragA();
        expect(b.position.x).toBe(95);
        expect(a.position.x).toBeLessThanOrEqual(-5);
    });
});
