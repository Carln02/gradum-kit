/**
 * @type {ContextOptions}
 * @group Event Handling
 * @category GradumContextManager
 *
 * @description Options for adding an object to a {@link GradumContextManager} with `add` or `set`.
 * @property {boolean} [updateSelected] - Also set `gradum(object).selected` to `true`. Defaults to the manager's
 * `updateSelected`.
 * @property {number} [level] - The object's level: how deep it sits among the things the user can focus on. Kept
 * as the object's own, as `setLevel` would. Left out, the object keeps whatever level it already has, or has
 * one worked out.
 */
type ContextOptions = {
    updateSelected?: boolean,
    level?: number
};

/**
 * @type {ContextLevelTarget}
 * @group Event Handling
 * @category GradumContextManager
 *
 * @description What a level can be given to: one object, or a class, for every instance of it and of its
 * subclasses.
 */
type ContextLevelTarget = object | (abstract new (...args: any[]) => any);

export {ContextOptions, ContextLevelTarget};
