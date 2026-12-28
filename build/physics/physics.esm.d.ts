import { GradumView, GradumModel, GradumEmitter, GradumTool, GradumEvent, Propagation, GradumOperator, GradumConstrainer, ConstrainerCallbackProperties, Point } from '@gradum-kit/core';

declare class MakePusherTool<ElementType extends object = object, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    toolName: string;
    click(e: GradumEvent, target: object): Propagation;
}

declare class MakeSpacerTool<ElementType extends object = object, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    toolName: string;
    click(e: GradumEvent, target: object): Propagation;
}

/** @description The key a role badge is attached under. */
declare const PhysicsBadgeKey = "physicsBadge";
/**
 * @template {Element} [ElementType=Element] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Shows in the object's corner that it pushes or spaces, which otherwise looks exactly
 * like any other card.
 *
 * A letter rather than an icon: there is no pusher or spacer in the icon set, and a borrowed one
 * would say less than the initial does.
 *
 * Nothing lists this operator: the physics substrate puts one on everything it holds and takes it
 * off what leaves, so anything that can be given a role can show one.
 */
declare class PhysicsBadgeOperator<ElementType extends Element = Element, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumOperator<ElementType, ViewType, ModelType, EmitterType> {
    keyName: string;
    private badges;
    private pusher;
    private spacer;
    protected setupUIElements(): void;
    protected setupUILayout(): void;
    private updateBadges;
}

/** @description The name the physics substrate is registered under. */
declare const PhysicsSubstrateName = "physics";
/**
 * @description What an object can be told it is. `physicsDisabled` is the way out: everything a
 * substrate holds takes part unless it says otherwise, so a new kind of thing works by being put
 * on the canvas rather than by being added to a list somewhere.
 */
type PhysicsFlag = "isPusher" | "isSpacer" | "physicsDisabled";
/**
 * @description How a substrate decides who pushes and who spaces.
 * - `roles`: each object's own role, given by {@link MakePusherTool} and {@link MakeSpacerTool}.
 * - `push`: whatever is dragged pushes, and nothing spaces.
 * - `space`: everything spaces.
 */
type PhysicsMode = "roles" | "push" | "space";

/**
 * @description Check if an element is a spacer.
 * @param {object} el - The object to check.
 */
declare function isSpacer(el: object): boolean;
/**
 * @description Check if an element is a pusher.
 * @param {object} el - The object to check.
 */
declare function isPusher(el: object): boolean;
declare function toggleIsSpacer(el: object): void;
declare function toggleIsPusher(el: object): void;

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Physics for the objects of the element it is added to: pushers push what they are dragged
 * into, and spacers keep what they meet away. Each object it holds shows its role in a badge.
 *
 * It holds the element's children. For other objects, override `createObjectList`.
 */
declare class PhysicsSubstrateConstrainer<ElementType extends object = object, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumConstrainer<ElementType, ViewType, ModelType, EmitterType> {
    constrainerName: string;
    keyName: string;
    priority: number;
    /** @description Who pushes and who spaces: each object's role, or every object alike. */
    mode: PhysicsMode;
    private readonly motion;
    initialize(): void;
    detach(): void;
    /**
     * @description Whether physics applies to an object: whether it can push, space, be pushed, and show a
     * role. Left out are objects flagged `physicsDisabled`, objects marked not `"modifiable"`, such as the
     * middles of an object list, and feedforward copies. Override it to leave out other things.
     * @param {object} object - The object.
     * @returns {boolean} Whether physics applies to it.
     */
    isPhysical(object: object): boolean;
    /**
     * @description Which of its objects something belongs to: itself, or the nearest above it that this
     * substrate holds, so a press on a label finds the card it is in.
     * @param {object} el - What was pressed.
     * @returns {object | undefined} The object, or `undefined` if there is none or it isn't physical.
     */
    physicalObjectOf(el: object): object | undefined;
    /** @description Whether an object pushes what it is dragged into, under the current {@link mode}. */
    protected pushes(object: object): boolean;
    /** @description Whether an object keeps what it meets away, under the current {@link mode}. */
    protected spaces(object: object): boolean;
    protected spacerSolver(properties: ConstrainerCallbackProperties): void;
    protected pusherSolver(properties: ConstrainerCallbackProperties): void;
    /**
     * @description Call back for each object overlapping the solved one, with how far that one moved: as
     * physics moved it, or, for the dragged object, as the drag did. Nothing is called for an object that
     * didn't move.
     * @param {ConstrainerCallbackProperties} properties - The solving properties.
     * @param {(target: object, delta: Point, overlap: object) => void} callback - Called for each overlap.
     */
    protected forEachOverlap(properties: ConstrainerCallbackProperties, callback: (target: object, delta: Point, overlap: object) => void): void;
    /**
     * @description Separate two overlapping objects by the shortest way out: move `pushed` away from
     * `pusher`, or with `pushBack`, move `pusher` back from `pushed`. A push only happens when the pusher
     * moved towards what it pushes.
     * @param {object} pusher - The object that pushes.
     * @param {object} pushed - The object that is pushed.
     * @param {Point} deltaPosition - How far the pusher moved.
     * @param {boolean} [pushBack=false] - Whether to move the pusher instead.
     * @returns {Point} How far the moved object went, or `undefined` if nothing moved.
     */
    protected pushElement(pusher: object, pushed: object, deltaPosition: Point, pushBack?: boolean): Point;
    /** @description Note that physics moved an object, for the rest of the solve. Returns whether it did. */
    private moved;
    /**
     * @description The physical objects overlapping a given one.
     * @param {object} obj - The object.
     * @returns {object[]} The objects over it.
     */
    protected findOverlaps(obj: object): object[];
    protected readonly updateBadge: (object: object, status: "added" | "removed") => void;
}

export { MakePusherTool, MakeSpacerTool, PhysicsBadgeKey, PhysicsBadgeOperator, PhysicsSubstrateConstrainer, PhysicsSubstrateName, isPusher, isSpacer, toggleIsPusher, toggleIsSpacer };
export type { PhysicsFlag, PhysicsMode };
