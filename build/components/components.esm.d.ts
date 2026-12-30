import { GradumView, GradumModel, GradumEmitter, GradumElementProperties, GradumElement, Color, ValidTag, GradumProperties, ValidElement, StatefulReifect, Shown, StatefulReifectProperties, GradumRawEventProperties, GradumBaseElement, Delegate, Reifect, StatelessReifectProperties, OnOff, Side, PartialRecord, Open, HTMLTag, Coordinate, Point, InOut, AnchorPoint, Anchor, GradumEventManager, GradumInteractor, InputDevice, ClickMode, PerInputDevice, GradumEvent, GradumDragEvent, Axis, Range } from '@gradum-kit/core';

declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-button": GradumButton;
    }
}

/**
 * @type {GradumIconProperties}
 * @group Components
 * @category Basics
 *
 * @extends GradumElementProperties
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Properties to initialize a {@link GradumIcon}. Values left out fall back to
 * {@link GradumIcon.defaultProperties}.
 * @property {string} icon - Name of the icon, file extension included to override the resolved type.
 * @property {string} [iconColor] - Color applied to the icon.
 * @property {(svg: SVGElement) => void} [onLoaded] - Called with the loaded SVG element, to modify it once
 * it is available. Ignored for icons that are not SVGs.
 * @property {(error: any) => void} [onFailed] - Called when the icon could not be loaded.
 * @property {string} [type] - File type of the icon, used when the name carries no extension.
 * @property {string} [directory] - Directory the icon is loaded from.
 */
type GradumIconProperties<ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> = GradumElementProperties<ViewType, DataType, ModelType, EmitterType> & {
    type?: string;
    directory?: string;
    icon: string;
    iconColor?: string;
    onLoaded?: (svg: SVGElement) => void;
    onFailed?: (error: any) => void;
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-icon": GradumIcon;
    }
}

/**
 * @class GradumIcon
 * @group Components
 * @category Basics
 *
 * @extends GradumElement
 * @description Icon class for creating icon elements.
 */
declare class GradumIcon<ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    readonly properties: GradumIconProperties;
    /**
     * @static
     * @readonly
     * @description Extra icon loaders, keyed by file extension. Register one to teach every icon how to
     * load a format the built-in SVG and image loaders do not cover.
     */
    static readonly customLoaders: Record<string, (path: string) => (Element | Promise<Element>)>;
    /**
     * @static
     * @description Default properties assigned to a new icon. Icons are treated as SVG unless told otherwise.
     */
    static defaultProperties: Partial<GradumIconProperties>;
    private static imageTypes;
    private _element;
    private _loadToken;
    /**
     * @description Called with the loaded element once the icon finishes loading. Loading is asynchronous
     * for SVGs, so use this rather than reading the element straight after assigning an icon name.
     */
    onLoaded: (element: Element) => void;
    /**
     * @description Called when the icon could not be loaded, for instance because there is no such file. Use it to
     * show something else instead.
     */
    onFailed: (error: any) => void;
    /**
     * @description The type of the icon.
     */
    type: string;
    /**
     * @description The user-provided (or statically configured) directory to the icon's file.
     */
    directory: string;
    /**
     * @description The path to the icon's source file.
     */
    get path(): string;
    /**
     * @description The name (or path) of the icon. Might include the file extension (to override the icon's type).
     * Setting it will update the icon accordingly.
     */
    set icon(value: string);
    /**
     * @description The assigned color to the icon (if any)
     */
    get iconColor(): Color;
    set iconColor(value: Color | string);
    /**
     * @description The child element of the icon element (an HTML image or an SVG element).
     */
    private set element(value);
    get element(): Element;
    /**
     * @function initialize
     * @description Load the icon, now that every property it was created with is set. Loading waits for this
     * because `create()` sets the given properties before the class defaults — loading as soon as `icon` was
     * set would fetch it from before a default `directory` arrived, then fetch it again.
     */
    initialize(): void;
    /**
     * @function loadSvg
     * @protected
     * @description Fetch an SVG file and return its root element. Results are cached, so the same path is
     * only fetched once.
     * @param {string} path - The path to the SVG file.
     * @returns {Promise<SVGElement>} The loaded SVG element.
     */
    protected loadSvg(path: string): Promise<SVGElement>;
    /**
     * @function loadImg
     * @protected
     * @description Build an `<img>` element for a raster icon, using the icon's name as its alt text.
     * @param {string} path - The path to the image file.
     * @returns {HTMLImageElement} The created image element.
     */
    protected loadImg(path: string): HTMLImageElement;
    /**
     * @function updateColor
     * @protected
     * @description Recolor the icon by setting its fill. Only applies to SVG icons; raster images are left
     * as they are.
     * @param {Color} [value=this.iconColor] - The color to apply. Defaults to the icon's own color.
     */
    protected updateColor(value?: Color): void;
    /**
     * @function generateIcon
     * @protected
     * @description Load the icon for the current name and type, and swap it in as this element's content.
     * Reuses the existing element when only the source changed. Does nothing while the icon is still being
     * built — see {@link GradumIcon.initialize} — unless it is already on the page, as one written in markup
     * is before it is ever initialized.
     */
    protected generateIcon(): void;
    private getLoader;
    private setupLoadedElement;
    private clear;
}

/**
 * @type {GradumRichElementProperties}
 * @group Components
 * @category Basics
 *
 * @extends GradumElementProperties
 * @template {ValidTag} ElementTag - The tag of the main element.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Properties to initialize a {@link GradumRichElement} — a main element flanked by up to
 * four optional slots. They are laid out left to right in the order below.
 * @property {ElementTag} [elementTag] - The HTML tag used for the main element when `element` is a string
 * or a properties object.
 * @property {string} [text] - Text content of the main element.
 * @property {Element | Element[]} [leftCustomElements] - Elements placed leftmost, before `leftIcon`.
 * @property {string | GradumIcon} [leftIcon] - Icon placed left of the main element. A string is treated as
 * an icon name or path.
 * @property {string | HTMLElement} [prefixEntry] - Content placed immediately before the main element.
 * @property {string | GradumProperties<ElementTag> | ValidElement<ElementTag>} [element] - The main element:
 * its text, the properties to build it from, or an existing element to adopt.
 * @property {string | HTMLElement} [suffixEntry] - Content placed immediately after the main element.
 * @property {string | GradumIcon} [rightIcon] - Icon placed right of the main element. A string is treated as
 * an icon name or path.
 * @property {Element | Element[]} [rightCustomElements] - Elements placed rightmost, after `rightIcon`.
 */
type GradumRichElementProperties<ElementTag extends ValidTag = any, ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> = GradumElementProperties<ViewType, DataType, ModelType, EmitterType> & {
    elementTag?: ElementTag;
    text?: string;
    leftCustomElements?: Element | Element[];
    leftIcon?: string | GradumIcon;
    prefixEntry?: string | HTMLElement;
    element?: string | GradumProperties<ElementTag> | ValidElement<ElementTag>;
    suffixEntry?: string | HTMLElement;
    rightIcon?: string | GradumIcon;
    rightCustomElements?: Element | Element[];
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-rich-element": GradumRichElement;
    }
}

/**
 * @class GradumRichElement
 * @group Components
 * @category Basics
 *
 * @extends GradumElement
 * @template {ValidTag} ElementTag - The tag of the main element to create the rich element from.
 * @description Class for creating a rich gradum element (an element that is possibly accompanied by icons (or other elements) on
 * its left and/or right).
 */
declare class GradumRichElement<ElementTag extends ValidTag = any, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    readonly properties: GradumRichElementProperties;
    /**
     * @static
     * @description Default properties assigned to a new rich element.
     */
    static defaultProperties: GradumRichElementProperties;
    /**
     * @function customCreate
     * @static
     * @protected
     * @description Build a rich element, resolving `text` and `elementTag` into the configuration of its inner
     * element before construction.
     * @param {GradumRichElementProperties} properties - The element's configuration.
     * @returns {object} The created rich element.
     */
    protected static customCreate(properties: GradumRichElementProperties): object;
    /**
     * @readonly
     * @description The order the rich element's parts are laid out in, from left to right. Assigning a part
     * inserts it at its place in this order rather than at the end.
     */
    readonly childrenOrder: readonly ["leftCustomElements", "leftIcon", "prefixEntry", "element", "suffixEntry", "rightIcon", "rightCustomElements"];
    /**
     * @description Add one or more elements to this rich element at the given position.
     * @param {Element | Element[] | null} element - The element(s) to add.
     * @param {this["childrenOrder"][number]} type - The type of child element being added.
     */
    private addAtPosition;
    /**
     * @description The tag used for this rich element's text element
     */
    elementTag: ElementTag;
    /**
     * @description The custom element(s) on the left. Can be set to new element(s) by a simple assignment.
     */
    set leftCustomElements(value: Element | Element[]);
    /**
     * @description The left icon element. Can be set with a new icon by a simple assignment (the name/path of the
     * icon, or a Gradum/HTML element).
     */
    set leftIcon(value: string | GradumIcon);
    get leftIcon(): GradumIcon;
    /**
     * @description The element shown before the text. Assigning a string sets its text content; assigning
     * an element replaces it outright.
     */
    set prefixEntry(value: string | HTMLElement);
    get prefixEntry(): HTMLElement;
    /**
     * @static
     * @readonly
     * @description The class the text element carries, whatever tag it was built from or element it was given,
     * so a stylesheet can reach it with `.gradum-rich-element-text`.
     */
    static readonly textClass = "gradum-rich-element-text";
    /**
     * @description The text element. Can be set to a new element by a simple assignment. Setting the value to a new
     * string will update the text's textContent with the given string. It carries the
     * {@link GradumRichElement.textClass} class.
     */
    set element(value: string | GradumProperties<ElementTag> | ValidElement<ElementTag>);
    get element(): ValidElement<ElementTag>;
    /**
     * @description The text element. Can be set to a new element by a simple assignment. Setting the value to a new
     * string will update the text's textContent with the given string.
     */
    get text(): string;
    set text(value: string);
    /**
     * @description The element shown after the text. Assigning a string sets its text content; assigning
     * an element replaces it outright.
     */
    set suffixEntry(value: string | HTMLElement);
    get suffixEntry(): HTMLElement;
    /**
     * @description The right icon element. Can be set with a new icon by a simple assignment (the name/path of the
     * icon, or a Gradum/HTML element).
     */
    set rightIcon(value: string | GradumIcon);
    get rightIcon(): GradumIcon;
    /**
     * @description The custom element(s) on the right. Can be set to new element(s) by a simple assignment.
     */
    set rightCustomElements(value: Element | Element[]);
}

/**
 * @class GradumButton
 * @group Components
 * @category Basics
 *
 * @extends GradumElement
 * @description Button class for creating Gradum button elements.
 */
declare class GradumButton<ElementTag extends ValidTag = any, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumRichElement<ElementTag, ViewType, DataType, ModelType, EmitterType> {
}

/**
 * @type {GradumButtonPopupProperties}
 * @group Components
 * @category Basics
 *
 * @extends GradumRichElementProperties
 * @template {ValidTag} ElementTag - The tag of the main element.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Properties to initialize a {@link GradumButtonPopup} — a button that shows a popup when
 * activated. Adds the popup container to everything {@link GradumRichElementProperties} accepts.
 * @property {HTMLElement} [popup] - Element used as the popup container. One is created if omitted.
 * @property {string | string[]} [popupClasses] - CSS class(es) to add to the popup container.
 */
type GradumButtonPopupProperties<ElementTag extends ValidTag = any, ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel<DataType>, EmitterType extends GradumEmitter = GradumEmitter> = GradumRichElementProperties<ElementTag, ViewType, DataType, ModelType, EmitterType> & {
    popup?: HTMLElement;
    popupClasses?: string | string[];
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-button-popup": GradumButtonPopup;
    }
}

/**
 * @class GradumButtonPopup
 * @group Components
 * @category Basics
 *
 * @extends GradumButton
 * @template {ValidTag} ElementTag - The tag of the button's main element.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description A button that toggles a {@link GradumPopup} anchored to itself. A popup is created on
 * first use if none is assigned, so the button works without any extra setup.
 */
declare class GradumButtonPopup<ElementTag extends ValidTag = any, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumButton<ElementTag, ViewType, DataType, ModelType, EmitterType> {
    readonly properties: GradumButtonPopupProperties;
    /**
     * @readonly
     * @description Whether the popup is shown, however it was shown or hidden: by this button, by a press outside
     * it, by the Escape key, or by code of your own.
     */
    get popupOpen(): boolean;
    popupClasses: string | string[];
    /**
     * @description The popup this button toggles. One is built on first use if none is given; supplying
     * your own replaces it, and the one it replaces is destroyed — a popup is parked in the shared popup
     * container rather than kept inside the button, so replacing the reference would otherwise leave it
     * there with nothing pointing at it.
     */
    set popup(value: HTMLElement);
    /**
     * @private
     * @description The popup currently installed, so the next one can tell what it is replacing.
     */
    private installedPopup;
    protected setupUIListeners(): void;
    private openPopup;
    /**
     * @description Take the button off the page, and its popup with it. The popup is parked in the shared
     * popup container rather than kept inside the button, so it is not carried off by the button being
     * removed — it has to be removed itself.
     */
    remove(): void;
    /**
     * @function destroy
     * @description Get rid of the button and its popup, listeners included. What {@link GradumSelector.destroy}
     * calls when a subtree holding a button is destroyed.
     */
    destroy(): this;
}

/**
 * @enum {ContentSwitchMode}
 * @group Components
 * @category Containers
 *
 * @description How a {@link GradumContentSwitch} animates from the outgoing entry to the incoming one.
 * @property {ContentSwitchMode.fadeLeft} fadeLeft - The new entry fades in while sliding leftwards.
 * @property {ContentSwitchMode.fadeRight} fadeRight - The new entry fades in while sliding rightwards.
 * @property {ContentSwitchMode.carousel} carousel - Entries slide as one strip, in the direction of travel.
 */
