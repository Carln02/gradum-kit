import {gradum, GradumDragEvent, GradumMovable} from "@gradum-kit/core";
import type {DragAndDropOperator} from "./dragAndDrop.operator";

/**
 * @description One drag-and-drop gesture, from picking an object up to letting it go. A copy follows the pointer,
 * the container under it is told while it would take the object, and gets it when it is let go there. The object
 * stays where it is until then.
 *
 * While a container would take it, the object carries {@link pendingClass}, so its own container can hide it
 * and make room for the preview of where it would land.
 */
class DragAndDrop {
    /** @description Class on the object while a container would take it. */
    public pendingClass = "drop-pending";

    public readonly object: Node;
    public readonly copy: GradumMovable;

    public readonly from: DragAndDropOperator<any>;
    /** @description The container that would take the object if it were let go now, if any. */
    public target: DragAndDropOperator<any>;

    public constructor(object: Node, from: DragAndDropOperator<any>, e: GradumDragEvent) {
        this.object = object;
        this.from = from;
        this.copy = from.createCopy(object, e);
        this.move(e);
    }

    public move(e: GradumDragEvent) {
        if (this.copy) this.copy.position = e.position;
        const under = this.from.containerAt(e.position);
        const target = under?.accepts(this.object, this.from) ? under : undefined;
        if (target !== this.target) this.target?.dragLeave(this.object);
        this.target = target;
        target?.dragOver(this.object, e);
        gradum(this.object).toggleClass(this.pendingClass, !!target);
    }

    /** @description Let go: the container under the pointer gets the object, if it takes it. */
    public end(e: GradumDragEvent) {
        this.move(e);
        this.target?.drop(this.object, e, this.from);
        this.copy?.remove();
        this.target = undefined;
        gradum(this.object).toggleClass(this.pendingClass, false);
    }
}

export {DragAndDrop};
