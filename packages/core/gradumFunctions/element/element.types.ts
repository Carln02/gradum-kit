import {
    ElementTagDefinition,
    HTMLElementMutableFields,
    ValidElement,
    ValidTag
} from "../../types/element.types";
import {GradumElementProperties} from "../../gradumElement/gradumElement.types";

/**
 * @type {CloneElementOptions}
 * @group GradumSelector
 * @category Element
 *
 * @description Controls what {@link GradumSelector.clone} carries over to the copy. By default a clone gets
 * the origin's own fields but shares object and node references; these options let you deepen or narrow
 * that per field.
 * @property {PropertyKey[]} [exclude] - Fields to leave off the clone entirely, pieces included: `"tools"`
 * gives a clone that looks the same without carrying the tools.
 * @property {PropertyKey[]} [forceInclude] - Fields to copy even though they would normally be skipped.
 * @property {PropertyKey[]} [deepClone] - Fields to deep-clone rather than copy by reference.
 * @property {PropertyKey[]} [copyReference] - Fields to copy by reference even under a deep-clone setting.
 * @property {boolean} [copyNodes] - Whether to copy fields holding DOM nodes.
 * @property {boolean} [deepCloneObjects] - Whether to deep-clone every object-valued field.
 * @property {boolean} [deepCloneNodes] - Whether to deep-clone every node-valued field.
 * @property {boolean} [snapshotData] - Whether the clone's model gets a detached snapshot of the data
 * instead of a live reference. See the note on the field.
 */
type CloneElementOptions = {
    exclude?: PropertyKey[],
    forceInclude?: PropertyKey[],
    deepClone?: PropertyKey[],
    copyReference?: PropertyKey[],

    copyNodes?: boolean,
    deepCloneObjects?: boolean,
    deepCloneNodes?: boolean,

    /**
     * @description When true, the clone's model receives a detached snapshot of the origin's data
     * (via `toJSON()` when available — e.g. Y.js types — else `structuredClone`) instead
     * of a live reference. Required for previews of MVC/synced elements: a reference copy
     * would make the clone a live twin whose field writes go through the shared model.
     */
    snapshotData?: boolean,
};

/**
 * @type {FeedforwardProperties}
 * @group GradumSelector
 * @category Element
 *
 * @extends GradumElementProperties
 * @description Controls the preview element {@link GradumSelector.feedforward} produces — everything
 * {@link GradumElementProperties} accepts, plus how the preview is cloned, wrapped, and torn down. Used to
 * show the user what an interaction is about to do before they commit to it.
 * @property {boolean} [removeOnPointerRelease] - Whether the preview removes itself when the pointer is released.
 * @property {string} [type] - A label identifying the kind of feedforward, for callers that show several.
 * @property {CloneElementOptions} [cloneOptions] - How to clone the origin element into the preview.
 * @property {boolean} [wrap] - Whether to wrap the clone in a positioning wrapper. See the note on the field.
 */
type FeedforwardProperties = GradumElementProperties & {
    removeOnPointerRelease?: boolean,
    type?: string,
    cloneOptions?: CloneElementOptions,

    /**
     * @description When true, the clone is placed inside a `GradumMovable` positioning wrapper and the wrapper
     * is returned instead of the clone. The wrapper exposes `position` (alias `translation`) and
     * `rotation` accessors that apply pure CSS transforms to the wrapper — callers position the
     * preview without ever touching the clone's semantic fields. The clone's own `transform` is
     * neutralized via an injected `!important` stylesheet rule (an MVC clone's view keeps
     * rendering its snapshot transform otherwise, overriding any caller positioning). The
     * original clone remains accessible on the wrapper's `content` / `feedforwardClone` properties.
     */
    wrap?: boolean,
};

/**
 * @type {GradumProperties}
 * @group GradumSelector
 * @category Element
 *
 * @template {ValidTag} Tag - The HTML (or other) tag of the element, if passing it as a property. Defaults to "div".
 * @template {GradumView} ViewType - The element's view type, if any.
 * @template {object} DataType - The element's data type, if any.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if any.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if any.
 *
 * @description Object containing properties for configuring an Element. A tag (and
 * possibly a namespace) can be provided for element creation. Already-created elements will ignore these
 * properties if set.
 * Any HTML attribute can be passed as key to be processed by the class/function. The type has the following
 * described custom properties:
 * @property {string} [id] - The ID of the element.
 * @property {string | string[]} [classes] - The CSS class(es) to apply to the element (either a string of
 * space-separated classes or an array of class names).
 * @property {string} [style] - The inline style of the element. Use the css literal function for autocompletion.
 * @property {string} [stylesheet] - The associated stylesheet (if any) with the element. Declaring this property will
 * generate automatically a new style element in the element's corresponding root. Use the css literal function
 * for autocompletion.
 * @property {Record<string, EventListenerOrEventListenerObject | ((e: Event, el: Element) => boolean)>} [listeners]
 * - An object containing event listeners to be applied to this element.
 * @property {(e: Event, el: Element) => boolean} [onClick] - Click event listener.
 * @property {(e: Event, el: Element) => boolean} [onDrag] - Drag event listener.
 * @property {Element | Element[]} [children] - An array of child wrappers or elements to append to
 * the created element.
 * @property {Element} [parent] - The parent element to which the created element will be appended.
 * @property {string | Element} [out] - If defined, declares (or sets) the element in the parent as a field with the
 * given value as key.
 * @property {string} [text] - The text content of the element (if any).
 * @property {boolean} [shadowDOM] - If true, indicate that the element will be created under a shadow root.
 */