declare enum ContentSwitchMode {
    fadeLeft = "fadeLeft",
    fadeRight = "fadeRight",
    carousel = "carousel"
}
/**
 * @type {GradumContentSwitchProperties}
 * @group Components
 * @category Containers
 *
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Properties accepted when creating a {@link GradumContentSwitch}.
 * @property {ContentSwitchMode} [mode=ContentSwitchMode.fadeRight] - The transition played when the
 * selected entry changes.
 * @property {number} [transitionDuration=0.3] - How long that transition lasts, in seconds.
 * @property {StatefulReifect<Shown> | StatefulReifectProperties<Shown>} [transitionReifect] - The reifect
 * driving the transition. Pass an existing {@link StatefulReifect} to share one between components, or a
 * properties object to have one built.
 */
type GradumContentSwitchProperties<ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> = GradumElementProperties<ViewType, DataType, ModelType, EmitterType> & {
    mode?: ContentSwitchMode;
    transitionDuration?: number;
    transitionReifect?: StatefulReifect<Shown> | StatefulReifectProperties<Shown>;
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-content-switch": GradumContentSwitch;
    }
}

/**
 * @internal
 * @type {EntryData}
 * @description Per-entry state a select keeps for each of its entries.
 * @property {boolean} [enabled] - Whether the entry can be selected.
 * @property {boolean} [selected] - Whether the entry is currently selected.
 */
type EntryData = {
    enabled?: boolean;
    selected?: boolean;
};
/**
 * @type {GradumSelectProperties}
 * @group Components
 * @category Basics
 *
 * @template ValueType - The type of the value each entry carries.
 * @template SecondaryValueType - The type of the secondary value each entry carries.
 * @template {object} EntryType - The type of the entries themselves.
 * @description Properties to initialize a {@link GradumSelect}. Entries can be supplied directly through
 * `entries`, or generated from `values` using `createEntry`.
 * @property {string | string[]} [entriesClasses] - CSS class(es) added to every entry.
 * @property {string | string[]} [selectedEntriesClasses] - CSS class(es) added to entries while selected.
 * @property {HTMLCollection | NodeList | EntryType[]} [entries] - The entries to populate the select with.
 * @property {(ValueType | EntryType)[]} [values] - Values to build entries from, using `createEntry`.
 * @property {ValueType[]} [selectedValues] - Values selected initially.
 * @property {(entry: EntryType) => ValueType} [getValue] - Reads the value carried by an entry.
 * @property {(entry: EntryType) => SecondaryValueType} [getSecondaryValue] - Reads an entry's secondary value.
 * @property {(value: ValueType) => EntryType} [createEntry] - Builds an entry for a value in `values`.
 * @property {(entry: EntryType, index: number) => void} [onEntryAdded] - Called when an entry is added.
 * @property {(entry: EntryType) => void} [onEntryRemoved] - Called when an entry is removed.
 * @property {(entry: EntryType, e: Event) => void} [onEntryClicked] - Called when an entry is clicked.
 * @property {boolean} [multiSelection=false] - Whether more than one entry can be selected at a time.
 * @property {boolean} [forceSelection=false] - Whether at least one entry must stay selected, preventing
 * the last selected entry from being deselected.
 * @property {string} [inputName] - Name given to the underlying form inputs, to submit the selection with a form.
 * @property {Element} [parent] - Element the entries are appended to.
 * @property {(b: boolean, entry: EntryType, index: number) => void} [onSelect] - Called when an entry's
 * selected state changes, with the new state.
 * @property {(b: boolean, entry: EntryType, index: number) => void} [onEnabled] - Called when an entry's
 * enabled state changes, with the new state.
 */
type GradumSelectProperties<ValueType = string, SecondaryValueType = string, EntryType extends object = HTMLElement> = {
    entriesClasses?: string | string[];
    selectedEntriesClasses?: string | string[];
    entries?: HTMLCollection | NodeList | EntryType[];
    values?: (ValueType | EntryType)[];
    selectedValues?: ValueType[];
    getValue?: (entry: EntryType) => ValueType;
    getSecondaryValue?: (entry: EntryType) => SecondaryValueType;
    createEntry?: (value: ValueType) => EntryType;
    onEntryAdded?: (entry: EntryType, index: number) => void;
    onEntryRemoved?: (entry: EntryType) => void;
    onEntryClicked?: (entry: EntryType, e: Event) => void;
    multiSelection?: boolean;
    forceSelection?: boolean;
    inputName?: string;
    parent?: Element;
    onSelect?: (b: boolean, entry: EntryType, index: number) => void;
    onEnabled?: (b: boolean, entry: EntryType, index: number) => void;
};
/**
 * @type {GradumSelectInputEventProperties}
 * @group Components
 * @category Basics
 *
 * @extends GradumRawEventProperties
 * @template ValueType - The type of the value each entry carries.
 * @template SecondaryValueType - The type of the secondary value each entry carries.
 * @template {object} EntryType - The type of the entries themselves.
 * @description Properties to initialize a {@link GradumSelectInputEvent}, the event a select fires when
 * its selection changes.
 * @property {EntryType} toggledEntry - The entry whose selected state just changed.
 * @property {ValueType[]} values - The values selected after the change.
 */
type GradumSelectInputEventProperties<ValueType = string, SecondaryValueType = string, EntryType extends object = HTMLElement> = GradumRawEventProperties & {
    toggledEntry: EntryType;
    values: ValueType[];
};

/**
 * @type {GradumSelectElementProperties}
 * @group Components
 * @category Basics
 *
 * @extends GradumElementProperties
 * @extends GradumSelectProperties
 * @template ValueType - The type of the value held by each entry.
 * @template SecondaryValueType - The type of each entry's secondary value.
 * @template {HTMLElement} EntryType - The type of the entry elements.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Properties for configuring a {@link GradumSelectElement} — everything a selection accepts,
 * plus the element-level options and the classes applied to its entries.
 * @property {string | string[]} [entriesClasses] - CSS class(es) applied to every entry.
 * @property {string | string[]} [selectedEntriesClasses] - CSS class(es) applied to selected entries.
 */
type GradumSelectElementProperties<ValueType = string, SecondaryValueType = string, EntryType extends HTMLElement = HTMLElement, ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel<DataType>, EmitterType extends GradumEmitter = GradumEmitter> = GradumElementProperties<ViewType, DataType, ModelType, EmitterType> & GradumSelectProperties<ValueType, SecondaryValueType, EntryType> & {
    entriesClasses?: string | string[];
    selectedEntriesClasses?: string | string[];
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-select-element": GradumSelectElement;
    }
}

/**
 * @class GradumSelect
 * @group Components
 * @category Basics
 *
 * @extends GradumElement
 * @description Base class for creating a selection menu

 */
declare class GradumSelect<ValueType = string, SecondaryValueType = string, EntryType extends object = HTMLElement> extends GradumBaseElement {
    readonly properties: GradumSelectProperties<ValueType, SecondaryValueType, EntryType>;
    /**
     * @function create
     * @static
     * @description Instantiate a selection, reading its value and entry types back off the properties — so
     * the types come from `getValue`/`getSecondaryValue` rather than needing a cast. Narrows
     * {@link GradumBaseElement.create}, which cannot see generics declared on a subclass.
     * @template {{prototype: GradumBaseElement}} This - The class `create` was called on. The constraint
     * matches the base signature; the return type still narrows to this class.
     * @template ValueType - Inferred from `properties.getValue`.
     * @template SecondaryValueType - Inferred from `properties.getSecondaryValue`.
     * @template {object} EntryType - Inferred from the entries the accessors receive.
     * @param {GradumSelectProperties} [properties] - Properties to set on the new selection.
     * @returns {GradumSelect} The created selection, typed as the class this was called on.
     */
    static create<This extends {
        prototype: GradumBaseElement;
    }, ValueType = string, SecondaryValueType = string, EntryType extends object = HTMLElement>(this: This, properties?: This["prototype"]["properties"] & GradumSelectProperties<ValueType, SecondaryValueType, EntryType>): This["prototype"] & GradumSelect<ValueType, SecondaryValueType, EntryType>;
    /**
     * @static
     * @description Default properties assigned to a new selection: selected entries get the `selected` class,
     * and disabled entries are hidden.
     */
    static defaultProperties: GradumSelectProperties;
    private _inputField;
    private _entries;
    private readonly _entriesData;
    private parentObserver;
    private readonly _onSelect;
    /**
     * @description Fired whenever an entry is selected or deselected, with the new state, the entry, and its
     * index. Assigning a function subscribes it rather than replacing the existing subscribers.
     */
    get onSelect(): Delegate<(b: boolean, entry: EntryType, index: number) => void>;
    set onSelect(value: (b: boolean, entry: EntryType, index: number) => void);
    private readonly _onEnabled;
    /**
     * @description Fired whenever an entry is enabled or disabled. Assigning a function subscribes it rather
     * than replacing the existing subscribers.
     */
    get onEnabled(): Delegate<(b: boolean, entry: EntryType, index: number) => void>;
    set onEnabled(value: (b: boolean, entry: EntryType, index: number) => void);
    private readonly _onEntryAdded;
    /**
     * @description Fired whenever an entry is added. Assigning a function subscribes it rather than replacing
     * the existing subscribers.
     */
    get onEntryAdded(): Delegate<(entry: EntryType, index: number) => void>;
    set onEntryAdded(value: (entry: EntryType, index: number) => void);
    private readonly _onEntryRemoved;
    /**
     * @description Fired whenever an entry is removed. Assigning a function subscribes it rather than
     * replacing the existing subscribers.
     */
    get onEntryRemoved(): Delegate<(entry: EntryType) => void>;
    set onEntryRemoved(value: (entry: EntryType) => void);
    private readonly _onEntryClicked;
    /**
     * @description Fired whenever an entry is clicked, whether or not the click changes the selection.
     * Assigning a function subscribes it rather than replacing the existing subscribers.
     */
    get onEntryClicked(): Delegate<(entry: EntryType, e: Event) => void>;
    set onEntryClicked(value: (entry: EntryType, e: Event) => void);
    /**
     * @description This selection's entries, in order. Assigning a new list replaces them all.
     */
    get entries(): EntryType[];
    set entries(value: HTMLCollection | NodeList | EntryType[]);
    /**
     * @description The values of this selection's entries. Assigning a new list rebuilds the entries to match.
     */
    get values(): ValueType[];
    set values(values: ValueType[]);
    get selectedEntries(): EntryType[];
    set selectedEntries(value: EntryType[]);
    set parent(value: Element);
    getValue: (entry: EntryType) => ValueType;
    getSecondaryValue: (entry: EntryType) => SecondaryValueType;
    createEntry: (value: ValueType) => EntryType;
    /**
     * The dropdown's underlying hidden input. Might be undefined.
     */
    get inputName(): string;
    set inputName(value: string);
    get inputField(): HTMLInputElement;
    set multiSelection(value: boolean);
    forceSelection: boolean;
    /**
     * @description The CSS classes carried by a selected entry. Handed to each entry as its own
     * {@link GradumSelector.defaultSelectedClasses}, so they are applied by the entry being selected rather
     * than alongside it; assigning a new value moves them over on whichever entries are selected now.
     */
    selectedEntriesClasses: string | string[];
    entriesClasses: string | string[];
    /**
     * @function customCreate
     * @static
     * @protected
     * @description Build a selection, deferring the initial entries and selected values until the element
     * exists so they are not lost during construction.
     * @param {GradumSelectProperties} properties - The selection's configuration.
     * @returns {object} The created selection.
     */
    protected static customCreate(properties: GradumSelectProperties): object;
    /**
     * @description Create a selection.
     */
    constructor();
    protected getEntryData(entry: EntryType): EntryData;
    protected clearEntryData(entry: EntryType): void;
    addEntry(entry: EntryType, index?: number): void;
    removeEntry(value: ValueType | EntryType): this;
    getEntryFromSecondaryValue(value: SecondaryValueType): EntryType;
    isSelected(entry: EntryType): boolean;
    protected getEntry(value: EntryType | ValueType): EntryType;
    /**
     * @function select
     * @description Select or deselect an entry. In single-selection mode selecting one entry deselects
     * whichever was selected before.
     * @param {ValueType | EntryType} value - The entry to select, or the value identifying it.
     * @param {boolean} [selected=true] - Whether to select the entry, or deselect it.
     * @returns {this} Itself, allowing for method chaining.
     */
    select(value: ValueType | EntryType, selected?: boolean): this;
    /**
     * @function selectByIndex
     * @description Select the entry at the given index.
     * @param {number} index - The index of the entry to select.
     * @param {(index: number, entriesCount: number, zero?: number) => number} [preprocess=trim] - Applied to the
     * index before use. Defaults to `trim`, which clamps it into range; pass `mod` to wrap around instead.
     * @returns {this} Itself, allowing for method chaining.
     */
    selectByIndex(index: number, preprocess?: (index: number, entriesCount: number, zero?: number) => number): this;
    getIndex(entry: EntryType): number;
    deselectAll(): void;
    reset(): void;
    get enabledEntries(): EntryType[];
    get enabledValues(): ValueType[];
    get enabledSecondaryValues(): SecondaryValueType[];
    find(value: ValueType): EntryType;
    findBySecondaryValue(value: SecondaryValueType): EntryType;
    findAll(...values: ValueType[]): EntryType[];
    findAllBySecondaryValue(...values: SecondaryValueType[]): EntryType[];
    enable(b: boolean, ...entries: (ValueType | EntryType)[]): void;
    /**
     * @description The dropdown's currently selected entries
     */
    get selectedEntry(): EntryType;
    get selectedIndex(): number;
    set selectedIndex(value: number);
    get selectedIndices(): number[];
    set selectedValues(values: ValueType[]);
    /**
     * @description The dropdown's currently selected values
     */
    get selectedValues(): ValueType[];
    get selectedValue(): ValueType;
    get selectedSecondaryValues(): SecondaryValueType[];
    get selectedSecondaryValue(): SecondaryValueType;
    get stringSelectedValue(): string;
    /**
     * @description Put an entry where this selection's entries go, and tell it what it wears when selected.
     *
     * Both ways of filling a selection end here — {@link GradumSelect.addEntry} one at a time, and
     * {@link GradumSelect.entries} all at once. Registering an entry is not enough on its own: the list is
     * the declarative way to fill a selection, and an entry that is only registered is invisible.
     * @param {EntryType} entry - The entry to place.
     * @param {number} index - Where among its siblings it goes.
     * @protected
     */
    protected placeEntry(entry: EntryType, index: number): void;
    clear(disableObserver?: boolean): void;
    refreshInputField(): void;
    destroy(): this;
    protected enableObserver(value: boolean): void;
    protected initializeSelection(): void;
    protected setupParentObserver(): void;
}

