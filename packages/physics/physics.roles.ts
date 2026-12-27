import {gradum} from "@gradum-kit/core";
import {PhysicsFlag} from "./physics.types";

/**
 * @description Check if an element is a spacer.
 * @param {object} el - The object to check.
 */
function isSpacer(el: object): boolean {
    return hasFlag(el, "isSpacer");
}

/**
 * @description Check if an element is a pusher.
 * @param {object} el - The object to check.
 */
function isPusher(el: object): boolean {
    return hasFlag(el, "isPusher");
}

function toggleIsSpacer(el: object) {
    setFlag(el, "isSpacer", !isSpacer(el));
}

function toggleIsPusher(el: object) {
    setFlag(el, "isPusher", !isPusher(el));
}

/**
 * @internal
 * @description Whether an object carries a flag, wherever it keeps it: its own property first, then
 * its data, then its metadata. The three let a card declare one as a stored property while
 * something painted or brought in from elsewhere carries it as metadata.
 * @param {object} el - The object to ask.
 * @param {PhysicsFlag} flag - Which flag.
 */
export function hasFlag(el: object, flag: PhysicsFlag): boolean {
    if (!el) return false;
    if (flag in el) return !!el[flag];
    const model = gradum(el).model;
    if (model?.has(flag)) return !!model.get(flag);
    const metadata = gradum(el).metadata;
    //A signal, so that what reads a role, like the badge, hears it change.
    metadata?.makeSignal(flag);
    return !!metadata?.get(flag);
}

/**
 * @description Set a flag on an object, putting it back where it was read from.
 * @param {object} el - The object to change.
 * @param {PhysicsFlag} flag - Which flag.
 * @param {boolean} value - What it becomes.
 */
function setFlag(el: object, flag: PhysicsFlag, value: boolean) {
    if (!el) return;
    if (flag in el) {
        el[flag] = value;
        return;
    }
    const model = gradum(el).model;
    if (model?.has(flag)) model.set(value, flag);
    else gradum(el).metadata?.set(value, flag);
}

export {isSpacer, isPusher, toggleIsSpacer, toggleIsPusher};
