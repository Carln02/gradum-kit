import {
    GradumInteractor,
    GradumEvent,
    GradumEventName,
    gradum,
    listener,
    GradumContextManager,
    GradumEmitter,
    GradumModel,
    GradumView,
    Delegate
} from "@gradum-kit/core";
import {GroupRepeatCheck} from "./basicTools.types";

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Repeats what the user does to one selected object on the others, unless one of its
 * {@link canRepeat} checks says no.
 */
class GroupInteractor<
    ElementType extends object = object,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumInteractor<ElementType, ViewType, ModelType, EmitterType> {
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

    /**
     * @description The tools whose clicks change the selection, which are therefore kept to the object clicked:
     * see {@link skipSelectionClicks}. Add the name of a select tool of your own. Defaults to `["select"]`.
     */
    public selectionToolNames: string[] = ["select"];

    /**
     * @description The check {@link canRepeat} starts with: a press or click with one of the
     * {@link selectionToolNames} changes the selection, so it only concerns the object clicked.
     */
    public readonly skipSelectionClicks: GroupRepeatCheck = (e, toolName) => {
        const type = e.inputEventName;
        return !(this.selectionToolNames.includes(toolName)
            && (type === GradumEventName.clickStart || type === GradumEventName.click));
    };

    /**
     * @description Checks run before an action is repeated on the other selected objects. If any returns
     * `false`, the action stays with the object it was made on. Holds {@link skipSelectionClicks} to begin with.
     *
     * @example
     * ```ts
     * const group = gradum(canvas).getInteractor("group") as GroupInteractor;
     * //Deleting stays with the object deleted.
     * group.canRepeat.add((e, toolName) => toolName !== "delete");
     * //Selection clicks are repeated after all.
     * group.canRepeat.remove(group.skipSelectionClicks);
     * ```
     */
    public readonly canRepeat: Delegate<GroupRepeatCheck> = new Delegate();

    public accessor target: Node = document.body;

    public get context(): GradumContextManager {
        return this.manager.contextManager;
    }

    public initialize() {
        super.initialize();
        this.canRepeat.add(this.skipSelectionClicks);
    }

    //Fires right before any input event. The event itself then takes care of the object it landed on.
    @listener() protected interact(e: GradumEvent) {
        const type = e.inputEventName;
        const {original, toolName} = this.findAction(e);
        if (!this.context.has(original) || !toolName) return;
        if (!this.canRepeat.every(e, toolName, original)) return;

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