/**
 * @class GradumSelectElement
 * @group Components
 * @category Basics
 *
 * @extends GradumElement
 * @description Select element class for creating Gradum button elements.
 */
declare class GradumSelectElement<ValueType = string, SecondaryValueType = string, EntryType extends HTMLElement = HTMLElement, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    readonly properties: GradumSelectElementProperties;
    /**
     * @static
     * @description Default properties assigned to a new select element. Entries are built as
     * {@link GradumRichElement}s unless another tag is given.
     */
    static defaultProperties: GradumSelectElementProperties;
    /**
     * @protected
     * @description The pending timer that clears the container's fixed size once the resize animation ends.
     */
    protected _sizeTransitionTimeout: ReturnType<typeof setTimeout>;
    /**
     * @readonly
     * @description The selection logic backing this element. It owns the entries and their selected state;
     * this element renders them.
     */
    readonly select: GradumSelect<ValueType, SecondaryValueType, EntryType>;
    /**
     * @description The tag used to build entries from plain values.
     */
    entriesTag: ValidTag;
    /**
     * @description The element's entries, in order. Assigning a new list replaces them all.
     */
    get entries(): EntryType[];
    set entries(value: HTMLCollection | NodeList | EntryType[]);
    /**
     * @description The values of the element's entries. Assigning a new list rebuilds the entries from it.
     */
    get values(): ValueType[];
    set values(value: ValueType[]);
    /**
     * @private
     * @description The values last assigned to {@link values}, so the entries can be rebuilt from them when
     * {@link createEntry} arrives after them. Entries can't always be asked for their values: an entry that
     * isn't on the page yet may not report its text.
     */
    private givenValues;
    accessor selectedEntries: EntryType[];
    accessor selectedEntry: EntryType;
    accessor selectedIndex: number;
    accessor selectedIndices: number[];
    entriesClasses: string | string[];
    selectedEntriesClasses: string | string[];
    accessor inputName: string;
    accessor inputField: HTMLInputElement;
    accessor multiSelection: boolean;
    accessor forceSelection: boolean;
    accessor enabledEntries: EntryType[];
    accessor enabledValues: ValueType[];
    accessor enabledSecondaryValues: SecondaryValueType[];
    accessor selectedValue: ValueType;
    accessor selectedValues: ValueType[];
    accessor selectedSecondaryValues: SecondaryValueType[];
    accessor selectedSecondaryValue: SecondaryValueType;
    accessor stringSelectedValue: string;
    /**
     * @description Fired when an entry's selected state changes, with the new state, the entry and its index.
     * Assigning a function adds it as a listener.
     */
    get onSelect(): Delegate<(b: boolean, entry: EntryType, index: number) => void>;
    set onSelect(value: (b: boolean, entry: EntryType, index: number) => void);
    /**
     * @description Fired when an entry's enabled state changes, with the new state, the entry and its index.
     * Assigning a function adds it as a listener.
     */
    get onEnabled(): Delegate<(b: boolean, entry: EntryType, index: number) => void>;
    set onEnabled(value: (b: boolean, entry: EntryType, index: number) => void);
    /**
     * @description Fired when an entry is added, with the entry and its index. Assigning a function adds it as
     * a listener.
     */
    get onEntryAdded(): Delegate<(entry: EntryType, index: number) => void>;
    set onEntryAdded(value: (entry: EntryType, index: number) => void);
    /**
     * @description Fired when an entry is removed, with the entry. Assigning a function adds it as a listener.
     */
    get onEntryRemoved(): Delegate<(entry: EntryType) => void>;
    set onEntryRemoved(value: (entry: EntryType) => void);
    /**
     * @description Fired when an entry is clicked, with the entry and the event. Assigning a function adds it
     * as a listener.
     */
    get onEntryClicked(): Delegate<(entry: EntryType, e: Event) => void>;
    set onEntryClicked(value: (entry: EntryType, e: Event) => void);
    /**
     * @description Reads the value carried by an entry.
     */
    get getValue(): (entry: EntryType) => ValueType;
    set getValue(value: (entry: EntryType) => ValueType);
    /**
     * @description Reads the secondary value carried by an entry.
     */
    get getSecondaryValue(): (entry: EntryType) => SecondaryValueType;
    set getSecondaryValue(value: (entry: EntryType) => SecondaryValueType);
    /**
     * @description Builds an entry for a value in `values`. Entries already built from values (when `values`
     * was given first) are rebuilt with it, keeping the selection.
     */
    get createEntry(): (value: ValueType) => EntryType;
    set createEntry(value: (value: ValueType) => EntryType);
    /**
     * @function initialize
     * @description Set the element up and select its initial entry.
     */
    initialize(): void;
    private _transitionDuration;
    get transitionDuration(): number;
    /**
     * @description Duration of the container size transition in seconds. Kept in sync with
     * `switchTransitionReifect` — set this to change both at once.
     */
    set transitionDuration(value: number);
    set transitionReifect(value: Reifect | StatelessReifectProperties);
    get transitionReifect(): Reifect;
    /**
     * @description Animates the container from its current size to the selected entry's natural
     * size. Subclasses should call `super.applyTransition()` then add their own entry-level logic.
     * The sequence:
     * 1. Freeze container at current px size (gives CSS transition a `from` value)
     * 2. Call `beforeResize()` — subclass hook to prepare entries before the frame
     * 3. Next frame: read selected entry's natural size, animate container to it
     * 4. After `transitionDuration`ms: release explicit container size
     */
    protected applyTransition(): void;
    /**
     * @description Called synchronously inside `applyTransition`, before the rAF that reads the
     * selected entry's new size. Use this to reposition/reflow entries so the size read is correct.
     * @param {EntryType} selectedEntry - The newly selected entry.
     */
    protected beforeResize(selectedEntry: EntryType): void;
    /**
     * @description Called after the container size transition completes.
     * @param {EntryType} selectedEntry - The entry that is now selected.
     */
    protected afterResize(selectedEntry: EntryType): void;
}

/**
 * @class GradumContentSwitch
 * @group Components
 * @category Containers
 *
 * @extends GradumSelectElement
 * @template ValueType - The type of the value held by each entry.
 * @template SecondaryValueType - The type of each entry's secondary value.
 * @template {HTMLElement} EntryType - The type of the entry elements.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Shows one entry at a time and animates the swap when the selection changes. Registered
 * as `<gradum-content-switch>`. Selection works as on any {@link GradumSelectElement}; this adds the
 * transition between the outgoing and incoming entry, configured through {@link GradumContentSwitch.mode}.
 */
declare class GradumContentSwitch<ValueType = string, SecondaryValueType = string, EntryType extends HTMLElement = HTMLElement, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumSelectElement<ValueType, SecondaryValueType, EntryType, ViewType, DataType, ModelType, EmitterType> {
    /**
     * @static
     * @description Default properties assigned to a new content switch. Entries cross over 0.3 seconds.
     */
    static defaultProperties: {
        transitionDuration: number;
    };
    readonly properties: GradumContentSwitchProperties<ViewType, DataType, ModelType, EmitterType>;
    /**
     * @description The transition played when the selected entry changes. Assigning a new mode rebuilds
     * the movement reifect, so the next switch uses it. Defaults to `ContentSwitchMode.fadeRight`.
     */
    set mode(value: ContentSwitchMode);
    /**
     * @description The reifect controlling how each entry itself fades. Assigning a properties object
     * builds a {@link Reifect} from it, and the result is attached to every current entry.
     */
    set entryTransitionReifect(value: Reifect | StatelessReifectProperties);
    get entryTransitionReifect(): Reifect;
    /**
     * @description The reifect controlling how entries slide, which {@link GradumContentSwitch.mode}
     * regenerates. Assigning a properties object builds a {@link Reifect} from it, and the result is
     * attached to every current entry.
     */
    set movementReifect(value: Reifect | StatelessReifectProperties);
    get movementReifect(): Reifect;
    /**
     * @description How long the entry transition lasts, in seconds. Assigning a value rewrites the entry
     * reifect's CSS transition, creating that reifect if it does not exist yet. Values of `0` or less are
     * ignored. Defaults to `0.3`.
     * @override
     */
    set transitionDuration(value: number);
    initialize(): void;
    protected setupEntry(entry: EntryType): void;
    private freezeAndHide;
    private reloadMovementReifect;
    protected beforeResize(selectedEntry: EntryType): void;
}

/**
 * @group Components
 * @category Basics
 */
declare class GradumIconSwitch<State extends string | number | symbol = OnOff, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumIcon<ViewType, DataType, ModelType, EmitterType> {
    readonly properties: GradumIconSwitchProperties<any>;
    /**
     * @description The reifect that swaps the icon between its states. Assign reifect properties to build one.
     */
    get switchReifect(): StatefulReifect<State, GradumIcon>;
    set switchReifect(value: StatefulReifect<State, GradumIcon> | StatefulReifectProperties<State, GradumIcon>);
    set defaultState(value: State);
    set appendStateToIconName(value: boolean);
    /**
     * @function initialize
     * @description Set the icon up in its default state.
     */
    initialize(): void;
}

/**
 * @type {GradumIconSwitchProperties}
 * @group Components
 * @category Basics
 *
 * @extends GradumIconProperties
 * @template {string | number | symbol} State - The set of states the icon can switch between.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Properties to initialize a {@link GradumIconSwitch} — an icon that swaps its appearance as
 * its state changes.
 * @property {StatefulReifect<State, GradumIcon> | StatefulReifectProperties<State, GradumIcon>} [switchReifect] -
 * The reifect driving the transition between states, or the properties to build one from.
 * @property {State} [defaultState] - The state the icon starts in.
 * @property {boolean} [appendStateToIconName=false] - Whether the current state is appended to the icon name,
 * so each state loads its own icon file.
 */
type GradumIconSwitchProperties<State extends string | number | symbol, ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> = GradumIconProperties<ViewType, DataType, ModelType, EmitterType> & {
    switchReifect?: StatefulReifect<State, GradumIcon> | StatefulReifectProperties<State, GradumIcon>;
    defaultState?: State;
    appendStateToIconName?: boolean;
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-icon-switch": GradumIconSwitch;
    }
}

/**
 * @group Components
 * @category Containers
 */
type GradumDrawerProperties<ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> = GradumElementProperties<ViewType, DataType, ModelType, EmitterType> & {
    side?: Side;
    offset?: number | PartialRecord<Open, number>;
    hideOverflow?: boolean;
    panel?: GradumProperties | HTMLElement;
    thumb?: GradumProperties | HTMLElement;
    icon?: string | Element | GradumIconSwitchProperties<Side> | GradumIconSwitch<Side>;
    attachSideToIconName?: boolean;
    rotateIconBasedOnSide?: boolean;
    open?: boolean;
    transition?: Reifect<HTMLElement>;
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-drawer": GradumDrawer;
    }
}

/**
 * @group Components
 * @category Containers
 */
