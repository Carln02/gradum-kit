import {behavior, Coordinate, gradum, Propagation, GradumEvent, GradumTool, GradumEmitter, GradumModel, GradumView} from "@gradum-kit/core";
import {StickyLine} from "./stickyLine";
import {StickyLineHost, StickyLinesSubstrateName} from "./stickyLine.types";

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Draws a sticky line by dragging, on any element that has the sticky-lines substrate. An element
 * with a `createStickyLine(start, end)` method makes the line itself (see {@link StickyLineHost}). Otherwise
 * the line is added to it as a child.
 */

class AddStickyLineTool<
    ElementType extends object = object,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumTool<ElementType, ViewType, ModelType, EmitterType> {
    public toolName: string = "addStickyLine"; //Define the tool name
    protected currentStickyLine: StickyLine;

    @behavior() public dragStart(e: GradumEvent, target: object) {
        //Store plain {x, y} objects (.object), per the position field convention.
        const point = e.scaledPosition.object;
        this.currentStickyLine = this.createLine(target, point);
        if (this.currentStickyLine) return Propagation.stopPropagation;
    }

    @behavior() public drag(e: GradumEvent) {
        if (this.currentStickyLine) {
            this.currentStickyLine.end = e.scaledPosition.object;
            return Propagation.stopPropagation;
        }
    }

    @behavior() public dragEnd() {
        this.currentStickyLine = undefined;
    }

    /**
     * @description The line to draw on the target, starting and ending at the point, if lines can go there.
     * @param {object} target - The object the drag started on.
     * @param {Coordinate} point - Where it started.
     * @return {StickyLine} The new line, or `undefined` when the target takes no lines.
     * @protected
     */
    protected createLine(target: object, point: Coordinate): StickyLine {
        if (!target) return;
        if ("createStickyLine" in target && typeof target?.createStickyLine === "function") return target.createStickyLine(point, point);
        if (!(target instanceof Element) || !gradum(target).getConstrainer(StickyLinesSubstrateName)) return;
        return StickyLine.create({parent: target, data: {start: point, end: point}});
    }
}

export {AddStickyLineTool};
