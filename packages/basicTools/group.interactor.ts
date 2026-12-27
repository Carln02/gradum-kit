import {GradumInteractor, GradumEvent, GradumEventName, gradum, listener, GradumContextManager} from "@gradum-kit/core";

//Repeats what the user does to one selected object on the others.
class GroupInteractor extends GradumInteractor {
    public keyName = "group";
    /**
     * @description Whether an action is repeated on selected objects at other levels than the one acted on (see
     * `GradumContextManager.getLevel`). Turned off, dragging a card leaves a selected clip inside it where it is,
     * rather than carrying it along inside a thing that already moves. Defaults to `false`.
     */
    public acrossLevels: boolean = false;
    /**
     * @description Whether an action is repeated on selected objects whose level parent (see
     * `GradumContextManager.getLevelParent`) is of another class than that of the one acted on. Turned off,
     * dragging a clip in a card leaves a selected clip in a track where it is. Defaults to `true`.
     */
    public acrossParents: boolean = true;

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

        const level = this.context.getLevel(original);
        const parentClass = this.parentClassOf(original);
        this.context.apply(object => {
            if (object === original) return;
            if (!this.acrossLevels && this.context.getLevel(object) !== level) return;
            if (!this.acrossParents && this.parentClassOf(object) !== parentClass) return;
            gradum(object as Node).executeAction(type, toolName, e, undefined, original, this.manager);
        });
    }

    //The class of what an object's level counts from, if anything.
    protected parentClassOf(object: object): Function {
        return this.context.getLevelParent(object)?.constructor;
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

export {GroupInteractor};
