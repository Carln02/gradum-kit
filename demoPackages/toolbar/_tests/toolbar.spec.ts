import {describe, expect, it} from "vitest";
import {Anchor, gradum, Point} from "gradum-kit";
import {Toolbar} from "../toolbar";
import {ToolbarDragAndDropOperator} from "../toolbar.dragAndDropOperator";
import {DragAndDropOperator} from "../../basicTools/dragAndDrop/dragAndDrop.operator";

const sourceOf = (object: Node) => {
    const source = gradum(object.parentNode).closestPiece(DragAndDropOperator);
    return source?.canDrag(object) ? source : undefined;
};

const tool = (name: string) => Object.assign(document.createElement("button"), {textContent: name});
const make = (names: string[], properties: object = {}) =>
    Toolbar.create({parent: document.body, entries: names.map(tool), ...properties}) as Toolbar;
const names = (toolbar: Toolbar) => toolbar.entries.map(entry => entry.textContent);
//jsdom lays nothing out: each tool is given a 40-pixel box, in one line.
const layOut = (toolbar: Toolbar) => toolbar.entries.forEach((entry, index) =>
    entry.getBoundingClientRect = () => ({left: index * 50, top: 0, width: 40, height: 40}) as DOMRect);
const over = (x: number) => ({position: new Point(x, 20)}) as any;

describe("the toolbar", () => {
    it("adds its tools in order, inside its track, ready to be dragged", () => {
        const toolbar = make(["a", "b"]);
        toolbar.addTool(tool("c"), 1);
        expect(names(toolbar)).toEqual(["a", "c", "b"]);
        expect(toolbar.entries.every(entry => entry.parentElement === toolbar.track)).toBe(true);
        expect(sourceOf(toolbar.entries[0])).toBeInstanceOf(ToolbarDragAndDropOperator);
        expect(sourceOf(make(["a"], {reorderable: false}).entries[0])).toBeUndefined();
    });

    it("moves a tool it already holds", () => {
        const toolbar = make(["a", "b", "c"]);
        toolbar.addTool(toolbar.entries[0], 2);
        expect(names(toolbar)).toEqual(["b", "c", "a"]);
    });

    it("resizes from a corner, never below its minimum size", () => {
        const toolbar = make(["a"], {size: new Point(200, 50)});
        toolbar.minimumSize = new Point(60, 40);
        toolbar.resize(new Point(30, -20), Anchor.TopRight);
        expect(toolbar.size.equals(230, 70)).toBe(true);
        toolbar.resize(new Point(30, 10), Anchor.BottomLeft);
        expect(toolbar.size.equals(200, 80)).toBe(true);
        toolbar.resize(new Point(-500, 500));
        expect(toolbar.size.equals(60, 40)).toBe(true);
    });

    it("turns rather than changing shape when made vertical", async () => {
        const toolbar = make(["a"], {size: new Point(300, 50)});
        toolbar.orientation = "vertical";
        expect(toolbar.size.equals(50, 300)).toBe(true);
        await new Promise(resolve => setTimeout(resolve, 50)); //Styles are applied on the next frame
        expect(toolbar.classList.contains("vertical")).toBe(true);
        expect(toolbar.style.width).toBe("50px");
    });

    it("drags and drops through an operator that can be taken away", () => {
        const toolbar = make(["a"]);
        expect(gradum(toolbar).getOperator("dragAndDrop")).toBeInstanceOf(ToolbarDragAndDropOperator);
        gradum(toolbar).removeOperator("dragAndDrop");
        expect(gradum(toolbar).getOperator("dragAndDrop")).toBeUndefined();
        expect(sourceOf(toolbar.entries[0])).toBeUndefined();
    });

    it("shows a faded copy where a carried tool would land, and puts it there", () => {
        const toolbar = make(["a", "b", "c"]);
        layOut(toolbar);
        const zone = gradum(toolbar).getOperator("dragAndDrop") as ToolbarDragAndDropOperator;
        const [a] = toolbar.entries;

        //Past the middle of "c", in the list without "a": the end.
        expect(zone.accepts(a, zone)).toBe(true);
        zone.dragOver(a, over(130));
        expect(zone.dropIndex).toBe(2);
        expect(zone.preview.classList.contains("toolbar-drop-preview")).toBe(true);
        expect(zone.preview.nextElementSibling).toBeNull();
        expect(names(toolbar)).toEqual(["a", "b", "c"]);

        zone.drop(a);
        expect(names(toolbar)).toEqual(["b", "c", "a"]);
        expect(zone.preview).toBeUndefined();
        expect(toolbar.track.querySelector(".toolbar-drop-preview")).toBeNull();
    });

    it("takes a tool from another toolbar of its group, and none from another group", () => {
        const from = make(["x"]), to = make(["a", "b"]), apart = make(["y"], {dragGroup: "apart"});
        layOut(to);
        const zone = gradum(to).getOperator("dragAndDrop") as ToolbarDragAndDropOperator;
        const [x] = from.entries;
        expect(zone.accepts(apart.entries[0], gradum(apart).getOperator("dragAndDrop") as DragAndDropOperator)).toBe(false);
        expect(zone.accepts(x, gradum(from).getOperator("dragAndDrop") as DragAndDropOperator)).toBe(true);
        zone.dragOver(x, over(45));
        zone.drop(x);
        expect(names(to)).toEqual(["a", "x", "b"]);
        expect(from.entries).toEqual([]);
    });

    it("forgets where a tool would land once it is carried away", () => {
        const toolbar = make(["a", "b"]);
        layOut(toolbar);
        const zone = gradum(toolbar).getOperator("dragAndDrop") as ToolbarDragAndDropOperator;
        zone.dragOver(toolbar.entries[0], over(90));
        zone.dragLeave();
        expect(zone.dropIndex).toBe(-1);
        expect(toolbar.track.children.length).toBe(2);
    });
});
