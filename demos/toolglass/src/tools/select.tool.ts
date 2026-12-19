import {
    GradumTool, GradumDragEvent, GradumEvent, gradum, Coordinate, Propagation, behavior
} from "../../../../build/gradum-kit.esm";
import {SelectionBox} from "../selectionBox/selectionBox";

//Select tool
export class SelectTool extends GradumTool {
    public toolName = "select"; //Define the tool name
    public activeClasses = "selecting"; //Marks the page while this tool is out, which is when the handles show

    //Pressing an object selects it, or toggles it with shift held. Pressing one that is already selected leaves
    //the others selected, so that they can be dragged together. Pressing the background clears the selection.
    @behavior() public clickStart(e: GradumEvent, el: Node) {
        if (this.isOnSelectionBox(e)) return Propagation.propagate;
        const context = this.manager.contextManager;
        const shift = e.keys.includes("Shift");

        if (this.isSelectable(el)) {
            if (!shift) context.has(el) || context.set(el);
            else if (context.has(el)) context.remove(el);
            else context.add(el);
            return Propagation.stopPropagation;
        }
        //The canvas rather than the page, so that picking a tool in the toolbar leaves the selection alone.
        if (gradum(el).metadata?.get("substrate") && !shift) context.clear();
    }

    //Released without dragging: only the object clicked stays selected.
    @behavior() public click(e: GradumEvent, el: Node) {
        if (this.isOnSelectionBox(e) || e.keys.includes("Shift") || !this.isSelectable(el)) return Propagation.propagate;
        this.manager.contextManager.set(el);
        return Propagation.stopPropagation;
    }

    protected isSelectable(el: Node): boolean {
        const metadata = gradum(el).metadata;
        return !!metadata?.get("modifiable") && metadata.get("selectionBox") !== false;
    }

    protected isOnSelectionBox(e: GradumEvent): boolean {
        return !!gradum(e.target).closest(SelectionBox);
    }

    //Equivalent to gradum(tool).addToolBehavior("gradum-drag", "select", (e, el) => {...});
    @behavior() public drag(e: GradumDragEvent, el: Node) {
        try {
            if (!gradum(el).metadata?.get("modifiable")) return Propagation.propagate;
            if ("move" in el && typeof el.move === "function") el.move(e.deltaPosition);
            else if ("translate" in el && typeof el.translate === "function") el.translate(e.deltaPosition);
            else if ("position" in el && typeof el.position === "object") el.position = e.deltaPosition.add(el.position as Coordinate);
            else return Propagation.propagate;
            return Propagation.stopPropagation;
        } catch (e) {return Propagation.stopPropagation}
    }
}
