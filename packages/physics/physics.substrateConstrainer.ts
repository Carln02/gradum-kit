import {ConstrainerCallbackProperties, gradum, GradumConstrainer, Point, solver, GradumEmitter, GradumModel, GradumView, MetadataKey} from "@gradum-kit/core";
import {hasFlag, isPusher, isSpacer} from "./physics.roles";
import {PhysicsBadgeKey, PhysicsBadgeOperator} from "./physics.badgeOperator";
import {mtvAxis, overlaps} from "./physics.collision";
import {DragMotion, moveBy} from "./physics.motion";
import {PhysicsMode, PhysicsSubstrateName} from "./physics.types";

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
class PhysicsSubstrateConstrainer<
    ElementType extends object = object,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumConstrainer<ElementType, ViewType, ModelType, EmitterType> {
    public constrainerName = PhysicsSubstrateName;
    public keyName = PhysicsSubstrateName;
    //Before the other constrainers, so they see where it pushed things in the same event: sticky lines
    //pick up what is pushed onto them.
    public priority = 5;

    /** @description Who pushes and who spaces: each object's role, or every object alike. */
    public mode: PhysicsMode = "roles";

    private readonly motion = new DragMotion();

    public initialize() {
        super.initialize();
        //Only the dragged object, and what it pushes along the way.
        this.defaultQueue = [];
        this.objectList.observeDomLists = true;
        for (const object of this.objectList.array) this.updateBadge(object, "added");
        this.onObjectListChange.add(this.updateBadge);
    }

    public detach() {
        this.onObjectListChange.remove(this.updateBadge);
        return super.detach();
    }

    /**
     * @description Whether physics applies to an object: whether it can push, space, be pushed, and show a
     * role. Left out are objects flagged `physicsDisabled`, objects marked not `"modifiable"`, such as the
     * middles of an object list, and feedforward copies. Override it to leave out other things.
     * @param {object} object - The object.
     * @returns {boolean} Whether physics applies to it.
     */
    public isPhysical(object: object): boolean {
        const selector = gradum(object);
        return !hasFlag(object, "physicsDisabled") && !selector.isFeedforward
            && selector.metadata?.get(MetadataKey.modifiable) !== false;
    }

    /**
     * @description Which of its objects something belongs to: itself, or the nearest above it that this
     * substrate holds, so a press on a label finds the card it is in.
     * @param {object} el - What was pressed.
     * @returns {object | undefined} The object, or `undefined` if there is none or it isn't physical.
     */
    public physicalObjectOf(el: object): object | undefined {
        for (let node = el; node; node = gradum(node, true).parent) {
            if (this.objectList?.has(node)) return this.isPhysical(node) ? node : undefined;
        }
    }

    /** @description Whether an object pushes what it is dragged into, under the current {@link mode}. */
    protected pushes(object: object): boolean {
        return this.mode === "push" || (this.mode === "roles" && isPusher(object));
    }

    /** @description Whether an object keeps what it meets away, under the current {@link mode}. */
    protected spaces(object: object): boolean {
        return this.mode === "space" || (this.mode === "roles" && isSpacer(object));
    }

    //Runs first: an object meeting a spacer is bounced back before it pushes anything.
    @solver({priority: 5}) protected spacerSolver(properties: ConstrainerCallbackProperties) {
        this.forEachOverlap(properties, (el, delta, overlap) => {
            if (!this.spaces(el) && !this.spaces(overlap)) return;
            if (!this.moved(el, this.pushElement(el, overlap, delta, true))) return;
            //It moved again: what it pushes is worked out anew from here.
            this.queue.clear();
        });
    }

    @solver({priority: 10}) protected pusherSolver(properties: ConstrainerCallbackProperties) {
        if (!this.pushes(properties.eventTarget)) return;
        this.forEachOverlap(properties, (el, delta, overlap) => {
            //Spacers never budge.
            if (this.spaces(overlap)) return;
            if (!this.moved(overlap, this.pushElement(el, overlap, delta))) return;
            //What was pushed pushes in turn.
            if (!this.queue.has(overlap)) this.queue.push(overlap);
        });
    }

    /**
     * @description Call back for each object overlapping the solved one, with how far that one moved: as
     * physics moved it, or, for the dragged object, as the drag did. Nothing is called for an object that
     * didn't move.
     * @param {ConstrainerCallbackProperties} properties - The solving properties.
     * @param {(target: object, delta: Point, overlap: object) => void} callback - Called for each overlap.
     */
    protected forEachOverlap(
        properties: ConstrainerCallbackProperties,
        callback: (target: object, delta: Point, overlap: object) => void
    ) {
        const el = properties.target;
        if (!el || typeof el !== "object" || !this.isPhysical(el)) return;
        const delta: Point = this.getObjectData(el).movedDelta
            ?? (el === properties.eventTarget ? this.motion.of(el, properties) : undefined);
        if (!delta) return;
        for (const overlap of this.findOverlaps(el)) callback(el, delta, overlap);
    }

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
    protected pushElement(pusher: object, pushed: object, deltaPosition: Point, pushBack: boolean = false): Point {
        const mtv = pushBack ? mtvAxis(pusher, pushed) : mtvAxis(pushed, pusher);
        if (!mtv || (!pushBack && deltaPosition.dot(mtv.normal) <= 0)) return;
        //By the overlap's depth, which is what separates them, whatever the delta.
        const move = mtv.normal.mul(mtv.depth);
        return moveBy(pushBack ? pusher : pushed, move) ? move : undefined;
    }

    /** @description Note that physics moved an object, for the rest of the solve. Returns whether it did. */
    private moved(object: object, delta: Point | undefined): boolean {
        if (!delta) return false;
        this.getObjectData(object).movedDelta = delta;
        this.motion.shifted(object, delta);
        return true;
    }

    /**
     * @description The physical objects overlapping a given one.
     * @param {object} obj - The object.
     * @returns {object[]} The objects over it.
     */
    protected findOverlaps(obj: object): object[] {
        return Array.from(this.objectList).filter(entry => entry && typeof entry === "object"
            && entry !== obj && this.isPhysical(entry) && overlaps(entry, obj));
    }

    //Physical DOM objects show their role in a badge while the substrate holds them. Painted ones have no
    //DOM, and show it as they paint.
    protected readonly updateBadge = (object: object, status: "added" | "removed") => {
        if (!(object instanceof Element)) return;
        if (status === "removed") gradum(object).removeOperator(PhysicsBadgeKey);
        else if (this.isPhysical(object)) gradum(object).addOperator(PhysicsBadgeOperator);
    };
}

export {PhysicsSubstrateConstrainer};
