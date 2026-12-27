import {
    auto,
    DefaultEventName,
    define,
    div,
    effect,
    gradum,
    GradumDragEvent,
    Point,
    Propagation,
    signal
} from "@gradum-kit/core";
import {GradumButton, GradumMarkingMenu} from "@gradum-kit/components";
import {ToolglassKeyInteractor} from "./toolglass.keyInteractor";
import {ToolglassApplyInteractor} from "./toolglass.applyInteractor";
import {ToolglassEditInteractor} from "./toolglass.editInteractor";
import {ToolglassSlot} from "./toolglass.slot";
import "./toolglass.css";

//A ring of slots, each holding a tool that acts on what is under it. Shown while space is held, or pinned on screen,
//where a handle moves it around. In edit mode, tools are dragged onto its slots.
class Toolglass extends GradumMarkingMenu {
    public static defaultProperties: any = {
        interactors: [ToolglassKeyInteractor, ToolglassApplyInteractor, ToolglassEditInteractor],
        semiMajor: 44,
        semiMinor: 44,
        angleSkew: 0
    };

    public slotCount: number = 6;

    @signal @auto({initialValue: false}) public set pinned(value: boolean) {
        if (!value) this.editing = false;
    }
    public get pinned(): boolean {return}

    //Editing takes a toolglass that stays.
    @signal @auto({initialValue: false}) public set editing(value: boolean) {
        if (value) this.pinned = true;
    }
    public get editing(): boolean {return}

    protected ring: HTMLElement;
    protected handle: HTMLElement;
    protected editButton: GradumButton;

    public get slots(): ToolglassSlot[] {
        return this.entries as ToolglassSlot[];
    }

    public getSlotAt(position: Point): ToolglassSlot {
        const element = document.elementFromPoint(position.x, position.y);
        return this.slots.find(slot => slot.contains(element));
    }

    public isOnEditButton(position: Point): boolean {
        return !!position && this.editButton.contains(document.elementFromPoint(position.x, position.y));
    }

    protected setupUIElements() {
        super.setupUIElements();
        this.ring = div({classes: "toolglass-ring"});
        this.handle = div({classes: "toolglass-handle"});
        this.editButton = GradumButton.create({leftIcon: "edit", classes: "toolglass-edit"});
    }

    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild([this.ring, this.handle, this.editButton]);
        this.select.parent = this.ring;
        this.entries = Array.from({length: this.slotCount},
            () => ToolglassSlot.create({classes: "toolglass-slot"}));
    }

    protected setupUIListeners() {
        super.setupUIListeners();
        gradum(this.handle).on(DefaultEventName.drag, (e: GradumDragEvent) => {
            this.position = this.position.add(e.deltaPosition);
            return Propagation.stopPropagation;
        });
        gradum(this.editButton).on(DefaultEventName.click, () => {
            this.editing = !this.editing;
            return Propagation.stopPropagation;
        });
    }

    @effect protected updateState() {
        gradum(this).toggleClass("pinned", this.pinned).toggleClass("editing", this.editing);
        if (!this.editing) this.slots.forEach(slot => slot.showCurry(false));
    }
}

define(Toolglass, "demo-toolglass");

export {Toolglass};
