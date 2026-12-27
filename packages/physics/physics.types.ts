import {Point} from "@gradum-kit/core";

//An element's collision box in its own frame: where it sits, how far it reaches, and which way it faces.
//Keeping the axes explicit is what lets the same code handle rotated and upright boxes alike.
/** @internal */
export type OrientedBox = {
    center: Point,
    half: Point,
    axes: [Point, Point]
};

/** @description The name the physics substrate is registered under. */
const PhysicsSubstrateName = "physics";

/**
 * @description What an object can be told it is. `physicsDisabled` is the way out: everything a
 * substrate holds takes part unless it says otherwise, so a new kind of thing works by being put
 * on the canvas rather than by being added to a list somewhere.
 */
type PhysicsFlag = "isPusher" | "isSpacer" | "physicsDisabled";

/**
 * @description How a substrate decides who pushes and who spaces.
 * - `roles`: each object's own role, given by {@link MakePusherTool} and {@link MakeSpacerTool}.
 * - `push`: whatever is dragged pushes, and nothing spaces.
 * - `space`: everything spaces.
 */
type PhysicsMode = "roles" | "push" | "space";

export {PhysicsSubstrateName, PhysicsFlag, PhysicsMode};
