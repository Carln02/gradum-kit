import {describe, it, expect, vi, afterEach} from "vitest";
import {expose} from "../expose";

class Inner {
    public id = "inner";
    public color = "red";
}

class Host {
    public model = new Inner();
    @expose("model", false) public id: string;
    @expose("model") public color: string;
}

describe("@expose without a setter", () => {
    afterEach(() => vi.restoreAllMocks());

    it("does not warn when the instance is created", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const host = new Host();
        expect(host.id).toBe("inner");
        expect(warn).not.toHaveBeenCalled();
    });

    it("warns when assigned to, and leaves the inner value unchanged", () => {
        const host = new Host();
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        host.id = "other";
        expect(host.id).toBe("inner");
        expect(warn).toHaveBeenCalledTimes(1);
        expect(warn.mock.calls[0][0]).toContain("id");
    });

    it("does not warn for an exposed setter, or the imperative form with one", () => {
        const host = new Host();
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        host.color = "blue";
        const other: any = {model: new Inner()};
        expose(other, "model", "color");
        other.color = "green";
        expect([host.model.color, other.model.color]).toEqual(["blue", "green"]);
        expect(warn).not.toHaveBeenCalled();
    });

    it("warns in the imperative read-only form", () => {
        const other: any = {model: new Inner()};
        expose(other, "model", "id", false);
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        other.id = "x";
        expect(other.id).toBe("inner");
        expect(warn).toHaveBeenCalledTimes(1);
    });
});
