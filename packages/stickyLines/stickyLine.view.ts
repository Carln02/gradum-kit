import {StickyLine} from "./stickyLine";
import {StickyLineModel} from "./stickyLine.model";
import {effect, element, Point, SvgNamespace, gradum, GradumView, GradumEmitter, MetadataKey} from "@gradum-kit/core";
import {StickyLineHandle} from "./stickyLine.handle";

class StickyLineView<
    ElementType extends StickyLine = StickyLine,
    ModelType extends StickyLineModel = StickyLineModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumView<ElementType, ModelType, EmitterType> {
    private svg: SVGSVGElement;
    public line: SVGLineElement;
    private hitLine: SVGLineElement;

    public startHandle: StickyLineHandle;
    public endHandle: StickyLineHandle;

    protected setupUIElements() {
        super.setupUIElements();
        //The svg's viewport size is set in CSS (1px + visible overflow): a 0-sized svg doesn't render at all.
        this.svg = element({tag: "svg", namespace: SvgNamespace}) as SVGSVGElement;
        this.line = element({tag: "line", namespace: SvgNamespace}) as SVGLineElement;
        this.hitLine = element({tag: "line", namespace: SvgNamespace}) as SVGLineElement;
        gradum(this.hitLine).setAttribute("stroke", "transparent").setAttribute("pointer-events", "stroke");

        this.startHandle = StickyLineHandle.create({classes: "handle"}) as StickyLineHandle;
        this.endHandle = StickyLineHandle.create({classes: "handle"}) as StickyLineHandle;

        for (const end of ["start", "end"] as const) {
            const handle = end === "start" ? this.startHandle : this.endHandle;
            //A handle is part of the line, not a thing of its own: deleting one deletes the line,
            //and dragging one moves that end of the line rather than the handle. The handle is put
            //back where the line says by updateHandles, so the line's two points stay the only
            //truth and nothing has to be copied back.
            handle.delete = () => {
                this.element.delete();
                //Answered, so the delete tool stops here rather than offering the press on upwards.
                return true;
            };
            handle.move = (delta: Point) => this.element.moveEnd(end, delta);
            gradum(handle).metadata.set(false, MetadataKey.selectable);
        }
    }

    protected setupUILayout() {
        super.setupUILayout();
        gradum(this.svg).addChild([this.line, this.hitLine]);
        gradum(this).addChild([this.svg, this.startHandle, this.endHandle]);
    }

    @effect private updateHandles() {
        //Both points read before either handle is moved, so that writing the first cannot cost this
        //effect its hold on the second.
        const {start, end} = this.model;
        this.startHandle.position = new Point(start);
        this.endHandle.position = new Point(end);
    }

    @effect private updateLines() {
        this.updateLine(this.line);
        this.updateLine(this.hitLine);
    }

    @effect private updateThickness() {
        gradum(this.line).setAttribute("stroke-width", this.model.thickness);
        this.startHandle.style.borderWidth = this.model.thickness + "px";
        this.endHandle.style.borderWidth = this.model.thickness + "px";
    }

    @effect private updateHitThickness() {
        gradum(this.hitLine).setAttribute("stroke-width", this.model.hitThickness);
    }

    @effect private updateColor() {
        gradum(this.line).setAttribute("stroke", this.model.color);
        this.startHandle.style.borderColor = this.model.color;
        this.endHandle.style.borderColor = this.model.color;
    }

    private updateLine(line: SVGLineElement) {
        line.setAttribute("x1", String(this.model.start.x));
        line.setAttribute("y1", String(this.model.start.y));
        line.setAttribute("x2", String(this.model.end.x));
        line.setAttribute("y2", String(this.model.end.y));
    }
}

export {StickyLineView};
