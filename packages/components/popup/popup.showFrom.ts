import {gradum} from "@gradum-kit/core";
import {GradumPopup} from "./popup";
import {lightDismiss} from "./popup.lightDismiss";

//Stops the dismissal of each element shown by `showPopupFrom` that is not a popup, which has none of its own.
const dismissals = new WeakMap<Element, () => void>();

/**
 * @internal
 * @function showPopupFrom
 * @description Show or hide what a control, such as a button, opens. A {@link GradumPopup} is shown as it is, and
 * closes itself on a press outside or the Escape key. Any other element is shown and given the same dismissal,
 * counting a press on the control as inside it. Either way, it nests in a popup the control sits in. Read whether
 * it is open with `gradum(popup).isShown`, which follows it however it was closed.
 * @param {HTMLElement} popup - What is opened.
 * @param {Element} control - What opened it.
 * @param {boolean} show - Whether to show it.
 */
export function showPopupFrom(popup: HTMLElement, control: Element, show: boolean) {
    if (!popup) return;
    if (popup instanceof GradumPopup) return void popup.show(show);

    dismissals.get(popup)?.();
    dismissals.delete(popup);
    gradum(popup).show(show);
    if (show) dismissals.set(popup, lightDismiss(popup, {
        isInside: e => e.composedPath().includes(popup) || e.composedPath().includes(control),
        openedFrom: control,
        onDismiss: () => showPopupFrom(popup, control, false)
    }));
}
