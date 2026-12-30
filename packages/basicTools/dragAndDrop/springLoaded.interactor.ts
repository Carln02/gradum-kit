import {
    DefaultEventName,
    gradum,
    GradumDragEvent,
    GradumEmitter,
    GradumEvent,
    GradumInteractor,
    GradumModel,
    GradumView
} from "@gradum-kit/core";
import {DragAndDrop} from "./dragAndDrop";

/**
 * @template {Element} [ElementType=Element] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Holding something carried by a {@link DragAndDrop} over the element, for {@link delay}, stands in for
 * pressing it: a tab opens its page, a back button goes back, and the drag goes on, so what is carried can be dropped
 * on the page it opened. Attach it to what should open this way; no component has it by default. The element need not
 * be a container, nor take what is carried.
 *
 * While it waits, the element carries {@link pendingClass}, so the wait can be shown. It presses once per stay: to
 * press again, the carried object leaves and comes back.
 */
class SpringLoadedInteractor<
    ElementType extends Element = Element,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumInteractor<ElementType, ViewType, ModelType, EmitterType> {
    public keyName = "springLoaded";

    /** @description How long something is held over the element before it is pressed, in milliseconds. Defaults to 700. */
    public delay: number = 700;

    /** @description Class on the element while something is held over it, until it is pressed. */
    public pendingClass = "spring-loading";

    private timer: ReturnType<typeof setTimeout>;
    private lastMove: GradumDragEvent;
    //The drag it pressed for, so that staying over it after the press does not press it again.
    private pressedFor: DragAndDrop;

    private readonly followMove = (session: DragAndDrop, e: GradumDragEvent) => {
        if (!this.element.contains(DragAndDrop.elementAt(e.position))) return this.reset();
        this.lastMove = e;
        if (this.timer || this.pressedFor === session) return;
        gradum(this.element).addClass(this.pendingClass);
        this.timer = setTimeout(() => {
            this.timer = undefined;
            gradum(this.element).removeClass(this.pendingClass);
            this.pressedFor = session;
            this.press(this.lastMove);
        }, this.delay);
    };

    private readonly reset = () => {
        clearTimeout(this.timer);
        this.timer = undefined;
        this.pressedFor = undefined;
        gradum(this.element).removeClass(this.pendingClass);
    };

    protected setupUIListeners() {
        super.setupUIListeners();
        DragAndDrop.onMove.add(this.followMove);
        DragAndDrop.onFinish.add(this.reset);
    }

    /**
     * @description What holding something over the element does once {@link delay} is up. By default, runs the click
     * listeners of the element itself, as a click on it would, under the current tool.
     * @param {GradumDragEvent} e - The last move over the element.
     */
    public press(e: GradumDragEvent): void {
        const eventName = DefaultEventName.click as string;
        const click = new GradumEvent({eventName, position: e.position, eventManager: e.eventManager} as any);
        gradum(this.element).executeAction(eventName, undefined, click, undefined, undefined, e.eventManager);
    }

    public detach() {
        DragAndDrop.onMove.remove(this.followMove);
        DragAndDrop.onFinish.remove(this.reset);
        this.reset();
        return super.detach();
    }
}

export {SpringLoadedInteractor};
