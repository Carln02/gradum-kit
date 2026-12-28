import {
    ConstrainerCallbackProperties,
    solver,
    gradum,
    GradumConstrainer,
    GradumEventName,
    GradumEmitter,
    GradumModel,
    GradumView, MetadataKey} from "@gradum-kit/core";
import {findOverlaps} from "./stickyLines.overlap";
import {StickyLine} from "./stickyLine";
import {StickyLinesSubstrateName} from "./stickyLine.types";

/**
 * @template {object} [ElementType=object] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Decides which line holds what: a line picks up whatever it comes to cover, or is dragged or
 * pushed onto it, and lets go of what is dragged or pushed off it. Where a line then puts what it holds is the
 * line's own business.
 *
 * Add it to the element the lines and objects are children of. When they sit deeper, extend it and
 * override {@link StickyLinesSubstrateConstrainer.createObjectList}, and
 * {@link StickyLinesSubstrateConstrainer.canBeHeld} for what a line may pick up.
 */
class StickyLinesSubstrateConstrainer<
    ElementType extends object = object,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumConstrainer<ElementType, ViewType, ModelType, EmitterType> {
    public constrainerName = StickyLinesSubstrateName;
    //The name a lookup uses is the piece's key, derived from the class name — `stickyLinesSubstrate`
    //here. Said outright so the two cannot drift apart as the class is renamed.
    public keyName = StickyLinesSubstrateName;

    public defaultQueue = [];

    /**
     * @description Whether a line may pick up this entry of the object list, which isn't a line. Override it
     * to leave out containers or decorations listed with the objects.
     * @param {object} entry - The entry.
     * @return {boolean} Whether a line can hold it.
     * @protected
     */
    protected canBeHeld(entry: object): boolean {
        //Not what something else places, such as the middles of an object list.
        return gradum(entry).metadata?.get(MetadataKey.modifiable) !== false;
    }

    @solver() protected refreshStickyLinesLists(properties: ConstrainerCallbackProperties) {
        const type = properties.eventType;
        //Nothing here moves on a move event: objects and lines alike are moved by the tools, on the drag
        //events. A move only ever arrives mid-drag naming the object already under way without saying so,
        //and acting on it would have the line take hold of the object itself halfway through the gesture.
        if (type === GradumEventName.move) return;

        const target = properties.target;
        if (!target || gradum(target).isFeedforward) return;

        const lines: object[] = [];
        const objects: object[] = [];
        for (const entry of this.objectList) {
            if (gradum(entry).isFeedforward) continue;
            if (entry instanceof StickyLine) {
                lines.push(entry);
                continue;
            }
            if (this.canBeHeld(entry)) objects.push(entry);
        }
        //A line that moves has to be asked the other way around: which objects does it now cover? Asking
        //only which lines cover the object would leave a line sweeping across the canvas picking up nothing.
        //It only ever picks up here, never lets go: what it holds travels with it, so an object leaves a
        //line by being dragged off it — which is the other branch, where the object is the one that moved.
        if (target instanceof StickyLine) {
            for (const object of findOverlaps(target, objects)) this.hold(target, object);
            return;
        }

        const overlaps = findOverlaps(target, lines);
        for (const line of lines) {
            if (overlaps.includes(line)) this.hold(line, target);
            else this.release(line, target);
        }

        //A line holds whatever is on it, however it got there: dragged, or pushed there by a pusher. One not
        //dragged is placed straight away, as the line does for what it carries.
        for (const line of lines) {
            const held = gradum(line).getConstrainerObjectList();
            for (const object of findOverlaps(line, objects)) {
                if (object === target || held.has(object)) continue;
                this.hold(line, object);
                gradum(line).getConstrainer("stickyLine")?.solve({eventTarget: object as Node});
            }
        }
    }

    /**
     * @description Have the line hold the object. The line itself does the placing, and stands a copy
     * on itself while the object is being dragged.
     * @param {object} line - The line doing the holding.
     * @param {object} object - The object it should hold.
     * @protected
     */
    protected hold(line: object, object: object): void {
        gradum(line).getConstrainerObjectList().add(object);
    }

    /**
     * @description Have the line let go of the object. What it was keeping for it — its spot along the
     * line, and any copy standing there — goes when the list does.
     * @param {object} line - The line letting go.
     * @param {object} object - The object it should let go of.
     * @protected
     */
    protected release(line: object, object: object): void {
        gradum(line).getConstrainerObjectList().remove(object);
    }
}

export {StickyLinesSubstrateConstrainer};