declare class GradumDrawer<ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel = GradumModel, EMitterType extends GradumEmitter = GradumEmitter> extends GradumElement<ViewType, DataType, ModelType, EMitterType> {
    readonly properties: GradumDrawerProperties;
    private _panelContainer;
    /**
     * @private
     * @description Guards {@link setupUILayout} against re-entering itself. Reading `thumb` or `panel`
     * creates them on first access, and their setters call `setupUILayout` again — so the layout would
     * otherwise run nested, and the inner run would leave `childHandler` pointing at the panel while the
     * outer run is still going.
     */
    private layingOutUI;
    /**
     * @readonly
     * @description The element wrapping the panel. It is the one that resizes as the drawer opens and
     * closes; the panel itself keeps its natural size.
     */
    get panelContainer(): HTMLElement;
    private dragging;
    private remeasureFrame;
    private observing;
    /**
     * @protected
     * @description Watches the panel while the drawer is open, so the drawer follows its content when
     * that content changes size.
     */
    protected resizeObserver: ResizeObserver;
    /**
     * @description The handle used to open and close the drawer. Assign an element to use it directly, or
     * properties to build one. Clicking it toggles the drawer; dragging it moves the drawer with the pointer.
     */
    set thumb(value: GradumProperties | HTMLElement);
    get thumb(): HTMLElement;
    /**
     * @description The drawer's content panel. Assign an element to use it directly, or properties to build
     * one. Any children already on the drawer are moved into it when the layout is set up.
     */
    set panel(value: GradumProperties | HTMLElement);
    get panel(): HTMLElement;
    /**
     * @description The icon shown inside the thumb. Assign an icon name, an element, or icon-switch
     * properties. Given a name, a {@link GradumIconSwitch} is built that tracks the drawer's side so the
     * icon points the right way.
     */
    set icon(_value: string | Element | GradumIconSwitchProperties<Side> | GradumIconSwitch<Side>);
    get icon(): GradumIconSwitch<Side> | Element;
    /**
     * @description Whether content overflowing the panel is clipped rather than spilling out of the drawer.
     */
    set hideOverflow(value: boolean);
    /**
     * @description Whether the drawer's side is appended to the icon's name, so a different icon file is
     * loaded per side. Turning this on turns {@link GradumDrawer.rotateIconBasedOnSide} off.
     */
    set attachSideToIconName(value: boolean);
    /**
     * @description Whether one icon is rotated to suit the drawer's side instead of swapping files.
     * Turning this on turns {@link GradumDrawer.attachSideToIconName} off.
     */
    set rotateIconBasedOnSide(value: boolean);
    /**
     * @description The edge the drawer is attached to. Assigning it swaps the matching CSS class and
     * refreshes the drawer's position.
     */
    set side(value: Side);
    /**
     * @description How far the drawer sits from its edge, in pixels, given separately for its open and
     * closed states. Assign a single number to use it for both.
     */
    set offset(value: number | PartialRecord<Open, number>);
    get offset(): PartialRecord<Open, number>;
    /**
     * @readonly
     * @description Whether the drawer opens along the vertical axis, i.e. it is attached to the top or
     * bottom edge.
     */
    get isVertical(): boolean;
    /**
     * @description Whether the drawer is open. Assigning it animates the drawer to its new position.
     */
    set open(value: boolean);
    set translation(value: number);
    transition: Reifect;
    /**
     * @description How far the drawer is currently displaced from its edge, in pixels. Set while dragging
     * to follow the pointer; otherwise driven by {@link GradumDrawer.open} and by
     * {@link GradumDrawer.refresh}.
     *
     * Assigning it writes the position whether or not the number changed. The number alone does not say
     * where the drawer stands: the same one means a container size under `hideOverflow` and a transform
     * without it, and one axis or the other depending on {@link GradumDrawer.side}. Writing a style the
     * value it already holds restarts no transition, so there is nothing to save by skipping it.
     */
    get translation(): number;
    /**
     * @function initialize
     * @description Set the drawer up and settle it into the position its state calls for without
     * animating, then enable transitions on the next frame so later changes animate normally.
     */
    initialize(): void;
    /**
     * @inheritDoc
     */
    protected setupUIElements(): void;
    /**
     * @inheritDoc
     */
    protected setupUILayout(): void;
    /**
     * @inheritDoc
     */
    protected setupUIListeners(): void;
    /**
     * @function getOppositeSide
     * @description Get the side facing the given one — top against bottom, left against right.
     * @param {Side} [side=this.side] - The side to invert. Defaults to the drawer's own side.
     * @returns {Side} The opposite side.
     */
    getOppositeSide(side?: Side): Side;
    /**
     * @function getAdjacentSide
     * @description Get the side a quarter-turn from the given one, used to rotate the thumb's icon.
     * @param {Side} [side=this.side] - The side to rotate from. Defaults to the drawer's own side.
     * @returns {Side} The adjacent side.
     */
    getAdjacentSide(side?: Side): Side;
    /**
     * @function refresh
     * @description Re-measure the panel and move the drawer to the position its current state calls for.
     * Call it after changing the panel's contents outside the drawer's own observers.
     *
     * Settles within the call, so it is safe to call at interactive rates: a drawer whose panel resizes
     * continuously can be refreshed on every change without the calls treading on each other. An open drawer
     * also measures again on the next frame, once style changes still waiting for it have been laid out, so
     * a call made in the same turn as the change that resized the panel still ends at the new size.
     * @param {boolean} [instant=false] - Whether the position is written straight away rather than on the
     * next animation frame. Used to lay the drawer out as it is built, where there is nothing to animate
     * from and no frame to wait for.
     */
    refresh(instant?: boolean): void;
    private bookRemeasure;
    /**
     * @function applyTranslation
     * @protected
     * @description Write a displacement to the style that carries it — the panel container's size along
     * the drawer's axis while the overflow is clipped, a transform on the drawer itself otherwise — and
     * take it off the styles that do not.
     *
     * Which style holds the position is not fixed: it moves with `hideOverflow` and with the drawer's
     * axis. Whichever one the position has left goes on displacing the drawer by the amount it was given
     * last, on top of the one now in force, until it is cleared.
     * @param {number} value - The displacement to write, in pixels.
     * @param {boolean} [instant=false] - Whether to write it straight away rather than on the next frame.
     */
    protected applyTranslation(value: number, instant?: boolean): void;
    /**
     * @function measurePanel
     * @protected
     * @description How much room the panel's contents want, along the drawer's axis.
     *
     * With `hideOverflow` on, the panel is a flex item in a container the drawer has given an explicit
     * size, so it is shrunk to fit and measures as whatever room it has rather than as what it wants.
     * Taking it out of flow for the measurement is what gets its natural size — and reading the offset
     * forces the layout, so the whole thing happens in one pass.
     *
     * *It used to span two frames: out of flow now, measured and put back on the next. Overlapping calls
     * each took it out again and booked their own restore, so a panel resizing during a gesture flickered
     * for the whole gesture — and a backgrounded tab, whose frame never comes, left it out of flow for good.*
     * @returns {number} The panel's size along the drawer's axis.
     */
    protected measurePanel(): number;
    /**
     * @function enableTransition
     * @protected
     * @description Turn the drawer's open/close animation on or off, to move it instantly while dragging.
     * @param {boolean} b - Whether the transition is enabled.
     */
    protected enableTransition(b: boolean): void;
    /**
     * @function setupResizeObserver
     * @protected
     * @description Start following the panel's size while the drawer is open, so the drawer grows and
     * shrinks with its content. Resizes are ignored mid-drag, and while the drawer itself is moving, where
     * the size is already being driven deliberately; the drawer measures again once the move ends.
     */
    protected setupResizeObserver(): void;
}
/**
 * @function drawer
 * @group Components
 * @category Containers
 *
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Create a {@link GradumDrawer}. Shorthand for `GradumDrawer.create(properties)`.
 * @param {GradumDrawerProperties} properties - The drawer's configuration.
 * @returns {GradumDrawer} The created drawer.
 */
declare function drawer<ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter>(properties: GradumDrawerProperties<ViewType, DataType, ModelType, EmitterType>): GradumDrawer<ViewType, DataType, ModelType, EmitterType>;

/**
 * @type {GradumDropdownProperties}
 * @group Components
 * @category Menus
 *
 * @extends GradumProperties
 * @description Properties for configuring a Dropdown.
 * @property {(string | HTMLElement)} [selector] - Element or descriptor used as the dropdown selector. If a
 * string is passed, a Button with the given string as text will be assigned as the selector.
 * @property {HTMLElement} [popup] - The element used as a container for the dropdown entries.
 * @property {boolean} [multiSelection=false] - Enables selection of multiple dropdown entries.
 * @property {ValidTag} [selectorTag] - Custom HTML tag for the selector's text. Overrides the
 * default tag set in GradumConfig.Dropdown.
 * @property {string | string[]} [selectorClasses] - Custom CSS class(es) for the selector. Overrides the default
 * classes set in GradumConfig.Dropdown.
 * @property {string | string[]} [popupClasses] - Custom CSS class(es) for the popup container. Overrides the
 * default classes set in GradumConfig.Dropdown.
 */
type GradumDropdownProperties<ValueType = string, SecondaryValueType = string, EntryType extends HTMLElement = HTMLElement, ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel<DataType>, EmitterType extends GradumEmitter = GradumEmitter> = GradumSelectElementProperties<ValueType, SecondaryValueType, EntryType, ViewType, DataType, ModelType, EmitterType> & {
    selector?: string | HTMLElement;
    popup?: HTMLElement;
    selectorTag?: HTMLTag;
    selectorClasses?: string | string[];
    popupClasses?: string | string[];
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-dropdown": GradumDropdown;
    }
}

/**
 * @class GradumDropdown
 * @group Components
 * @category Menus
 *
 * @extends GradumElement
 * @description Dropdown class for creating Gradum button elements.
 */
declare class GradumDropdown<ValueType = string, SecondaryValueType = string, EntryType extends HTMLElement = HTMLElement, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumSelectElement<ValueType, SecondaryValueType, EntryType, ViewType, DataType, ModelType, EmitterType> {
    readonly properties: GradumDropdownProperties;
    /**
     * @static
     * @description Default properties assigned to a new dropdown. Its selector is rendered as an `<h4>`.
     */
    static defaultProperties: GradumDropdownProperties;
    /**
     * @readonly
     * @description The selection logic backing this dropdown. Clicking an entry closes the popup.
     */
    readonly select: GradumSelect<ValueType, SecondaryValueType, EntryType>;
    /**
     * @readonly
     * @description Whether the popup is shown, however it was shown or hidden: by the selector, by picking an
     * entry, by a press outside it, by the Escape key, or by code of your own.
     */
    get popupOpen(): boolean;
    /**
     * @description The tag used to build the selector element that shows the current selection.
     */
    selectorTag: HTMLTag;
    selectorClasses: string | string[];
    popupClasses: string | string[];
    /**
     * @description The element that shows the current selection and opens the popup when clicked. Assign an
     * element to use your own; assign a string, or leave it unset, and the dropdown builds a
     * {@link GradumButton} carrying that text — or the selected value's — and keeps its text in step with
     * what is selected.
     */
    set selector(value: string | HTMLElement);
    get selector(): HTMLElement;
    /**
     * @description The popup the entries sit in, shown when the selector is clicked. One is built on first
     * use if none is given; supplying your own replaces it, and the one it replaces is destroyed.
     */
    set popup(value: HTMLElement);
    /**
     * @private
     * @description The popup currently installed, so the next one can tell what it is replacing.
     */
    private installedPopup;
    initialize(): void;
    private openPopup;
    /**
     * @description Take the dropdown off the page, and its popup with it. The popup is parked in the shared
     * popup container rather than kept inside the dropdown, so it is not carried off by the dropdown being
     * removed — it has to be removed itself.
     */
    remove(): void;
    /**
     * @function destroy
     * @description Get rid of the dropdown and its popup, listeners included. What
     * {@link GradumSelector.destroy} calls when a subtree holding a dropdown is destroyed.
     */
    destroy(): this;
}

/**
 * @group Components
 * @category Basics
 */
type GradumIconToggleProperties<ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> = GradumIconProperties<ViewType, DataType, ModelType, EmitterType> & {
    toggled?: boolean;
    toggleOnClick?: boolean;
    stopPropagationOnClick?: boolean;
    onToggle?: (value: boolean, el: GradumIconToggle) => void;
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-icon-toggle": GradumIconToggle;
    }
}

/**
 * @group Components
 * @category Basics
 */
declare class GradumIconToggle<ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumIcon<ViewType, DataType, ModelType, EmitterType> {
    readonly properties: GradumIconToggleProperties;
    /**
     * @description Whether a click that toggles this icon stops propagating, keeping ancestors from also
     * reacting to it.
     */
    stopPropagationOnClick: boolean;
    /**
     * @description Called with the new state whenever the icon is toggled.
     */
    onToggle: (value: boolean, el: GradumIconToggle) => void;
    private clickListener;
    /**
     * @description Whether the icon is currently toggled on. Assigning fires
     * {@link GradumIconToggle.onToggle}.
     */
    set toggled(value: boolean);
    /**
     * @description Whether clicking the icon toggles it. Assigning attaches or removes the click listener.
     */
    set toggleOnClick(value: boolean);
    /**
     * @function toggle
     * @description Flip the icon's state, firing {@link GradumIconToggle.onToggle}.
     */
    toggle(): void;
}

/**
 * @type {GradumInputProperties}
 * @group Components
 * @category Basics
 *
 * @template {"input" | "textarea"} InputTag - The tag of the inner input element.
 * @template ValueType - The type the input's string value is converted to and from.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Properties to initialize a {@link GradumInput}. Extends
 * {@link GradumRichElementProperties} without `element` and `elementTag`, which the input sets itself.
 * @property {InputTag} [inputTag="input"] - Whether the field is an `input` or a `textarea`.
 * @property {GradumProperties<InputTag> | ValidElement<InputTag>} [input] - Properties for the inner input
 * element, or an existing element to use instead of creating one.
 * @property {string} [label] - Text of the label shown next to the field.
 * @property {boolean} [locked=false] - Whether the field rejects user edits.
 * @property {boolean} [dynamicVerticalResize=false] - Whether the field grows to fit its content as the
 * user types. Meant for `textarea`.
 * @property {boolean} [fitContent=false] - Whether the field is only as wide as its value, growing and
 * shrinking as it changes.
 * @property {boolean} [plain=false] - Whether the field is drawn as plain text — no box, no border,
 * inheriting colour, font and alignment.
 * @property {RegExp | string} [inputRegexCheck] - Pattern the value must match while typing. Input that
 * would break the match is rejected as it is entered.
 * @property {RegExp | string} [blurRegexCheck] - Pattern the value must match when the field loses focus.
 * @property {boolean} [selectTextOnFocus=false] - Whether focusing the field selects all of its text.
 * @property {ValueType} [value] - Initial value of the field.
 * @property {string} [type] - Value of the input's `type` attribute.
 * @property {string} [placeholder] - Text shown while the field is empty.
 * @property {string} [name] - The field's name, as submitted with a form. Defaults to a random one.
 * @property {string} [pattern] - Value of the input's `pattern` attribute.
 * @property {string} [size] - Value of the input's `size` attribute.
 * @property {string} [autocomplete] - What the browser may fill the field with, such as `"email"`, or `"off"`.
 * @property {string} [inputMode] - Which virtual keyboard to show, such as `"numeric"`.
 * @property {number} [minLength] - The fewest characters accepted.
 * @property {number} [maxLength] - The most characters that can be typed.
 * @property {boolean} [readOnly] - Whether the value can be read and selected but not edited.
 * @property {boolean} [disabled] - Whether the field is disabled: greyed out, unfocusable and left out of a form.
 * @property {boolean} [required] - Whether a form needs the field filled in.
 * @property {boolean} [spellcheck] - Whether the browser checks the field's spelling.
 * @property {number} [rows] - Visible lines, for a `textarea`.
 * @property {number} [cols] - Visible width in characters, for a `textarea`.
 * Each of these is set on the inner field, and stays readable and writable on the input.
 */
