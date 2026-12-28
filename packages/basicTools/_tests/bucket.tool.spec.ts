import {describe, expect, it} from "vitest";
import {Color, div, gradum, MetadataKey, Propagation} from "@gradum-kit/core";
import {BucketTool} from "../bucket.tool";

class ReachableBucketTool extends BucketTool {
    public get input() {
        return this.colorInput;
    }
}

describe("the bucket tool's color picker", () => {
    //A container that prevents defaults, as a toolbar does to keep scrolling, must not cancel the picker.
    it("opens inside a container that prevents defaults", () => {
        const bar = div({parent: document.body});
        gradum(bar).preventDefaults = true;
        const carrier = div({parent: bar});
        gradum(carrier).addTool(ReachableBucketTool);
        const tool = gradum(carrier).tools.find(entry => entry instanceof ReachableBucketTool) as ReachableBucketTool;

        const click = new MouseEvent("click", {bubbles: true, cancelable: true});
        tool.input.dispatchEvent(click);
        expect(click.defaultPrevented).toBe(false);

        const control = new MouseEvent("click", {bubbles: true, cancelable: true});
        carrier.dispatchEvent(control);
        expect(control.defaultPrevented).toBe(true);
        bar.remove();
    });

    it("paints what is paintable, or failing that modifiable", () => {
        const carrier = div();
        gradum(carrier).addTool(BucketTool);
        const tool = gradum(carrier).tools.find(entry => entry instanceof BucketTool) as BucketTool;
        tool.color = Color.from("#123456");
        const object = (traits: Record<string, any>) => {
            const element = div() as unknown as HTMLElement & {color: Color};
            element.color = Color.from("#ffffff");
            for (const [key, value] of Object.entries(traits)) gradum(element).metadata.set(value, MetadataKey[key]);
            return element;
        };

        const locked = object({modifiable: false});
        expect(tool.click({} as any, locked)).toBe(Propagation.propagate);
        expect(locked.color.toString()).toBe(Color.from("#ffffff").toString());

        const free = object({modifiable: true});
        expect(tool.click({} as any, free)).toBe(Propagation.stopPropagation);
        expect(free.color.toString()).toBe(tool.color.toString());

        expect(BucketTool.isPaintable(object({modifiable: true, paintable: false}))).toBe(false);
        expect(BucketTool.isPaintable(object({modifiable: false, paintable: true}))).toBe(true);
    });
});
