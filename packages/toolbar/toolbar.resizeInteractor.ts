import {
    Anchor,
    AnchorPoint,
    DefaultEventName,
    define,
    effect,
    gradum,
    GradumDragEvent,
    GradumElement,
    GradumInteractor,
    Propagation,
    signal
} from "@gradum-kit/core";
import type {Toolbar} from "./toolbar";

/** @description A grip on one corner of a toolbar. */
class ToolbarResizeHandle extends GradumElement {
    @signal public corner: Anchor = Anchor.TopRight;

    public initialize() {
        super.initialize();
        effect(() => {
            const corner = AnchorPoint.enumToPoint(this.corner);
            gradum(this).setStyles({left: `${(corner.x + 100) / 2}%`, top: `${(corner.y + 100) / 2}%`});
            //Diagonal corners resize along one diagonal, the others along the other.
            gradum(this).setStyle("cursor", corner.x * corner.y < 0 ? "nesw-resize" : "nwse-resize");
        });
    }
}

define(ToolbarResizeHandle, "toolbar-resize-handle");

/**
 * @description Gives a toolbar a grip on each of its {@link Toolbar.resizeCorners}. Dragging one resizes the
 * toolbar, whichever tool is out.
 */
class ToolbarResizeInteractor extends GradumInteractor<Toolbar> {
    public handles: ToolbarResizeHandle[] = [];

    protected setupUIElements() {
        super.setupUIElements();
        this.handles = (this.element.resizeCorners ?? []).map(corner =>
            ToolbarResizeHandle.create({corner}) as ToolbarResizeHandle);
    }

    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild(this.handles);
    }

    protected setupUIListeners() {
        super.setupUIListeners();
        this.handles.forEach(handle => gradum(handle).on(DefaultEventName.drag, (e: GradumDragEvent) => {
            this.element.resize(e.deltaPosition, handle.corner);
            return Propagation.stopPropagation;
        }));
    }
}

export {ToolbarResizeHandle, ToolbarResizeInteractor};
