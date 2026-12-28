import {GradumRect} from "../../datatypes/rect/rect";
import {Space} from "../../types/enums.types";
import {GradumEventManager} from "../../eventHandling/gradumEventManager/gradumEventManager";

/**
 * @type {RectSpace}
 * @group GradumSelector
 * @category Geometry
 *
 * @description The coordinates a rectangle is given in:
 * - `Space.screen` (or `"screen"`): the viewport, as `getBoundingClientRect()` and `GradumEvent.position` give it;
 * - `Space.scaled` (or `"scaled"`): the event manager's scaled space, as `GradumEvent.scaledPosition` gives it. For
 *   a panned or zoomed canvas, that is the canvas's own space, the one its objects' `position` is in;
 * - another object: relative to that object's box, from its top-left corner and along its axes, in screen
 *   pixels.
 */
type RectSpace = Space | `${Space}` | object;

/**
 * @type {RectSource}
 * @group GradumSelector
 * @category Geometry
 *
 * @description What an object's rectangle is read from:
 * - `"declared"`: where the object says it is, from its `position`, `size`, `rotation` and `anchor`, or a
 *   {@link GradumRect} its `getBoundingClientRect()` returns. This is in the scaled space;
 * - `"painted"`: its box as the browser draws it, in the screen space;
 * - `"auto"`: the declared rectangle if there is one, otherwise the painted one.
 */
type RectSource = "auto" | "declared" | "painted";

/**
 * @type {GetRectOptions}
 * @group GradumSelector
 * @category Geometry
 *
 * @description Options for {@link GradumSelector.getRect}.
 * @property {RectSpace} [space=Space.screen] - The coordinates to give the rectangle in.
 * @property {RectSource} [source="auto"] - What to read it from.
 * @property {GradumEventManager} [manager] - The manager whose `scaleEventPosition` converts between the screen
 * and the scaled space. Defaults to `GradumEventManager.instance`.
 */
type GetRectOptions = {
    space?: RectSpace,
    source?: RectSource,
    manager?: GradumEventManager
};

/**
 * @callback RectResolver
 * @group GradumSelector
 * @category Geometry
 *
 * @description Says where an object is, for an object that knows better than its declared geometry or its
 * painted box: a painted object with no DOM, or a component whose box isn't its border box. See
 * {@link GradumSelector.rectResolver}.
 * @param {GetRectOptions} options - What the caller asked for, so it can honour `source`.
 * @returns {GradumRect | {rect: GradumRect, space: Space}} The rectangle, in the scaled space,
 * or with the space it is in. `undefined` to let the usual reading answer.
 */
type RectResolver = (options: GetRectOptions) =>
    GradumRect | { rect: GradumRect, space: Space | `${Space}` } | undefined;

declare module "../gradumSelector" {
    interface GradumSelector {
        /**
         * @category Geometry
         * @description Where the object is, as a rectangle carrying its rotation, in the coordinates asked for.
         * Its {@link rectResolver} answers first; otherwise it is read from its declared geometry or its
         * painted box (see {@link RectSource}), then converted into the space asked for (see {@link RectSpace}).
         * @param {GetRectOptions} [options] - The space, the source, and the event manager to convert with.
         * @returns {GradumRect} The rectangle, or `undefined` for an object with no position or no area.
         *
         * @example
         * ```ts
         * //Comparable with what an event reports, whatever kind of object the card is.
         * gradum(card).getRect({space: Space.scaled}).overlaps(event.scaledPosition);
         * //Where the card sits on its container's box.
         * gradum(card).getRect({space: container});
         * ```
         */
        getRect(options?: GetRectOptions): GradumRect;

        /**
         * @category Geometry
         * @description Lets an object say where it is, for {@link getRect}, without overriding
         * `getBoundingClientRect()`: the counterpart of `hitResolver`, which says what is at a point. Assign
         * `undefined` to remove it.
         */
        rectResolver: RectResolver;
    }
}

export {RectSpace, RectSource, GetRectOptions, RectResolver};
