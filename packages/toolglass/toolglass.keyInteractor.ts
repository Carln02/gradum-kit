import {GradumInteractor, GradumKeyEvent, listener, Point, GradumEmitter, GradumModel, GradumView} from "@gradum-kit/core";
import type {Toolglass} from "./toolglass";

//Space held shows the toolglass at the cursor until released. Released over the edit button, it stays, to be edited.
//Space pressed twice pins it, and unpins it. While pinned, a single press brings it to the cursor.
class ToolglassKeyInteractor<
    ElementType extends Toolglass = Toolglass,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumInteractor<ElementType, ViewType, ModelType, EmitterType> {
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
        const position = e.position ?? new Point(window.innerWidth / 2, window.innerHeight / 2);
        if (isDoublePress && !this.element.pinned) this.element.show(false);
        else this.element.show(true, position);
    }

    @listener() protected keyReleased(e: GradumKeyEvent) {
        if (e.keyReleased !== " " || !this.held) return;
        this.held = false;
        if (this.element.isOnEditButton(e.position)) this.element.editing = true;
        if (!this.element.pinned) this.element.show(false);
    }

    protected isTyping(): boolean {
        const active = document.activeElement as HTMLElement;
        return !!active && (active.isContentEditable || active.matches("input, textarea, select"));
    }
}

export {ToolglassKeyInteractor};
