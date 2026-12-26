import {StickyLinesSubstrateConstrainer} from "../../../../demoPackages/stickyLines/stickyLines.substrateConstrainer";

//The sticky lines, which are children of the canvas element, and the painted shapes they can hold.
export class CanvasStickyLinesConstrainer extends StickyLinesSubstrateConstrainer {
    //The canvas element the shapes are painted in is a child too, but not something a line can hold.
    protected canBeHeld(entry: object): boolean {
        return super.canBeHeld(entry) && !(entry instanceof HTMLCanvasElement);
    }
}
