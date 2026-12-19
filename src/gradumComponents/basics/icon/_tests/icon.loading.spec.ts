import {gradum} from "../../../../gradumFunctions/gradumFunctions";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {GradumIcon} from "../icon";
import {GradumIconSwitch} from "../iconSwitch/iconSwitch";
import {GradumDrawer} from "../../../containers/drawer/drawer";
import {Side} from "../../../../types/enums.types";

describe("icon loading", () => {
    let requested: string[];
    const wait = () => new Promise(resolve => setTimeout(resolve, 20));

    beforeEach(() => {
        requested = [];
        //jsdom has no ResizeObserver, which the drawer uses.
        vi.stubGlobal("ResizeObserver", class {observe() {} unobserve() {} disconnect() {}});
        vi.stubGlobal("fetch", async (path: string) => {
            requested.push(path);
            return {ok: true, text: async () => `<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0"/></svg>`};
        });
    });
    afterEach(() => {vi.unstubAllGlobals()});

    it("colors an icon given its color at creation, once loaded", async () => {
        const onLoaded = vi.fn();
        const icon = GradumIcon.create({icon: "share", iconColor: "#ff0000", onLoaded});
        const plain = GradumIcon.create({icon: "share"});
        await wait();
        expect((icon.element as SVGElement).style.fill).not.toBe("");
        expect((plain.element as SVGElement).style.fill).toBe("");
        expect(onLoaded).toHaveBeenCalledTimes(1);
        expect(onLoaded.mock.calls[0][0]).toBe(icon.element);
    });

    it("shows its image in a deep clone", async () => {
        const icon = GradumIcon.create({icon: "share"});
        await wait();
        const clone = gradum(icon).clone({deepCloneNodes: true}) as GradumIcon;
        await wait();
        expect(clone.querySelectorAll("svg")).toHaveLength(1);
        expect(clone.element).toBe(clone.querySelector("svg"));
        expect(icon.querySelectorAll("svg")).toHaveLength(1);
    });

    it("tells when there is no such icon, unless another one was asked for since", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        vi.stubGlobal("fetch", async (path: string) => ({
            ok: !path.includes("missing"), text: async () => `<svg xmlns="http://www.w3.org/2000/svg"/>`
        }));
        const [onFailed, onFailedFirst] = [vi.fn(), vi.fn()];
        GradumIcon.create({icon: "missing", onFailed});
        const replaced = GradumIcon.create({icon: "missing", onFailed: onFailedFirst});
        replaced.icon = "share";
        await wait();
        expect(onFailed).toHaveBeenCalledTimes(1);
        expect(onFailedFirst).not.toHaveBeenCalled();
        vi.restoreAllMocks();
    });

    it("loads a switch under the name of its default state only", async () => {
        const icon = GradumIconSwitch.create({
            icon: "chevron", switchReifect: {states: ["left", "right"]}, defaultState: "left",
            appendStateToIconName: true
        } as any) as GradumIconSwitch<any>;
        await wait();
        expect(requested).toEqual(["chevron-left.svg"]);
        icon.switchReifect.apply("right", icon);
        await wait();
        expect(requested).toEqual(["chevron-left.svg", "chevron-right.svg"]);
        expect(icon.children).toHaveLength(1);
    });

    it("never loads a drawer's icon without its side", async () => {
        GradumDrawer.create({icon: "chevron", side: Side.left} as any);
        await wait();
        expect(requested).toContain("chevron-left.svg");
        expect(requested).not.toContain("chevron.svg");
    });

    it("reads plain text attributes when attached before being initialized", async () => {
        const errors = vi.fn((e: ErrorEvent) => e.preventDefault());
        window.addEventListener("error", errors);
        const created = GradumIcon.create({icon: "share", iconColor: "#ff0000", parent: document.body});
        const host = document.createElement("div");
        document.body.append(host);
        host.innerHTML = `<gradum-icon icon="link"></gradum-icon>`;
        await wait();
        window.removeEventListener("error", errors);

        expect(errors).not.toHaveBeenCalled();
        expect(created.icon).toBe("share");
        expect((created.element as SVGElement).style.fill).not.toBe("");
        expect((host.firstElementChild as GradumIcon).icon).toBe("link");
        expect(requested).toContain("link.svg");
        expect(created.children).toHaveLength(1);
    });
});
