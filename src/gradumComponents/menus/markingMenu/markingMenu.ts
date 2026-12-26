import {StatefulReifect} from "../../wrappers/statefulReifect/statefulReifect";
import {StatefulReifectProperties} from "../../wrappers/statefulReifect/statefulReifect.types";
import {GradumView} from "../../../mvc/view/view";
import {define} from "../../../decorators/define/define";
import {GradumModel} from "../../../mvc/model/model";
import {auto} from "../../../decorators/auto/auto";
import {effect, signal} from "../../../decorators/reactivity/reactivity";
import {gradum} from "../../../gradumFunctions/gradumFunctions";
import {Anchor, InOut, Shown} from "../../../types/enums.types";
import {Point} from "../../datatypes/point/point";
import {AnchorPoint} from "../../datatypes/anchorPoint/anchorPoint";
import {GradumSelectElement} from "../../basics/selectElement/selectElement";
import {GradumMarkingMenuProperties} from "./markingMenu.types";

/**
 * @class GradumMarkingMenu
 * @group Components
 * @category Menus
 *
 * @extends GradumSelectElement
 * @template ValueType - The type of the value held by each entry.
 * @template SecondaryValueType - The type of each entry's secondary value.
 * @template {HTMLElement} EntryType - The type of the entry elements.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if initializing MVC.
 * @description A radial menu. Its entries sit on a ring around the point it is shown at, and can be picked by
 * the direction the pointer moved in from there. It starts hidden, with nothing selected.
 */
class GradumMarkingMenu<
    ValueType = string,
    SecondaryValueType = string,
    EntryType extends HTMLElement = HTMLElement,
    ViewType extends GradumView = GradumView<any, any>,
    DataType extends object = object,
    ModelType extends GradumModel<DataType> = GradumModel
