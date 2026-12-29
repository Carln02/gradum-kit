import {
    ClickMode,
    GradumDragEvent,
    GradumEvent,
    GradumInteractor,
    InputDevice,
    listener,
    PerInputDevice,
    Point
} from "@gradum-kit/core";
import {GradumMarkingMenu} from "./markingMenu";
import {MarkingMenuOpening} from "./markingMenu.types";

/**
 * @class GradumMarkingMenuInteractor
 * @group Components
 * @category Menus
 *
 * @extends GradumInteractor
 * @description Opens a {@link GradumMarkingMenu} when the element carrying it is held: give it the {@link menu},
 * and add it to the element's interactors. The hold is the event manager's long press, so how long it lasts and
 * how far the pointer may stray are the manager's `longPressDuration` and `longPressTolerance`.
 *
 * Each of its policies is a field, to set in `create()` or override in a subclass: which {@link devices} and
 * {@link clickModes} open the menu, whether it opens on the hold or on the release ({@link openOn}), whether this
 * press opens it at all ({@link canOpen}), where and on what ({@link positionOf}, {@link targetOf}), and what
 * becomes of the press ({@link followPress}, {@link consumePress}).
 *
 * @example
 * ```ts
 * const menu = GradumMarkingMenu.create({parent: document.body, children: [...]});
 * Card.create({interactors: GradumMarkingMenuInteractor.with({menu, openOn: {touch: "release"}})});
 * ```
 */
class GradumMarkingMenuInteractor extends GradumInteractor<Node> {
    public keyName = "markingMenu";

    /**
     * @static
     * @template {new (...args: any[]) => GradumMarkingMenuInteractor} Type - The interactor class this is called on.
     * @description This interactor with some of its fields set in advance, such as its {@link menu}: a class to
     * give an element's `interactors`.
     * @param {Partial<InstanceType<Type>>} settings - The values to assign to each new instance.
     * @returns {Type} The new interactor class.
     */
    public static with<Type extends new (...args: any[]) => GradumMarkingMenuInteractor>(
        this: Type, settings: Partial<InstanceType<Type>>
    ): Type {
        return class extends this {
            public constructor(...args: any[]) {
                super(...args);
                Object.assign(this, settings);
            }
        };
    }

    /**
     * @description The menu to open.
     */
    public menu: GradumMarkingMenu<any, any, any>;

    /**
     * @description The input devices a hold opens the menu with. Defaults to all of them.
     */
    public devices: InputDevice[] = [InputDevice.unknown, InputDevice.mouse, InputDevice.trackpad, InputDevice.touch];

    /**
     * @description The buttons a hold opens the menu with. A single finger counts as `ClickMode.left`. Defaults to
     * `[ClickMode.left]`.
     */
    public clickModes: ClickMode[] = [ClickMode.left];

    /**
     * @description When the menu opens, for one device or per device, such as `{touch: "release"}`: `"hold"`, as
     * soon as the hold is long enough; `"release"`, once the held pointer comes back up without having strayed past
     * {@link strayTolerance}, which leaves a hold that goes on into a drag to the page. Defaults to `"hold"`.
     */
    public openOn: PerInputDevice<MarkingMenuOpening> = "hold";

    /**
     * @description How far, in pixels, a hold that opens on release can stray between the hold and the release.
     * Defaults to `16`.
     */
    public strayTolerance: number = 16;

    /**
     * @description Whether the menu follows the press that opened it on a hold, so that a flick and a release
     * choose (see {@link GradumMarkingMenu.followPress}). Defaults to `true`.
     */
    public followPress: boolean = true;

    /**
     * @description Whether the press that opens the menu on a hold stops being the page's, which then neither
     * drags nor clicks anything with it. Only used when the menu does not follow the press: an exclusive menu
     * following it takes it already. Defaults to `true`.
     */
    public consumePress: boolean = true;

    /**
     * @protected
     * @description The hold waiting for its release, for a menu that opens on release.
     */
    protected heldBy: GradumEvent;

    /**
     * @description Whether a press opens the menu: one of the {@link devices} and {@link clickModes}, and, when
     * another marking menu is already open for the same press, one that may take over from it (see
     * {@link GradumMarkingMenu.takesOver}). Override it to add rules of your own.
     * @param {GradumEvent} e - The hold.
     * @returns {boolean} Whether the menu opens.
     */
    public canOpen(e: GradumEvent): boolean {
        if (!this.menu || !this.devices.includes(e.inputDevice) || !this.clickModes.includes(e.clickMode)) return false;
        const open = GradumMarkingMenu.current;
        if (!open || open === this.menu || !open.opener || open.opener === this.element) return true;
        return GradumMarkingMenu.takesOver(this.element, open.opener);
    }

    /**
     * @description What the menu is opened on (see {@link GradumMarkingMenu.openedOn}). Defaults to the element
     * carrying the interactor. Override it for something the element stands for.
     * @param {GradumEvent} e - The hold.
     * @returns {object} What the menu is opened on.
     */
    public targetOf(e: GradumEvent): object {
        return this.element;
    }

    /**
     * @description Where the menu opens, in viewport coordinates. Defaults to where the press began.
     * @param {GradumEvent} e - The hold.
     * @returns {Point} The point to put the menu's anchor at.
     */
    public positionOf(e: GradumEvent): Point {
        return e.position;
    }

    /**
     * @description When the menu opens for a device. See {@link openOn}.
     * @param {InputDevice} device - The device.
     * @returns {MarkingMenuOpening} `"hold"` or `"release"`.
     */
    public openingFor(device: InputDevice): MarkingMenuOpening {
        const openOn = this.openOn;
        if (typeof openOn === "string") return openOn;
        return openOn?.[InputDevice[device]] ?? "hold";
    }

    /**
     * @description Open the menu for a hold, from the element carrying the interactor.
     * @param {GradumEvent} e - The hold.
     */
    public open(e: GradumEvent) {
        this.menu.open(this.positionOf(e), {opener: this.element, openedOn: this.targetOf(e)});
    }

    @listener() protected longPress(e: GradumEvent) {
        this.heldBy = undefined;
        if (!this.canOpen(e)) return;
        if (this.openingFor(e.inputDevice) === "release") {
            this.heldBy = e;
            return;
        }
        this.open(e);
        if (this.followPress) this.menu.followPress(this.manager);
        else if (this.consumePress) this.manager.claimPress(this.menu);
    }

    @listener() protected drag(e: GradumDragEvent) {
        if (this.heldBy && Point.dist(e.position, this.heldBy.position) > this.strayTolerance) this.heldBy = undefined;
    }

    @listener() protected clickEnd(e: GradumEvent) {
        const hold = this.heldBy;
        this.heldBy = undefined;
        //Asked again: another menu may have opened for this press since.
        if (hold && this.canOpen(hold)) this.open(hold);
    }
}

export {GradumMarkingMenuInteractor};
