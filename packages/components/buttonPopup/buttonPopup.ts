import {define} from "@gradum-kit/core";
import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {GradumEmitter} from "@gradum-kit/core";
import {ValidTag} from "@gradum-kit/core";
import {GradumButton} from "../button/button";
import {GradumPopup} from "../popup/popup";
import {showPopupFrom} from "../popup/popup.showFrom";
import {gradum} from "@gradum-kit/core";
import {DefaultEventName} from "@gradum-kit/core";
import {auto} from "@gradum-kit/core";
import {Propagation} from "@gradum-kit/core";
import {GradumButtonPopupProperties} from "./buttonPopup.types";

/**
 * @class GradumButtonPopup
 * @group Components
 * @category Basics
 *
 * @extends GradumButton
 * @template {ValidTag} ElementTag - The tag of the button's main element.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description A button that toggles a {@link GradumPopup} anchored to itself. A popup is created on
 * first use if none is assigned, so the button works without any extra setup.
 */
class GradumButtonPopup<
    ElementTag extends ValidTag = any,
    ViewType extends GradumView = GradumView<any, any>,
    DataType extends object = object,
    ModelType extends GradumModel<DataType> = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumButton<ElementTag, ViewType, DataType, ModelType, EmitterType> {
     public declare readonly properties: GradumButtonPopupProperties;

    /**
     * @readonly
     * @description Whether the popup is shown, however it was shown or hidden: by this button, by a press outside
     * it, by the Escape key, or by code of your own.
     */
    public get popupOpen(): boolean {
        return !!this.popup && gradum(this.popup).isShown;
    }

    @auto({
        callBefore: function () {gradum(this.popup).removeClass(this.popupClasses)},
        callAfter: function () {gradum(this.popup).addClass(this.popupClasses)}
    }) public popupClasses: string | string[];

    /**
     * @description The popup this button toggles. One is built on first use if none is given; supplying
     * your own replaces it, and the one it replaces is destroyed — a popup is parked in the shared popup
     * container rather than kept inside the button, so replacing the reference would otherwise leave it
     * there with nothing pointing at it.
     */
    @auto({defaultValueCallback: () => GradumPopup.create()}) public set popup(value: HTMLElement) {
        const previous = this.installedPopup;
        this.installedPopup = value;

        if (value instanceof GradumPopup) value.anchor = this;
        //Hidden until the button opens it, as a popup starts out.
        else if (value) gradum(value).show(false);
        gradum(value).addClass(this.popupClasses);

        if (previous && previous !== value) gradum(previous).destroy();
    }

    /**
     * @private
     * @description The popup currently installed, so the next one can tell what it is replacing.
     */
    private installedPopup: HTMLElement;

    //A press outside the popup closes it through the popup's own dismissal, which also lets a popup opened from
    //inside it stay open, and closes them one at a time.
    protected setupUIListeners() {
        super.setupUIListeners();
        gradum(this).on(DefaultEventName.click, () => {
            this.openPopup(!this.popupOpen);
            return Propagation.stopPropagation;
        });
    }

    private openPopup(b: boolean) {
        if (this.popupOpen != b) showPopupFrom(this.popup, this, b);
    }

    /**
     * @description Take the button off the page, and its popup with it. The popup is parked in the shared
     * popup container rather than kept inside the button, so it is not carried off by the button being
     * removed — it has to be removed itself.
     */
    public remove(): void {
        showPopupFrom(this.popup, this, false);
        gradum(this.popup).remove();
        super.remove();
    }

    /**
     * @function destroy
     * @description Get rid of the button and its popup, listeners included. What {@link GradumSelector.destroy}
     * calls when a subtree holding a button is destroyed.
     */
    public destroy(): this {
        showPopupFrom(this.popup, this, false);
        gradum(this.popup).destroy();
        return this;
    }
}

define(GradumButtonPopup);
export {GradumButtonPopup};