import {GradumEvent, MetadataKey} from "@gradum-kit/core";

/**
 * @callback GroupRepeatCheck
 * @description A check run before the {@link GroupInteractor} repeats an action on the other selected objects.
 * @param {GradumEvent} e - The event acted with.
 * @param {string} toolName - The tool the action is made with.
 * @param {Node} original - The selected object the action was made on.
 * @returns {boolean | void} `false` to keep the action to that object alone. Anything else lets it be repeated.
 */
type GroupRepeatCheck = (e: GradumEvent, toolName: string, original: Node) => boolean | void;

/**
 * @type {SelectionBoxPlacement}
 * @description Where a {@link SelectionBox} sits, and the space it measures its target in:
 * - `"screen"`: in the page's body, over the target as it appears on the screen. It works wherever the target
 *   is, but has to follow it when anything pans or zooms it;
 * - `"beside"`: in the target's own parent, measured in the scaled space (see `GradumEvent.scaledPosition`).
 *   Whatever pans or zooms the parent carries the box along, so this suits a canvas whose objects are placed in
 *   its scaled space;
 * - `"inside"`: in the target itself, covering it. The box takes on the target's own transform and layout, so
 *   it suits targets placed by their container rather than by a position, such as a strip in a timeline. The
 *   target has to be positioned (not `static`) for the box to cover it.
 */
type SelectionBoxPlacement = "screen" | "beside" | "inside";

declare module "@gradum-kit/core" {
    interface MetadataKeys {
        /**
         * @description Whether, and which way, the resize tool and the selection box's resize grips apply: `true`
         * (or `Axis.both`) for every way, `Axis.horizontal` (or `"horizontal"`) or `Axis.vertical` for that axis only,
         * `false` (or `Axis.none`) for none. An object resizing along one axis gets no corner grips, and the resize
         * tool keeps to its axis. When missing, the object's `modifiable` answers: see {@link resizeAxis}.
         */
        resizable: string,

        /**
         * @description Whether the rotate tool and the selection box's rotate grips apply. When missing, the
         * object's `modifiable` answers: see {@link hasTrait}.
         */
        rotatable: string,

        /** @description Whether the delete tool applies. When missing, the object's `modifiable` answers. */
        deletable: string,

        /** @description Whether the select tool moves the object. When missing, the object's `modifiable` answers. */
        movable: string,

        /** @description Whether the bucket tool paints the object. When missing, the object's `modifiable` answers. */
        paintable: string,

        /**
         * @description Which edge grips the selection box shows: `true` (or `Axis.both`) for all four,
         * `Axis.horizontal` (or `"horizontal"`) for the left and right ones, `Axis.vertical` for the top and bottom ones,
         * `false` for none. They show only along the axis the object can be resized in (see {@link resizeAxis}). When
         * missing, an object resizing along one axis has that axis's edge grips, and any other has none.
         */
        edgeResizable: string,

        /**
         * @description Set on a part of an object, such as a slider in a card, whether a press that starts on it
         * belongs to it: the tools then leave the object around it alone, neither selecting, moving, resizing,
         * turning, painting nor deleting it. Tools carried by the part itself still apply, such as the selection
         * box's grips. Read as `false` when missing. The selection box sets it on itself. See {@link hasTrait}.
         */
        preventModification: string,

        /** @description Whether selecting the object shows a selection box. Read as `true` when missing. */
        selectionBox: string
    }
}

//Names already set, before the package loaded, are kept.
MetadataKey.resizable ??= "resizable";
MetadataKey.rotatable ??= "rotatable";
MetadataKey.deletable ??= "deletable";
MetadataKey.movable ??= "movable";
MetadataKey.paintable ??= "paintable";
MetadataKey.edgeResizable ??= "edgeResizable";
MetadataKey.preventModification ??= "preventModification";
MetadataKey.selectionBox ??= "selectionBox";

export {GroupRepeatCheck, SelectionBoxPlacement};