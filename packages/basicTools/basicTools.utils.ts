import {Axis, gradum, GradumEvent, MetadataKey} from "@gradum-kit/core";
import "./basicTools.types"; //Names the keys this package reads, such as `MetadataKey.resizable`

/**
 * @function isModificationPrevented
 * @description Whether a press began on a part of the object marked `preventModification` (see
 * {@link MetadataKey}), such as a slider in a card or the {@link SelectionBox}, which keeps the tools from changing
 * the object. A press on the element carrying the tool, or inside it, belongs to that tool, so the selection box's
 * grips still resize the object around them.
 * @param {GradumEvent} e - The press, or an event of the gesture it began.
 * @param {object} el - The object the tool is applied to.
 * @param {object} [carrier] - The element carrying the tool in use. A tool gives its `element`.
 * @returns {boolean} Whether the tool should leave the object alone.
 */
function isModificationPrevented(e: GradumEvent, el: object, carrier?: object): boolean {
    //What the event was dispatched over before reaching the object: the parts of it the press began on.
    const path = e?.dispatchPath ?? [];
    for (const part of path.slice(0, Math.max(path.indexOf(el), 0))) {
        if (part === carrier) return false;
        if (gradum(part).metadata?.get(MetadataKey.preventModification)) return true;
    }
    return false;
}

/**
 * @function hasTrait
 * @description Whether an object allows what a tool does to it, from its metadata: the trait's own key when it is
 * set, such as `deletable`, and otherwise its `modifiable`. So `modifiable` allows every change at once, and each
 * trait can take one back, or grant one to an object that is not modifiable. Read reactively: an effect reading it
 * follows both keys. Keys are named in {@link MetadataKey}.
 *
 * Given the event, it is also `false` when the press began on a part of the object that prevents modification
 * (see {@link isModificationPrevented}).
 * @param {object} el - The object a tool is applied to.
 * @param {string} key - The trait's key, such as `MetadataKey.resizable`.
 * @param {GradumEvent} [e] - The event the tool is applied with.
 * @param {object} [carrier] - The element carrying the tool in use, whose own parts never prevent it.
 * @returns {boolean} Whether the object allows it.
 *
 * @example
 * ```ts
 * gradum(card).metadata.set(true, MetadataKey.modifiable);
 * gradum(card).metadata.set(false, MetadataKey.deletable);
 * hasTrait(card, MetadataKey.resizable); // true
 * hasTrait(card, MetadataKey.deletable); // false
 * ```
 */
function hasTrait(el: object, key: string, e?: GradumEvent, carrier?: object): boolean {
    if (isModificationPrevented(e, el, carrier)) return false;
    const metadata = gradum(el).metadata;
    if (!metadata) return false;
    const trait = metadata.makeSignal(key).value;
    if (trait !== undefined && trait !== null) return !!trait;
    return !!metadata.makeSignal(MetadataKey.modifiable).value;
}

/**
 * @function resizeAxis
 * @description Which way an object can be resized, from its `resizable` (see {@link MetadataKey}): `Axis.horizontal`
 * or `Axis.vertical` for an object that resizes along that axis only, such as a clip in a timeline, `Axis.both` for
 * `true`, and `Axis.none` when it cannot be resized, as {@link hasTrait} answers. The {@link ResizeTool} and the
 * {@link SelectionBox}'s grips both read it. Read reactively.
 * @param {object} el - The object.
 * @param {GradumEvent} [e] - The event a tool is applied with, as {@link hasTrait} takes it.
 * @param {object} [carrier] - The element carrying the tool in use, as {@link hasTrait} takes it.
 * @returns {Axis} The axis the object resizes along.
 *
 * @example
 * ```ts
 * gradum(clip).metadata.set(Axis.horizontal, MetadataKey.resizable);
 * resizeAxis(clip); // Axis.horizontal
 * ```
 */
function resizeAxis(el: object, e?: GradumEvent, carrier?: object): Axis {
    if (!hasTrait(el, MetadataKey.resizable, e, carrier)) return Axis.none;
    const trait = gradum(el).metadata?.get(MetadataKey.resizable);
    return trait === Axis.horizontal || trait === Axis.vertical || trait === Axis.none ? trait : Axis.both;
}

export {hasTrait, isModificationPrevented, resizeAxis};