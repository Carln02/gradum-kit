import {describe, expect, it} from "vitest";
import {effect, signal} from "../reactivity/reactivity";
import {auto} from "../auto/auto";

const tick = () => new Promise(resolve => queueMicrotask(resolve as () => void));

//A getter/setter that is a `@signal` at several levels of a hierarchy, over an `@auto` one at the bottom, as
//`GradumInput`'s `element` is over `GradumLabelElement`'s and `GradumRichElement`'s. The wrappers used to be
//installed where the first instance built pointed: a subclass built first put them on the wrong prototypes, and
//every instance built after it lost the base's preprocessing.
function hierarchy() {
    class Base {
        @signal @auto({preprocessValue: (value: number) => value * 2})
        public set amount(value: number) {}
        public get amount(): number {return}
    }

    class Middle extends Base {
        @signal public get amount(): number {return super.amount;}
        public set amount(value: number) {super.amount = value + 1;}
    }

    class Top extends Middle {
        @signal public get amount(): number {return super.amount;}
        public set amount(value: number) {super.amount = value + 10;}
    }

    class Leaf extends Top {}
    return {Base, Middle, Top, Leaf};
}

describe("a signal accessor overridden at several levels", () => {
    for (const order of ["Leaf, Top, Middle, Base", "Base, Middle, Top, Leaf"]) {
        it(`runs every level's setter, whichever class is built first: ${order}`, () => {
            const classes = hierarchy() as any;
            const expected: Record<string, number> = {Base: 2, Middle: 4, Top: 24, Leaf: 24};
            for (const name of order.split(", ")) {
                const instance = new classes[name]();
                instance.amount = 1;
                expect([name, instance.amount]).toEqual([name, expected[name]]);
            }
        });
    }

    it("announces a write once, to what reads it", async () => {
        const {Leaf, Top} = hierarchy();
        new Leaf();
        const top = new Top();
        const seen: number[] = [];
        effect(() => {seen.push(top.amount)});
        top.amount = 1;
        await tick();
        expect(seen).toEqual([undefined, 24]);
    });
});
