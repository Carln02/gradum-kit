import {
    Anchor,
    define,
    effect,
    gradum,
    GradumElement,
    Shown,
    StatefulReifect
} from "../../../../build/gradum-kit.esm";
import {Handle} from "./handle";
import {getRect} from "../utils/getRect";
import "./selectionBox.css";
import {RotateTool} from "../tools/rotate.tool";
import {ResizeTool} from "../tools/resize.tool";

//Module-level rather than a static: a private static makes TypeScript reduce `Gradum<this>` to `never`.
const corners = [Anchor.TopLeft, Anchor.TopRight, Anchor.BottomLeft, Anchor.BottomRight];

export class SelectionBox extends GradumElement {
    public resizeHandles: Handle[] = [];
    public rotateHandles: Handle[] = [];

    protected stopTracking: () => void;

    public initialize() {
        gradum(this).showTransition = new StatefulReifect({
            states: Shown,
            styles: state => "display: " + (state === Shown.visible ? "block" : "none")
        });
        super.initialize();
    }

    public clear() {
        this.stopTracking?.();
        this.stopTracking = undefined;
    }

    protected setupUIElements() {
        super.setupUIElements();
        this.rotateHandles = corners.map(anchor => Handle.create({anchor, outside: true, classes: "rotate-handle", tools: RotateTool}));
        this.resizeHandles = corners.map(anchor => Handle.create({anchor, classes: "resize-handle", tools: ResizeTool}));
    }

    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild([...this.rotateHandles, ...this.resizeHandles]);
    }

    public retarget(target: Node) {
        this.clear();
        gradum(this).show(!!target);
        if (!target) return;

        this.resizeHandles.forEach(handle => handle.retarget(target));
        this.rotateHandles.forEach(handle => handle.retarget(target));

        this.stopTracking = effect(() => {
            const rect = getRect(target);
            if (!rect) return;
            gradum(this).setStyles({
                transform: `translate(${rect.topLeft.x}px, ${rect.topLeft.y}px) rotate(${rect.angleRad ?? 0}rad)`,
                width: `${rect.width}px`,
                height: `${rect.height}px`,
            });
        });
    }
}

define(SelectionBox, "demo-selection-box");
