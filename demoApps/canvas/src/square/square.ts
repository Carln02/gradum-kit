import {
    Anchor, AnchorPoint, Color, expose, gradum, GradumEventManager, GradumHeadlessElement, GradumRect, Point
} from "gradum-kit";
import {SquareModel} from "./square.model";
import {SquareView} from "./square.view";
import {SelectionBoxOperator} from "../../../../demoPackages/basicTools/selectionBox/selectionBox.operator";

//A square painted on the canvas. It has no DOM node: the canvas paints it and finds it under the pointer.
export class Square extends GradumHeadlessElement<SquareView, any, SquareModel> {
    public static defaultProperties = {
        model: SquareModel,
        view: SquareView,
        operators: SelectionBoxOperator,
    };

    @expose("model") color: Color;
    @expose("model") size: Point;
    @expose("model") position: Point;
    @expose("model") rotation: number;
    @expose("model") anchor: Anchor | Point;

    public initialize() {
        gradum(this).metadata.set(true, "modifiable");
        super.initialize();
    }

    public render(context: CanvasRenderingContext2D) {
        this.view.draw(context);
    }

    public move(delta: Point) {
        this.model.position = delta.add(this.model.position);
    }

    public rotate(angle: number, anchor: Anchor | Point = this.anchor) {
        const pivot = this.getBoundingClientRect().pointAt(anchor);
        const offset = this.model.position.sub(pivot);
        this.model.rotation += angle;
        this.model.position = pivot.add(offset.rotate(angle));
    }

    public resize(delta: Point, anchor: Anchor | Point = this.anchor, uniform: boolean = false) {
        const fraction = new AnchorPoint(anchor).fraction;
        const local = delta.rotate(-(this.model.rotation ?? 0));

        let sizeDelta = local.mul(new Point(
            fraction.x === 0 ? 2 : -2 * fraction.x,
            fraction.y === 0 ? 2 : -2 * fraction.y
        ));
        if (uniform) sizeDelta = new Point(sizeDelta.min, sizeDelta.min);

        const pinned = this.getBoundingClientRect().pointAt(anchor);
        this.model.size = this.model.size.add(sizeDelta);
        this.model.position = this.model.position.add(pinned.sub(this.getBoundingClientRect().pointAt(anchor)));
    }

    /**
     * @description Take the square off the canvas that paints it, after which nothing paints it and nothing can
     * hit it. Also what ends a feedforward copy.
     */
    public remove() {
        super.remove();
        //Nothing in the DOM goes, so the selection has to be told: otherwise its box stays over an empty spot.
        const context = GradumEventManager.instance.contextManager;
        if (context.has(this)) context.remove(this);
    }

    /**
     * @description A new shape of the same kind, look and place. The kit can only copy DOM nodes, so a painted
     * object copies itself, which is what lets a feedforward preview it. The copy is not on any canvas yet.
     */
    public clone(): this {
        const {color, size, position, rotation, anchor} = this.model;
        return (this.constructor as typeof Square).create({color, size, position, rotation, anchor}) as this;
    }

    public delete() {
        this.remove();
    }

    public getBoundingClientRect(): GradumRect {
        return new GradumRect({
            x: this.model.position.x,
            y: this.model.position.y,
            width: this.model.size.x,
            height: this.model.size.y,
            anchor: this.model.anchor,
            angleRad: this.model.rotation
        });
    }
}
