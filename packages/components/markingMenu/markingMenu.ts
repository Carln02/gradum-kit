import {StatefulReifect} from "@gradum-kit/core";
import {StatefulReifectProperties} from "@gradum-kit/core";
import {GradumView} from "@gradum-kit/core";
import {define} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {auto} from "@gradum-kit/core";
import {effect, signal} from "@gradum-kit/core";
import {gradum} from "@gradum-kit/core";
import {Anchor, InOut, Shown} from "@gradum-kit/core";
import {Point} from "@gradum-kit/core";
import {AnchorPoint} from "@gradum-kit/core";
import {ClickMode, Delegate, GradumEventManager} from "@gradum-kit/core";
import {GradumSelectElement} from "../selectElement/selectElement";
import {GradumMarkingMenuProperties, MarkingMenuHighlight, MarkingMenuReleaseOutside} from "./markingMenu.types";
import {PopupFallbackMode} from "../popup/popup.types";
import {lightDismiss} from "../popup/popup.lightDismiss";
import {fitAxis, MarkingMenuExtent} from "./markingMenu.placement";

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
 *
 * {@link open} shows it, {@link followPress} lets the press that opened it go on into choosing, and
 * {@link choose} picks an entry. A {@link GradumMarkingMenuInteractor} opens it when an element is held. Only
 * one marking menu is open at a time, it closes when the user presses elsewhere or hits Escape, and it keeps
 * its entries within the window. Each of these is a setting.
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

    private static openMenu: GradumMarkingMenu<any, any, any>;

    /**
     * @static
     * @readonly
     * @description The marking menu open, if any. Opening another closes it.
     */
    public static get current(): GradumMarkingMenu<any, any, any> {
        return this.openMenu;
    }

    /**
     * @static
     * @description Of two elements that would open a menu for the same press, whether the one asking may take over
     * from the one whose menu is open. By default, the innermost wins: an element stands down when it contains
     * the one whose menu is open, so a hold on a clip inside a card opens the clip's menu whichever hears the hold
     * first. Assign another function to change the rule, such as letting the card's menu win anywhere on it.
     * @param {Node} candidate - The element asking to open its menu.
     * @param {Node} current - The element whose menu is open.
     * @returns {boolean} Whether the candidate's menu replaces the open one.
     */
    public static takesOver(candidate: Node, current: Node): boolean {
        return !candidate.contains(current);
    }

    /**
     * @description The element the menu was opened from, such as the one held. Set by {@link open}.
     */
    public opener: Node;

    /**
     * @description What the menu was opened on: the {@link opener}, or something it stands for, such as the card a
     * handle belongs to. Set by {@link open}. Reactive, so that entries can follow it.
     */
    @signal public openedOn: object;

    /**
     * @description Fired when an entry is chosen with {@link choose}: released over, flicked toward, or clicked.
     */
    public readonly onChoose: Delegate<(entry: EntryType, value: ValueType) => void> = new Delegate();

    /**
     * @description Whether choosing an entry closes the menu. Defaults to `true`.
     */
    public closeOnChoose: boolean = true;

    /**
     * @description Whether a press outside the menu, or the Escape key, closes it. Defaults to `true`.
     */
    public dismissible: boolean = true;

    /**
     * @description Whether the Escape key closes the menu, when it is {@link dismissible}. Defaults to `true`.
     */
    public dismissOnEscape: boolean = true;

    /**
     * @description Whether a press outside the menu, when it was opened from inside a popup or anything else closed
     * by {@link lightDismiss}, also closes that one, and so on, stopping at the first one the press is inside.
     * Defaults to `true`, so a press outside closes everything the menu came from. Set it to `false` to close only
     * the menu. The Escape key always closes only the menu.
     */
    public dismissOpeners: boolean = true;

    /**
     * @description Whether releasing a press the menu follows (see {@link followPress}) chooses the entry it was
     * released toward. Leave it `false` to only highlight while the press lasts, and choose with a click. Defaults
     * to `true`.
     */
    public releaseChooses: boolean = true;

    /**
     * @description Whether clicking an entry chooses it, as a menu left open to be clicked needs: one opened on
     * release, or whose press was released without choosing (see {@link releaseOutside}). Leave it `false` for a
     * click to mean something else, through `onEntryClicked`. Defaults to `true`.
     */
    public clickChooses: boolean = true;

    /**
     * @description What a press the menu follows highlights as it moves: `"direction"`, the entry in the direction
     * of the pointer, as {@link getEntryInDirection} gives it; `"hover"`, only the entry under the pointer;
     * `"none"`, nothing. Defaults to `"direction"`.
     */
    public highlight: MarkingMenuHighlight = "direction";

    /**
     * @description Whether a press the menu follows is taken from the rest of the page, which then neither drags
     * nor clicks anything with it (see `GradumEventManager.claimPress`). Leave it `false` to share the press, with
     * the page carrying on as if the menu were not there. Defaults to `true`.
     */
    public exclusive: boolean = true;

    /**
     * @description What releasing a press the menu follows does when it chooses no entry, such as when the pointer
     * comes back up where it went down: `"keep"` leaves the menu open, to be clicked; `"close"` closes it. Defaults
     * to `"keep"`.
     */
    public releaseOutside: MarkingMenuReleaseOutside = "keep";

    /**
     * @description How the menu keeps its entries within the window, per axis: `invert` mirrors its arc on that
     * axis, so that entries fanning to the right fan to the left near the right edge, and shifts it if that is not
     * enough; `offset` only shifts it; `none` leaves it where it is put. Assign a single mode for both axes.
     * Defaults to `invert`.
     */
    @auto({
        initialValue: PopupFallbackMode.invert,
        preprocessValue: (value) => typeof value !== "object" ? {x: value, y: value} : value
    })
    public set fallbackModes(value: PopupFallbackMode | {x: PopupFallbackMode, y: PopupFallbackMode}) {}
    public get fallbackModes(): {x: PopupFallbackMode, y: PopupFallbackMode} {return}

    /**
     * @description The gap, in pixels, kept between the entries and the window's edges. Defaults to `8`.
     */
    public viewportMargin: number = 8;

    /**
     * @description Whether the arc is mirrored, horizontally and vertically, to keep the entries within the
     * window. Set when the menu opens (see {@link fallbackModes}).
     */
    @signal public mirrored: {x: boolean, y: boolean} = {x: false, y: false};

    /**
     * @protected
     * @description Stops what the menu listens to while it is open: dismissal, and the press it follows.
     */
    protected readonly stopWhileOpen: (() => void)[] = [];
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
        this.onEntryClicked.add(entry => {
            if (this.clickChooses) this.choose(entry);
        });
        super.initialize();
    }

    /**
     * @description Show or hide the menu. Showing it closes any other marking menu open, and keeps its entries
     * within the window (see {@link fallbackModes}). {@link open} also says what it is opened from.
     * @param {boolean} [b] - Whether to show it. Toggles it when omitted.
     * @param {Point} [position] - Where to put its {@link anchor}, in viewport coordinates. Stays in place when omitted.
     * @returns {this} Itself, allowing for method chaining.
     */
    public show(b: boolean = !gradum(this).isShown, position?: Point): this {
        if (position) this.position = position;
        if (!b) return this.hide();

        const open = GradumMarkingMenu.openMenu;
        if (open && open !== this) open.close();
        GradumMarkingMenu.openMenu = this;
        this.keepOnScreen();
        gradum(this).show(true);
        if (this.dismissible && !this.stopWhileOpen.length) this.stopWhileOpen.push(lightDismiss(this, {
            escape: this.dismissOnEscape,
            dismissOpeners: this.dismissOpeners,
            //Opened from an entry of a popup, it belongs to that popup.
            openedFrom: this.opener,
            onDismiss: () => this.close()
        }));
        return this;
    }

    private hide(): this {
        for (const stop of this.stopWhileOpen.splice(0)) stop();
        if (GradumMarkingMenu.openMenu === this) GradumMarkingMenu.openMenu = undefined;
        gradum(this).show(false);
        return this;
    }

    /**
     * @description Open the menu at a point, from an element, with nothing highlighted.
     * @param {Point} position - Where to put its {@link anchor}, in viewport coordinates.
     * @param {{opener?: Node, openedOn?: object}} [from] - The element it is opened from, and what it is opened on
     * if that is something else. See {@link opener} and {@link openedOn}.
     * @returns {this} Itself, allowing for method chaining.
     */
    public open(position: Point, from: {opener?: Node, openedOn?: object} = {}): this {
        this.opener = from.opener;
        this.openedOn = from.openedOn ?? from.opener;
        this.select.deselectAll();
        return this.show(true, position);
    }

    /**
     * @description Close the menu, and stop following the press that opened it.
     * @returns {this} Itself, allowing for method chaining.
     */
    public close(): this {
        return this.show(false);
    }

    /**
     * @description Choose an entry: select it, fire {@link onChoose}, and close the menu if {@link closeOnChoose}.
     * @param {EntryType} entry - The entry chosen.
     */
    public choose(entry: EntryType) {
        if (!entry) return;
        this.select.deselectAll();
        this.select.select(entry);
        this.onChoose.fire(entry, this.getValue?.(entry));
        if (this.closeOnChoose) this.close();
    }

    /**
     * @description Follow the press in progress, as the menu's own: highlight as it moves (see {@link highlight}),
     * and choose on release (see {@link releaseChooses} and {@link releaseOutside}). The press is taken from the
     * rest of the page if the menu is {@link exclusive}. Call it from whatever opened the menu, while the press is
     * still down: a hold, flick and release then chooses without the ring having to be seen.
     * @param {GradumEventManager} [manager=GradumEventManager.instance] - The event manager the press belongs to.
     * @returns {boolean} Whether there was a press to follow.
     */
    public followPress(manager: GradumEventManager = GradumEventManager.instance): boolean {
        const shown = () => gradum(this).isShown;
        const onMove = (position: Point) => {
            if (shown()) this.highlightAt(position);
        };
        const onRelease = (position: Point) => {
            if (!shown()) return;
            const entry = this.releaseChooses ? this.entryAt(position) : null;
            if (entry) this.choose(entry);
            else if (this.releaseOutside === "close") this.close();
            else if (this.releaseChooses) this.select.deselectAll();
        };
        const onCancel = () => this.close();

        if (this.exclusive) return manager.claimPress(this, {onMove, onRelease, onCancel});
        if (manager.currentClick === ClickMode.none) return false;
        //Shared, the press goes on to the page as well: followed beside it, on the document.
        const move = (e: PointerEvent) => onMove(new Point(e.clientX, e.clientY));
        const up = (e: PointerEvent) => {
            stop();
            onRelease(new Point(e.clientX, e.clientY));
        };
        const cancel = () => {
            stop();
            onCancel();
        };
        const stop = () => {
            document.removeEventListener("pointermove", move);
            document.removeEventListener("pointerup", up);
            document.removeEventListener("pointercancel", cancel);
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", up);
        document.addEventListener("pointercancel", cancel);
        this.stopWhileOpen.push(stop);
        return true;
    }

    /**
     * @protected
     * @description Highlight what a press the menu follows is on, as {@link highlight} says.
     * @param {Point} position - Where the pointer is, in viewport coordinates.
     */
    protected highlightAt(position: Point) {
        if (this.highlight === "none") return;
        const entry = this.highlight === "hover" ? this.entryUnder(position) : this.getEntryInDirection(position);
        if (entry === this.selectedEntry) return;
        this.select.deselectAll();
        if (entry) this.select.select(entry);
    }

    /**
     * @protected
     * @description The entry a press the menu follows is released on: the one under the pointer, or else the one
     * in its direction.
     * @param {Point} position - Where the pointer is, in viewport coordinates.
     * @returns {EntryType | null} The entry, or `null` for none.
     */
    protected entryAt(position: Point): EntryType | null {
        return this.entryUnder(position) ?? (this.highlight === "hover" ? null : this.getEntryInDirection(position));
    }

    /**
     * @protected
     * @description The enabled entry under a point, if any.
     * @param {Point} position - The point, in viewport coordinates.
     * @returns {EntryType | null} The entry, or `null` for none.
     */
    protected entryUnder(position: Point): EntryType | null {
        const node = document.elementFromPoint?.(position.x, position.y);
        return this.enabledEntries.find(entry => entry === node || entry.contains(node)) ?? null;
    }

    /**
     * @protected
     * @description Mirror and shift the menu so that its entries are within the window, as {@link fallbackModes}
     * says. Entries are measured by their size, which their placement does not change, so it can run before the
     * menu shows.
     */
    protected keepOnScreen() {
        const entries = this.enabledEntries;
        const modes = this.fallbackModes;
        if (!entries.length || (modes.x === PopupFallbackMode.none && modes.y === PopupFallbackMode.none)) {
            this.mirrored = {x: false, y: false};
            return;
        }
        const center = this.center;
        const extent = (axis: "x" | "y"): MarkingMenuExtent => {
            const reach = (mirror: boolean): [number, number] => {
                let min = Infinity, max = -Infinity;
                entries.forEach((entry, index) => {
                    const angle = this.baseAngle(index, entries.length);
                    const direction = (axis === "x" ? Math.cos(angle) : Math.sin(angle)) * (mirror ? -1 : 1);
                    const radius = axis === "x" ? this.semiMajor : this.semiMinor;
                    const size = axis === "x" ? entry.offsetWidth : entry.offsetHeight;
                    //Entries touch the ring with the side facing the center (see the transition).
                    const start = center[axis] + radius * direction - size * (1 - direction) / 2;
                    min = Math.min(min, start);
                    max = Math.max(max, start + size);
                });
                return [min, max];
            };
            return {base: reach(false), mirrored: reach(true)};
        };

        const x = fitAxis(extent("x"), window.innerWidth, this.viewportMargin, modes.x);
        const y = fitAxis(extent("y"), window.innerHeight, this.viewportMargin, modes.y);
        this.mirrored = {x: x.mirror, y: y.mirror};
        if (x.shift || y.shift) this.position = this.position.add(new Point(x.shift, y.shift));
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
        const angle = this.baseAngle(index, totalCount);
        const {x, y} = this.mirrored;
        //Mirrored horizontally, an entry on the right goes to the left. Vertically, one at the top goes to the bottom.
        return (x ? Math.PI - angle : angle) * (y ? -1 : 1);
    }

    /**
     * @protected
     * @description The angle an entry sits at before any mirroring, in radians. See {@link computeAngle}.
     * @param {number} index - The entry's position among the enabled entries.
     * @param {number} totalCount - How many entries are enabled.
     * @returns {number} The angle.
     */
    protected baseAngle(index: number, totalCount: number): number {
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
}

//Named outright rather than derived from the class name: a build that renames the class — vitest's esbuild pass
//renames it to `_GradumMarkingMenu`, once it refers to itself — would otherwise derive a tag the browser rejects.
define(GradumMarkingMenu, "gradum-marking-menu", "GradumMarkingMenu");
export {GradumMarkingMenu};
