import {define, GradumElement, gradum, effect, signal, element, auto} from "../../../../build/gradum-kit/gradum-kit.esm";
import "./toolbar.css";
import {ToolbarProperties} from "./toolbar.types";

export class Toolbar extends GradumElement {
    @signal public color: string = "white";

    @auto() public set entries(value: HTMLElement[]) {
        value.forEach(entry => this.addTool(entry));
    }

    public addTool(tool: HTMLElement) {
        gradum(this).addChild(tool);
    }

    @effect private updateBackground() {
        gradum(this).setStyle("backgroundColor", this.color);
    }
}

define(Toolbar, "demo-toolbar");