type GradumInputProperties<InputTag extends "input" | "textarea" = "input", ValueType = string, ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> = Omit<GradumRichElementProperties<InputTag, ViewType, DataType, ModelType, EmitterType>, "element" | "elementTag"> & {
    inputTag?: InputTag;
    input?: GradumProperties<InputTag> | ValidElement<InputTag>;
    label?: string;
    locked?: boolean;
    dynamicVerticalResize?: boolean;
    fitContent?: boolean;
    plain?: boolean;
    inputRegexCheck?: RegExp | string;
    blurRegexCheck?: RegExp | string;
    selectTextOnFocus?: boolean;
    value?: ValueType;
    type?: string;
    placeholder?: string;
    name?: string;
    pattern?: string;
    size?: string;
    autocomplete?: string;
    inputMode?: string;
    minLength?: number;
    maxLength?: number;
    readOnly?: boolean;
    disabled?: boolean;
    required?: boolean;
    spellcheck?: boolean;
    rows?: number;
    cols?: number;
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-input": GradumInput;
    }
}

/**
 * @type {GradumLabelElementProperties}
 * @group Components
 * @category Basics
 *
 * @extends GradumRichElementProperties
 * @template {ValidTag} ElementTag - The tag of the main element.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Properties to initialize a {@link GradumLabelElement} — a rich element paired with a
 * `label` bound to it.
 * @property {string} [label] - Text of the label shown next to the element.
 * @property {boolean} [locked=false] - Whether the element rejects user edits.
 */
type GradumLabelElementProperties<ElementTag extends ValidTag = any, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> = GradumRichElementProperties<ElementTag, ViewType, DataType, ModelType, EmitterType> & {
    label?: string;
    locked?: boolean;
};

/**
 * @class GradumLabelElement
 * @group Components
 * @category Basics
 *
 * @extends GradumRichElement
 * @template {ValidTag} ElementTag - The tag of the main element in the rich element.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description A rich element with an HTML `<label>` attached to it. Setting {@link GradumLabelElement.label}
 * to a non-empty string creates the label and puts it before the content; setting it to an empty value
 * removes it again.
 */
declare class GradumLabelElement<ElementTag extends ValidTag = any, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumRichElement<ElementTag, ViewType, DataType, ModelType, EmitterType> {
    readonly properties: GradumLabelElementProperties<ElementTag, ViewType, DataType, ModelType, EmitterType>;
    defaultId: string;
    protected labelElement: HTMLLabelElement;
    /**
     * @description The wrapper holding everything except the label, with the class `gradum-label-element-content`.
     * It becomes the element's child handler, so children added later land inside it rather than beside the label.
     */
    content: HTMLElement;
    /**
     * @description The label's text. Assigning a non-empty string creates the `<label>`, with the class
     * `gradum-label-element-label`, and places it before the content; assigning an empty value removes it. The label is linked to the inner element's `id`, so
     * clicking it focuses that element.
     */
    set label(value: string);
    get label(): string;
    get element(): ValidElement<ElementTag>;
    set element(value: GradumProperties<ElementTag> | ValidElement<ElementTag>);
    /**
     * @inheritDoc
     */
    protected setupUIElements(): void;
    /**
     * @inheritDoc
     */
    protected setupUILayout(): void;
    private updateId;
}

/**
 * @group Components
 * @category Basics
 */
declare class GradumInput<InputTag extends "input" | "textarea" = "input", ValueType = string, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumLabelElement<InputTag, ViewType, DataType, ModelType, EmitterType> {
    readonly properties: GradumInputProperties<InputTag, ValueType, ViewType, DataType, ModelType, EmitterType>;
    /**
     * @function create
     * @static
     * @description Instantiate an input, reading `InputTag` and `ValueType` back off the properties — so
     * `GradumInput.create({inputTag: "textarea"})` is typed as a textarea input without a cast. Narrows
     * {@link GradumElement.create}, which cannot see generics declared on a subclass.
     * @template {{prototype: GradumElement}} This - The class `create` was called on. The constraint
     * matches the base signature; the return type still narrows to this class.
     * @template {"input" | "textarea"} InputTag - Inferred from `properties.inputTag`.
     * @template ValueType - Inferred from the properties' value type. Left `unknown` otherwise, so that the
     * class `create` was called on decides, such as `number` for a {@link GradumNumericalInput}.
     * @param {GradumInputProperties} [properties] - Properties to set on the new input.
     * @returns {GradumInput} The created input, typed as the class this was called on.
     */
    static create<This extends {
        prototype: GradumElement;
    }, InputTag extends "input" | "textarea" = "input", ValueType = unknown, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter<any>>(this: This, properties?: This["prototype"]["properties"] & GradumInputProperties<InputTag, ValueType, ViewType, DataType, ModelType, EmitterType>): This["prototype"] & GradumInput<InputTag, ValueType, ViewType, DataType, ModelType, EmitterType>;
    /**
     * @static
     * @description Default properties assigned to a new input: an `<input>` element, wired to the
     * interactor that keeps its value and size in step with what the user types.
     */
    static defaultProperties: GradumInputProperties;
    /**
     * @function customCreate
     * @static
     * @protected
     * @description Build an input, deferring the initial `value` until the underlying element exists so it
     * is not lost during construction.
     * @param {GradumInputProperties} properties - The input's configuration.
     * @returns {object} The created input.
     */
    protected static customCreate(properties: GradumInputProperties): object;
    /**
     * @description Whether the input rejects focus, so clicking it does nothing.
     */
    locked: boolean;
    /**
     * @description Whether the input's whole text is selected when it gains focus.
     */
    selectTextOnFocus: boolean;
    /**
     * @description Whether the input grows and shrinks vertically to fit its content, for `<textarea>`
     * elements that should not scroll.
     */
    dynamicVerticalResize: boolean;
    /**
     * @description Whether the input is only as wide as what is in it, growing and shrinking as the value
     * changes — what a name wants when it stands in for a line of text rather than sitting in a form.
     *
     * Uses the browser's own `field-sizing` where there is one, and measures the text and writes the width
     * where there is not. Either way the width lands on the element laying the text out rather than on the
     * component around it, which is why setting a width from outside does not work.
     *
     * *Pair it with {@link GradumInput.plain} to have the field look like text as well as size like it.*
     */
    fitContent: boolean;
    /**
     * @description Whether the input is drawn as plain text: no box, no border, no outline, and colour,
     * font and alignment taken from whatever it sits in. For a field that stands in for a line of text —
     * a title edited in place — rather than one in a form.
     */
    plain: boolean;
    /**
     * @private
     * @static
     * @description The offscreen element every input measures its text in. Shared: it carries the font of
     * whichever input is asking at the time, and only for as long as the measurement takes.
     */
    private static measurer;
    /**
     * @readonly
     * @static
     * @description Whether the browser sizes a field to its content by itself.
     */
    private static get supportsFieldSizing();
    /**
     * @description A pattern the value must match while typing. Input that fails it is sanitized if
     * possible, and otherwise reverted to the last value that passed.
     */
    inputRegexCheck: RegExp | string;
    /**
     * @description A pattern the value must match once editing ends. Stricter than
     * {@link GradumInput.inputRegexCheck}, so partial input is allowed mid-typing but not left behind.
     */
    blurRegexCheck: RegExp | string;
    private lastValidForInput;
    private lastValidForBlur;
    /**
     * @private
     * @description The last value assigned through {@link GradumInput.value}, kept for its type rather than
     * its contents: it is what tells a read which type to parse the element's text back into. Nothing else
     * holds it — the element stores text, and the string form written to it cannot be turned back into a
     * `Point` or a `Color` without knowing that is what it was.
     */
    private typedValue;
    /**
     * @readonly
     * @description Fired when the input gains focus.
     */
    readonly onFocus: Delegate<() => void>;
    /**
     * @readonly
     * @description Fired when the input loses focus.
     */
    readonly onBlur: Delegate<() => void>;
    /**
     * @readonly
     * @description Fired on every accepted change to the input's value.
     */
    readonly onInput: Delegate<() => void>;
    /**
     * @description The underlying `<input>` or `<textarea>` element. An alias of `element`, kept for
     * readability where the distinction matters.
     */
    get input(): ValidElement<InputTag>;
    set input(value: GradumProperties<InputTag> | ValidElement<InputTag>);
    get element(): ValidElement<InputTag>;
    set element(value: GradumProperties<InputTag> | ValidElement<InputTag>);
    /**
     * @static
     * @description The attributes of the inner field that the input carries as its own fields, such as
     * `placeholder` or `maxLength`. Given to {@link create}, in a subclass's `defaultProperties` too, they are
     * passed on to the field as it is built, and read and written on it afterwards.
     */
    static readonly fieldProperties: readonly ["type", "placeholder", "name", "pattern", "size", "autocomplete", "inputMode", "minLength", "maxLength", "readOnly", "disabled", "required", "spellcheck", "rows", "cols"];
    accessor type: string;
    accessor placeholder: string;
    accessor name: string;
    accessor pattern: string;
    accessor size: string;
    accessor autocomplete: string;
    accessor inputMode: string;
    accessor minLength: number;
    accessor maxLength: number;
    accessor readOnly: boolean;
    accessor disabled: boolean;
    accessor required: boolean;
    accessor spellcheck: boolean;
    accessor rows: number;
    accessor cols: number;
    /**
     * @inheritDoc
     */
    protected setupChangedCallbacks(): void;
    /**
     * @description Keep the field as wide as its value while {@link GradumInput.fitContent} is on. Reads
     * the value, so it follows what is typed: every accepted change marks it dirty.
     * @protected
     */
    protected applyFitContent(): void;
    /**
     * @description Dress the field down to plain text while {@link GradumInput.plain} is on.
     * @protected
     */
    protected applyPlain(): void;
    /**
     * @function measureValueWidth
     * @protected
     * @description How wide the field has to be to show a piece of text without scrolling: the text as
     * this field would draw it, plus whatever the field puts around it.
     *
     * Measured in an offscreen element carrying this field's own font, rather than counted in `ch` — a
     * `ch` is the width of a zero, which is the width of nothing else in a proportional font.
     * @param {string} text - The text to measure. Falls back to the placeholder when empty, so an empty
     * field is still wide enough to read its prompt.
     * @returns {number} The width in pixels.
     */
    protected measureValueWidth(text: string): number;
    /**
     * @inheritDoc
     */
    protected setupUIListeners(): void;
    /**
     * @description The input's value, parsed from its text. Text that reads as a whole number is returned
     * as one, text left over from a value that exposes `fromString` is parsed back into that value's type,
     * and anything else is tried as JSON before being handed back as the string it is. Assigning writes
     * the value's string form to the element and remembers the type it came in as.
     *
     * *Note: a number wins over `fromString`, so an input holding a `Point` whose text reads `"5"` gives
     * back `5` rather than a point.*
     */
    get value(): ValueType;
    set value(value: ValueType);
    /**
     * @description The input's text exactly as it appears in the element, with no parsing. Assigning
     * checks it against {@link GradumInput.blurRegexCheck} and reverts to the last valid text if it fails.
     */
    get rawValue(): string;
    set rawValue(value: string);
    /**
     * @function setValueSilently
     * @description Write a value into the element without running the regex checks or announcing the
     * change. Use it to sync the input from an external source without echoing an update back out.
     * @param {ValueType} value - The value to write.
     */
    setValueSilently(value: ValueType): void;
    /**
     * @function processInputValue
     * @protected
     * @description Validate the element's current text against the configured patterns, sanitizing or
     * reverting it as needed, and record it as the last known-good value.
     * @param {string} [value=this.element.value] - The text to validate. Defaults to the element's.
     */
    protected processInputValue(value?: string): void;
    private sanitizeByRegex;
}

/**
 * @type {GradumNumericalInputProperties}
 * @group Components
 * @category Basics
 *
 * @template ValueType - The type the input's string value is converted to and from.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Properties to initialize a {@link GradumNumericalInput}. Extends
 * {@link GradumInputProperties} with the numeric constraints applied to the entered value.
 * @property {number} [multiplier=1] - Factor applied between the displayed value and the stored one.
 * @property {number} [decimalPlaces] - How many decimals the value is rounded to. Left unrounded if omitted.
 * @property {number} [min] - Lowest accepted value. The value is clamped to it.
 * @property {number} [max] - Highest accepted value. The value is clamped to it.
 */
type GradumNumericalInputProperties<ValueType = string, ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> = GradumInputProperties<"input", ValueType, ViewType, DataType, ModelType, EmitterType> & {
    multiplier?: number;
    decimalPlaces?: number;
    min?: number;
    max?: number;
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-numerical-input": GradumNumericalInput;
    }
}

/**
 * @group Components
 * @category Basics
 */
declare class GradumNumericalInput<ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumInput<"input", number, ViewType, DataType, ModelType, EmitterType> {
    readonly properties: GradumNumericalInputProperties<number, ViewType, DataType, ModelType, EmitterType>;
    /**
     * @static
     * @description Default properties assigned to a new numerical input: patterns that allow a number to be
     * typed one character at a time, but require a complete number once editing ends.
     */
    static defaultProperties: GradumNumericalInputProperties;
    /**
     * @description A factor between the displayed text and the value read back, for showing a value in one
     * unit while storing it in another. The text is divided by it on read and multiplied on write.
     */
    multiplier: number;
    /**
     * @description How many decimal places values are rounded to. Leave unset to keep full precision.
     */
    decimalPlaces: number;
    /**
     * @description The lowest accepted value. Anything lower is clamped up to it.
     */
    min: number;
    /**
     * @description The highest accepted value. Anything higher is clamped down to it.
     */
    max: number;
    /**
     * @description The input's numeric value. Assigning clamps it to the configured range, rounds it to the
     * configured precision, and writes the scaled result back to the element.
     */
    get value(): number;
    set value(value: string | number);
}

