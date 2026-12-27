import {Coordinate} from "@gradum-kit/core";
import type {StickyLine} from "./stickyLine";

/** A sticky line as it is stored: its two ends. */
type SyncedStickyLine = {
    start?: Coordinate,
    end?: Coordinate
};

declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "sticky-line": StickyLine
    }
}

/** @description The name the sticky-lines substrate is registered under. */
const StickyLinesSubstrateName = "stickyLines";

/**
 * @description What a host can offer to make its own lines, e.g. to write them into its document rather
 * than have {@link AddStickyLineTool} create them.
 */
type StickyLineHost = {
    createStickyLine(start: Coordinate, end: Coordinate): StickyLine
};

export {SyncedStickyLine, StickyLinesSubstrateName, StickyLineHost};
