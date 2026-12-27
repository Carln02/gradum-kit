import {
    camelToSentenceCase,
    DefaultEventName,
    define,
    gradum,
    GradumEvent,
    GradumTool,
    listener,
    Point,
    Propagation
} from "@gradum-kit/core";
import {GradumButton, GradumIcon, GradumRichElement} from "@gradum-kit/components";
import type {Toolglass} from "./toolglass";

//Has the tool of an element, or a curried one that keeps the settings the tool had. Shows the element's icon, or
//else the icon named after the tool, or else the tool's name. Long pressing it in edit mode shows a button that curries
//its tool.
class ToolglassSlot extends GradumRichElement {
    public static defaultProperties: any = {elementTag: "span"};

    protected curryButton: GradumButton;

    public get tool(): GradumTool {
        return gradum(this).tools[0] as GradumTool;
    }

    public get curried(): boolean {
        return !!this.tool?.curryOf;
    }

    public fill(source: HTMLElement) {
        const toolName = gradum(source).getToolName();
        const icon = (source as GradumRichElement).leftIcon ?? source.querySelector(".gradum-icon");
        this.replaceTool(gradum(source).tools[0]?.constructor as typeof GradumTool ?? GradumTool, toolName);
        this.leftIcon = (icon ? gradum(icon).clone() : this.createIcon(toolName));
        this.text = "";
    }

    public take(slot: ToolglassSlot) {
        const {tool, leftIcon, text} = slot;
        slot.clear();
        this.replaceTool(tool.constructor as typeof GradumTool, tool.toolName);
        this.leftIcon = leftIcon;
        this.text = text;
    }

    public clear() {
        this.replaceTool(undefined);
        this.leftIcon = undefined;
        this.text = "";
    }

    public curry() {
        const Tool = this.tool.constructor as typeof GradumTool;
        this.replaceTool(Tool.curry(this.tool.toolSignals));
    }

    protected setupUIElements() {
        super.setupUIElements();
        this.curryButton = GradumButton.create({text: "Curry", classes: "toolglass-curry"});
    }

    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild(this.curryButton);
    }

    protected setupUIListeners() {
        super.setupUIListeners();
        gradum(this.curryButton).on(DefaultEventName.click, () => {
            this.curry();
            return Propagation.stopPropagation;
        });
    }

    @listener() protected longPress() {
        const toolglass = gradum(this).closest("demo-toolglass") as Toolglass;
        if (!toolglass?.editing || !this.canCurry()) return;
        //Past the slot, seen from the center of the toolglass.
        const {x, y, width, height} = this.getBoundingClientRect();
        const offset = new Point(x + width / 2, y + height / 2).sub(toolglass.center).mul(0.9);
        gradum(this.curryButton).setStyles({left: `calc(50% + ${offset.x}px)`, top: `calc(50% + ${offset.y}px)`}, true);
        this.showCurry(true);
        return Propagation.stopPropagation;
    }

    //Only a tool with settings has something to keep, and a curried one has kept them already.
    protected canCurry(): boolean {
        return !this.curried && Object.keys(this.tool?.toolSignals ?? {}).length > 0;
    }

    public showCurry(value: boolean) {
        gradum(this.curryButton).toggleClass("shown", value);
    }

    //Pressing anywhere else, or dragging, puts the button away.
    @listener({target: document, options: {capture: true}}) protected clickStart(e: GradumEvent) {
        if (!this.curryButton.contains(e.target as Node)) this.showCurry(false);
    }

    @listener({target: document, options: {capture: true}}) protected dragStart() {
        this.showCurry(false);
    }

    //A tool belongs to the element it was created for, so a slot always gets one of its own.
    protected replaceTool(Tool: typeof GradumTool, toolName?: string) {
        this.showCurry(false);
        if (this.tool) gradum(this).removeTool(this.tool);
        //Clicking a slot doesn't pick its tool up: it is used by acting through it.
        if (Tool) gradum(this).addTool(new Tool({element: this, toolName, customActivation: () => {}}));
        gradum(this).toggleClass("filled", !!Tool);
    }

    protected createIcon(toolName: string): GradumIcon {
        const icon = GradumIcon.create({icon: toolName, onFailed: () => {
            //The slot it is in by now, if any.
            const slot = icon.parentElement as ToolglassSlot;
            if (!slot) return;
            slot.leftIcon = undefined;
            slot.text = camelToSentenceCase(toolName);
        }}) as GradumIcon;
        return icon;
    }
}

define(ToolglassSlot, "demo-toolglass-slot");

export {ToolglassSlot};
