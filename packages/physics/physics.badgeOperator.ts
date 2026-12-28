import {div, effect, gradum, GradumOperator, GradumEmitter, GradumModel, GradumView} from "@gradum-kit/core";
import "./physics.badgeOperator.css";
import {isPusher, isSpacer} from "./physics.roles";

/** @description The key a role badge is attached under. */
const PhysicsBadgeKey = "physicsBadge";

/**
 * @template {Element} [ElementType=Element] - The type of the element it is attached to.
 * @template {GradumView} [ViewType=GradumView<any, any>] - The type of its element's view.
 * @template {GradumModel} [ModelType=GradumModel] - The type of its element's model.
 * @template {GradumEmitter} [EmitterType=GradumEmitter] - The type of its element's emitter.
 * @description Shows in the object's corner that it pushes or spaces, which otherwise looks exactly
 * like any other card.
 *
 * A letter rather than an icon: there is no pusher or spacer in the icon set, and a borrowed one
 * would say less than the initial does.
 *
 * Nothing lists this operator: the physics substrate puts one on everything it holds and takes it
 * off what leaves, so anything that can be given a role can show one.
 */
class PhysicsBadgeOperator<
    ElementType extends Element = Element,
    ViewType extends GradumView = GradumView<any, any>,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumOperator<ElementType, ViewType, ModelType, EmitterType> {
    public keyName = PhysicsBadgeKey;

    private badges: HTMLElement;
    private pusher: HTMLElement;
    private spacer: HTMLElement;

    protected setupUIElements() {
        super.setupUIElements();
        this.pusher = div({classes: "pusher", text: "P", title: "Pusher: pushes what it meets"});
        this.spacer = div({classes: "spacer", text: "S", title: "Spacer: keeps what it meets away"});
        this.badges = div({classes: "physics-badges"});
    }

    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild(this.badges);
        gradum(this.badges).addChild([this.pusher, this.spacer]);
    }

    @effect private updateBadges() {
        //Both read before either is shown, and it has to stay that way: `show` ends this run's
        //tracking, so asking for the second role after showing the first leaves this effect never
        //listening for it, and that badge then never appears.
        const pusher = isPusher(this.element);
        const spacer = isSpacer(this.element);
        gradum(this.pusher).show(pusher);
        gradum(this.spacer).show(spacer);
    }
}

export {PhysicsBadgeKey, PhysicsBadgeOperator};
