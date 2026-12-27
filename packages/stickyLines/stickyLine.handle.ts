import {define, effect, gradum, GradumElement, GradumRect, Point, signal} from "@gradum-kit/core";

/**
 * @description One end of a sticky line, as it is shown and dragged. A round handle centred on its
 * `position`. The line puts it where its end is, and decides what moving or deleting it does.
 */
class StickyLineHandle extends GradumElement {
    @signal public position: Point = new Point();
    @signal public size: number = 20;

    public initialize() {
        super.initialize();
        //Movable and deletable like any object, so tools act on the handle rather than on the whole line.
        gradum(this).metadata.set(true, "modifiable");
    }

    public move(delta: Point) {
        this.position = this.position.add(delta);
    }

    public delete() {
        this.remove();
    }

    public getBoundingClientRect(): GradumRect {
        return GradumRect.fromSegment(this.position, this.position, this.size);
    }

    @effect protected updateBox() {
        const {position, size} = this;
        gradum(this).setStyles({
            width: size + "px",
            height: size + "px",
            transform: `translate(${position.x - size / 2}px, ${position.y - size / 2}px)`
        });
    }
}

define(StickyLineHandle, "sticky-line-handle");

export {StickyLineHandle};
