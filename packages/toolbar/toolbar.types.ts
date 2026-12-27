import {Anchor, GradumElementProperties, Point} from "@gradum-kit/core";

/** @description Which way a toolbar's lines of tools run. */
type ToolbarOrientation = "horizontal" | "vertical";

type ToolbarProperties = GradumElementProperties & {
    entries?: HTMLElement[],
    orientation?: ToolbarOrientation,
    size?: Point,
    reorderable?: boolean,
    dragGroup?: string,
    resizeCorners?: Anchor[],
};

export {ToolbarOrientation, ToolbarProperties};
