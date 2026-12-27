import {
    Anchor,
    AnchorPoint,
    signal,
    effect,
    define,
    GradumElement,
    gradum
} from "@gradum-kit/core";

class SelectionBoxHandle extends GradumElement {
    @signal public anchor: Anchor;
    @signal public outside: boolean = false; //Next to the corner, out of the box, rather than centered on it

    @effect private updateAnchor() {
        const corner = AnchorPoint.enumToPoint(this.anchor);
        const shift = (side: number) => !this.outside ? -50 : side < 0 ? -100 : 0;
        gradum(this).setStyles({
            left: `${(corner.x + 100) / 2}%`,
            top: `${(corner.y + 100) / 2}%`,
            transform: `translate(${shift(corner.x)}%, ${shift(corner.y)}%)`
        });
    }

    public retarget(target: Node) {
        gradum(this).embedTool(target);
    }
}

define(SelectionBoxHandle, "selection-box-handle");

export {SelectionBoxHandle};
