import {ClickMode, InputDevice} from "../gradumEventManager/gradumEventManager.types";
import {ClosestOrigin, GradumEventProperties} from "./gradumEvent.types";
import {cache} from "../../decorators/cache/cache";
import {GradumEventManager} from "../gradumEventManager/gradumEventManager";
import {Point} from "../../gradumComponents/datatypes/point/point";
import {GradumMap} from "../../gradumComponents/datatypes/map/map";
import {GradumEventNameEntry} from "../../types/eventNaming.types";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import type {GradumView} from "../../mvc/view/view";
import type {GradumHandler} from "../../mvc/handler/handler";
import type {GradumOperator} from "../../mvc/operator/operator";

/**
 * @class GradumEvent
 * @group Event Handling
 * @category GradumEvents
 *
 * @extends Event
 * @description The base class for every event the {@link GradumEventManager} fires. On top of a native
 * [Event](https://developer.mozilla.org/en-US/docs/Web/API/Event) it carries the pointer position, the
 * click mode, the input device, the keys held at the time, and the tool the event is attributed to. It
 * also knows how to map screen coordinates into document space, so handlers running under a panned or
 * zoomed canvas can read {@link GradumEvent.scaledPosition} instead of doing the maths themselves.
 */
class GradumEvent extends Event {
    /**
     * @description The event manager that fired this event.
     */
    public readonly eventManager: GradumEventManager;

    /**
     * @description The name of the tool this event is attributed to, or `undefined` when no tool was
     * current. Resolve it to the tool itself with {@link GradumEvent.tool}.
     */
    public readonly toolName: string;

    /**
     * @description The name this event was dispatched under, such as `gradum-click`.
     */
    public readonly eventName: GradumEventNameEntry;

    /**
     * @description The name of the input event behind this one. On an interact event, it names the event it
     * accompanies, such as `gradum-drag`. On any other event, it equals {@link GradumEvent.eventName}.
     */
    public readonly inputEventName: GradumEventNameEntry;

    /**
     * @description The pointer button or input mode this event belongs to.
     */
    public readonly clickMode: ClickMode;

    /**
     * @description The device that produced this event.
     */
    public readonly inputDevice: InputDevice;

    /**
     * @description The keys held down when the event fired.
     */
    public readonly keys: string[];

    /**
     * @description The screen position the event was fired from.
     */
    public readonly position: Point;

    /**
     * @description Everything this event was dispatched over, innermost first: the composed path with any
     * objects reported by a {@link GradumSelector.hitResolver} spliced in ahead of the element that reported
     * them. Equal to `composedPath()` when nothing resolved. Move events carry the z-stack under the pointer
     * instead, which is what they are dispatched over.
     */
    public dispatchPath: readonly object[] = [];

    /**
     * @description The objects a {@link GradumSelector.hitResolver} reported at this event's position,
     * topmost first, or empty when the pointer only touched real elements.
     */
    public hits: object[] = [];

    /**
     * @readonly
     * @description The most specific thing the event actually hit: the topmost object reported by a
     * {@link GradumSelector.hitResolver}, or {@link GradumEvent.target} when no resolver contributed. Use it
     * over `target` when the thing interacted with might have been painted inside an element rather than
     * being one — reading it costs nothing when nothing is.
     */
    public get hitTarget(): object {
        return this.hits[0] ?? this.target;
    }

    /**
     * @description Whether {@link GradumEvent.scaledPosition} and its per-pointer equivalents actually
     * scale, or hand back the raw position. Assign a callback to decide per read — useful when a canvas
     * is only sometimes transformed. Defaults to `true`.
     */
    public authorizeScaling: boolean | (() => boolean);

    /**
     * @description How a screen position is mapped into document space. Assign it to make events aware of
     * a panned or zoomed canvas. Defaults to returning the position unchanged.
     */
    public scalePosition: (position: Point) => Point;

    /**
     * @constructor
     * @description Create a Gradum event. Anything left out of `properties` falls back to the current
     * state of {@link GradumEventManager.instance}.
     * @param {GradumEventProperties} properties - The event's name, position, and input context.
     */
    public constructor(properties: GradumEventProperties) {
        super(properties.eventName, {bubbles: true, cancelable: true, ...properties.eventInitDict});

        this.eventManager = properties.eventManager ?? GradumEventManager.instance;

        this.authorizeScaling = properties.authorizeScaling ?? true;
        this.scalePosition = properties.scalePosition ?? ((position: Point) => position);

        this.clickMode = properties.clickMode ?? GradumEventManager.instance.currentClick;
        this.inputDevice = properties.inputDevice ?? InputDevice.unknown;
        //Copied, not referenced: the manager's list is one array it pushes to and splices from for the life
        //of the page, so an event holding it would report the keys held now rather than the keys held when
        //it fired — which anything reading it after the fact would get wrong.
        this.keys = [...(properties.keys ?? GradumEventManager.instance.currentKeys)];

        this.eventName = properties.eventName;
        this.inputEventName = properties.inputEventName ?? properties.eventName;
        this.position = properties.position;
        this.toolName = properties.toolName;
    }