/**
 * @group Components
 * @category Containers
 */
declare class GradumPopup<ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumElement<ViewType, DataType, ModelType, EmitterType> {
    readonly properties: GradumPopupProperties;
    /**
     * @static
     * @description Default properties assigned to a new popup: anchored below its target, kept 4px inside
     * the viewport, and falling back by offsetting horizontally or flipping vertically when it would
     * overflow.
     */
    static defaultProperties: GradumPopupProperties;
    /**
     * @static
     * @protected
     * @description The shared container every popup is moved into, appended to the document body on first
     * use. Reparenting popups here keeps them clear of any ancestor that clips or transforms them.
     */
    protected static parentElement: HTMLElement;
    /**
     * @description The element this popup positions itself against. Defaults to the document body.
     */
    anchor: Element;
    /**
     * @description Which point of the popup is pinned to the anchor, in percentages of its own size —
     * `{x: 0, y: 0}` is its top-left, `{x: 100, y: 100}` its bottom-right. Values are clamped to `0`–`100`.
     */
    set popupPosition(value: Coordinate);
    get popupPosition(): Point;
    /**
     * @description Which point of the anchor the popup is pinned to, in percentages of the anchor's size.
     * Values are clamped to `0`–`100`.
     */
    set anchorPosition(value: Coordinate);
    get anchorPosition(): Point;
    /**
     * @description The minimum gap in pixels kept between the popup and the viewport edges. Assign a
     * single number to use it for both axes.
     */
    set viewportMargin(value: Coordinate | number);
    get viewportMargin(): Point;
    /**
     * @description Extra pixel offset applied after the popup is aligned to its anchor. Assign a single
     * number to use it for both axes.
     */
    set offsetFromAnchor(value: Coordinate | number);
    get offsetFromAnchor(): Point;
    /**
     * @description What to do per axis when the popup would overflow the viewport — shift it back into
     * view, or flip it to the anchor's other side. Assign a single mode to use it for both axes.
     */
    set fallbackModes(value: PopupFallbackMode | Coordinate<PopupFallbackMode>);
    get fallbackModes(): Coordinate<PopupFallbackMode>;
    /**
     * @description Whether a press outside the popup, or the Escape key, hides it. Defaults to `true`. See
     * {@link isInside} for what counts as outside.
     */
    dismissible: boolean;
    /**
     * @description Whether the Escape key hides the popup, when it is {@link dismissible}. Defaults to `true`.
     */
    dismissOnEscape: boolean;
    /**
     * @description Whether this popup, when its {@link anchor} is inside another popup, belongs to that one.
     * Defaults to `true`. A press inside it then counts as inside the other, which stays open, and one press
     * outside both closes only this one, the next closing the other. It also closes when the other does. Set it
     * to `false` for a popup dismissed on its own, by any press outside it.
     */
    nested: boolean;
    /**
     * @description Whether a press outside this {@link nested} popup also closes the popup it was opened from, and
     * that one's opener, and so on, stopping at the first one the press is inside. Defaults to `false`: a press
     * outside closes only this one, and the next press the one below. The Escape key always closes one at a time.
     */
    dismissOpeners: boolean;
    /**
     * @protected
     * @description Stops listening for dismissal, while the popup is shown.
     */
    protected stopDismissal: () => void;
    /**
     * @protected
     * @description Whether a press is on the popup, which leaves it shown when it is {@link dismissible}. A press on
     * the popup or on its {@link anchor}, which usually toggles it, is, and so is one inside a {@link nested} popup
     * opened from it. Override it to count more as inside, such as a toolbar the popup works with.
     * @param {Event} e - The press.
     * @returns {boolean} Whether the press is inside.
     */
    protected isInside(e: Event): boolean;
    protected get rect(): DOMRect;
    protected get anchorRect(): DOMRect;
    protected get computedStyle(): CSSStyleDeclaration;
    protected get anchorComputedStyle(): CSSStyleDeclaration;
    protected get computedMargins(): Coordinate;
    /**
     * @function initialize
     * @description Set the popup up hidden, and move it into the shared popup container so no ancestor can
     * clip or transform it.
     */
    initialize(): void;
    /**
     * @inheritDoc
     */
    protected setupUIListeners(): void;
    /**
     * @function recomputePosition
     * @description Place the popup against its anchor, now.
     *
     * Runs itself whenever the anchor or the layout it depends on changes, which covers the ordinary case.
     * Call it to place the popup without waiting — after moving the anchor, or after showing the popup by
     * some means of your own — and it will have been placed by the time the call returns.
     *
     * *It used to be reachable only through {@link GradumPopup.show}, which also writes `visibility` and
     * `display` and runs the show transition, so placing an already-shown popup meant showing it again.*
     */
    recomputePosition(): void;
    private computeAxis;
    /**
     * @function show
     * @description Show or hide the popup. Showing it repositions it against its anchor first, while it is
     * still invisible, so it never appears at a stale position. A {@link dismissible} popup hides itself from then
     * on when the user presses outside it.
     * @param {boolean} b - Whether to show the popup.
     * @returns {this} Itself, allowing for method chaining.
     */
    show(b: boolean): this;
}

/**
 * @group Components
 * @category Containers
 */
type GradumPopupProperties<ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> = GradumElementProperties<ViewType, DataType, ModelType, EmitterType> & {
    anchor?: Element;
    popupPosition?: Coordinate;
    anchorPosition?: Coordinate;
    fallbackModes?: PopupFallbackMode | Coordinate<PopupFallbackMode>;
    viewportMargin?: number | Coordinate;
    offsetFromAnchor?: number | Coordinate;
    dismissible?: boolean;
    dismissOnEscape?: boolean;
    nested?: boolean;
    dismissOpeners?: boolean;
};
/**
 * @group Components
 * @category Containers
 */
declare enum PopupFallbackMode {
    invert = "invert",
    offset = "offset",
    none = "none"
}
/**
 * @type {LightDismissReason}
 * @group Components
 * @category Containers
 *
 * @description Why something was dismissed by {@link lightDismiss}: a press outside it, the Escape key, or the
 * one it was opened from closing.
 */
type LightDismissReason = "press" | "escape" | "opener";
/**
 * @type {LightDismissOptions}
 * @group Components
 * @category Containers
 *
 * @description How {@link lightDismiss} closes something.
 * @property {(reason: LightDismissReason, e?: Event) => void} onDismiss - Closes it. Called once, after which
 * nothing is listened to anymore. Given the press or key that closed it, and no event when it closes with what it
 * was opened from.
 * @property {boolean} [escape=true] - Whether the Escape key closes it.
 * @property {(e: Event) => boolean} [isInside] - Whether a press is inside it, which leaves it open. Defaults to the
 * press's path going through the element. Give it to count more as inside, such as the button that opens it.
 * @property {Node | null} [openedFrom] - What it was opened from, such as the button pressed. Opened from inside
 * something else shown by {@link lightDismiss}, it belongs to that one. Defaults to the element itself, which belongs
 * to whatever it sits in. `null` keeps it apart, closed on its own by any press outside it.
 * @property {boolean} [dismissOpeners=false] - Whether a press outside it also closes what it was opened from, and
 * what that was opened from, and so on, stopping at the first one the press is inside. By default a press closes
 * only it, and the next press the one below. The Escape key always closes one layer.
 */
type LightDismissOptions = {
    onDismiss: (reason: LightDismissReason, e?: Event) => void;
    escape?: boolean;
    isInside?: (e: Event) => boolean;
    openedFrom?: Node | null;
    dismissOpeners?: boolean;
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-popup": GradumPopup;
    }
}

/**
 * @group Components
 * @category Menus
 */
type GradumMarkingMenuProperties<ValueType = string, SecondaryValueType = string, EntryType extends HTMLElement = HTMLElement, ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel = GradumModel> = GradumSelectElementProperties<ValueType, SecondaryValueType, EntryType, ViewType, DataType, ModelType> & {
    transition?: StatefulReifect<InOut> | StatefulReifectProperties<InOut>;
    anchor?: AnchorPoint | Anchor | Point;
    startAngle?: number;
    endAngle?: number;
    semiMajor?: number;
    semiMinor?: number;
    angleSkew?: number;
    minDragDistance?: number;
    maxAngleFromEntry?: number;
    hideDelay?: number;
    closeOnChoose?: boolean;
    dismissible?: boolean;
    dismissOnEscape?: boolean;
    dismissOpeners?: boolean;
    releaseChooses?: boolean;
    clickChooses?: boolean;
    highlight?: MarkingMenuHighlight;
    exclusive?: boolean;
    releaseOutside?: MarkingMenuReleaseOutside;
    fallbackModes?: PopupFallbackMode | {
        x: PopupFallbackMode;
        y: PopupFallbackMode;
    };
    viewportMargin?: number;
};
/**
 * @type {MarkingMenuHighlight}
 * @group Components
 * @category Menus
 *
 * @description What a marking menu highlights while it follows a press: the entry in the pointer's direction,
 * only the entry under the pointer, or nothing. See {@link GradumMarkingMenu.highlight}.
 */
type MarkingMenuHighlight = "direction" | "hover" | "none";
/**
 * @type {MarkingMenuReleaseOutside}
 * @group Components
 * @category Menus
 *
 * @description What releasing a press a marking menu follows does when it chooses no entry: leave the menu open,
 * or close it. See {@link GradumMarkingMenu.releaseOutside}.
 */
type MarkingMenuReleaseOutside = "keep" | "close";
/**
 * @type {MarkingMenuOpening}
 * @group Components
 * @category Menus
 *
 * @description When a {@link GradumMarkingMenuInteractor} opens its menu: as soon as the hold is long enough, or
 * once the held pointer is released.
 */
type MarkingMenuOpening = "hold" | "release";
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-marking-menu": GradumMarkingMenu;
    }
}

/**
 * @class GradumMarkingMenu
 * @group Components
 * @category Menus
 *
 * @extends GradumSelectElement
 * @template ValueType - The type of the value held by each entry.
 * @template SecondaryValueType - The type of each entry's secondary value.
 * @template {HTMLElement} EntryType - The type of the entry elements.
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if initializing MVC.
 * @description A radial menu. Its entries sit on a ring around the point it is shown at, and can be picked by
 * the direction the pointer moved in from there. It starts hidden, with nothing selected.
 *
 * {@link open} shows it, {@link followPress} lets the press that opened it go on into choosing, and
 * {@link choose} picks an entry. A {@link GradumMarkingMenuInteractor} opens it when an element is held. Only
 * one marking menu is open at a time, it closes when the user presses elsewhere or hits Escape, and it keeps
 * its entries within the window. Each of these is a setting.
 */