> extends GradumSelectElement<ValueType, SecondaryValueType, EntryType, ViewType, DataType, ModelType> {
    public declare readonly properties: GradumMarkingMenuProperties;

    /**
     * @description Where the menu's {@link anchor} is, in viewport coordinates. Assigning it moves the menu.
     */
    @signal public position: Point = new Point();

    /**
     * @description The point of the ellipse's bounding box that sits at {@link position}. Defaults to
     * `Anchor.Center`. With `Anchor.TopLeft`, for instance, the ellipse extends down and to the right from there.
     * Accepts a named {@link Anchor}, or a {@link Point} in percentages from `-100` to `100`. *Note: entries sit
     * on the outside of the ellipse, so they can extend past its bounding box.*
     */
    @signal @auto({
        initialValue: Anchor.Center,
        preprocessValue: (value) => value instanceof AnchorPoint ? value : new AnchorPoint(value ?? Anchor.Center)
    }) public set anchor(value: AnchorPoint | Anchor | Point) {}
    public get anchor(): AnchorPoint {return}

    /**
     * @description How far the pointer must travel, in pixels, before a drag counts as choosing an entry
     * rather than a stray movement.
     */
    public minDragDistance: number = 20;

    /**
     * @description How far from an entry's direction the pointer can be, in radians, and still choose it. Leave it
     * `undefined` for half the gap to the neighbouring entry: on a full ring every direction then chooses one,
     * and on a partial arc the directions more than half a gap past its ends choose none. A smaller value asks for
     * precise aim, a larger one forgives more.
     */
    public maxAngleFromEntry: number | undefined = undefined;

    /**
     * @description The radius of the ring the entries are arranged on, along its wider axis, in pixels.
     */
    @signal public semiMajor: number = 50;
    /**
     * @description The radius of the ring the entries are arranged on, along its narrower axis, in pixels.
     * Set it differently from the wider radius to lay the entries out on an ellipse.
     */
    @signal public semiMinor: number = 45;

    /**
     * @description The angle of the first entry, in radians. 0 is the top, and angles grow clockwise.
     */
    @signal public startAngle: number = 0;
    /**
     * @description The angle the entries end at, in radians. See {@link startAngle}.
     */
    @signal public endAngle: number = Math.PI * 2;

    /**
     * @description How much entries are pushed away from the diagonals, in radians, which leaves wide entries
     * more room. Set it to 0 to space entries evenly.
     */
    @signal public angleSkew: number = 0.2;

    /**
     * @description How long the menu stays visible once hidden, in seconds, which gives its entries time to leave.
     * Make it at least as long as the `out` part of {@link transition}, delays included.
     */
    public hideDelay: number = 0.15;

    /**
     * @description The transition that moves entries between the center and their place on the ring. Accepts a
     * reifect, or properties to merge with the default one. *Note: giving `styles` replaces the default ones, which
     * place the entries. Read them from the current transition's `styles` to build on them.*
     */
    @signal @auto({
        initialValue: {},
        //Left in place, the previous transition would go on adding its styles to the new one's.
        callBefore: function () {
            if (this.entries.length) this.transition?.unapply(this.entries).detach(...this.entries);
        },
        preprocessValue: function (value) {
            return value instanceof StatefulReifect ? value : this.createTransition(value);
        }
    }) public set transition(value: StatefulReifect<InOut> | StatefulReifectProperties<InOut>) {}
    public get transition(): StatefulReifect<InOut> {return}

    public constructor() {
        super();
        //Here rather than in `initialize`, since entries given at creation arrive before that.
        this.forceSelection = false;
    }

    /**
     * @readonly
     * @description The center of the ellipse, in viewport coordinates. Follows from {@link position} and
     * {@link anchor}.
     */
    public get center(): Point {
        return this.position.sub(this.anchor.offsetIn({x: this.semiMajor * 2, y: this.semiMinor * 2}));
    }

    /**
     * @description The angle the entries are spread over, in radians.
     */
    public get totalAngle(): number {
        let totalAngle = this.endAngle - this.startAngle;
        while (totalAngle > Math.PI * 2) totalAngle -= Math.PI * 2;
        return totalAngle;
    }

    public initialize() {
        gradum(this).setStyles({position: "fixed", top: 0, left: 0});
        //Neither the shown state nor the list of entries is a signal, so the layout has to be told of changes.
        const refresh = () => queueMicrotask(() => this.layoutEntries());
        gradum(this).showTransition = new StatefulReifect<Shown>({
            states: Shown,
            styles: (state: Shown) => ({
                visibility: state,
                transition: `visibility ${this.hideDelay}s`,
                //So that an entry can't be picked on its way out.
                pointerEvents: state === Shown.hidden ? "none" : ""
            })
        });
        gradum(this).showTransition.attach(this, refresh)
            .initialize(Shown.hidden, this, {applyStylesInstantly: true});
        this.onEntryAdded.add(refresh);
        this.onEntryRemoved.add(refresh);
        this.onEnabled.add(refresh);
        super.initialize();
    }

    /**
     * @description Show or hide the menu.
     * @param {boolean} [b] - Whether to show it. Toggles it when omitted.
     * @param {Point} [position] - Where to put its {@link anchor}, in viewport coordinates. Stays in place when omitted.
     * @returns {this} Itself, allowing for method chaining.
     */
    public show(b: boolean = !gradum(this).isShown, position?: Point): this {
        if (position) this.position = position;
        gradum(this).show(b);
        return this;
    }

    /**
     * @description The enabled entry lying in the direction of a point, seen from the {@link center} of the menu.
     * @param {Point} position - The point, in viewport coordinates.
     * @returns {EntryType | null} The entry, or `null` if the point is closer than
     * {@link minDragDistance} to the menu's {@link position}, or further than {@link maxAngleFromEntry} from
     * every entry's direction.
     */
    public getEntryInDirection(position: Point): EntryType | null {
        if (!position || Point.dist(position, this.position) < this.minDragDistance) return null;
        const {x, y} = position.sub(this.center);
        const angle = Math.atan2(y, x);
        const entries = this.enabledEntries;
        const count = entries.length;
        if (!count) return null;

        const angles = entries.map((_, index) => this.computeAngle(index, count));
        const offsets = angles.map(entryAngle => this.angleBetween(angle, entryAngle));
        const index = offsets.indexOf(Math.min(...offsets));
        return offsets[index] <= this.catchmentOf(index, angle, angles) ? entries[index] : null;
    }

    /**
     * @protected
     * @description How far from its direction an entry can be chosen, on the side of a given direction.
     * @param {number} index - The entry's position among the enabled entries.
     * @param {number} angle - The direction the pointer is in, in radians.
     * @param {number[]} angles - The directions of all the enabled entries, in radians.
     * @returns {number} The largest angle, in radians.
     */
    protected catchmentOf(index: number, angle: number, angles: number[]): number {
        if (this.maxAngleFromEntry !== undefined) return this.maxAngleFromEntry;
        const count = angles.length;
        if (count < 2) return Math.PI;
        const isRing = this.totalAngle >= Math.PI * 2;
        //Which neighbour lies on the pointer's side: angles grow clockwise, toward the next entry.
        const towardNext = Math.sin(angle - angles[index]) > 0;
        const neighbourOf = (step: number) => {
            const next = index + step;
            return isRing ? angles[(next + count) % count] : angles[next];
        };
        //The ends of an arc have no neighbour outside it: they reach as far out as they do in.
        const neighbour = neighbourOf(towardNext ? 1 : -1) ?? neighbourOf(towardNext ? -1 : 1);
        return this.angleBetween(angles[index], neighbour) / 2;
    }

    private angleBetween(a: number, b: number): number {
        const difference = Math.abs(a - b) % (Math.PI * 2);
        return Math.min(difference, Math.PI * 2 - difference);
    }

    /**
     * @description Select the entry lying in the direction of a point, if any. See {@link getEntryInDirection}.
     * @param {Point} position - The point, in viewport coordinates.
     */
    public selectEntryInDirection(position: Point) {
        this.select.select(this.getEntryInDirection(position));
    }

    /**
     * @protected
     * @description Put the menu's anchor at its position, with its box around the center.
     */
    @effect protected updatePosition() {
        const {x, y} = this.center;
        gradum(this).setStyle("transform", `translate3d(calc(${x}px - 50%), calc(${y}px - 50%), 0)`, true);
    }

    /**
     * @protected
     * @description Place the enabled entries on the ring if the menu is shown, and at its center otherwise.
     */
    @effect protected layoutEntries() {
        const state = gradum(this).isShown ? InOut.in : InOut.out;
        const entries = this.enabledEntries;
        if (entries.length) this.transition.apply(state, entries);
    }

    /**
     * @protected
     * @description The angle an entry sits at, in radians, where 0 points right and angles grow clockwise.
     * @param {number} index - The entry's position among the enabled entries.
     * @param {number} totalCount - How many entries are enabled.
     * @returns {number} The angle.
     */
    protected computeAngle(index: number, totalCount: number): number {
        //A full circle has no last entry to put at its end: that is where the first one is.
        const gaps = this.totalAngle < Math.PI * 2 ? Math.max(totalCount - 1, 1) : totalCount;
        const angle = this.startAngle + this.totalAngle * index / gaps;
        return angle + Math.sin(angle * 2) * this.angleSkew - Math.PI / 2;
    }

    private createTransition(properties: StatefulReifectProperties<InOut>): StatefulReifect<InOut> {
        return new StatefulReifect<InOut>({
            states: InOut,
            styles: (state: InOut, index: number, totalCount: number) => {
                const isIn = state === InOut.in;
                const angle = this.computeAngle(index, totalCount);
                const [x, y] = isIn ? [Math.cos(angle), Math.sin(angle)] : [0, 0];
                return {
                    position: "absolute",
                    opacity: isIn ? 1 : 0,
                    left: `calc(50% + ${this.semiMajor * x}px)`,
                    top: `calc(50% + ${this.semiMinor * y}px)`,
                    //Shifted by its own size, so that an entry touches the ring with the side facing the center.
                    transform: `translate3d(${-50 * (1 - x)}%, ${-50 * (1 - y)}%, 0)`,
                    transition: `0.1s ${isIn ? "ease-out" : "ease-in"}`,
                    transitionProperty: "opacity, left, top, transform"
                };
            },
            ...properties
        });
    }

    //TODO Opening the menu from another element, and hiding it on outside events.
    //
    // private initEvents() {
    //     const hideOnEvent = (e: Event) => {
    //         if ($(e.target).findInParents(this)) return;
    //         if (this.isShown) $(this).show(false);
    //     };
    //
    //     $(document).on(DefaultEventName.scroll, hideOnEvent);
    //     $(document).on(DefaultEventName.clickEnd, hideOnEvent);
    //     $(document).on(DefaultEventName.dragStart, hideOnEvent);
    // }
    //
    // public attachTo(element: Element,
    //                 onClick: (e: Event) => void = (e: Event) => this.show(true, getEventPosition(e)),
    //                 onDragStart: (e: Event) => void = (e: Event) => this.show(true, getEventPosition(e)),
    //                 onDragEnd: (e: Event) => void = onDragStart
    //                     ? (e: Event) => this.selectEntryInDirection(getEventPosition(e))
    //                     : null) {
    //     //Cancel default hide operation on click end
    //     $(element).on(DefaultEventName.clickEnd, (e: Event) => e.stopImmediatePropagation());
    //
    //     //Setup click if defined
    //     if (onClick) $(element).on(DefaultEventName.click, (e: Event) => {
    //         e.stopImmediatePropagation();
    //         onClick(e);
    //     }, this);
    //
    //     //Cancel default hide operation on drag start
    //     $(element).on(DefaultEventName.dragStart, (e: Event) => {
    //         e.stopImmediatePropagation();
    //         //Setup drag start if defined
    //         if (onDragStart) onDragStart(e);
    //     }, this);
    //
    //     //Setup drag end if defined
    //     if (onDragEnd) $(element).on(DefaultEventName.dragEnd, (e: Event) => {
    //         e.stopImmediatePropagation();
    //         onDragEnd(e);
    //     }, this);
    // }
}

define(GradumMarkingMenu);
export {GradumMarkingMenu};
