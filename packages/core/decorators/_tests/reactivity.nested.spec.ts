import {describe, it, expect} from "vitest";
import {effect, signal} from "../reactivity/reactivity";

const tick = () => new Promise(resolve => queueMicrotask(resolve as () => void));

describe("an effect that runs another one", () => {
    it("keeps following what it reads after the inner effect has run", async () => {
        const first = signal<number>(0), second = signal<number>(0), inner = signal<number>(0);
        const runs: number[][] = [];
        const disposers: (() => void)[] = [];

        const stop = effect(() => {
            const a = first.value;
            disposers.push(effect(() => { inner.value; }));
            runs.push([a, second.value]);
        });

        second.value = 1;
        await tick();
        first.value = 1;
        await tick();

        expect(runs).toEqual([[0, 0], [0, 1], [1, 1]]);
        stop();
        disposers.forEach(dispose => dispose());
    });

    it("does not take on what the inner effect reads", async () => {
        const outer = signal<number>(0), inner = signal<number>(0);
        let outerRuns = 0;
        const disposers: (() => void)[] = [];

        const stop = effect(() => {
            outer.value;
            disposers.push(effect(() => { inner.value; }));
            outerRuns++;
        });

        inner.value = 1;
        await tick();

        expect(outerRuns).toBe(1);
        stop();
        disposers.forEach(dispose => dispose());
    });
});
