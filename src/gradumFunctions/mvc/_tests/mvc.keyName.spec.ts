import {describe, it, expect, vi, afterEach} from "vitest";
import {GradumElement} from "../../../gradumElement/gradumElement";
import {GradumOperator} from "../../../mvc/operator/operator";
import {GradumConstrainer} from "../../../mvc/constrainer/constrainer";
import {define} from "../../../decorators/define/define";
import {constrainer} from "../../../decorators/mvc";
import {gradum} from "../../../gradumFunctions/gradumFunctions";

class StickyLineConstrainer extends GradumConstrainer {public constrainerName = "stickyLine";}
class StickyLineSnapOperator extends GradumOperator {}
class StickyLineOperator extends GradumOperator {}

class StickyLine extends GradumElement {
    public static defaultProperties = {constrainers: StickyLineConstrainer};
    @constrainer() public stickyLineConstrainer: StickyLineConstrainer;
}
define(StickyLine, "test-key-sticky-line");

class DashedStickyLine extends StickyLine {}
define(DashedStickyLine, "test-key-dashed-sticky-line");

afterEach(() => vi.restoreAllMocks());

describe("the key a piece derives from its class name", () => {
    it("drops the element's name and the role", () => {
        const line = StickyLine.create() as StickyLine;
        gradum(line).addOperator(StickyLineSnapOperator);
        expect(gradum(line).getOperator("snap")).toBeInstanceOf(StickyLineSnapOperator);
    });

    it("keeps the element's name when the piece is named after it alone", () => {
        const line = StickyLine.create() as StickyLine;
        expect(gradum(line).getConstrainer("stickyLine")).toBeInstanceOf(StickyLineConstrainer);
        expect(line.stickyLineConstrainer).toBeInstanceOf(StickyLineConstrainer);
    });

    it("does the same on a subclass of the element", () => {
        const line = DashedStickyLine.create() as DashedStickyLine;
        expect(gradum(line).getConstrainer("stickyLine")).toBeInstanceOf(StickyLineConstrainer);
    });

    it("gives two such pieces of different roles their own lookups, and none an empty key", () => {
        const line = StickyLine.create() as StickyLine;
        expect(gradum(line).addOperator(StickyLineOperator)).toBe(true);
        expect(gradum(line).getOperator("stickyLine")).toBeInstanceOf(StickyLineOperator);
        expect(gradum(line).getOperator("")).toBeUndefined();
    });

    it("warns when a class has no name to derive a key from", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const line = StickyLine.create() as StickyLine;
        const Anonymous = (() => class extends GradumOperator {})();
        gradum(line).addOperator(Anonymous);
        expect(warn).toHaveBeenCalledWith(expect.stringContaining("keyName"));
    });
});
