import {GradumTool, GradumDragEvent, gradum, Coordinate, Point, Propagation, behavior, Anchor} from "../../../../build/gradum-kit/gradum-kit.esm";

//Resize tool
export class ResizeTool extends GradumTool {
    public toolName = "resize"; //Define the tool name

    //The corner to pin while resizing. Set by whichever handle is taken up, through its onEngage.
    public anchor: Anchor | Point = Anchor.Center;

    //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "resize", (e, el) => {...});
    @behavior() public drag(e: GradumDragEvent, el: Node) {
        try {
            if (!gradum(el).metadata?.get("modifiable")) return Propagation.propagate;
            if ("resize" in el && typeof el.resize === "function") el.resize(e.deltaPosition, this.anchor, e.keys.includes("Shift"));
            else if ("size" in el && typeof el.size === "object") el.size = e.deltaPosition.add(el.size as Coordinate);
            else return Propagation.propagate;
            return Propagation.stopPropagation;
        } catch (e) {return Propagation.stopPropagation}
    }
}