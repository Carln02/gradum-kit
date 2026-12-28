import {describe, expect, it} from "vitest";
import {effect, getEffectDisposer, initializeEffects, signal} from "../reactivity/reactivity";

const tick = () => new Promise(resolve => setTimeout(resolve, 0));

class Counter {
    @signal public count = 0;
    @signal public other = 0;
    public seen: number[] = [];
    public seenOther: number[] = [];

    @effect protected log() {
        this.seen.push(this.count);
    }

    @effect protected logOther() {
        this.seenOther.push(this.other);
    }
}

describe("an @effect declared on a class", () => {
    it("can be stopped through its disposer, and started again on its own", async () => {
        const counter = new Counter();
        initializeEffects(counter);
        expect(counter.seen).toEqual([0]);

        getEffectDisposer(counter, "log")();
        counter.count = 1;
        counter.other = 1;
        await tick();
        expect(counter.seen).toEqual([0]);
        expect(counter.seenOther).toEqual([0, 1]);

        initializeEffects(counter, "log");
        expect(counter.seen).toEqual([0, 1]);
        expect(counter.seenOther).toEqual([0, 1]);
        counter.count = 2;
        await tick();
        expect(counter.seen).toEqual([0, 1, 2]);
    });
});