    /**
     * @readonly
     * @description The tool associated with this event, or `null` if the event carries no tool name.
     */
    public get tool(): Node {
        if (!this.toolName || !(this.eventManager instanceof GradumEventManager)) return null;
        return this.eventManager.getToolByName(this.toolName);
    }

    /**
     * @function closest
     * @template {Element} T - The type of element to look for.
     * @description Find the nearest element of the given class, starting from the event target or the
     * event position and walking up. Matching is by `instanceof`.
     * @param {new (...args: any[]) => T} type - The constructor to match against.
     * @param {Element | boolean} [strict=true] - When `true`, the match must also contain the event
     * position, so an ancestor the pointer has left is rejected. Pass an `Element` to test against that
     * element's bounds instead, or `false` to skip the check.
     * @param {ClosestOrigin} [from=ClosestOrigin.target] - Where to start searching from.
     * @returns {T | null} The nearest matching element, or `null` if there is none.
     */
    public closest<T extends Element>(type: new (...args: any[]) => T, strict?: Element | boolean,
                                      from?: ClosestOrigin): T | null;

    /**
     * @function closest
     * @description Find the nearest element matching the given string. A registered custom-element tag
     * such as `"my-component"` is resolved to its constructor and matched by `instanceof`; anything else
     * is treated as a CSS selector.
     * @param {string} type - A custom-element tag name, or a CSS selector.
     * @param {Element | boolean} [strict=true] - When `true`, the match must also contain the event
     * position. Pass an `Element` to test against that element's bounds instead, or `false` to skip it.
     * @param {ClosestOrigin} [from=ClosestOrigin.target] - Where to start searching from.
     * @returns {Element | null} The nearest matching element, or `null` if there is none.
     */
    public closest(type: string, strict?: Element | boolean, from?: ClosestOrigin): Element | null;

    /**
     * @function closest
     * @description Find the nearest element holding a piece of the given class — view, operator, interactor, tool,
     * constrainer, or handler — starting from the event target or the event position and walking up, through hit
     * parents too. For the piece itself, use {@link closestPiece}.
     * @param {new (...args: any[]) => GradumView | GradumOperator | GradumHandler} type - The piece class to match.
     * @param {Element | boolean} [strict=true] - When `true`, the element holding the piece must also contain the
     * event position. Pass an `Element` to test against that element's bounds instead, or `false` to skip it.
     * @param {ClosestOrigin} [from=ClosestOrigin.target] - Where to start searching from.
     * @returns {Element | null} The element holding the nearest matching piece, or `null` if there is none.
     */
    public closest(type: new (...args: any[]) => GradumView | GradumOperator | GradumHandler,
                   strict?: Element | boolean, from?: ClosestOrigin): Element | null;
    @cache()
    public closest(
        type: string | (new (...args: any[]) => any),
        strict: Element | boolean = true,
        from: ClosestOrigin = ClosestOrigin.target
    ): any {
        const elements = this.closestOrigins(from);

        const strictElement = strict instanceof Element ? strict : null;
        const isStrict = strict === true || strictElement !== null;

        //Any other class may be a piece's. If no piece of it is found, the class is matched against the objects.
        const holder = typeof type === "function" ? this.findClosestPiece(type, strict, from)?.[0] : undefined;
        if (holder) return holder;

        const ctor: (new (...args: any[]) => Element) | undefined =
            typeof type === "string" ? customElements.get(type) : type;

        for (let element of elements) {
            if (!ctor) {
                // No registered custom element for the string — CSS selector fallback. Selectors cannot match
                // an object that was never in the DOM, so hits are skipped and the element behind them wins.
                if (!(element instanceof Element)) continue;
                const match = element.closest(type as string);
                if (match && (!isStrict || this.isPositionInsideElement(this.position, strictElement ?? match)))
                    return match;
                continue;
            }
            // Climbs with getParent, so a hit target reaches the element that drew it and carries on up.
            while (element && !((element instanceof ctor)
                && (!isStrict || this.isPositionInsideElement(this.position, strictElement ?? element))
            )) element = gradum(element, true).getParent();
            if (element) return element;
        }
        return null;
    }