declare class GradumMarkingMenu<ValueType = string, SecondaryValueType = string, EntryType extends HTMLElement = HTMLElement, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel> extends GradumSelectElement<ValueType, SecondaryValueType, EntryType, ViewType, DataType, ModelType> {
    readonly properties: GradumMarkingMenuProperties;
    private static openMenu;
    /**
     * @static
     * @readonly
     * @description The marking menu open, if any. Opening another closes it.
     */
    static get current(): GradumMarkingMenu<any, any, any>;
    /**
     * @static
     * @description Of two elements that would open a menu for the same press, whether the one asking may take over
     * from the one whose menu is open. By default, the innermost wins: an element stands down when it contains
     * the one whose menu is open, so a hold on a clip inside a card opens the clip's menu whichever hears the hold
     * first. Assign another function to change the rule, such as letting the card's menu win anywhere on it.
     * @param {Node} candidate - The element asking to open its menu.
     * @param {Node} current - The element whose menu is open.
     * @returns {boolean} Whether the candidate's menu replaces the open one.
     */
    static takesOver(candidate: Node, current: Node): boolean;
    /**
     * @description The element the menu was opened from, such as the one held. Set by {@link open}.
     */
    opener: Node;
    /**
     * @description What the menu was opened on: the {@link opener}, or something it stands for, such as the card a
     * handle belongs to. Set by {@link open}. Reactive, so that entries can follow it.
     */
    openedOn: object;
    /**
     * @description Fired when an entry is chosen with {@link choose}: released over, flicked toward, or clicked.
     */
    readonly onChoose: Delegate<(entry: EntryType, value: ValueType) => void>;
    /**
     * @description Whether choosing an entry closes the menu. Defaults to `true`.
     */
    closeOnChoose: boolean;
    /**
     * @description Whether a press outside the menu, or the Escape key, closes it. Defaults to `true`.
     */
    dismissible: boolean;
    /**
     * @description Whether the Escape key closes the menu, when it is {@link dismissible}. Defaults to `true`.
     */
    dismissOnEscape: boolean;
    /**
     * @description Whether a press outside the menu, when it was opened from inside a popup or anything else closed
     * by {@link lightDismiss}, also closes that one, and so on, stopping at the first one the press is inside.
     * Defaults to `true`, so a press outside closes everything the menu came from. Set it to `false` to close only
     * the menu. The Escape key always closes only the menu.
     */
    dismissOpeners: boolean;
    /**
     * @description Whether releasing a press the menu follows (see {@link followPress}) chooses the entry it was
     * released toward. Leave it `false` to only highlight while the press lasts, and choose with a click. Defaults
     * to `true`.
     */
    releaseChooses: boolean;
    /**
     * @description Whether clicking an entry chooses it, as a menu left open to be clicked needs: one opened on
     * release, or whose press was released without choosing (see {@link releaseOutside}). Leave it `false` for a
     * click to mean something else, through `onEntryClicked`. Defaults to `true`.
     */
    clickChooses: boolean;
    /**
     * @description What a press the menu follows highlights as it moves: `"direction"`, the entry in the direction
     * of the pointer, as {@link getEntryInDirection} gives it; `"hover"`, only the entry under the pointer;
     * `"none"`, nothing. Defaults to `"direction"`.
     */
    highlight: MarkingMenuHighlight;
    /**
     * @description Whether a press the menu follows is taken from the rest of the page, which then neither drags
     * nor clicks anything with it (see `GradumEventManager.claimPress`). Leave it `false` to share the press, with
     * the page carrying on as if the menu were not there. Defaults to `true`.
     */
    exclusive: boolean;
    /**
     * @description What releasing a press the menu follows does when it chooses no entry, such as when the pointer
     * comes back up where it went down: `"keep"` leaves the menu open, to be clicked; `"close"` closes it. Defaults
     * to `"keep"`.
     */
    releaseOutside: MarkingMenuReleaseOutside;
    /**
     * @description How the menu keeps its entries within the window, per axis: `invert` mirrors its arc on that
     * axis, so that entries fanning to the right fan to the left near the right edge, and shifts it if that is not
     * enough; `offset` only shifts it; `none` leaves it where it is put. Assign a single mode for both axes.
     * Defaults to `invert`.
     */
    set fallbackModes(value: PopupFallbackMode | {
        x: PopupFallbackMode;
        y: PopupFallbackMode;
    });
    get fallbackModes(): {
        x: PopupFallbackMode;
        y: PopupFallbackMode;
    };
    /**
     * @description The gap, in pixels, kept between the entries and the window's edges. Defaults to `8`.
     */
    viewportMargin: number;
    /**
     * @description Whether the arc is mirrored, horizontally and vertically, to keep the entries within the
     * window. Set when the menu opens (see {@link fallbackModes}).
     */
    mirrored: {
        x: boolean;
        y: boolean;
    };
    /**
     * @protected
     * @description Stops what the menu listens to while it is open: dismissal, and the press it follows.
     */
    protected readonly stopWhileOpen: (() => void)[];
    /**
     * @description Where the menu's {@link anchor} is, in viewport coordinates. Assigning it moves the menu.
     */
    position: Point;
    /**
     * @description The point of the ellipse's bounding box that sits at {@link position}. Defaults to
     * `Anchor.Center`. With `Anchor.TopLeft`, for instance, the ellipse extends down and to the right from there.
     * Accepts a named {@link Anchor}, or a {@link Point} in percentages from `-100` to `100`. *Note: entries sit
     * on the outside of the ellipse, so they can extend past its bounding box.*
     */
    set anchor(value: AnchorPoint | Anchor | Point);
    get anchor(): AnchorPoint;
    /**
     * @description How far the pointer must travel, in pixels, before a drag counts as choosing an entry
     * rather than a stray movement.
     */
    minDragDistance: number;
    /**
     * @description How far from an entry's direction the pointer can be, in radians, and still choose it. Leave it
     * `undefined` for half the gap to the neighbouring entry: on a full ring every direction then chooses one,
     * and on a partial arc the directions more than half a gap past its ends choose none. A smaller value asks for
     * precise aim, a larger one forgives more.
     */
    maxAngleFromEntry: number | undefined;
    /**
     * @description The radius of the ring the entries are arranged on, along its wider axis, in pixels.
     */
    semiMajor: number;
    /**
     * @description The radius of the ring the entries are arranged on, along its narrower axis, in pixels.
     * Set it differently from the wider radius to lay the entries out on an ellipse.
     */
    semiMinor: number;
    /**
     * @description The angle of the first entry, in radians. 0 is the top, and angles grow clockwise.
     */
    startAngle: number;
    /**
     * @description The angle the entries end at, in radians. See {@link startAngle}.
     */
    endAngle: number;
    /**
     * @description How much entries are pushed away from the diagonals, in radians, which leaves wide entries
     * more room. Set it to 0 to space entries evenly.
     */
    angleSkew: number;
    /**
     * @description How long the menu stays visible once hidden, in seconds, which gives its entries time to leave.
     * Make it at least as long as the `out` part of {@link transition}, delays included.
     */
    hideDelay: number;
    /**
     * @description The transition that moves entries between the center and their place on the ring. Accepts a
     * reifect, or properties to merge with the default one. *Note: giving `styles` replaces the default ones, which
     * place the entries. Read them from the current transition's `styles` to build on them.*
     */
    set transition(value: StatefulReifect<InOut> | StatefulReifectProperties<InOut>);
    get transition(): StatefulReifect<InOut>;
    constructor();
    /**
     * @readonly
     * @description The center of the ellipse, in viewport coordinates. Follows from {@link position} and
     * {@link anchor}.
     */
    get center(): Point;
    /**
     * @description The angle the entries are spread over, in radians.
     */
    get totalAngle(): number;
    initialize(): void;
    /**
     * @description Show or hide the menu. Showing it closes any other marking menu open, and keeps its entries
     * within the window (see {@link fallbackModes}). {@link open} also says what it is opened from.
     * @param {boolean} [b] - Whether to show it. Toggles it when omitted.
     * @param {Point} [position] - Where to put its {@link anchor}, in viewport coordinates. Stays in place when omitted.
     * @returns {this} Itself, allowing for method chaining.
     */
    show(b?: boolean, position?: Point): this;
    private hide;
    /**
     * @description Open the menu at a point, from an element, with nothing highlighted.
     * @param {Point} position - Where to put its {@link anchor}, in viewport coordinates.
     * @param {{opener?: Node, openedOn?: object}} [from] - The element it is opened from, and what it is opened on
     * if that is something else. See {@link opener} and {@link openedOn}.
     * @returns {this} Itself, allowing for method chaining.
     */
    open(position: Point, from?: {
        opener?: Node;
        openedOn?: object;
    }): this;
    /**
     * @description Close the menu, and stop following the press that opened it.
     * @returns {this} Itself, allowing for method chaining.
     */
    close(): this;
    /**
     * @description Choose an entry: select it, fire {@link onChoose}, and close the menu if {@link closeOnChoose}.
     * @param {EntryType} entry - The entry chosen.
     */
    choose(entry: EntryType): void;
    /**
     * @description Follow the press in progress, as the menu's own: highlight as it moves (see {@link highlight}),
     * and choose on release (see {@link releaseChooses} and {@link releaseOutside}). The press is taken from the
     * rest of the page if the menu is {@link exclusive}. Call it from whatever opened the menu, while the press is
     * still down: a hold, flick and release then chooses without the ring having to be seen.
     * @param {GradumEventManager} [manager=GradumEventManager.instance] - The event manager the press belongs to.
     * @returns {boolean} Whether there was a press to follow.
     */
    followPress(manager?: GradumEventManager): boolean;
    /**
     * @protected
     * @description Highlight what a press the menu follows is on, as {@link highlight} says.
     * @param {Point} position - Where the pointer is, in viewport coordinates.
     */
    protected highlightAt(position: Point): void;
    /**
     * @protected
     * @description The entry a press the menu follows is released on: the one under the pointer, or else the one
     * in its direction.
     * @param {Point} position - Where the pointer is, in viewport coordinates.
     * @returns {EntryType | null} The entry, or `null` for none.
     */
    protected entryAt(position: Point): EntryType | null;
    /**
     * @protected
     * @description The enabled entry under a point, if any.
     * @param {Point} position - The point, in viewport coordinates.
     * @returns {EntryType | null} The entry, or `null` for none.
     */
    protected entryUnder(position: Point): EntryType | null;
    /**
     * @protected
     * @description Mirror and shift the menu so that its entries are within the window, as {@link fallbackModes}
     * says. Entries are measured by their size, which their placement does not change, so it can run before the
     * menu shows.
     */
    protected keepOnScreen(): void;
    /**
     * @description The enabled entry lying in the direction of a point, seen from the {@link center} of the menu.
     * @param {Point} position - The point, in viewport coordinates.
     * @returns {EntryType | null} The entry, or `null` if the point is closer than
     * {@link minDragDistance} to the menu's {@link position}, or further than {@link maxAngleFromEntry} from
     * every entry's direction.
     */
    getEntryInDirection(position: Point): EntryType | null;
    /**
     * @protected
     * @description How far from its direction an entry can be chosen, on the side of a given direction.
     * @param {number} index - The entry's position among the enabled entries.
     * @param {number} angle - The direction the pointer is in, in radians.
     * @param {number[]} angles - The directions of all the enabled entries, in radians.
     * @returns {number} The largest angle, in radians.
     */
    protected catchmentOf(index: number, angle: number, angles: number[]): number;
    private angleBetween;
    /**
     * @description Select the entry lying in the direction of a point, if any. See {@link getEntryInDirection}.
     * @param {Point} position - The point, in viewport coordinates.
     */
    selectEntryInDirection(position: Point): void;
    /**
     * @protected
     * @description Put the menu's anchor at its position, with its box around the center.
     */
    protected updatePosition(): void;
    /**
     * @protected
     * @description Place the enabled entries on the ring if the menu is shown, and at its center otherwise.
     */
    protected layoutEntries(): void;
    /**
     * @protected
     * @description The angle an entry sits at, in radians, where 0 points right and angles grow clockwise.
     * @param {number} index - The entry's position among the enabled entries.
     * @param {number} totalCount - How many entries are enabled.
     * @returns {number} The angle.
     */
    protected computeAngle(index: number, totalCount: number): number;
    /**
     * @protected
     * @description The angle an entry sits at before any mirroring, in radians. See {@link computeAngle}.
     * @param {number} index - The entry's position among the enabled entries.
     * @param {number} totalCount - How many entries are enabled.
     * @returns {number} The angle.
     */
    protected baseAngle(index: number, totalCount: number): number;
    private createTransition;
}

/**
 * @class GradumMarkingMenuInteractor
 * @group Components
 * @category Menus
 *
 * @extends GradumInteractor
 * @description Opens a {@link GradumMarkingMenu} when the element carrying it is held: give it the {@link menu},
 * and add it to the element's interactors. The hold is the event manager's long press, so how long it lasts and
 * how far the pointer may stray are the manager's `longPressDuration` and `longPressTolerance`.
 *
 * Each of its policies is a field, to set in `create()` or override in a subclass: which {@link devices} and
 * {@link clickModes} open the menu, whether it opens on the hold or on the release ({@link openOn}), whether this
 * press opens it at all ({@link canOpen}), where and on what ({@link positionOf}, {@link targetOf}), and what
 * becomes of the press ({@link followPress}, {@link consumePress}).
 *
 * @example
 * ```ts
 * const menu = GradumMarkingMenu.create({parent: document.body, children: [...]});
 * Card.create({interactors: GradumMarkingMenuInteractor.with({menu, openOn: {touch: "release"}})});
 * ```
 */
declare class GradumMarkingMenuInteractor extends GradumInteractor<Node> {
    keyName: string;
    /**
     * @static
     * @template {new (...args: any[]) => GradumMarkingMenuInteractor} Type - The interactor class this is called on.
     * @description This interactor with some of its fields set in advance, such as its {@link menu}: a class to
     * give an element's `interactors`.
     * @param {Partial<InstanceType<Type>>} settings - The values to assign to each new instance.
     * @returns {Type} The new interactor class.
     */
    static with<Type extends new (...args: any[]) => GradumMarkingMenuInteractor>(this: Type, settings: Partial<InstanceType<Type>>): Type;
    /**
     * @description The menu to open.
     */
    menu: GradumMarkingMenu<any, any, any>;
    /**
     * @description The input devices a hold opens the menu with. Defaults to all of them.
     */
    devices: InputDevice[];
    /**
     * @description The buttons a hold opens the menu with. A single finger counts as `ClickMode.left`. Defaults to
     * `[ClickMode.left]`.
     */
    clickModes: ClickMode[];
    /**
     * @description When the menu opens, for one device or per device, such as `{touch: "release"}`: `"hold"`, as
     * soon as the hold is long enough; `"release"`, once the held pointer comes back up without having strayed past
     * {@link strayTolerance}, which leaves a hold that goes on into a drag to the page. Defaults to `"hold"`.
     */
    openOn: PerInputDevice<MarkingMenuOpening>;
    /**
     * @description How far, in pixels, a hold that opens on release can stray between the hold and the release.
     * Defaults to `16`.
     */
    strayTolerance: number;
    /**
     * @description Whether the menu follows the press that opened it on a hold, so that a flick and a release
     * choose (see {@link GradumMarkingMenu.followPress}). Defaults to `true`.
     */
    followPress: boolean;
    /**
     * @description Whether the press that opens the menu on a hold stops being the page's, which then neither
     * drags nor clicks anything with it. Only used when the menu does not follow the press: an exclusive menu
     * following it takes it already. Defaults to `true`.
     */
    consumePress: boolean;
    /**
     * @protected
     * @description The hold waiting for its release, for a menu that opens on release.
     */
    protected heldBy: GradumEvent;
    /**
     * @description Whether a press opens the menu: one of the {@link devices} and {@link clickModes}, and, when
     * another marking menu is already open for the same press, one that may take over from it (see
     * {@link GradumMarkingMenu.takesOver}). Override it to add rules of your own.
     * @param {GradumEvent} e - The hold.
     * @returns {boolean} Whether the menu opens.
     */
    canOpen(e: GradumEvent): boolean;
    /**
     * @description What the menu is opened on (see {@link GradumMarkingMenu.openedOn}). Defaults to the element
     * carrying the interactor. Override it for something the element stands for.
     * @param {GradumEvent} e - The hold.
     * @returns {object} What the menu is opened on.
     */
    targetOf(e: GradumEvent): object;
    /**
     * @description Where the menu opens, in viewport coordinates. Defaults to where the press began.
     * @param {GradumEvent} e - The hold.
     * @returns {Point} The point to put the menu's anchor at.
     */
    positionOf(e: GradumEvent): Point;
    /**
     * @description When the menu opens for a device. See {@link openOn}.
     * @param {InputDevice} device - The device.
     * @returns {MarkingMenuOpening} `"hold"` or `"release"`.
     */
    openingFor(device: InputDevice): MarkingMenuOpening;
    /**
     * @description Open the menu for a hold, from the element carrying the interactor.
     * @param {GradumEvent} e - The hold.
     */
    open(e: GradumEvent): void;
    protected longPress(e: GradumEvent): void;
    protected drag(e: GradumDragEvent): void;
    protected clickEnd(e: GradumEvent): void;
}

