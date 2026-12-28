import {GradumSelector} from "../gradumSelector";
import {GradumRect} from "../../datatypes/rect/rect";
import {Point} from "../../datatypes/point/point";
import {Anchor, Space} from "../../types/enums.types";
import {GradumEventManager} from "../../eventHandling/gradumEventManager/gradumEventManager";
import {invertAffine} from "../../utils/geometry/affine";
import {GetRectOptions, RectResolver, RectSpace} from "./geometry.types";

/** @internal @description The rectangle resolvers, by object. */
const resolvers = new WeakMap<object, RectResolver>();

/** @internal @description A rectangle, and the space it is in. */
type Measured = { rect: GradumRect, space: Space | `${Space}` };

/**
 * @internal
 * @function scalingOf
 * @description How a manager converts a screen position into its scaled space, as its events do: not at all
 * when it has no `scaleEventPosition`, or doesn't authorize scaling.
 */
function scalingOf(manager: GradumEventManager): (point: Point) => Point {
    const scale = manager?.scaleEventPosition;
    const authorized = manager?.authorizeEventScaling;
    const on = typeof authorized === "function" ? authorized() : authorized ?? true;
    return on && typeof scale === "function" ? scale : undefined;
}

/**
 * @internal
 * @function measure
 * @description An object's rectangle, as its resolver, its declared geometry or its painted box gives it.
 */
function measure(object: any, options: GetRectOptions): Measured {
    const resolved = resolvers.get(object)?.(options);
    if (resolved) return resolved instanceof GradumRect ? {rect: resolved, space: Space.scaled} : resolved;

    const source = options.source ?? "auto";
    if (source !== "painted") {
        const declared = GradumRect.declaredOf(object);
        if (declared) return {rect: declared, space: Space.scaled};
        if (source === "declared") return undefined;
    }
    let painted = object?.getBoundingClientRect?.();
    //A GradumRect from it is declared geometry: an element's painted box is then the browser's own.
    if (painted instanceof GradumRect)
        painted = object instanceof Element ? Element.prototype.getBoundingClientRect.call(object) : undefined;
    if (!painted?.width || !painted.height) return undefined;
    return {rect: GradumRect.fromDOMRect(painted), space: Space.screen};
}

/**
 * @internal
 * @function convert
 * @description A measured rectangle, in the space asked for.
 */
function convert(measured: Measured, space: RectSpace, manager: GradumEventManager): GradumRect {
    const scale = scalingOf(manager);
    if (space === Space.scaled) return measured.space === Space.screen && scale ? measured.rect.mapped(scale) : measured.rect;

    const unscale = measured.space === Space.scaled && scale ? invertAffine(scale) : undefined;
    const screen = unscale ? measured.rect.mapped(unscale) : measured.rect;
    if (space === Space.screen || space === undefined) return screen;

    const frame = getRectOf(space, {space: Space.screen, manager});
    if (!frame) return undefined;
    const corner = frame.pointAt(Anchor.TopLeft), angle = frame.angleRad;
    return screen.mapped(point => point.sub(corner).rotate(-angle));
}

/**
 * @internal
 * @function getRectOf
 * @description {@link GradumSelector.getRect} for an object.
 */
function getRectOf(object: any, options: GetRectOptions = {}): GradumRect {
    if (!object || typeof object !== "object") return undefined;
    const measured = measure(object, options);
    if (!measured) return undefined;
    return convert(measured, options.space ?? Space.screen, options.manager ?? GradumEventManager.instance);
}

/**
 * @internal
 * @function setupGeometryFunctions
 * @description Install `getRect` and `rectResolver` onto the {@link GradumSelector} prototype. Called once by
 * {@link gradumify}; the matching `exclude` option skips it.
 */
export function setupGeometryFunctions() {
    GradumSelector.prototype.getRect = function _getRect(this: GradumSelector, options?: GetRectOptions) {
        return getRectOf(this.element, options);
    };

    Object.defineProperty(GradumSelector.prototype, "rectResolver", {
        get: function (this: GradumSelector): RectResolver {
            return resolvers.get(this.element);
        },
        set: function (this: GradumSelector, value: RectResolver) {
            if (!this.element) return;
            if (value) resolvers.set(this.element, value);
            else resolvers.delete(this.element);
        },
        configurable: true,
        enumerable: true
    });
}
