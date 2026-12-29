import {afterEach, describe, expect, it, vi} from "vitest";
import {GradumOperator} from "../operator/operator";
import {GradumInteractor} from "../interactor/interactor";
import {GradumConstrainer} from "../constrainer/constrainer";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import {div} from "../../elementCreation/basicElements";
import {listener} from "../../decorators/listener/listener";

class PlainOperator extends GradumOperator {}

class PokeInteractor extends GradumInteractor {
    public pokes: Node[] = [];
    @listener({type: "test-poke"}) protected poke(e: Event) {this.pokes.push(e.target as Node);}
}

class RuleConstrainer extends GradumConstrainer {
    public constrainerName = "rule";
}

//Listens on a node inside its element, found through the element, read when the listeners are bound.
class InnerGetterInteractor extends PokeInteractor {
    public get target(): Node {return (this.element as Element)?.firstElementChild ?? undefined;}
}

//The same, assigned in a setup phase, which runs again each time it is attached.
class InnerAssignedInteractor extends PokeInteractor {
    protected setupUILayout() {
        super.setupUILayout();
        this.target = (this.element as Element).firstElementChild;
    }
}

const poke = (node: Node) => node.dispatchEvent(new Event("test-poke"));
const withInner = () => {
    const element = div({parent: document.body});
    const inner = div({parent: element});
    return {element, inner};
};

describe("a piece is given its element when it is attached", () => {
    afterEach(() => vi.restoreAllMocks());

    it("has none before, the element once attached, and none once removed", () => {
        const element = div({parent: document.body});
        const operator = new PlainOperator();
        expect(operator.element).toBeUndefined();

        gradum(element).addOperator(operator);
        expect(operator.element).toBe(element);

        gradum(element).removeOperator(operator.keyName);
        expect(operator.element).toBeUndefined();
    });

    it("listens on its element, stops once removed, and listens on the next element it is attached to", () => {
        const first = div({parent: document.body});
        const second = div({parent: document.body});
        const interactor = new PokeInteractor();

        gradum(first).addInteractor(interactor);
        poke(first);
        expect(interactor.pokes).toEqual([first]);

        gradum(first).removeInteractor(interactor.keyName);
        poke(first);
        expect(interactor.pokes).toEqual([first]);

        gradum(second).addInteractor(interactor);
        poke(first);
        poke(second);
        expect(interactor.pokes).toEqual([first, second]);
    });

    it("listens on the same element again when attached back to it", () => {
        const element = div({parent: document.body});
        const interactor = new PokeInteractor();
        gradum(element).addInteractor(interactor);
        gradum(element).removeInteractor(interactor.keyName);
        gradum(element).addInteractor(interactor);
        poke(element);
        expect(interactor.pokes).toEqual([element]);
    });

    it("keeps an `active` assigned to a constrainer before it is attached, and applies it then", () => {
        const element = div({parent: document.body});
        const constrainer = new RuleConstrainer();
        constrainer.active = false;
        expect(constrainer.active).toBe(false);

        gradum(element).addConstrainer(constrainer);
        expect(constrainer.active).toBe(false);
        expect(gradum(element).activeConstrainers).not.toContain("rule");

        constrainer.active = true;
        expect(gradum(element).activeConstrainers).toContain("rule");
    });

    for (const [kind, Interactor] of [["a getter", InnerGetterInteractor], ["a setup phase", InnerAssignedInteractor]] as const) {
        it(`follows a target derived from its element in ${kind}, onto the next element it is attached to`, () => {
            const first = withInner();
            const second = withInner();
            const interactor = new Interactor();

            gradum(first.element).addInteractor(interactor);
            poke(first.inner);
            expect(interactor.pokes).toEqual([first.inner]);

            gradum(first.element).removeInteractor(interactor.keyName);
            gradum(second.element).addInteractor(interactor);
            poke(first.inner);
            poke(second.inner);
            expect(interactor.pokes).toEqual([first.inner, second.inner]);
        });
    }
});