    /**
     * @function closestPiece
     * @template {GradumView | GradumOperator | GradumHandler} T - The kind of piece to look for.
     * @description Find the nearest piece of the given class — view, operator, interactor, tool, constrainer, or
     * handler. The same search as {@link closest} with a piece class, returning the piece rather than the element
     * holding it.
     * @param {new (...args: any[]) => T} type - The piece class to match.
     * @param {Element | boolean} [strict=true] - When `true`, the element holding the piece must also contain the
     * event position. Pass an `Element` to test against that element's bounds instead, or `false` to skip it.
     * @param {ClosestOrigin} [from=ClosestOrigin.target] - Where to start searching from.
     * @returns {T | null} The nearest matching piece, or `null` if there is none.
     */
    @cache()
    public closestPiece<T extends GradumView | GradumOperator | GradumHandler>(
        type: new (...args: any[]) => T,
        strict: Element | boolean = true,
        from: ClosestOrigin = ClosestOrigin.target
    ): T | null {
        return (this.findClosestPiece(type, strict, from)?.[1] as T) ?? null;
    }

    /**
     * @private
     * @function findClosestPiece
     * @description The nearest object holding a piece of the given class, with that piece. Shared by
     * {@link closest} and {@link closestPiece}. Climbs with getParent, so a hit target reaches the element that drew
     * it and carries on up.
     * @param {new (...args: any[]) => object} type - The piece class to match.
     * @param {Element | boolean} strict - Whether, or against what, to test the event position.
     * @param {ClosestOrigin} from - Where to start searching from.
     * @returns {[object, object] | undefined} The holder and its piece, or `undefined` if there is none.
     */
    private findClosestPiece(type: new (...args: any[]) => object, strict: Element | boolean = true,
                             from: ClosestOrigin = ClosestOrigin.target): [object, object] | undefined {
        if (typeof type !== "function" || type === Element || type.prototype instanceof Element) return undefined;
        const strictElement = strict instanceof Element ? strict : null;
        const isStrict = strict === true || strictElement !== null;

        for (let element of this.closestOrigins(from)) {
            for (; element; element = gradum(element, true).getParent()) {
                const piece = gradum(element, true).findPiece(type);
                if (piece && (!isStrict || this.isPositionInsideElement(this.position, strictElement ?? element)))
                    return [element, piece];
            }
        }
        return undefined;
    }

    /**
     * @private
     * @function closestOrigins
     * @description The objects a `closest` search starts from. Starts from hitTarget rather than target, so a match
     * painted inside an element is found before the element itself; falls back to target when nothing was hit.
     * @param {ClosestOrigin} from - Where to start searching from.
     * @returns {any[]} The starting objects, in order.
     */
    private closestOrigins(from: ClosestOrigin): any[] {
        return from === ClosestOrigin.target ? [this.hitTarget]
            : [...this.hits, ...(this.position ? document.elementsFromPoint(this.position.x, this.position.y) : [])];
    }

    /**
     * @private
     * @function isPositionInsideElement
     * @description Check whether a position falls within an element's bounding box.
     * @param {Point} position - The position to test.
     * @param {Element} element - The element whose bounds are tested against.
     * @returns {boolean} Whether the position is inside the element.
     */
    private isPositionInsideElement(position: Point, element: Element): boolean {
        //A hit target has no rect to test unless it chooses to expose one — and it does not need to: it only
        //exists here because a resolver reported it at this very position, so containment is already settled.
        if (typeof element?.getBoundingClientRect !== "function") return true;
        const rect = element.getBoundingClientRect();
        return position.x >= rect.left && position.x <= rect.right
            && position.y >= rect.top && position.y <= rect.bottom;
    }

    /**
     * @readonly
     * @description The element the event was fired on, or the document when there is no element target.
     */
    public get target() {
        return (super.target as Element) || document;
    }

    /**
     * @readonly
     * @description The event position in document space, obtained by running {@link GradumEvent.position}
     * through `scalePosition`. Falls back to the raw position when scaling is not authorized.
     */
    @cache()
    public get scaledPosition() {
        if (!this.scalingAuthorized) return this.position;
        return this.scalePosition(this.position);
    }

    /**
     * @readonly
     * @description Whether scaled positions are computed for this event. Resolves `authorizeScaling`,
     * calling it first if it is a callback.
     */
    public get scalingAuthorized(): boolean {
        return typeof this.authorizeScaling == "function" ? this.authorizeScaling() : this.authorizeScaling;
    }

    /**
     * @protected
     * @function scalePositionsMap
     * @description Map every point in a per-pointer map into document space. Used by
     * {@link GradumDragEvent} to expose scaled variants of its position maps.
     * @param {GradumMap<number, Point>} [positions] - Positions keyed by pointer id.
     * @returns {GradumMap<number, Point>} A new map with each position scaled. The input is unchanged.
     */
    protected scalePositionsMap(positions?: GradumMap<number, Point>) {
        return positions.mapValues((key, position) => this.scalePosition(position));
    }
}

export {GradumEvent};