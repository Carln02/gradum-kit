import {
    DefaultEventName, define, div, effect, gradum, GradumDragEvent, GradumMarkingMenu, Propagation, signal
} from "../../../../build/gradum-kit.esm";
import {ToolglassKeyInteractor} from "./toolglass.keyInteractor";
import "./toolglass.css";

//A marking menu of empty slots. Shown while space is held, or pinned on screen, where a handle moves it around.
export class Toolglass extends GradumMarkingMenu {
    public static defaultProperties: any = {
        interactors: ToolglassKeyInteractor,
        semiMajor: 44,
        semiMinor: 44,
        angleSkew: 0
    };

    public slotCount: number = 6;
    @signal public pinned: boolean = false;

    protected ring: HTMLElement;
    protected handle: HTMLElement;

    //Fill one with gradum(toolglass.slots[i]).addChild(...).
    public get slots(): HTMLElement[] {
        return this.entries as HTMLElement[];
    }

    protected setupUIElements() {
        super.setupUIElements();
        this.ring = div({classes: "toolglass-ring"});
        this.handle = div({classes: "toolglass-handle"});
    }

    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild([this.ring, this.handle]);
        this.select.parent = this.ring;
        this.entries = Array.from({length: this.slotCount}, () => div({classes: "toolglass-slot"}));
    }

    protected setupUIListeners() {
        super.setupUIListeners();
        gradum(this.handle).on(DefaultEventName.drag, (e: GradumDragEvent) => {
            this.position = this.position.add(e.deltaPosition);
            return Propagation.stopPropagation;
        });
    }

    @effect protected updatePinned() {
        gradum(this).toggleClass("pinned", this.pinned);
    }
}

define(Toolglass, "demo-toolglass");