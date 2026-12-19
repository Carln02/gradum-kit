import {GradumInteractor, GradumEvent, GradumEventName, gradum, listener, GradumContextManager} from "../../../../build/gradum-kit.esm";

//Repeats what the user does to one selected object on the others.
export class GroupInteractor extends GradumInteractor {
    public keyName = "group";

    public accessor target: Node = document.body;

    public get context(): GradumContextManager {
        return this.manager.contextManager;
    }
    //Fires right before any input event. The event itself then takes care of the object it landed on.
    @listener() protected interact(e: GradumEvent) {
        const type = e.inputEventName;
        const {original, toolName} = this.findAction(e);
        if (!this.context.has(original) || !toolName) return;
        //Clicks with the select tool are what changes the selection, so they only concern the object clicked.
        if (toolName === "select" && (type === GradumEventName.clickStart || type === GradumEventName.click)) return;

        this.context.apply(object => {
            if (object === original) return;
            gradum(object as Node).executeAction(type, toolName, e, undefined, original, this.manager);
        });
    }

    //The selected object the event acts on, if any, and the tool it does so with. A handle acts on its own object, with its own tool.
    protected findAction(e: GradumEvent): {original?: Node, toolName?: string} {
        let node = e.target as Node;
        let toolName: string = e.toolName;
        let embedded: Node;
        while (node) {
            if (!embedded && (embedded = gradum(node).getEmbeddedToolTarget(this.manager))) {
                toolName = gradum(node).getToolName(this.manager);
                node = embedded;
            }
            if (this.context.has(node)) return {original: node, toolName};
            node = node.parentNode;
        }
        return {};
    }
}
