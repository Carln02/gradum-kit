import {gradum, GradumView} from "gradum-kit";
import {Square} from "./square";
import {SquareModel} from "./square.model";
import {isPusher, isSpacer} from "../../../../demoPackages/physics/physics.roles";

export class SquareView extends GradumView<Square, SquareModel> {
    public draw(context: CanvasRenderingContext2D) {
        context.save();

        const rect = this.element.getBoundingClientRect();
        context.translate(rect.center.x, rect.center.y);
        context.rotate(this.model.rotation ?? 0);

        //A feedforward copy is a preview, shown faded.
        if (gradum(this.element).isFeedforward) context.globalAlpha = 0.4;
        context.fillStyle = this.model.color.toString();
        this.drawShape(context, rect.width, rect.height);

        this.drawRoles(context, rect.width, rect.height);
        context.restore();
    }

    /**
     * @description Fill the shape's outline, centred on the origin. The only part a shape of another outline
     * has to replace: the turning, the fading and the badges stay the same.
     * @param {CanvasRenderingContext2D} context - The context to draw on, already turned and filled with the color.
     * @param {number} width - The shape's width.
     * @param {number} height - The shape's height.
     */
    protected drawShape(context: CanvasRenderingContext2D, width: number, height: number) {
        context.fillRect(-width / 2, -height / 2, width, height);
    }

    //The physics roles, as the same P and S badges the HTML elements show in their corner.
    protected drawRoles(context: CanvasRenderingContext2D, width: number, height: number) {
        const roles = [isPusher(this.element) && ["P", "#3b82f6"], isSpacer(this.element) && ["S", "#f59e0b"]]
            .filter(Boolean) as [string, string][];
        roles.forEach(([letter, color], index) => {
            const x = -width / 2 + 12 + index * 18, y = -height / 2 + 12;
            context.fillStyle = color;
            context.beginPath();
            context.arc(x, y, 8, 0, Math.PI * 2);
            context.fill();
            context.fillStyle = "white";
            context.font = "bold 10px system-ui, -apple-system, sans-serif";
            context.textAlign = "center";
            context.textBaseline = "middle";
            context.fillText(letter, x, y);
        });
    }
}
