import {
    Anchor,
    define,
    effect,
    gradum,
    GradumElement
} from "@gradum-kit/core";
import {SelectionBoxHandle} from "./selectionBox.handle";
import "./selectionBox.css";
import {RotateTool} from "../rotate.tool";
import {ResizeTool} from "../resize.tool";

//Module-level rather than a static: a private static makes TypeScript reduce `Gradum<this>` to `never`.
const corners = [Anchor.TopLeft, Anchor.TopRight, Anchor.BottomLeft, Anchor.BottomRight];

class SelectionBox extends GradumElement {
    public resizeHandles: SelectionBoxHandle[] = [];
    public rotateHandles: SelectionBoxHandle[] = [];
    /** @description The object the box frames, if any. */
    public target: Node;

    protected stopTracking: () => void;

    public initialize() {
        gradum(this).showTransition = gradum().makeDisplayTransition("block");
        super.initialize();
    }

    public clear() {
        this.stopTracking?.();
        this.stopTracking = undefined;
    }

    protected setupUIElements() {
        super.setupUIElements();
        this.rotateHandles = corners.map(anchor => SelectionBoxHandle.create({anchor, outside: true, classes: "rotate-handle", tools: RotateTool}));
        this.resizeHandles = corners.map(anchor => SelectionBoxHandle.create({anchor, classes: "resize-handle", tools: ResizeTool}));
    }

    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild([...this.rotateHandles, ...this.resizeHandles]);
    }

    public retarget(target: Node) {
        this.clear();
        this.target = target;
        gradum(this).show(!!target);
        if (!target) return;

        this.resizeHandles.forEach(handle => handle.retarget(target));
        this.rotateHandles.forEach(handle => handle.retarget(target));

        this.stopTracking = effect(() => {
            //On the screen: the box sits in the body, whatever pans or zooms the target.
            const rect = gradum(target, true).getRect();
            if (!rect) return;
            gradum(this).setStyles({
                transform: `translate(${rect.topLeft.x}px, ${rect.topLeft.y}px) rotate(${rect.angleRad ?? 0}rad)`,
                width: `${rect.width}px`,
                height: `${rect.height}px`,
            });
        });
    }
}

define(SelectionBox, "selection-box");

export {SelectionBox};
