import {Anchor, GradumElementProperties, Point} from "gradum-kit";

/** @description Which way a toolbar's lines of tools run. */
export type ToolbarOrientation = "horizontal" | "vertical";

export type ToolbarProperties = GradumElementProperties & {
    entries?: HTMLElement[],
    orientation?: ToolbarOrientation,
    size?: Point,
    reorderable?: boolean,
    dragGroup?: string,
    resizeCorners?: Anchor[],
};
