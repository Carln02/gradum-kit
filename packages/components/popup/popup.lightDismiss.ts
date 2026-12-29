import {LightDismissOptions, LightDismissReason} from "./popup.types";

//One thing shown over the page, closed by a press outside it.
type Layer = {
    element: Element,
    options: LightDismissOptions,
    //The layer it was opened from, if any, which it belongs to.
    opener?: Layer,
    listening: boolean,
    dismiss: (reason: LightDismissReason, e: Event) => void,
};

//The layers listening, oldest first.
const layers: Layer[] = [];

const childrenOf = (layer: Layer) => layers.filter(other => other.opener === layer);

//A press inside a layer, or inside one opened from it, down the chain, is inside it.
const isInsideLayer = (layer: Layer, e: Event): boolean =>
    (layer.options.isInside ?? ((e: Event) => e.composedPath().includes(layer.element)))(e)
    || childrenOf(layer).some(child => isInsideLayer(child, e));

//Only the layers nothing was opened from answer, so that one press closes one layer. A layer that dismisses its
//openers also closes those the press is outside of, from the nearest down, until one the press is inside.
const answer = (e: Event, reason: LightDismissReason) => {
    const open = layers.filter(layer => !childrenOf(layer).length);
    for (const layer of open) {
        if (reason === "escape" ? layer.options.escape === false : isInsideLayer(layer, e)) continue;
        layer.dismiss(reason, e);
        if (reason !== "press" || !layer.options.dismissOpeners) continue;
        for (let opener = layer.opener; opener?.listening && !isInsideLayer(opener, e); opener = opener.opener) {
            opener.dismiss(reason, e);
        }
    }
};
const onPress = (e: PointerEvent) => answer(e, "press");
const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") answer(e, "escape");
};

const listen = (on: boolean) => {
    const method = on ? "addEventListener" : "removeEventListener";
    document[method]("pointerdown", onPress, {capture: true});
    document[method]("keydown", onKey, {capture: true});
};

//The innermost layer holding the node, through shadow roots, which a layer opened from that node belongs to.
const layerHolding = (node: Node): Layer => {
    for (let current = node; current; current = current.parentNode ?? (current as ShadowRoot).host) {
        const layer = layers.find(layer => layer.element === current);
        if (layer) return layer;
    }
};

/**
 * @function lightDismiss
 * @group Components
 * @category Containers
 *
 * @description Close something shown over the page, such as a popup or a menu, when the user presses outside it
 * or hits Escape. Starts listening a frame late, so that the press that showed it does not close it again.
 *
 * Things shown this way nest. One opened from inside another, found from {@link LightDismissOptions.openedFrom}
 * or from where the element itself sits, belongs to it:
 * - a press inside it counts as a press inside the other, which stays open;
 * - only the innermost open one answers a press or the Escape key, so one press closes one layer, and the next
 *   closes the one below. With {@link LightDismissOptions.dismissOpeners}, a press outside it also closes the
 *   ones below that the press is outside of;
 * - it is closed along with the other, once that one stops listening.
 *
 * It listens to the native events, capturing on the document: a click assembled by the event manager starts from
 * the native press, so this sees the press before anything on the page can stop it. The press still goes on to
 * whatever it was on.
 * @param {Element} element - What is shown. A press on it, or inside it, does not close it.
 * @param {LightDismissOptions} options - What to do on dismissal, what counts as inside, and what it was opened
 * from.
 * @returns {() => void} A function that stops listening. Call it once the element is closed in any other way.
 *
 * @example
 * ```ts
 * const stop = lightDismiss(panel, {onDismiss: () => gradum(panel).show(false), openedFrom: button});
 * ```
 */
function lightDismiss(element: Element, options: LightDismissOptions): () => void {
    const layer: Layer = {
        element, options, listening: false,
        dismiss: (reason, e) => {
            if (!layer.listening) return;
            stop();
            options.onDismiss(reason, e);
        }
    };

    const frame = requestAnimationFrame(() => {
        //Read once it starts, when what it was opened from is listening too.
        const from = options.openedFrom === null ? undefined : layerHolding(options.openedFrom ?? element);
        layer.opener = from !== layer ? from : undefined;
        layer.listening = true;
        if (!layers.length) listen(true);
        layers.push(layer);
    });

    function stop() {
        cancelAnimationFrame(frame);
        if (!layer.listening) return;
        layer.listening = false;
        layers.splice(layers.indexOf(layer), 1);
        //What was opened from it goes with it, rather than staying open against something that is gone.
        for (const child of childrenOf(layer)) child.dismiss("opener", undefined);
        if (!layers.length) listen(false);
    }

    return stop;
}

export {lightDismiss};