type GradumProperties<Tag extends ValidTag = "div"> = ElementTagDefinition<Tag> &
    Omit<HTMLElementMutableFields<Tag>, "tag" | "namespace"> & {
        id?: string;
        classes?: string | string[];

        style?: string;
        stylesheet?: string;
        shadowDOM?: boolean;

        parent?: Element;
        children?: Element | Element[];
        text?: string;

        listeners?: Record<string, ((e: Event, el: ValidElement<Tag>) => boolean | any)>,
        onClick?: (e: Event, el: ValidElement<Tag>) => boolean | any,
        onDrag?: (e: Event, el: ValidElement<Tag>) => boolean | any,

        out?: string | Node;
        [key: string]: any;
    };

declare module "../gradumSelector" {
    interface GradumSelector<Type extends object = Node> {
        /**
         * @function setProperties
         * @category Element
         * @template {ValidTag} Tag - The HTML tag of the element (for accurate autocompletion of available properties).
         * @description Sets the declared properties to the element (if possible).
         * @param {GradumProperties<Tag>} properties - The properties object.
         * @param {boolean} [setOnlyBaseProperties=false] - If set to true, will only set the base gradum properties (classes,
         * text, style, id, children, parent, etc.) and ignore all other properties not explicitly defined in GradumProperties.
         * @returns {this} Itself, allowing for method chaining.
         */
        setProperties<Tag extends ValidTag>(properties: GradumProperties<Tag>, setOnlyBaseProperties?: boolean): this;

        /**
         * @category Element
         * @description Read every own field of the element as a plain object, so it can be diffed or cloned.
         * @returns {Record<string, any>} The element's fields, keyed by name.
         */
        getFields(): Record<string, any>;

        /**
         * @category Element
         * @description Create a copy of the element. By default the copy carries the same properties and children,
         * but none of the bound listeners.
         * @param {CloneElementOptions} [options] - What to carry over to the copy.
         * @returns {Type} The cloned element.
         */
        clone(options?: CloneElementOptions): Type;

        /**
         * @category Element
         * @description Destroys the element by removing it from the document and removing all its bound listeners.
         * @returns {this} Itself, allowing for method chaining.
         */
        destroy(): this;

        /**
         * @category Element
         * @description Sets the value of an attribute on the element.
         * @param {string} name The name of the attribute.
         * @param {string | number | boolean} [value] The value of the attribute. Can be left blank to represent
         * a true boolean.
         * @returns {this} Itself, allowing for method chaining.
         */
        setAttribute(name: string, value?: string | number | boolean): this;

        /**
         * @category Element
         * @description Removes an attribute from the element.
         * @param {string} name The name of the attribute to remove.
         * @returns {this} Itself, allowing for method chaining.
         */
        removeAttribute(name: string): this;

        /**
         * @category Element
         * @description Causes the element to lose focus.
         * @returns {this} Itself, allowing for method chaining.
         */
        blur(): this;

        /**
         * @category Element
         * @description Sets focus on the element.
         * @returns {this} Itself, allowing for method chaining.
         */
        focus(): this;

        /**
         * @category Element
         * @description Push the element's feedforward properties down to its children, so newly added descendants
         * pick up the same defaults.
         * @param {FeedforwardProperties} [options] - Properties to feed forward. Defaults to
         * {@link GradumSelector.defaultFeedforwardProperties}.
         * @returns {Type} The element, allowing for method chaining.
         */
        feedforward(options?: FeedforwardProperties): Type;

        /**
         * @description Whether this object was created using gradum().feedforward().
         */
        readonly isFeedforward: boolean;

        /**
         * @description The element this one was fed forward from, when it is a feedforward — what it stands
         * for, so callers positioning it can ask where the real thing currently is. Undefined otherwise.
         */
        readonly feedforwardOrigin: object;

        /**
         * @category Element
         * @description The properties passed on to children created through {@link GradumSelector.feedforward},
         * letting a parent seed its descendants with shared defaults.
         */
        defaultFeedforwardProperties: GradumElementProperties;
    }
}

export {GradumProperties, CloneElementOptions, FeedforwardProperties};