/**
 * @function lightDismiss
 * @group Components
 * @category Containers
 *
 * @description Close something shown over the page, such as a popup or a menu, when the user presses outside it
 * or hits Escape. Starts listening a frame late, so that the press that showed it does not close it again.
 *
 * Things shown this way nest. One opened from inside another, found from {@link LightDismissOptions.openedFrom}
 * or from where the element itself sits, belongs to it:
 * - a press inside it counts as a press inside the other, which stays open;
 * - only the innermost open one answers a press or the Escape key, so one press closes one layer, and the next
 *   closes the one below. With {@link LightDismissOptions.dismissOpeners}, a press outside it also closes the
 *   ones below that the press is outside of;
 * - it is closed along with the other, once that one stops listening.
 *
 * It listens to the native events, capturing on the document: a click assembled by the event manager starts from
 * the native press, so this sees the press before anything on the page can stop it. The press still goes on to
 * whatever it was on.
 * @param {Element} element - What is shown. A press on it, or inside it, does not close it.
 * @param {LightDismissOptions} options - What to do on dismissal, what counts as inside, and what it was opened
 * from.
 * @returns {() => void} A function that stops listening. Call it once the element is closed in any other way.
 *
 * @example
 * ```ts
 * const stop = lightDismiss(panel, {onDismiss: () => gradum(panel).show(false), openedFrom: button});
 * ```
 */
declare function lightDismiss(element: Element, options: LightDismissOptions): () => void;

/**
 * @group Event Handling
 * @category GradumEvents
 */
declare class GradumSelectInputEvent<ValueType = string, SecondaryValueType = string, EntryType extends object = HTMLElement> extends GradumEvent {
    /**
     * @readonly
     * @description The entry whose selection changed and caused this event.
     */
    readonly toggledEntry: EntryType;
    /**
     * @readonly
     * @description The values of every entry selected after the change.
     */
    readonly values: ValueType[];
    /**
     * @constructor
     * @description Create a selection-input event.
     * @param {GradumSelectInputEventProperties} properties - The event's configuration, including the
     * toggled entry and the resulting values.
     */
    constructor(properties: GradumSelectInputEventProperties<ValueType, SecondaryValueType, EntryType>);
}

/**
 * @group Components
 * @category Menus
 */
type GradumSelectWheelProperties<ValueType = string, SecondaryValueType = string, EntryType extends HTMLElement = HTMLElement, ViewType extends GradumView = GradumView, DataType extends object = object, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> = GradumElementProperties<ViewType, DataType, ModelType, EmitterType> & {
    direction?: Axis;
    reifect?: Reifect | StatelessReifectProperties;
    generateCustomStyling?: (properties: GradumSelectWheelStylingProperties) => string | PartialRecord<keyof CSSStyleDeclaration, string | number>;
    size?: number | Record<Range, number>;
    opacity?: Record<Range, number>;
    scale?: Record<Range, number>;
    alwaysOpen?: boolean;
};
/**
 * @group Components
 * @category Menus
 */
type GradumSelectWheelStylingProperties = {
    element: HTMLElement;
    translationValue: number;
    scaleValue: number;
    opacityValue: number;
    size: Record<Range, number>;
    defaultComputedStyles: PartialRecord<keyof CSSStyleDeclaration, string | number>;
};
declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-select-wheel": GradumSelectWheel;
    }
}

/**
 * @class GradumSelectWheel
 * @group Components
 * @category Menus
 *
 * @extends GradumSelectElement
 * @description A swipeable selection wheel. Entries are always position absolute, fanned out by a
 * continuous pixel offset. Dragging moves all entries in real time; releasing snaps to the nearest.
 * The container sizes to the selected entry. Visual state is driven by `entryTransitionReifect`
 * (CSS transitions) and `computeAndApplyStyling` (per-entry opacity/scale/transform).
 */
declare class GradumSelectWheel<ValueType = string, SecondaryValueType = string, EntryType extends HTMLElement = HTMLElement, ViewType extends GradumView = GradumView<any, any>, DataType extends object = object, ModelType extends GradumModel<DataType> = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumSelectElement<ValueType, SecondaryValueType, EntryType, ViewType, DataType, ModelType, EmitterType> {
    /**
     * @static
     * @description Default properties assigned to a new wheel. Entries animate over 0.3 seconds.
     */
    static defaultProperties: {
        transitionDuration: number;
    };
    readonly properties: GradumSelectWheelProperties<ValueType, SecondaryValueType, EntryType, ViewType, DataType, ModelType, EmitterType>;
    private _currentPosition;
    private _index;
    /**
     * @protected
     * @readonly
     * @description Each entry's measured size along the wheel's axis, indexed by entry position. Refreshed
     * by {@link GradumSelectWheel.reloadEntrySizes}.
     */
    protected readonly sizePerEntry: number[];
    /**
     * @protected
     * @readonly
     * @description Each entry's offset from the start of the wheel, indexed by entry position.
     */
    protected readonly positionPerEntry: number[];
    /**
     * @protected
     * @description The combined size of every entry along the wheel's axis.
     */
    protected totalSize: number;
    /**
     * @description How far past the first and last entries the wheel can be dragged, in pixels, before it
     * springs back.
     */
    dragLimitOffset: number;
    /**
     * @description How long the wheel stays open after the last interaction, in milliseconds, unless
     * {@link GradumSelectWheel.alwaysOpen} is set.
     */
    openTimeout: number;
    /**
     * @description The axis the wheel scrolls along.
     */
    direction: Axis;
    /**
     * @description The scale applied to entries at the centre of the wheel and at its edges. Entries in
     * between are scaled proportionally, producing the wheel's depth effect.
     */
    scale: Record<Range, number>;
    /**
     * @description An optional hook replacing the wheel's built-in entry styling. It receives the computed
     * translation, opacity, and scale alongside the default styles, and returns the styles to apply instead.
     */
    generateCustomStyling: (properties: GradumSelectWheelStylingProperties) => string | PartialRecord<keyof CSSStyleDeclaration, string | number>;
    /**
     * @protected
     * @description Whether the wheel is currently being dragged.
     */
    protected dragging: boolean;
    /**
     * @private
     * @description Follows the entries' sizes, so a change in what an entry holds re-measures the wheel.
     * Absent where `ResizeObserver` is.
     */
    private entrySizeObserver;
    /**
     * @private
     * @description Whether a re-measure is already booked for the next frame.
     */
    private reloadScheduled;
    /**
     * @protected
     * @description The pending timer that will close the wheel once {@link GradumSelectWheel.openTimeout}
     * elapses.
     */
    protected openTimer: ReturnType<typeof setTimeout>;
    /**
     * @function initialize
     * @description Set the wheel up and start tracking its entries, re-measuring them whenever an entry is
     * added or removed.
     */
    initialize(): void;
    opacity: Record<Range, number>;
    /**
     * @description The wheel's extent on either side of its centre, in pixels. Assign a single number to
     * use it symmetrically.
     */
    set size(value: Record<Range, number> | number);
    get size(): Record<Range, number>;
    /**
     * @description The reifect animating entries as they move through the wheel. Assign reifect properties
     * to build one. It is attached to every existing entry on assignment.
     */
    set entryTransitionReifect(value: Reifect | StatelessReifectProperties);
    get entryTransitionReifect(): Reifect;
    set transitionDuration(value: number);
    /**
     * @description An extra reifect applied to entries alongside the built-in transition, for styling beyond
     * position and scale. Assign reifect properties to build one, or `null` to remove it.
     */
    set customReifect(value: Reifect | StatelessReifectProperties | null);
    get customReifect(): Reifect;
    private readonly _closeOnClick;
    set alwaysOpen(value: boolean);
    set open(value: boolean);
    /**
     * @readonly
     * @description Whether the wheel scrolls vertically.
     */
    get isVertical(): boolean;
    /** Fractional index — integer when snapped, fractional mid-drag. */
    get index(): number;
    protected set index(value: number);
    /**
     * @description How far the wheel is scrolled, in pixels from its start. Assigning clamps the value to
     * the draggable range, updates the selected index, and restyles every entry.
     */
    get currentPosition(): number;
    protected set currentPosition(value: number);
    /**
     * @function computeDragDelta
     * @protected
     * @description Convert a drag delta into movement along the wheel's axis, inverted so dragging one way
     * scrolls the entries the other.
     * @param {Point} delta - The pointer's movement.
     * @returns {number} The distance to scroll, in pixels.
     */
    protected computeDragDelta(delta: Point): number;
    /**
     * @function destroy
     * @description Stop following the entries' sizes. Called when the wheel is destroyed; there is no need
     * to call it by hand.
     */
    destroy(): this;
    /**
     * @function scheduleReloadEntrySizes
     * @description Re-measure on the next animation frame, once however many times this is called before it
     * comes round. What to use when what changed will only have been laid out by then — an entry just
     * added, the wheel just opened, an entry's content just replaced.
     */
    scheduleReloadEntrySizes(): void;
    /**
     * @description Start following an entry's size, so the wheel re-measures when what is inside the entry
     * changes rather than only when the entries themselves do. Does nothing where `ResizeObserver` is not
     * available, leaving {@link GradumSelectWheel.reloadEntrySizes} as the way to say so by hand.
     * @param {EntryType} entry - The entry to follow.
     * @protected
     */
    protected observeEntrySize(entry: EntryType): void;
    /**
     * @function reloadEntrySizes
     * @description Re-measure every entry and rebuild the wheel's size and position tables, now.
     *
     * The wheel does this itself when an entry is added or removed, when it is opened, and — where
     * `ResizeObserver` is available — whenever an entry changes size, so an entry that is renamed or
     * re-rendered is followed without having to say so. Call it for a change none of those catch, or
     * {@link GradumSelectWheel.scheduleReloadEntrySizes} when the change has not been laid out yet.
     *
     * *Note: entries laid out while hidden measure as zero, and the wheel retries on the next frame until
     * they do not.*
     */
    reloadEntrySizes(): void;
    /**
     * @function indexToPosition
     * @protected
     * @description Get the scroll position at which the given entry sits at the centre of the wheel.
     * @param {number} index - The entry's index.
     * @returns {number} The corresponding scroll position, in pixels.
     */
    protected indexToPosition(index: number): number;
    /**
     * @function positionToIndex
     * @protected
     * @description Get the entry index a scroll position corresponds to. The result is fractional between
     * entries, which is what drives the wheel's scaling mid-drag.
     * @param {number} position - The scroll position, in pixels.
     * @returns {number} The fractional entry index.
     */
    protected positionToIndex(position: number): number;
    /**
     * @function snapToNearest
     * @protected
     * @description Settle the wheel on the entry nearest its current position and select it. Called when a
     * drag ends.
     */
    protected snapToNearest(): void;
    /**
     * @function applyTransition
     * @protected
     * @description Scroll the wheel to the selected entry and size the wheel to match it. Overrides the base
     * selection behaviour, which sizes to the entry element instead.
     */
    protected applyTransition(): void;
    /**
     * @function applyAllEntryStyles
     * @protected
     * @description Restyle every entry for the current scroll position. Styles are applied instantly while
     * dragging, so transforms are not queued behind a frame and left visibly lagging the pointer.
     */
    protected applyAllEntryStyles(): void;
    /**
     * @function computeAndApplyStyling
     * @protected
     * @description Compute an entry's opacity, scale, and transform from how far it sits from the wheel's
     * centre, and apply them. Defers to {@link GradumSelectWheel.generateCustomStyling} when one is set.
     * @param {HTMLElement} element - The entry to style.
     * @param {number} translationValue - The entry's offset from the centre, in pixels.
     * @param {Record<Range, number>} [size=this.size] - The wheel's extent, used to scale the falloff.
     * @param {boolean} [instant=false] - Whether to set the styles directly, skipping the CSS transition.
     */
    protected computeAndApplyStyling(element: HTMLElement, translationValue: number, size?: Record<Range, number>, instant?: boolean): void;
    /**
     * @function clearOpenTimer
     * @protected
     * @description Cancel the pending timer that would close the wheel.
     */
    protected clearOpenTimer(): void;
    /**
     * @function setOpenTimer
     * @protected
     * @description Restart the timer that closes the wheel once {@link GradumSelectWheel.openTimeout} elapses.
     */
    protected setOpenTimer(): void;
}

export { ContentSwitchMode, GradumButton, GradumButtonPopup, GradumContentSwitch, GradumDrawer, GradumDropdown, GradumIcon, GradumIconSwitch, GradumIconToggle, GradumInput, GradumLabelElement, GradumMarkingMenu, GradumMarkingMenuInteractor, GradumNumericalInput, GradumPopup, GradumRichElement, GradumSelect, GradumSelectElement, GradumSelectInputEvent, GradumSelectWheel, PopupFallbackMode, drawer, lightDismiss };
export type { GradumButtonPopupProperties, GradumContentSwitchProperties, GradumDrawerProperties, GradumDropdownProperties, GradumIconProperties, GradumIconSwitchProperties, GradumIconToggleProperties, GradumInputProperties, GradumLabelElementProperties, GradumMarkingMenuProperties, GradumNumericalInputProperties, GradumPopupProperties, GradumRichElementProperties, GradumSelectElementProperties, GradumSelectInputEventProperties, GradumSelectProperties, GradumSelectWheelProperties, GradumSelectWheelStylingProperties, LightDismissOptions, LightDismissReason, MarkingMenuHighlight, MarkingMenuOpening, MarkingMenuReleaseOutside };
