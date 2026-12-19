import {
    Anchor, AnchorPoint, signal, effect, define, GradumElement, gradum
} from "../../../../build/gradum-kit.esm";

export class Handle extends GradumElement {
    @signal public anchor: Anchor;

    @effect private updateAnchor() {
        const corner = AnchorPoint.enumToPoint(this.anchor);
        gradum(this).setStyles({
            left: `${(corner.x + 100) / 2}%`,
            top: `${(corner.y + 100) / 2}%`,
            transform: `translate(${corner.x < 0 ? -100 : 0}%, ${corner.y < 0 ? -100 : 0}%)`
        });
    }

    public retarget(target: Node) {
        gradum(this).embedTool(target);
    }
}

define(Handle, "demo-handle");