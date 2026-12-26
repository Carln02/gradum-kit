import {Coordinate} from "gradum-kit";
import type {StickyLine} from "./stickyLine";

/** A sticky line as it is stored: its two ends. */
export type SyncedStickyLine = {
    start?: Coordinate,
    end?: Coordinate
};

declare module "gradum-kit" {
    interface GradumElementTagNameMap {
        "sticky-line": StickyLine
    }
}

/** @description The name the sticky-lines substrate is registered under. */
export const StickyLinesSubstrateName = "stickyLines";

/**
 * @description What a host can offer to make its own lines, e.g. to write them into its document rather
 * than have {@link AddStickyLineTool} create them.
 */
export type StickyLineHost = {
    createStickyLine(start: Coordinate, end: Coordinate): StickyLine
};
