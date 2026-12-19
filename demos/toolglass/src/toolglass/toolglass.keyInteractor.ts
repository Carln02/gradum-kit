import {gradum, GradumDragEvent, GradumInteractor, GradumKeyEvent, listener, Point} from "../../../../build/gradum-kit.esm";
import type {Toolglass} from "./toolglass";

//Space held shows the toolglass at the cursor until released, which picks the slot the cursor moved towards.
//Space pressed twice pins it, and unpins it. While pinned, a single press brings it to the cursor.
export class ToolglassKeyInteractor extends GradumInteractor<Toolglass> {
    public keyName = "key";
    public accessor target: Node = document;

    public doublePressDelay: number = 300;

    protected lastPress: number = -Infinity;
    protected held: boolean = false;

    @listener() protected keyPressed(e: GradumKeyEvent) {
        if (e.keyPressed !== " " || this.isTyping()) return;
        e.preventDefault(); //Space would otherwise scroll the page
        if (e.repeat) return;

        const now = performance.now();
        const isDoublePress = now - this.lastPress < this.doublePressDelay;
        this.lastPress = isDoublePress ? -Infinity : now; //A third press starts over
        if (isDoublePress) this.element.pinned = !this.element.pinned;

        this.held = !isDoublePress && !this.element.pinned;
        if (this.held) this.element.select.deselectAll();
        const position = e.position ?? new Point(window.innerWidth / 2, window.innerHeight / 2);
        if (isDoublePress && !this.element.pinned) this.element.show(false);
        else this.element.show(true, position);
    }

    @listener() protected keyReleased(e: GradumKeyEvent) {
        if (e.keyReleased !== " " || !this.held) return;
        this.held = false;
        this.highlight(null);
        this.element.selectEntryInDirection(e.position);
        this.element.show(false);
    }

    //On the root element, since move events only reach what is under the cursor, which leaves the document out.
    @listener({target: document.documentElement}) protected move(e: GradumDragEvent) {
        if (this.held) this.highlight(this.element.getEntryInDirection(e.position));
    }

    protected highlight(slot: HTMLElement) {
        this.element.slots.forEach(entry => gradum(entry).toggleClass("targeted", entry === slot));
    }

    protected isTyping(): boolean {
        const active = document.activeElement as HTMLElement;
        return !!active && (active.isContentEditable || active.matches("input, textarea, select"));
    }
}
