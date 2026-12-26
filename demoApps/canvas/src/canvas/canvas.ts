import {canvas, define, effect, gradum, GradumElement} from "gradum-kit";
import "./canvas.css";
import {GroupInteractor} from "../../../../demoPackages/basicTools/group.interactor";
import {CanvasPhysicsConstrainer} from "./canvas.physicsConstrainer";
import {CanvasStickyLinesConstrainer} from "./canvas.stickyLinesConstrainer";

//A surface the shapes are painted on: they are its virtual children, with no DOM node of their own, added with
//gradum(canvas).addChild(shape). Sticky lines are still elements, placed over it.
export class Canvas extends GradumElement {
    public static defaultProperties: any = {
        constrainers: [CanvasPhysicsConstrainer, CanvasStickyLinesConstrainer],
        interactors: GroupInteractor
    };

    protected canvas: HTMLCanvasElement;
    protected context: CanvasRenderingContext2D;
    private stopRendering: () => void;

    public initialize() {
        super.initialize();
        gradum(this).metadata.set(true, "substrate");
        gradum(this).virtualChildren.onChanged.add(() => this.startRendering());

        window.addEventListener("resize", () => this.resize());
        this.resize();
    }

    protected setupUIElements(): void {
        super.setupUIElements();
        this.canvas = canvas({parent: this});
        this.context = this.canvas.getContext?.("2d");
    }

    //Match the backing store to the element's size and the display's pixel density, then redraw.
    private resize() {
        const ratio = window.devicePixelRatio || 1;
        const rect = this.getBoundingClientRect();
        this.canvas.width = Math.round(rect.width * ratio);
        this.canvas.height = Math.round(rect.height * ratio);
        this.startRendering();
    }

    private startRendering() {
        this.stopRendering?.();
        this.stopRendering = effect(() => this.render());
    }

    private render() {
        if (!this.context) return;
        this.context.setTransform(1, 0, 0, 1, 0, 0);
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const ratio = window.devicePixelRatio || 1;
        const origin = this.canvas.getBoundingClientRect();
        this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
        this.context.translate(-origin.x, -origin.y);

        this.paint(this);
    }

    //Paints the virtual children of an object, bottom first, each followed by its own children.
    private paint(parent: object) {
        for (const child of gradum(parent, true).virtualChildrenArray as any[]) {
            child.render?.(this.context);
            this.paint(child);
        }
    }
}

define(Canvas, "my-canvas");
