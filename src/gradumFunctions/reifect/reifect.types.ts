import {StatefulReifect} from "../../gradumComponents/wrappers/statefulReifect/statefulReifect";
import {
    ReifectAppliedOptions,
    ReifectEnabledObject
} from "../../gradumComponents/wrappers/statefulReifect/statefulReifect.types";
import {Shown} from "../../types/enums.types";

declare module "../gradumSelector" {
    interface GradumSelector {
        /**
         * @category Reifects
         * @description Readonly shallow set of the reifects attached to this object.
         */
        readonly reifects: Set<StatefulReifect>;

        /**
         * @category Reifects
         * @description The transition used by the element's show() and isShown methods. By default,
         * it toggles the CSS visibility of the element. Directly modifying this
         * value will modify all elements' default showTransition. Unless this is the desired outcome, set it to a
         * new custom StatefulReifect.
         */
        showTransition: StatefulReifect<Shown>;

        /**
         * @category Reifects
         * @description An alternative transition you can use for the element's show() and isShown methods.
         * It modifies the CSS display of the element.
         */
        readonly displayTransition: StatefulReifect<Shown>;

        /**
         * @function makeDisplayTransition
         * @category Reifects
         * @description Create a new transition for {@link GradumSelector.showTransition} that shows and hides
         * through the CSS `display`, setting it to `none` when hidden and to the given value when shown. Each call
         * gives a new transition, so assigning it changes only the elements it is assigned to.
         * @param {string} [display=""] - The `display` value when shown, such as `"block"` or `"flex"`. The default
         * removes the inline value, so the element's stylesheet, or its tag's default, decides.
         * @returns {StatefulReifect<Shown>} The transition.
         *
         * @example
         * ```ts
         * gradum(this).showTransition = gradum().makeDisplayTransition("flex");
         * gradum(this).show(false);   // display: none
         * gradum(this).show(true);    // display: flex
         * ```
         */
        makeDisplayTransition(display?: string): StatefulReifect<Shown>;

        /**
         * @category Reifects
         * @description Boolean indicating whether the element is shown or not, based on its showTransition.
         */
        readonly isShown: boolean;

        /**
         * @category Reifects
         * @description Show or hide the element (based on CSS) by transitioning in/out of the element's showTransition.
         * @param {boolean} b - Whether to show the element.
         * @param {ReifectAppliedOptions<Shown>} [options] - Options controlling how the transition is applied.
         * @returns {this} Itself, allowing for method chaining.
         */
        show(b: boolean, options?: ReifectAppliedOptions<Shown>): this;

        /**
         * @function attachReifect
         * @category Reifects
         * @description Attach one or more reifects to the object.
         * @param {StatefulReifect[]} reifects - The reifect(s) to attach.
         * @returns {this} Itself, allowing for method chaining.
         */
        attachReifect(...reifects: StatefulReifect[]): this;

        /**
         * @function detachReifect
         * @category Reifects
         * @description Detach one or more reifects from the object.
         * @param {StatefulReifect[]} reifects - The reifect(s) to detach.
         * @returns {this} Itself, allowing for method chaining.
         */
        detachReifect(...reifects: StatefulReifect[]): this;

        /**
         * @function initializeReifect
         * @category Reifects
         * @template {string | symbol | number} State - The type of the reifect's states.
         * @description Initializes the reifect at the given state for the corresponding object.
         * @param {StatefulReifect<State>} reifect - The reifect to initialize.
         * @param {State} state - The state to initialize to (if the reifect is not stateless).
         * @param {ReifectAppliedOptions<State>} [options] - Optional overrides for the default values.
         * Set to `null` to not set anything on the object.
         * @returns {this} Itself, allowing for method chaining.
         */
        initializeReifect<State extends string | symbol | number>(
            reifect?: StatefulReifect<State>, state?: State, options?: ReifectAppliedOptions<State>
        ): this;

        /**
         * @function applyReifect
         * @category Reifects
         * @template {string | symbol | number} State - The type of the reifect's states.
         * @description Applies the reifect at the given state for the corresponding object.
         * @param {StatefulReifect<State>} reifect - The reifect to apply.
         * @param {State} state - The state to initialize to (if the reifect is not stateless).
         * @param {ReifectAppliedOptions<State>} [options] - Optional overrides for the default values.
         * Set to `null` to not set anything on the object.
         * @returns {this} Itself, allowing for method chaining.
         */
        applyReifect<State extends string | symbol | number>(
            reifect: StatefulReifect<State>, state?: State, options?: ReifectAppliedOptions<State>
        ): this;

        /**
         * @function toggleReifect
         * @category Reifects
         * @template {string | symbol | number} State - The type of the reifect's states.
         * @description Toggles the reifect to the next state for the corresponding object.
         * @param {StatefulReifect<State>} reifect - The reifect to toggle.
         * @param {ReifectAppliedOptions<State>} [options] - Optional overrides for the default values.
         * Set to `null` to not set anything on the object.
         * @returns {this} Itself, allowing for method chaining.
         */
        toggleReifect<State extends string | symbol | number>(
            reifect: StatefulReifect<State>, options?: ReifectAppliedOptions<State>
        ): this;

        /**
         * @function reloadReifects
         * @category Reifects
         * @description Reloads all reifects attached to this object. Doesn't recompute values.
         * @returns {this} Itself, allowing for method chaining.
         */
        reloadReifects(): this;

        /**
         * @function reloadReifectsChainableStyles
         * @category Reifects
         * @description Reloads all transitions attached to this object. Doesn't recompute values.
         * @returns {this} Itself, allowing for method chaining.
         */
        reloadReifectsChainableStyles(applyInstantly?: boolean): this;

        /**
         * @function reifectEnabledState
         * @category Reifects
         * @description Get the reifect enabled state of this object. If a reifect is provided, the enabled state of
         * the object for this specific reifect will be returned. otherwise, the global state of the object will
         * be returned.
         * @param {StatefulReifect} [reifect] - The target reifect.
         * @returns {ReifectEnabledObject} The enabled state.
         */
        reifectEnabledState(reifect?: StatefulReifect): ReifectEnabledObject;

        /**
         * @function enableReifect
         * @category Reifects
         * @description Set the reifect enabled state of this object. If a reifect is provided, the enabled state of
         * the object for this specific reifect will be updated. otherwise, the global state of the object will
         * be updated
         * @param {boolean | ReifectEnabledObject} value - The new state.
         * @param {StatefulReifect} [reifect] - The target reifect.
         * @returns {this} Itself, allowing for method chaining.
         */
        enableReifect(value: boolean | ReifectEnabledObject, reifect?: StatefulReifect): this;
    }
}

export {};