import {describe, expect, it} from "vitest";
import {Anchor, Axis, gradum, MetadataKey, Point} from "@gradum-kit/core";
import {hasTrait, resizeAxis} from "../basicTools.utils";
import {DeleteTool} from "../delete.tool";
import {SelectionBox} from "../selectionBox/selectionBox";
import {SelectionBoxHandle} from "../selectionBox/selectionBox.handle";
import {ResizeTool} from "../resize.tool";
import {RotateTool} from "../rotate.tool";

const wait = () => new Promise(resolve => setTimeout(resolve, 50)); //Effects rerun on the next frame
const shown = (handles: SelectionBoxHandle[]) => handles.filter(handle => !handle.classList.contains("unavailable")).length;

const framed = (traits: Record<string, any> = {}) => {
    traits = {modifiable: true, ...traits};
    const target = document.body.appendChild(document.createElement("div"));
    for (const [key, value] of Object.entries(traits)) gradum(target).metadata.set(value, MetadataKey[key]);
    const box = SelectionBox.create({parent: document.body}) as SelectionBox;
    box.retarget(target);
    return {target, box, done: () => {box.remove(); target.remove();}};
};

describe("the selection box's grips", () => {
    it("are the corners and rotations by default, without edges", async () => {
        const {box, done} = framed();
        await wait();
        expect(shown(box.resizeHandles)).toBe(4);
        expect(shown(box.rotateHandles)).toBe(4);
        expect(shown(box.edgeHandles)).toBe(0);
        done();
    });

    it("leave out what the target cannot do", async () => {
        const {box, done} = framed({resizable: false, rotatable: false});
        await wait();
        expect(shown(box.resizeHandles)).toBe(0);
        expect(shown(box.rotateHandles)).toBe(0);
        done();
    });

    it("show the edges the target asks for", async () => {
        const {target, box, done} = framed({edgeResizable: "horizontal"});
        await wait();
        const visible = box.edgeHandles.filter(handle => !handle.classList.contains("unavailable"));
        expect(visible.map(handle => handle.anchor).sort()).toEqual([Anchor.CenterLeft, Anchor.CenterRight].sort());

        gradum(target).metadata.set(true, MetadataKey.edgeResizable);
        await wait();
        expect(shown(box.edgeHandles)).toBe(4);
        done();
    });

    it("on an edge, resize along one axis, about the opposite edge", async () => {
        const {box, done} = framed({edgeResizable: true});
        await wait();
        const bottom = box.edgeHandles.find(handle => handle.anchor === Anchor.BottomMiddle);
        const tool = gradum(bottom).tools.find(entry => entry instanceof ResizeTool) as ResizeTool;
        expect(tool.anchor).toBe(Anchor.TopMiddle);
        expect(tool.axis).toBe("vertical");
        expect(tool.restrict(new Point(12, 7))).toEqual(new Point(0, 7));
        done();
    });
});

describe("an object resizable along one axis", () => {
    it("has that axis's edge grips, and no corners", async () => {
        const {target, box, done} = framed({resizable: Axis.horizontal});
        await wait();
        expect(shown(box.resizeHandles)).toBe(0);
        const visible = box.edgeHandles.filter(handle => !handle.classList.contains("unavailable"));
        expect(visible.map(handle => handle.anchor).sort()).toEqual([Anchor.CenterLeft, Anchor.CenterRight].sort());

        //Asking for edges across the grain adds none.
        gradum(target).metadata.set(true, MetadataKey.edgeResizable);
        await wait();
        expect(shown(box.edgeHandles)).toBe(2);
        gradum(target).metadata.set(false, MetadataKey.edgeResizable);
        await wait();
        expect(shown(box.edgeHandles)).toBe(0);
        done();
    });

    it("is resized along that axis only, by any grip", () => {
        const {target, box, done} = framed({resizable: "vertical"});
        expect(resizeAxis(target)).toBe(Axis.vertical);
        const corner = gradum(box.resizeHandles[0]).tools[0] as ResizeTool;
        expect(corner.canResize(target)).toBe(true);
        expect(corner.restrict(new Point(12, 7), resizeAxis(target))).toEqual(new Point(0, 7));
        done();
    });

    it("is neither when its axis is none, and every way when it is true", () => {
        const {target, done} = framed({resizable: Axis.none});
        expect(resizeAxis(target)).toBe(Axis.none);
        gradum(target).metadata.set(true, MetadataKey.resizable);
        expect(resizeAxis(target)).toBe(Axis.both);
        gradum(target).metadata.set(undefined, MetadataKey.resizable);
        gradum(target).metadata.set(false, MetadataKey.modifiable);
        expect(resizeAxis(target)).toBe(Axis.none);
        done();
    });
});

describe("the resize and rotate tools", () => {
    it("refuse a target marked unresizable or unrotatable", () => {
        const {target, box, done} = framed({modifiable: true, resizable: false});
        const resize = gradum(box.resizeHandles[0]).tools[0] as ResizeTool;
        expect(resize.canResize(target)).toBe(false);
        expect(RotateTool.isRotatable(target)).toBe(true);
        gradum(target).metadata.set(false, MetadataKey.rotatable);
        expect(RotateTool.isRotatable(target)).toBe(false);
        done();
    });

    it("read the traits under the names they are given", () => {
        const {target, box, done} = framed({modifiable: true});
        const resize = gradum(box.resizeHandles[0]).tools[0] as ResizeTool;
        const original = MetadataKey.resizable;
        MetadataKey.resizable = "canResize";
        try {
            gradum(target).metadata.set(false, "canResize");
            expect(resize.canResize(target)).toBe(false);
        } finally {
            MetadataKey.resizable = original;
        }
        done();
    });
});

describe("an object's traits", () => {
    const object = (traits: Record<string, any>) => {
        const element = document.createElement("div");
        for (const [key, value] of Object.entries(traits)) gradum(element).metadata.set(value, MetadataKey[key]);
        return element;
    };

    it("follow modifiable unless they are set", () => {
        expect(hasTrait(object({modifiable: true}), MetadataKey.deletable)).toBe(true);
        expect(hasTrait(object({modifiable: true, deletable: null}), MetadataKey.deletable)).toBe(true);
        expect(hasTrait(object({modifiable: true, deletable: false}), MetadataKey.deletable)).toBe(false);
        expect(hasTrait(object({modifiable: false, deletable: true}), MetadataKey.deletable)).toBe(true);
        expect(hasTrait(object({}), MetadataKey.deletable)).toBe(false);
    });

    it("hide the grips of an object that is not modifiable, unless a trait allows them", async () => {
        const {box, done} = framed({modifiable: false, rotatable: true});
        await wait();
        expect(shown(box.resizeHandles)).toBe(0);
        expect(shown(box.rotateHandles)).toBe(4);
        done();
    });

    it("decide what the delete tool applies to", () => {
        expect(DeleteTool.isDeletable(object({modifiable: true, deletable: false}))).toBe(false);
        expect(DeleteTool.isDeletable(object({modifiable: true}))).toBe(true);
    });
});
