import {afterEach, describe, expect, it, vi} from "vitest";
import {GradumElement} from "../gradumElement";
import {define} from "../../decorators/define/define";

class DefinedBase extends GradumElement {}
define(DefinedBase, "defined-base-element");

class UndefinedChild extends DefinedBase {}

class DefinedChild extends DefinedBase {}
define(DefinedChild, "defined-child-element");

describe("creating a subclass that was never defined", () => {
    afterEach(() => vi.restoreAllMocks());

    it("logs an error naming the class, and what was built instead", () => {
        const error = vi.spyOn(console, "error").mockImplementation(() => {});
        const created = UndefinedChild.create();
        expect(created).toBeInstanceOf(DefinedBase);
        expect(created).not.toBeInstanceOf(UndefinedChild);
        expect(error).toHaveBeenCalledTimes(1);
        expect(error.mock.calls[0][0]).toContain("UndefinedChild was created but never defined");
        expect(error.mock.calls[0][0]).toContain("DefinedBase");
    });

    it("logs nothing for a defined class", () => {
        const error = vi.spyOn(console, "error").mockImplementation(() => {});
        expect(DefinedChild.create()).toBeInstanceOf(DefinedChild);
        expect(DefinedBase.create()).toBeInstanceOf(DefinedBase);
        expect(error).not.toHaveBeenCalled();
    });
});
