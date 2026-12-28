import {StickyLineView} from "./stickyLine.view";
import {StickyLineModel} from "./stickyLine.model";
import "./stickyLine.css";
import {StickyLineConstrainer} from "./stickyLine.constrainer";
import {Coordinate, define, expose, Point, gradum, GradumElement, GradumRect, MetadataKey} from "@gradum-kit/core";
import {SyncedStickyLine} from "./stickyLine.types";
import {StickyLineHandle} from "./stickyLine.handle";

class StickyLine extends GradumElement<StickyLineView, SyncedStickyLine, StickyLineModel> {
    public static defaultProperties = {
        model: StickyLineModel,
        view: StickyLineView,
        constrainers: StickyLineConstrainer,
        origin: new Point(500, 300),
    };

    /**
     * The line's two ends, and the only thing it is. The handles are how they are shown and
     * dragged, so they are read from here rather than asked of the view.
     */
    @expose("model") public start: Coordinate;
    @expose("model") public end: Coordinate;

    @expose("view", false) public accessor startHandle: StickyLineHandle;
    @expose("view", false) public accessor endHandle: StickyLineHandle;

    public get position(): Point {
        return Point.midPoint(this.start, this.end);
    }

    public set position(value: Point) {
        this.move(value.sub(this.position));
    }

    public initialize() {
        super.initialize();
        gradum(this).metadata.set(true, MetadataKey.modifiable);
        gradum(this).metadata.set(false, MetadataKey.selectable);
    }

    public move(delta: Point) {
        this.moveEnd("start", delta);
        this.moveEnd("end", delta);
    }

    /**
     * @description Move one end of the line, which is what dragging its handle does.
     *
     * @param {"start" | "end"} end - Which end to move.
     * @param {Point} delta - How far to move it.
     */
    public moveEnd(end: "start" | "end", delta: Point) {
        this[end] = new Point(this[end]).add(delta).object;
    }

    public delete() {
        this.remove();
    }

    public getBoundingClientRect() {
        return GradumRect.fromSegment(new Point(this.start), new Point(this.end), 10);
    }
}

define(StickyLine, "sticky-line");

export {StickyLine};
