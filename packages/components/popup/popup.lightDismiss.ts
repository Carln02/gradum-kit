import {LightDismissOptions, LightDismissReason} from "./popup.types";

/**
 * @function lightDismiss
 * @group Components
 * @category Containers
 *
 * @description Close something shown over the page, such as a popup or a menu, when the user presses outside it
 * or hits Escape. Starts listening a frame late, so that the press that showed it does not close it again.
 *
 * It listens to the native events, capturing on the document: a click assembled by the event manager starts from
 * the native press, so this sees the press before anything on the page can stop it. The press still goes on to
 * whatever it was on.
 * @param {Element} element - What is shown. A press on it, or inside it, does not close it.
 * @param {LightDismissOptions} options - What to do on dismissal, and what counts as inside.
 * @returns {() => void} A function that stops listening. Call it once the element is closed in any other way.
 *
 * @example
 * ```ts
 * const stop = lightDismiss(panel, {onDismiss: () => gradum(panel).show(false)});
 * ```
 */
function lightDismiss(element: Element, options: LightDismissOptions): () => void {
    const {onDismiss, escape = true} = options;
    //Read from the press's path rather than `contains`, so that a node removed by the press itself, or inside a
    //shadow root, is still where the press began.
    const isInside = options.isInside ?? ((e: Event) => e.composedPath().includes(element));
    const dismiss = (reason: LightDismissReason, e: Event) => {
        stop();
        onDismiss(reason, e);
    };
    const onPress = (e: PointerEvent) => {
        if (!isInside(e)) dismiss("press", e);
    };
    const onKey = (e: KeyboardEvent) => {
        if (escape && e.key === "Escape") dismiss("escape", e);
    };

    let listening = false;
    const frame = requestAnimationFrame(() => {
        listening = true;
        document.addEventListener("pointerdown", onPress, {capture: true});
        document.addEventListener("keydown", onKey, {capture: true});
    });

    function stop() {
        cancelAnimationFrame(frame);
        if (!listening) return;
        listening = false;
        document.removeEventListener("pointerdown", onPress, {capture: true});
        document.removeEventListener("keydown", onKey, {capture: true});
    }

    return stop;
}

export {lightDismiss};
