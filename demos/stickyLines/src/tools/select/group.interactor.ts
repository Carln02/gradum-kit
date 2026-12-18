import {GradumInteractor, GradumEvent, GradumEventName, gradum, listener} from "../../../../../build/gradum-kit.esm";

const dragEvents: string[] = [GradumEventName.dragStart, GradumEventName.drag, GradumEventName.dragEnd];

//Repeats what the user does to one selected object on the others.
export class GroupInteractor extends GradumInteractor {
    public keyName = "group";
    //The body rather than the canvas, because the handles of the selection boxes sit outside the canvas.
    public accessor target: Node = document.body;

    //Fires right before any input event. The event itself then takes care of the object it landed on.
    @listener() protected interact(e: GradumEvent) {
        const type = e.inputEventName;
        const {original, toolName} = this.findAction(e);
        if (!toolName || !this.isShared(type, toolName)) return;

        const context = this.manager.contextManager;
        if (!context.has(original)) return;
        context.apply(object => {
            if (object !== original) gradum(object as Node).executeAction(type, toolName, e, undefined, original, this.manager);
        });
    }

    //Clicks with the select tool are what changes the selection, so they only concern the object clicked.
    protected isShared(type: string, toolName: string): boolean {
        return dragEvents.includes(type) || (type === GradumEventName.click && toolName !== "select");
    }

    //The selected object the event acts on, if any, and the tool it does so with. A handle acts on its own object, with its own tool.
    protected findAction(e: GradumEvent): {original?: Node, toolName?: string} {
        for (let node = e.target as Node; node; node = node.parentNode) {
            const embedded = gradum(node).getEmbeddedToolTarget(this.manager);
            if (embedded) return {original: embedded, toolName: gradum(node).getToolName(this.manager)};
            if (this.manager.contextManager.has(node)) return {original: node, toolName: e.toolName};
        }
        return {};
    }
}
