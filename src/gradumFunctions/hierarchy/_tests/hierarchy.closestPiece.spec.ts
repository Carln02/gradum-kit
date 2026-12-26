import {describe, it, expect} from "vitest";
import {GradumElement} from "../../../gradumElement/gradumElement";
import {GradumConstrainer} from "../../../mvc/constrainer/constrainer";
import {GradumOperator} from "../../../mvc/operator/operator";
import {GradumHandler} from "../../../mvc/handler/handler";
import {GradumModel} from "../../../mvc/model/model";
import {GradumContextManager} from "../../../eventHandling/contextManager/contextManager";
import {GradumEvent} from "../../../eventHandling/events/gradumEvent";
import {GradumEventManager} from "../../../eventHandling/gradumEventManager/gradumEventManager";
import {GradumEventName} from "../../../types/eventNaming.types";
import {Point} from "../../../gradumComponents/datatypes/point/point";
import {define} from "../../../decorators/define/define";
import {div} from "../../../elementCreation/basicElements";
import {gradum} from "../../gradumFunctions";

class SubstrateConstrainer extends GradumConstrainer {public constrainerName = "substrate";}
class BadgeOperator extends GradumOperator {}
class SpecialBadgeOperator extends BadgeOperator {}
class ScoreHandler extends GradumHandler {}

class Substrate extends GradumElement<any, any, GradumModel> {
    public static defaultProperties = {model: GradumModel, constrainers: SubstrateConstrainer, handlers: ScoreHandler};
}
define(Substrate, "test-closest-substrate");

//Painted inside the substrate: not a node, reachable only through its hit parent.
class Shape {}

const setup = () => {
    const substrate = Substrate.create({parent: document.body}) as Substrate;
    const card = div({parent: substrate});
    const label = div({parent: card});
    return {substrate, card, label};
};

describe("closest() and closestPiece(), given the class of a piece", () => {
    it("finds the element holding the nearest piece, or the piece itself, whatever its key", () => {
        const {substrate, label} = setup();
        expect(gradum(label).closest(SubstrateConstrainer)).toBe(substrate);
        const piece = gradum(label).closestPiece(SubstrateConstrainer);
        expect(piece).toBeInstanceOf(SubstrateConstrainer);
        expect(piece.element).toBe(substrate);
    });

    it("starts from the element itself, and stops at the nearest", () => {
        const {substrate, card, label} = setup();
        gradum(substrate).addOperator(BadgeOperator);
        gradum(card).addOperator(BadgeOperator);

        expect(gradum(card).closest(BadgeOperator)).toBe(card);
        expect(gradum(label).closest(BadgeOperator)).toBe(card);
        expect(gradum(label).closestPiece(BadgeOperator)).toBe(gradum(card).findPiece(BadgeOperator));
    });

    it("matches subclasses, as instanceof does", () => {
        const {card, label} = setup();
        gradum(card).addOperator(SpecialBadgeOperator);
        expect(gradum(label).closestPiece(BadgeOperator)).toBeInstanceOf(SpecialBadgeOperator);
        expect(gradum(label).closest(SpecialBadgeOperator)).toBe(card);
    });

    it("finds the handlers of a model", () => {
        const {substrate, label} = setup();
        expect(gradum(label).closestPiece(ScoreHandler)).toBeInstanceOf(ScoreHandler);
        expect(gradum(label).closest(ScoreHandler)).toBe(substrate);
    });

    it("returns null when no ancestor holds one", () => {
        const {label} = setup();
        expect(gradum(label).closest(BadgeOperator)).toBeNull();
        expect(gradum(label).closestPiece(BadgeOperator)).toBeNull();
    });

    it("climbs out of a painted object through its virtual parent", () => {
        const {substrate} = setup();
        const shape = new Shape();
        gradum(substrate).addChild(shape);
        expect(gradum(shape).closest(SubstrateConstrainer)).toBe(substrate);
        expect(gradum(shape).closestPiece(SubstrateConstrainer)?.element).toBe(substrate);
    });

    it("gives no piece for an element class", () => {
        const {label} = setup();
        expect(gradum(label).closestPiece(Substrate as any)).toBeNull();
    });

    it("still finds elements by class and selector", () => {
        const {substrate, label} = setup();
        expect(gradum(label).closest(Substrate)).toBe(substrate);
        expect(gradum(label).closest("test-closest-substrate")).toBe(substrate);
    });

    it("works through the context manager", () => {
        const {substrate, label} = setup();
        const manager = new GradumContextManager();
        manager.add(label, false);
        expect(manager.closest(SubstrateConstrainer)).toBe(substrate);
        expect(manager.closestPiece(SubstrateConstrainer)?.element).toBe(substrate);
        expect(manager.closestAll(SubstrateConstrainer)).toEqual([substrate]);
    });

    it("works from an event, starting at the painted object that was hit", () => {
        const {substrate} = setup();
        const shape = new Shape();
        gradum(substrate).hitResolver = () => [shape];

        const eventName = GradumEventName.click;
        GradumEventManager.instance.setupCustomDispatcher?.(eventName);
        const event = new GradumEvent({eventName, position: new Point(0, 0),
            eventInitDict: {bubbles: true, composed: true}});
        substrate.dispatchEvent(event);

        expect(event.closest(SubstrateConstrainer, false)).toBe(substrate);
        expect(event.closestPiece(SubstrateConstrainer, false)?.element).toBe(substrate);
        expect(event.closest(BadgeOperator, false)).toBeNull();
        expect(event.closestPiece(BadgeOperator, false)).toBeNull();
    });
});
