import {describe, expect, it, vi} from "vitest";
import {GradumMarkingMenu} from "../markingMenu";
import {Point} from "../../../datatypes/point/point";
import {Anchor} from "../../../../types/enums.types";
import {gradum} from "../../../../gradumFunctions/gradumFunctions";

describe("GradumMarkingMenu", () => {
    const make = (count: number) => GradumMarkingMenu.create({
        parent: document.body, angleSkew: 0, entries: Array.from({length: count}, () => document.createElement("div"))
    } as any) as GradumMarkingMenu;

    it("starts hidden with nothing selected, and shows at the given position", () => {
        const menu = make(4);
        expect(gradum(menu).isShown).toBe(false);
        expect(menu.selectedEntry).toBeUndefined();
        //Right away, so that it doesn't flash when created.
        expect(menu.style.visibility).toBe("hidden");
        menu.show(true, new Point(100, 200));
        expect(gradum(menu).isShown).toBe(true);
        expect(menu.position.equals(100, 200)).toBe(true);
        menu.show();
        expect(gradum(menu).isShown).toBe(false);
    });

    it("finds the entry in each direction, starting at the top and going clockwise", () => {
        const menu = make(4);
        menu.show(true, new Point(100, 100));
        const at = (x: number, y: number) => menu.entries.indexOf(menu.getEntryInDirection(new Point(x, y)));
        expect([at(100, 40), at(160, 100), at(100, 160), at(40, 100)]).toEqual([0, 1, 2, 3]);
        //Either side of the angle where a turn starts over.
        expect([at(40, 99), at(40, 101)]).toEqual([3, 3]);
        expect(at(105, 105)).toBe(-1);
    });

    it("chooses nothing in a direction where a partial arc has no entry", () => {
        //Five entries down the right-hand side, a sixth of a turn apart.
        const menu = make(5);
        Object.assign(menu, {startAngle: Math.PI / 6, endAngle: Math.PI * 5 / 6});
        menu.show(true, new Point(500, 500));
        const at = (x: number, y: number) => menu.entries.indexOf(menu.getEntryInDirection(new Point(500 + x, 500 + y)));
        expect([at(100, -170), at(200, 0), at(100, 150)]).toEqual([0, 2, 4]);
        //Opposite the arc, above it and below it.
        expect([at(-200, 0), at(0, -200), at(0, 200)]).toEqual([-1, -1, -1]);
        //Half a gap past either end still counts.
        const nearTheEnd = (turns: number) => new Point(Math.sin(turns), -Math.cos(turns)).mul(200).add(500, 500);
        expect(menu.entries.indexOf(menu.getEntryInDirection(nearTheEnd(Math.PI / 6 - 0.2)))).toBe(0);
        expect(menu.getEntryInDirection(nearTheEnd(Math.PI / 6 - 0.3))).toBeNull();
    });

    it("chooses an entry only as far from its direction as maxAngleFromEntry allows", () => {
        const menu = make(4);
        menu.show(true, new Point(100, 100));
        //30 degrees away from the right-hand entry.
        const off = new Point(100 + 60 * Math.cos(Math.PI / 6), 100 + 60 * Math.sin(Math.PI / 6));
        expect(menu.getEntryInDirection(off)).toBe(menu.entries[1]);
        menu.maxAngleFromEntry = 0.3;
        expect(menu.getEntryInDirection(off)).toBeNull();
        menu.maxAngleFromEntry = Math.PI;
        expect(menu.getEntryInDirection(off)).toBe(menu.entries[1]);
    });

    it("selects the entry in a direction", () => {
        const menu = make(4);
        const onSelect = vi.fn();
        menu.onSelect = onSelect;
        menu.show(true, new Point(100, 100));
        menu.selectEntryInDirection(new Point(101, 101));
        expect(onSelect).not.toHaveBeenCalled();
        menu.selectEntryInDirection(new Point(160, 100));
        expect(onSelect).toHaveBeenCalledWith(true, menu.entries[1], 1);
    });

    it("places the entries on the ring when shown", async () => {
        const menu = make(4);
        menu.show(true, new Point(100, 100));
        await new Promise(resolve => setTimeout(resolve, 50));
        expect(menu.entries[1].style.left).toBe("calc(50% + 50px)");
        expect(menu.entries[0].style.top).toBe("calc(50% - 45px)");

        //Through the selector as well.
        gradum(menu).show(false);
        await new Promise(resolve => setTimeout(resolve, 50));
        expect(menu.entries[1].style.left).toBe("calc(50% + 0px)");
        expect(menu.entries[1].style.opacity).toBe("0");
    });

    it("puts the anchor of its ellipse at its position", async () => {
        const menu = make(4);
        const wait = () => new Promise(resolve => setTimeout(resolve, 50));
        const center = () => [menu.center.x, menu.center.y];
        menu.show(true, new Point(100, 200));
        expect(menu.anchor.enum).toBe(Anchor.Center);
        expect(center()).toEqual([100, 200]);

        menu.anchor = Anchor.TopLeft;
        expect(center()).toEqual([150, 245]);
        await wait();
        expect(menu.style.transform).toBe("translate3d(calc(150px - 50%), calc(245px - 50%), 0)");
        //A point next to an entry gives that entry, wherever the ellipse is from the position.
        expect(menu.getEntryInDirection(new Point(210, 245))).toBe(menu.entries[1]);
        expect(menu.getEntryInDirection(new Point(105, 205))).toBeNull();

        menu.anchor = Anchor.BottomRight;
        expect(center()).toEqual([50, 155]);
        menu.anchor = new Point(0, -100);
        menu.semiMinor = 60;
        expect(center()).toEqual([100, 260]);
    });

    it("lays the entries out again when a property or the entries change", async () => {
        const menu = make(4);
        const wait = () => new Promise(resolve => setTimeout(resolve, 50));
        menu.show(true, new Point(100, 100));
        await wait();
        menu.semiMajor = 80;
        await wait();
        expect(menu.entries[1].style.left).toBe("calc(50% + 80px)");

        menu.startAngle = Math.PI / 2;
        menu.endAngle = Math.PI * 1.5;
        await wait();
        expect(menu.entries[0].style.left).toBe("calc(50% + 80px)");
        expect(menu.entries[3].style.left).toBe("calc(50% - 80px)");

        menu.select.enable(false, menu.entries[0]);
        await wait();
        expect(menu.entries[1].style.left).toBe("calc(50% + 80px)");

        const added = document.createElement("div");
        gradum(menu).addChild(added);
        await wait();
        expect(menu.entries).toContain(added);
        expect(added.style.left).toBe("calc(50% - 80px)");
    });

    it("replaces its transition, with one that can build on the previous styles", async () => {
        const menu = make(4);
        const wait = () => new Promise(resolve => setTimeout(resolve, 50));
        menu.show(true, new Point(100, 100));
        await wait();
        const transform = menu.entries[1].style.transform;
        const {in: shown, out: hidden} = menu.transition.styles;
        menu.transition = {styles: {
            in: (index, total, entry) => ({
                ...shown(index, total, entry) as object, zIndex: 5, transitionDelay: `${index}s`
            }),
            out: hidden
        }};
        await wait();
        expect(menu.entries[1].style.left).toBe("calc(50% + 50px)");
        expect(menu.entries[1].style.transform).toBe(transform);
        expect(menu.entries.map(entry => entry.style.transitionDelay)).toEqual(["0s", "1s", "2s", "3s"]);
        expect(menu.entries[1].style.zIndex).toBe("5");

        //Going back leaves nothing of it behind.
        menu.transition = {};
        await wait();
        expect(menu.entries[1].style.zIndex).toBe("");
        expect(menu.entries[1].style.transform).toBe(transform);
        expect(menu.entries[1].style.left).toBe("calc(50% + 50px)");
    });

    it("stays visible for its hide delay, without taking clicks", async () => {
        const menu = make(4);
        const wait = () => new Promise(resolve => setTimeout(resolve, 50));
        menu.show(true, new Point(100, 100));
        await wait();
        expect(menu.style.pointerEvents).toBe("");
        menu.hideDelay = 0.6;
        menu.show(false);
        await wait();
        expect(menu.style.transition).toBe("visibility 0.6s");
        expect(menu.style.pointerEvents).toBe("none");
    });

    it("stays hidden after its creation until it is shown", async () => {
        const menu = GradumMarkingMenu.create({parent: document.body}) as GradumMarkingMenu;
        await new Promise(resolve => setTimeout(resolve, 50));
        expect(menu.style.visibility).toBe("hidden");
        menu.remove();
    });
});
