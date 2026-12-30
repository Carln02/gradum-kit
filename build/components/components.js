/**
 * @typedef {Object} GradumIconProperties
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

/**
 * @typedef {Object} GradumRichElementProperties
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

/**
 * @typedef {Object} GradumButtonPopupProperties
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

/**
 * @typedef {Object} GradumContentSwitchProperties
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

/**
 * @typedef {Object} GradumSelectProperties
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

/**
 * @typedef {Object} GradumSelectInputEventProperties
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

/**
 * @typedef {Object} GradumSelectElementProperties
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

/**
 * @typedef {Object} GradumIconSwitchProperties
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

/**
 * @typedef {Object} GradumDropdownProperties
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

/**
 * @typedef {Object} GradumInputProperties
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

/**
 * @typedef {Object} GradumLabelElementProperties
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

/**
 * @typedef {Object} GradumNumericalInputProperties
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

/**
 * @typedef {Object} LightDismissReason
 * @group Components
 * @category Containers
 *
 * @description Why something was dismissed by {@link lightDismiss}: a press outside it, the Escape key, or the
 * one it was opened from closing.
 */

/**
 * @typedef {Object} LightDismissOptions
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

/**
 * @typedef {Object} MarkingMenuHighlight
 * @group Components
 * @category Menus
 *
 * @description What a marking menu highlights while it follows a press: the entry in the pointer's direction,
 * only the entry under the pointer, or nothing. See {@link GradumMarkingMenu.highlight}.
 */

/**
 * @typedef {Object} MarkingMenuReleaseOutside
 * @group Components
 * @category Menus
 *
 * @description What releasing a press a marking menu follows does when it chooses no entry: leave the menu open,
 * or close it. See {@link GradumMarkingMenu.releaseOutside}.
 */

/**
 * @typedef {Object} MarkingMenuOpening
 * @group Components
 * @category Menus
 *
 * @description When a {@link GradumMarkingMenuInteractor} opens its menu: as soon as the hold is long enough, or
 * once the held pointer is released.
 */

var GradumComponents = (function (exports, core) {
    'use strict';

    /******************************************************************************
    Copyright (c) Microsoft Corporation.

    Permission to use, copy, modify, and/or distribute this software for any
    purpose with or without fee is hereby granted.

    THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
    REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
    AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
    INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
    LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
    OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
    PERFORMANCE OF THIS SOFTWARE.
    ***************************************************************************** */
    /* global Reflect, Promise, SuppressedError, Symbol, Iterator */


    function __esDecorate(ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
        function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
        var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
        var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
        var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
        var _, done = false;
        for (var i = decorators.length - 1; i >= 0; i--) {
            var context = {};
            for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
            for (var p in contextIn.access) context.access[p] = contextIn.access[p];
            context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
            var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
            if (kind === "accessor") {
                if (result === void 0) continue;
                if (result === null || typeof result !== "object") throw new TypeError("Object expected");
                if (_ = accept(result.get)) descriptor.get = _;
                if (_ = accept(result.set)) descriptor.set = _;
                if (_ = accept(result.init)) initializers.unshift(_);
            }
            else if (_ = accept(result)) {
                if (kind === "field") initializers.unshift(_);
                else descriptor[key] = _;
            }
        }
        if (target) Object.defineProperty(target, contextIn.name, descriptor);
        done = true;
    }
    function __runInitializers(thisArg, initializers, value) {
        var useValue = arguments.length > 2;
        for (var i = 0; i < initializers.length; i++) {
            value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
        }
        return useValue ? value : void 0;
    }
    typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
        var e = new Error(message);
        return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
    };

    /**
     * @class GradumIcon
     * @group Components
     * @category Basics
     *
     * @extends GradumElement
     * @description Icon class for creating icon elements.
     */
    let GradumIcon = (() => {
        let _classSuper = core.GradumElement;
        let _instanceExtraInitializers = [];
        let _type_decorators;
        let _type_initializers = [];
        let _type_extraInitializers = [];
        let _directory_decorators;
        let _directory_initializers = [];
        let _directory_extraInitializers = [];
        let _set_icon_decorators;
        let _get_iconColor_decorators;
        let _set_iconColor_decorators;
        let _loadSvg_decorators;
        return class GradumIcon extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _type_decorators = [core.observe, core.auto({
                        preprocessValue: function (value) {
                            if (!value || value.length == 0)
                                return this.type;
                            if (value[0] == ".")
                                value = value.substring(1);
                            return value;
                        },
                        callAfter: function () { this.generateIcon(); },
                    })];
                _directory_decorators = [core.observe, core.auto({
                        preprocessValue: function (value) {
                            if (core.isUndefined(value))
                                return this.directory;
                            if (value.length > 0 && !value.endsWith("/"))
                                value += "/";
                            return value;
                        },
                        callAfter: function () { this.generateIcon(); }
                    })];
                _set_icon_decorators = [core.observe, core.auto()];
                _get_iconColor_decorators = [core.observe, core.auto()];
                _set_iconColor_decorators = [core.observe, core.auto()];
                _loadSvg_decorators = [core.cache()];
                __esDecorate(this, null, _set_icon_decorators, { kind: "setter", name: "icon", static: false, private: false, access: { has: obj => "icon" in obj, set: (obj, value) => { obj.icon = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _get_iconColor_decorators, { kind: "getter", name: "iconColor", static: false, private: false, access: { has: obj => "iconColor" in obj, get: obj => obj.iconColor }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_iconColor_decorators, { kind: "setter", name: "iconColor", static: false, private: false, access: { has: obj => "iconColor" in obj, set: (obj, value) => { obj.iconColor = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _loadSvg_decorators, { kind: "method", name: "loadSvg", static: false, private: false, access: { has: obj => "loadSvg" in obj, get: obj => obj.loadSvg }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _type_decorators, { kind: "field", name: "type", static: false, private: false, access: { has: obj => "type" in obj, get: obj => obj.type, set: (obj, value) => { obj.type = value; } }, metadata: _metadata }, _type_initializers, _type_extraInitializers);
                __esDecorate(null, null, _directory_decorators, { kind: "field", name: "directory", static: false, private: false, access: { has: obj => "directory" in obj, get: obj => obj.directory, set: (obj, value) => { obj.directory = value; } }, metadata: _metadata }, _directory_initializers, _directory_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /**
             * @static
             * @readonly
             * @description Extra icon loaders, keyed by file extension. Register one to teach every icon how to
             * load a format the built-in SVG and image loaders do not cover.
             */
            static customLoaders = {};
            /**
             * @static
             * @description Default properties assigned to a new icon. Icons are treated as SVG unless told otherwise.
             */
            static defaultProperties = {
                type: "svg"
            };
            static imageTypes = ["png", "jpg", "jpeg", "gif", "webp", "PNG", "JPG", "JPEG", "GIF", "WEBP"];
            _element = __runInitializers(this, _instanceExtraInitializers);
            _loadToken = 0;
            /**
             * @description Called with the loaded element once the icon finishes loading. Loading is asynchronous
             * for SVGs, so use this rather than reading the element straight after assigning an icon name.
             */
            onLoaded;
            /**
             * @description Called when the icon could not be loaded, for instance because there is no such file. Use it to
             * show something else instead.
             */
            onFailed;
            /**
             * @description The type of the icon.
             */
            type = __runInitializers(this, _type_initializers, void 0);
            /**
             * @description The user-provided (or statically configured) directory to the icon's file.
             */
            directory = (__runInitializers(this, _type_extraInitializers), __runInitializers(this, _directory_initializers, void 0));
            /**
             * @description The path to the icon's source file.
             */
            get path() {
                let extension = core.getFileExtension(this.icon);
                const icon = this.icon?.replace(extension, "");
                if (extension.length === 0 && this.type?.length > 0)
                    extension = "." + this.type;
                return (this.directory ?? "") + icon + extension;
            }
            /**
             * @description The name (or path) of the icon. Might include the file extension (to override the icon's type).
             * Setting it will update the icon accordingly.
             */
            set icon(value) {
                const ext = core.getFileExtension(value).substring(1);
                if (ext)
                    this.type = ext;
                this.generateIcon();
            }
            /**
             * @description The assigned color to the icon (if any)
             */
            get iconColor() { return; }
            set iconColor(value) {
                this.updateColor(core.Color.from(value));
            }
            /**
             * @description The child element of the icon element (an HTML image or an SVG element).
             */
            set element(value) {
                this._element = value;
            }
            get element() {
                return this._element;
            }
            /**
             * @function initialize
             * @description Load the icon, now that every property it was created with is set. Loading waits for this
             * because `create()` sets the given properties before the class defaults — loading as soon as `icon` was
             * set would fetch it from before a default `directory` arrived, then fetch it again.
             */
            initialize() {
                const first = !this.initialized;
                super.initialize();
                if (first && !this.element)
                    this.generateIcon();
            }
            //Utilities
            /**
             * @function loadSvg
             * @protected
             * @description Fetch an SVG file and return its root element. Results are cached, so the same path is
             * only fetched once.
             * @param {string} path - The path to the SVG file.
             * @returns {Promise<SVGElement>} The loaded SVG element.
             */
            loadSvg(path) {
                return core.fetchSvg(path);
            }
            /**
             * @function loadImg
             * @protected
             * @description Build an `<img>` element for a raster icon, using the icon's name as its alt text.
             * @param {string} path - The path to the image file.
             * @returns {HTMLImageElement} The created image element.
             */
            loadImg(path) {
                return core.img({ src: path, alt: this.icon });
            }
            /**
             * @function updateColor
             * @protected
             * @description Recolor the icon by setting its fill. Only applies to SVG icons; raster images are left
             * as they are.
             * @param {Color} [value=this.iconColor] - The color to apply. Defaults to the icon's own color.
             */
            updateColor(value = this.iconColor) {
                if (value && this.element instanceof SVGElement)
                    this.element.style.fill = value.toString();
            }
            /**
             * @function generateIcon
             * @protected
             * @description Load the icon for the current name and type, and swap it in as this element's content.
             * Reuses the existing element when only the source changed. Does nothing while the icon is still being
             * built — see {@link GradumIcon.initialize} — unless it is already on the page, as one written in markup
             * is before it is ever initialized.
             */
            generateIcon() {
                if (!this.initialized && !this.isConnected)
                    return;
                const path = this.path;
                const type = core.getFileExtension(path)?.substring(1);
                if (this.element instanceof HTMLImageElement
                    && core.equalToAny(type, ...this.constructor.imageTypes)) {
                    this.element.src = this.path;
                    this.element.alt = this.icon;
                    return;
                }
                this.clear();
                if (!this.icon || this.icon.length === 0)
                    return;
                if (!type)
                    return;
                const token = ++this._loadToken;
                const element = this.getLoader(type)(path);
                if (element instanceof HTMLImageElement)
                    element.addEventListener("error", e => this.onFailed?.(e));
                if (element instanceof Element)
                    this.setupLoadedElement(element);
                else
                    element.then(element => {
                        if (token !== this._loadToken)
                            return;
                        this.setupLoadedElement(element);
                    }).catch(error => {
                        console.error(`Failed to load icon: ${error}`);
                        if (token === this._loadToken)
                            this.onFailed?.(error);
                    });
            }
            getLoader(type) {
                if (!type)
                    return;
                const customLoader = this.constructor.customLoaders?.[type];
                if (customLoader)
                    return customLoader;
                if (core.equalToAny(type, "svg", "SVG"))
                    return this.loadSvg.bind(this);
                if (core.equalToAny(type, ...this.constructor.imageTypes))
                    return this.loadImg.bind(this);
                throw new Error(`Unsupported icon type: ${type}`);
            }
            setupLoadedElement(element) {
                //One that is not inside the icon is a leftover: a deep clone is given a copy of the original's.
                if (!element || (this.element && this.contains(this.element)))
                    return;
                if (element.parentElement)
                    element = element.cloneNode(true);
                this.element = element;
                core.gradum(this).addChild(element);
                this.updateColor();
                this.onLoaded?.(element);
            }
            clear() {
                core.gradum(this.element).destroy();
                this.element = null;
            }
            constructor() {
                super(...arguments);
                __runInitializers(this, _directory_extraInitializers);
            }
        };
    })();
    core.define(GradumIcon);

    //Named here rather than read off the class: a class that refers to itself is renamed when bundled, which `define` would
    //turn into an invalid tag.
    const textClass = "gradum-rich-element-text";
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
    let GradumRichElement = (() => {
        let _classSuper = core.GradumElement;
        let _instanceExtraInitializers = [];
        let _set_leftCustomElements_decorators;
        let _set_leftIcon_decorators;
        let _set_prefixEntry_decorators;
        let _set_element_decorators;
        let _set_suffixEntry_decorators;
        let _set_rightIcon_decorators;
        let _set_rightCustomElements_decorators;
        return class GradumRichElement extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _set_leftCustomElements_decorators = [core.auto({ executeSetterBeforeStoring: true })];
                _set_leftIcon_decorators = [core.auto({
                        preprocessValue: function (value) {
                            if (typeof value == "string") {
                                if (this.leftIcon) {
                                    this.leftIcon.icon = value;
                                    return this.leftIcon;
                                }
                                value = GradumIcon.create({ icon: value });
                            }
                            core.gradum(this).remChild(this.leftIcon);
                            this.addAtPosition(value, "leftIcon");
                            return value;
                        }
                    })];
                _set_prefixEntry_decorators = [core.auto({
                        preprocessValue: function (value) {
                            if (typeof value == "string") {
                                if (this.prefixEntry) {
                                    this.prefixEntry.textContent = value;
                                    return this.prefixEntry;
                                }
                                value = core.element({ text: value });
                            }
                            core.gradum(this).remChild(this.prefixEntry);
                            this.addAtPosition(value, "prefixEntry");
                            return value;
                        }
                    })];
                _set_element_decorators = [core.signal, core.auto({
                        preprocessValue: function (value) {
                            if (typeof value === "string") {
                                if (this.element && "textContent" in this.element) {
                                    this.element.textContent = value;
                                    return this.element;
                                }
                                value = core.element({ tag: this.elementTag, text: value });
                            }
                            else if (typeof value === "object" && !(value instanceof Element)) {
                                if (!value.tag)
                                    value.tag = this.elementTag;
                                value = core.element(value);
                            }
                            if (this.element !== value)
                                core.gradum(this.element).removeClass(textClass);
                            core.gradum(this).remChild(this.element);
                            if (value instanceof Element)
                                core.gradum(value).addClass(textClass);
                            this.addAtPosition(value, "element");
                            return value;
                        }
                    })];
                _set_suffixEntry_decorators = [core.auto({
                        preprocessValue: function (value) {
                            if (typeof value == "string") {
                                if (this.suffixEntry) {
                                    this.suffixEntry.textContent = value;
                                    return this.suffixEntry;
                                }
                                value = core.element({ text: value });
                            }
                            core.gradum(this).remChild(this.suffixEntry);
                            this.addAtPosition(value, "suffixEntry");
                            return value;
                        }
                    })];
                _set_rightIcon_decorators = [core.auto({
                        preprocessValue: function (value) {
                            if (typeof value == "string") {
                                if (this.rightIcon) {
                                    this.rightIcon.icon = value;
                                    return this.rightIcon;
                                }
                                value = GradumIcon.create({ icon: value });
                            }
                            core.gradum(this).remChild(this.rightIcon);
                            this.addAtPosition(value, "rightIcon");
                            return value;
                        }
                    })];
                _set_rightCustomElements_decorators = [core.auto({ executeSetterBeforeStoring: true })];
                __esDecorate(this, null, _set_leftCustomElements_decorators, { kind: "setter", name: "leftCustomElements", static: false, private: false, access: { has: obj => "leftCustomElements" in obj, set: (obj, value) => { obj.leftCustomElements = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_leftIcon_decorators, { kind: "setter", name: "leftIcon", static: false, private: false, access: { has: obj => "leftIcon" in obj, set: (obj, value) => { obj.leftIcon = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_prefixEntry_decorators, { kind: "setter", name: "prefixEntry", static: false, private: false, access: { has: obj => "prefixEntry" in obj, set: (obj, value) => { obj.prefixEntry = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_element_decorators, { kind: "setter", name: "element", static: false, private: false, access: { has: obj => "element" in obj, set: (obj, value) => { obj.element = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_suffixEntry_decorators, { kind: "setter", name: "suffixEntry", static: false, private: false, access: { has: obj => "suffixEntry" in obj, set: (obj, value) => { obj.suffixEntry = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_rightIcon_decorators, { kind: "setter", name: "rightIcon", static: false, private: false, access: { has: obj => "rightIcon" in obj, set: (obj, value) => { obj.rightIcon = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_rightCustomElements_decorators, { kind: "setter", name: "rightCustomElements", static: false, private: false, access: { has: obj => "rightCustomElements" in obj, set: (obj, value) => { obj.rightCustomElements = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /**
             * @static
             * @description Default properties assigned to a new rich element.
             */
            static defaultProperties = {
                elementTag: "h4"
            };
            /**
             * @function customCreate
             * @static
             * @protected
             * @description Build a rich element, resolving `text` and `elementTag` into the configuration of its inner
             * element before construction.
             * @param {GradumRichElementProperties} properties - The element's configuration.
             * @returns {object} The created rich element.
             */
            static customCreate(properties) {
                if (properties.text && !properties.element) {
                    properties.element = properties.text;
                    properties.text = undefined;
                }
                if (properties.elementTag && typeof properties.element === "object" && !(properties.element instanceof Element)) {
                    properties.element.tag = properties.elementTag;
                }
                return super.customCreate(properties);
            }
            /**
             * @readonly
             * @description The order the rich element's parts are laid out in, from left to right. Assigning a part
             * inserts it at its place in this order rather than at the end.
             */
            childrenOrder = (__runInitializers(this, _instanceExtraInitializers), ["leftCustomElements", "leftIcon",
                "prefixEntry", "element", "suffixEntry", "rightIcon", "rightCustomElements"]);
            /**
             * @description Add one or more elements to this rich element at the given position.
             * @param {Element | Element[] | null} element - The element(s) to add.
             * @param {this["childrenOrder"][number]} type - The type of child element being added.
             */
            addAtPosition(element, type) {
                if (!element || !type)
                    return;
                let nextSiblingIndex = 0;
                for (let i = 0; i < this.childrenOrder.length; i++) {
                    const key = this.childrenOrder[i];
                    if (key === type)
                        break;
                    const el = this[key];
                    if (el && el instanceof Element)
                        nextSiblingIndex++;
                    else if (el && Array.isArray(el))
                        nextSiblingIndex += el.length;
                }
                core.gradum(this).addChild(element, nextSiblingIndex);
            }
            /**
             * @description The tag used for this rich element's text element
             */
            elementTag;
            /**
             * @description The custom element(s) on the left. Can be set to new element(s) by a simple assignment.
             */
            set leftCustomElements(value) {
                core.gradum(this).remChild(this.leftCustomElements);
                this.addAtPosition(value, "leftCustomElements");
            }
            /**
             * @description The left icon element. Can be set with a new icon by a simple assignment (the name/path of the
             * icon, or a Gradum/HTML element).
             */
            set leftIcon(value) { }
            get leftIcon() { return; }
            /**
             * @description The element shown before the text. Assigning a string sets its text content; assigning
             * an element replaces it outright.
             */
            set prefixEntry(value) { }
            get prefixEntry() { return; }
            /**
             * @static
             * @readonly
             * @description The class the text element carries, whatever tag it was built from or element it was given,
             * so a stylesheet can reach it with `.gradum-rich-element-text`.
             */
            static textClass = textClass;
            /**
             * @description The text element. Can be set to a new element by a simple assignment. Setting the value to a new
             * string will update the text's textContent with the given string. It carries the
             * {@link GradumRichElement.textClass} class.
             */
            set element(value) { }
            get element() { return; }
            /**
             * @description The text element. Can be set to a new element by a simple assignment. Setting the value to a new
             * string will update the text's textContent with the given string.
             */
            get text() {
                const element = this.element;
                if (!element)
                    return "";
                return element.textContent;
            }
            set text(value) {
                if (!value)
                    value = "";
                this.element = value;
            }
            /**
             * @description The element shown after the text. Assigning a string sets its text content; assigning
             * an element replaces it outright.
             */
            set suffixEntry(value) { }
            get suffixEntry() { return; }
            /**
             * @description The right icon element. Can be set with a new icon by a simple assignment (the name/path of the
             * icon, or a Gradum/HTML element).
             */
            set rightIcon(value) { }
            get rightIcon() { return; }
            /**
             * @description The custom element(s) on the right. Can be set to new element(s) by a simple assignment.
             */
            set rightCustomElements(value) {
                core.gradum(this).remChild(this.rightCustomElements);
                this.addAtPosition(value, "rightCustomElements");
            }
        };
    })();
    core.define(GradumRichElement);

    /**
     * @class GradumButton
     * @group Components
     * @category Basics
     *
     * @extends GradumElement
     * @description Button class for creating Gradum button elements.
     */
    class GradumButton extends GradumRichElement {
    }
    core.define(GradumButton);

    /**
     * @group Components
     * @category Containers
     */
    exports.PopupFallbackMode = void 0;
    (function (PopupFallbackMode) {
        PopupFallbackMode["invert"] = "invert";
        PopupFallbackMode["offset"] = "offset";
        PopupFallbackMode["none"] = "none";
    })(exports.PopupFallbackMode || (exports.PopupFallbackMode = {}));

    function styleInject(css, ref) {
      if ( ref === void 0 ) ref = {};
      var insertAt = ref.insertAt;

      if (!css || typeof document === 'undefined') { return; }

      var head = document.head || document.getElementsByTagName('head')[0];
      var style = document.createElement('style');
      style.type = 'text/css';

      if (insertAt === 'top') {
        if (head.firstChild) {
          head.insertBefore(style, head.firstChild);
        } else {
          head.appendChild(style);
        }
      } else {
        head.appendChild(style);
      }

      if (style.styleSheet) {
        style.styleSheet.cssText = css;
      } else {
        style.appendChild(document.createTextNode(css));
      }
    }

    var css_248z$4 = "#gradum-popup-parent-element{display:block;left:0;position:fixed;top:0;z-index:1000}.gradum-popup{display:block;inset:auto;overflow:auto;position:fixed}";
    styleInject(css_248z$4);

    //The layers listening, oldest first.
    const layers = [];
    const childrenOf = (layer) => layers.filter(other => other.opener === layer);
    //A press inside a layer, or inside one opened from it, down the chain, is inside it.
    const isInsideLayer = (layer, e) => (layer.options.isInside ?? ((e) => e.composedPath().includes(layer.element)))(e)
        || childrenOf(layer).some(child => isInsideLayer(child, e));
    //Only the layers nothing was opened from answer, so that one press closes one layer. A layer that dismisses its
    //openers also closes those the press is outside of, from the nearest down, until one the press is inside.
    const answer = (e, reason) => {
        const open = layers.filter(layer => !childrenOf(layer).length);
        for (const layer of open) {
            if (reason === "escape" ? layer.options.escape === false : isInsideLayer(layer, e))
                continue;
            layer.dismiss(reason, e);
            if (reason !== "press" || !layer.options.dismissOpeners)
                continue;
            for (let opener = layer.opener; opener?.listening && !isInsideLayer(opener, e); opener = opener.opener) {
                opener.dismiss(reason, e);
            }
        }
    };
    const onPress = (e) => answer(e, "press");
    const onKey = (e) => {
        if (e.key === "Escape")
            answer(e, "escape");
    };
    const listen = (on) => {
        const method = on ? "addEventListener" : "removeEventListener";
        document[method]("pointerdown", onPress, { capture: true });
        document[method]("keydown", onKey, { capture: true });
    };
    //The innermost layer holding the node, through shadow roots, which a layer opened from that node belongs to.
    const layerHolding = (node) => {
        for (let current = node; current; current = current.parentNode ?? current.host) {
            const layer = layers.find(layer => layer.element === current);
            if (layer)
                return layer;
        }
    };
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
    function lightDismiss(element, options) {
        const layer = {
            element, options, listening: false,
            dismiss: (reason, e) => {
                if (!layer.listening)
                    return;
                stop();
                options.onDismiss(reason, e);
            }
        };
        const frame = requestAnimationFrame(() => {
            //Read once it starts, when what it was opened from is listening too.
            const from = options.openedFrom === null ? undefined : layerHolding(options.openedFrom ?? element);
            layer.opener = from !== layer ? from : undefined;
            layer.listening = true;
            if (!layers.length)
                listen(true);
            layers.push(layer);
        });
        function stop() {
            cancelAnimationFrame(frame);
            if (!layer.listening)
                return;
            layer.listening = false;
            layers.splice(layers.indexOf(layer), 1);
            //What was opened from it goes with it, rather than staying open against something that is gone.
            for (const child of childrenOf(layer))
                child.dismiss("opener", undefined);
            if (!layers.length)
                listen(false);
        }
        return stop;
    }

    /**
     * @group Components
     * @category Containers
     */
    let GradumPopup = (() => {
        let _classSuper = core.GradumElement;
        let _instanceExtraInitializers = [];
        let _static_parentElement_decorators;
        let _static_parentElement_initializers = [];
        let _static_parentElement_extraInitializers = [];
        let _anchor_decorators;
        let _anchor_initializers = [];
        let _anchor_extraInitializers = [];
        let _set_popupPosition_decorators;
        let _set_anchorPosition_decorators;
        let _set_viewportMargin_decorators;
        let _set_offsetFromAnchor_decorators;
        let _set_fallbackModes_decorators;
        let _get_rect_decorators;
        let _get_anchorRect_decorators;
        let _get_computedStyle_decorators;
        let _get_anchorComputedStyle_decorators;
        let _get_computedMargins_decorators;
        let _recomputePosition_decorators;
        return class GradumPopup extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _static_parentElement_decorators = [core.auto({ defaultValue: core.div({ parent: document.body, id: "gradum-popup-parent-element" }) })];
                _anchor_decorators = [core.signal];
                _set_popupPosition_decorators = [core.auto({ preprocessValue: (value) => new core.Point(value).bound(0, 100) })];
                _set_anchorPosition_decorators = [core.auto({ preprocessValue: (value) => new core.Point(value).bound(0, 100) })];
                _set_viewportMargin_decorators = [core.auto({ preprocessValue: (value) => new core.Point(value) })];
                _set_offsetFromAnchor_decorators = [core.auto({ preprocessValue: (value) => new core.Point(value) })];
                _set_fallbackModes_decorators = [core.auto({ preprocessValue: (value) => typeof value !== "object" ? { x: value, y: value } : value })];
                _get_rect_decorators = [core.cache({ clearOnNextFrame: true })];
                _get_anchorRect_decorators = [core.cache({ clearOnNextFrame: true })];
                _get_computedStyle_decorators = [core.cache({ clearOnNextFrame: true })];
                _get_anchorComputedStyle_decorators = [core.cache({ clearOnNextFrame: true })];
                _get_computedMargins_decorators = [core.cache({ clearOnNextFrame: true })];
                _recomputePosition_decorators = [core.effect];
                __esDecorate(this, null, _set_popupPosition_decorators, { kind: "setter", name: "popupPosition", static: false, private: false, access: { has: obj => "popupPosition" in obj, set: (obj, value) => { obj.popupPosition = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_anchorPosition_decorators, { kind: "setter", name: "anchorPosition", static: false, private: false, access: { has: obj => "anchorPosition" in obj, set: (obj, value) => { obj.anchorPosition = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_viewportMargin_decorators, { kind: "setter", name: "viewportMargin", static: false, private: false, access: { has: obj => "viewportMargin" in obj, set: (obj, value) => { obj.viewportMargin = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_offsetFromAnchor_decorators, { kind: "setter", name: "offsetFromAnchor", static: false, private: false, access: { has: obj => "offsetFromAnchor" in obj, set: (obj, value) => { obj.offsetFromAnchor = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_fallbackModes_decorators, { kind: "setter", name: "fallbackModes", static: false, private: false, access: { has: obj => "fallbackModes" in obj, set: (obj, value) => { obj.fallbackModes = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _get_rect_decorators, { kind: "getter", name: "rect", static: false, private: false, access: { has: obj => "rect" in obj, get: obj => obj.rect }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _get_anchorRect_decorators, { kind: "getter", name: "anchorRect", static: false, private: false, access: { has: obj => "anchorRect" in obj, get: obj => obj.anchorRect }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _get_computedStyle_decorators, { kind: "getter", name: "computedStyle", static: false, private: false, access: { has: obj => "computedStyle" in obj, get: obj => obj.computedStyle }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _get_anchorComputedStyle_decorators, { kind: "getter", name: "anchorComputedStyle", static: false, private: false, access: { has: obj => "anchorComputedStyle" in obj, get: obj => obj.anchorComputedStyle }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _get_computedMargins_decorators, { kind: "getter", name: "computedMargins", static: false, private: false, access: { has: obj => "computedMargins" in obj, get: obj => obj.computedMargins }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _recomputePosition_decorators, { kind: "method", name: "recomputePosition", static: false, private: false, access: { has: obj => "recomputePosition" in obj, get: obj => obj.recomputePosition }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _static_parentElement_decorators, { kind: "field", name: "parentElement", static: true, private: false, access: { has: obj => "parentElement" in obj, get: obj => obj.parentElement, set: (obj, value) => { obj.parentElement = value; } }, metadata: _metadata }, _static_parentElement_initializers, _static_parentElement_extraInitializers);
                __esDecorate(null, null, _anchor_decorators, { kind: "field", name: "anchor", static: false, private: false, access: { has: obj => "anchor" in obj, get: obj => obj.anchor, set: (obj, value) => { obj.anchor = value; } }, metadata: _metadata }, _anchor_initializers, _anchor_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /**
             * @static
             * @description Default properties assigned to a new popup: anchored below its target, kept 4px inside
             * the viewport, and falling back by offsetting horizontally or flipping vertically when it would
             * overflow.
             */
            static defaultProperties = {
                popupPosition: { x: 0, y: -100 },
                anchorPosition: { x: 0, y: 100 },
                viewportMargin: 4,
                offsetFromAnchor: { x: 0, y: 4 },
                fallbackModes: { x: exports.PopupFallbackMode.offset, y: exports.PopupFallbackMode.invert }
            };
            /**
             * @static
             * @protected
             * @description The shared container every popup is moved into, appended to the document body on first
             * use. Reparenting popups here keeps them clear of any ancestor that clips or transforms them.
             */
            static parentElement = __runInitializers(this, _static_parentElement_initializers, void 0);
            /**
             * @description The element this popup positions itself against. Defaults to the document body.
             */
            anchor = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _anchor_initializers, document.body));
            /**
             * @description Which point of the popup is pinned to the anchor, in percentages of its own size —
             * `{x: 0, y: 0}` is its top-left, `{x: 100, y: 100}` its bottom-right. Values are clamped to `0`–`100`.
             */
            set popupPosition(value) { }
            get popupPosition() { return; }
            /**
             * @description Which point of the anchor the popup is pinned to, in percentages of the anchor's size.
             * Values are clamped to `0`–`100`.
             */
            set anchorPosition(value) { }
            get anchorPosition() { return; }
            /**
             * @description The minimum gap in pixels kept between the popup and the viewport edges. Assign a
             * single number to use it for both axes.
             */
            set viewportMargin(value) { }
            get viewportMargin() { return; }
            /**
             * @description Extra pixel offset applied after the popup is aligned to its anchor. Assign a single
             * number to use it for both axes.
             */
            set offsetFromAnchor(value) { }
            get offsetFromAnchor() { return; }
            /**
             * @description What to do per axis when the popup would overflow the viewport — shift it back into
             * view, or flip it to the anchor's other side. Assign a single mode to use it for both axes.
             */
            set fallbackModes(value) { }
            get fallbackModes() { return; }
            /**
             * @description Whether a press outside the popup, or the Escape key, hides it. Defaults to `true`. See
             * {@link isInside} for what counts as outside.
             */
            dismissible = (__runInitializers(this, _anchor_extraInitializers), true);
            /**
             * @description Whether the Escape key hides the popup, when it is {@link dismissible}. Defaults to `true`.
             */
            dismissOnEscape = true;
            /**
             * @description Whether this popup, when its {@link anchor} is inside another popup, belongs to that one.
             * Defaults to `true`. A press inside it then counts as inside the other, which stays open, and one press
             * outside both closes only this one, the next closing the other. It also closes when the other does. Set it
             * to `false` for a popup dismissed on its own, by any press outside it.
             */
            nested = true;
            /**
             * @description Whether a press outside this {@link nested} popup also closes the popup it was opened from, and
             * that one's opener, and so on, stopping at the first one the press is inside. Defaults to `false`: a press
             * outside closes only this one, and the next press the one below. The Escape key always closes one at a time.
             */
            dismissOpeners = false;
            /**
             * @protected
             * @description Stops listening for dismissal, while the popup is shown.
             */
            stopDismissal;
            /**
             * @protected
             * @description Whether a press is on the popup, which leaves it shown when it is {@link dismissible}. A press on
             * the popup or on its {@link anchor}, which usually toggles it, is, and so is one inside a {@link nested} popup
             * opened from it. Override it to count more as inside, such as a toolbar the popup works with.
             * @param {Event} e - The press.
             * @returns {boolean} Whether the press is inside.
             */
            isInside(e) {
                const path = e.composedPath();
                return path.includes(this) || path.includes(this.anchor);
            }
            get rect() {
                return this.getBoundingClientRect();
            }
            get anchorRect() {
                return this.anchor.getBoundingClientRect();
            }
            get computedStyle() {
                return window.getComputedStyle(this);
            }
            get anchorComputedStyle() {
                return window.getComputedStyle(this.anchor);
            }
            get computedMargins() {
                return {
                    x: parseFloat(this.computedStyle.marginLeft) + parseFloat(this.computedStyle.marginRight),
                    y: parseFloat(this.computedStyle.marginTop) + parseFloat(this.computedStyle.marginBottom)
                };
            }
            /**
             * @function initialize
             * @description Set the popup up hidden, and move it into the shared popup container so no ancestor can
             * clip or transform it.
             */
            initialize() {
                super.initialize();
                this.show(false);
                //Taken off the page, it can't be pressed outside of.
                this.onDetach.add(() => this.stopDismissal?.());
                //Made as the module loads, which can be before the body exists, or taken off with the body's content.
                const container = GradumPopup.parentElement;
                if (!container.isConnected && document.body)
                    document.body.appendChild(container);
                if (!this.parentElement)
                    core.gradum(this).addToParent(container);
            }
            /**
             * @inheritDoc
             */
            setupUIListeners() {
                super.setupUIListeners();
                document.addEventListener(core.DefaultEventName.scroll, () => this.show(false), { capture: true, passive: true });
                window.addEventListener(core.DefaultEventName.resize, () => { if (core.gradum(this).isShown)
                    this.recomputePosition(); }, { passive: true });
            }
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
            recomputePosition() {
                if (!this.anchor)
                    return;
                //Measured fresh. The getters below cache for the rest of this pass and clear on the next frame,
                //which is the right trade while frames are coming — but a tab in the background is given none, and
                //a placement computed from a rect measured before it was last moved is simply wrong.
                core.clearCache(this);
                core.gradum(this).setStyles({ maxHeight: "", maxWidth: "" }, true);
                const left = this.computeAxis(core.Axis.horizontal);
                const top = this.computeAxis(core.Axis.vertical);
                //Written instantly, so this method means "placed" rather than "placed once a frame comes round".
                //A popup opened in a background tab used to be shown unplaced and stay that way.
                core.gradum(this).setStyles({ left: `${left}px`, top: `${top}px` }, true);
                const maxWidth = Math.max(0, Math.min(window.innerWidth - 2 * this.viewportMargin.x, window.innerWidth - 2 * this.viewportMargin.x - this.computedMargins.x));
                const maxHeight = Math.max(0, Math.min(window.innerHeight - 2 * this.viewportMargin.y, window.innerHeight - 2 * this.viewportMargin.y - this.computedMargins.y));
                core.gradum(this).setStyle("maxWidth", `${maxWidth}px`, true);
                core.gradum(this).setStyle("maxHeight", `${maxHeight}px`, true);
            }
            computeAxis(direction) {
                const axis = direction === core.Axis.horizontal ? "x" : "y";
                const sizeAxis = direction === core.Axis.horizontal ? "width" : "height";
                const viewportSize = direction === core.Axis.horizontal ? window.innerWidth : window.innerHeight;
                const parentStart = this.anchorRect[direction === core.Axis.horizontal ? "left" : "top"];
                const popupSize = this.rect[sizeAxis] + this.computedMargins[axis];
                const min = this.viewportMargin[axis];
                const max = viewportSize - this.viewportMargin[axis] - popupSize;
                const base = parentStart + (this.anchorRect[sizeAxis] * this.anchorPosition[axis] / 100)
                    - (popupSize * this.popupPosition[axis] / 100) + this.offsetFromAnchor[axis];
                const fitsBase = base >= min && base <= max;
                if (fitsBase || this.fallbackModes[axis] === exports.PopupFallbackMode.offset) {
                    return Math.min(Math.max(base, min), max);
                }
                const flipped = parentStart + this.anchorRect[sizeAxis] * (1 - this.anchorPosition[axis] / 100)
                    - popupSize * (1 - this.popupPosition[axis] / 100) - this.offsetFromAnchor[axis];
                const fitsFlip = flipped >= min && flipped <= max;
                let finalOffset;
                if (fitsFlip)
                    finalOffset = flipped;
                else if (fitsBase)
                    finalOffset = base;
                else {
                    const pick = Math.abs(base - Math.min(Math.max(base, min), max)) <=
                        Math.abs(flipped - Math.min(Math.max(flipped, min), max)) ? base : flipped;
                    finalOffset = Math.min(Math.max(pick, min), max);
                }
                return finalOffset;
            }
            /**
             * @function show
             * @description Show or hide the popup. Showing it repositions it against its anchor first, while it is
             * still invisible, so it never appears at a stale position. A {@link dismissible} popup hides itself from then
             * on when the user presses outside it.
             * @param {boolean} b - Whether to show the popup.
             * @returns {this} Itself, allowing for method chaining.
             */
            show(b) {
                if (b) {
                    this.style.visibility = "hidden";
                    this.style.display = "";
                    this.recomputePosition();
                    this.style.visibility = "";
                    core.gradum(this).show(true);
                    this.stopDismissal?.();
                    if (this.dismissible)
                        this.stopDismissal = lightDismiss(this, {
                            escape: this.dismissOnEscape,
                            isInside: e => this.isInside(e),
                            openedFrom: this.nested ? this.anchor : null,
                            dismissOpeners: this.dismissOpeners,
                            onDismiss: () => this.show(false)
                        });
                }
                else {
                    this.stopDismissal?.();
                    core.gradum(this).setStyles({ maxHeight: "", maxWidth: "" }, true).show(false);
                }
                return this;
            }
            static {
                __runInitializers(this, _static_parentElement_extraInitializers);
            }
        };
    })();
    //Named outright rather than derived from the class name: a build that renames the class — vitest's
    //esbuild pass renames it to `_GradumPopup` — would otherwise derive a tag the browser rejects.
    core.define(GradumPopup, "gradum-popup", "GradumPopup");

    //Stops the dismissal of each element shown by `showPopupFrom` that is not a popup, which has none of its own.
    const dismissals = new WeakMap();
    /**
     * @internal
     * @function showPopupFrom
     * @description Show or hide what a control, such as a button, opens. A {@link GradumPopup} is shown as it is, and
     * closes itself on a press outside or the Escape key. Any other element is shown and given the same dismissal,
     * counting a press on the control as inside it. Either way, it nests in a popup the control sits in. Read whether
     * it is open with `gradum(popup).isShown`, which follows it however it was closed.
     * @param {HTMLElement} popup - What is opened.
     * @param {Element} control - What opened it.
     * @param {boolean} show - Whether to show it.
     */
    function showPopupFrom(popup, control, show) {
        if (!popup)
            return;
        if (popup instanceof GradumPopup)
            return void popup.show(show);
        dismissals.get(popup)?.();
        dismissals.delete(popup);
        core.gradum(popup).show(show);
        if (show)
            dismissals.set(popup, lightDismiss(popup, {
                isInside: e => e.composedPath().includes(popup) || e.composedPath().includes(control),
                openedFrom: control,
                onDismiss: () => showPopupFrom(popup, control, false)
            }));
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
    let GradumButtonPopup = (() => {
        let _classSuper = GradumButton;
        let _instanceExtraInitializers = [];
        let _popupClasses_decorators;
        let _popupClasses_initializers = [];
        let _popupClasses_extraInitializers = [];
        let _set_popup_decorators;
        return class GradumButtonPopup extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _popupClasses_decorators = [core.auto({
                        callBefore: function () { core.gradum(this.popup).removeClass(this.popupClasses); },
                        callAfter: function () { core.gradum(this.popup).addClass(this.popupClasses); }
                    })];
                _set_popup_decorators = [core.auto({ defaultValueCallback: () => GradumPopup.create() })];
                __esDecorate(this, null, _set_popup_decorators, { kind: "setter", name: "popup", static: false, private: false, access: { has: obj => "popup" in obj, set: (obj, value) => { obj.popup = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _popupClasses_decorators, { kind: "field", name: "popupClasses", static: false, private: false, access: { has: obj => "popupClasses" in obj, get: obj => obj.popupClasses, set: (obj, value) => { obj.popupClasses = value; } }, metadata: _metadata }, _popupClasses_initializers, _popupClasses_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /**
             * @readonly
             * @description Whether the popup is shown, however it was shown or hidden: by this button, by a press outside
             * it, by the Escape key, or by code of your own.
             */
            get popupOpen() {
                return !!this.popup && core.gradum(this.popup).isShown;
            }
            popupClasses = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _popupClasses_initializers, void 0));
            /**
             * @description The popup this button toggles. One is built on first use if none is given; supplying
             * your own replaces it, and the one it replaces is destroyed — a popup is parked in the shared popup
             * container rather than kept inside the button, so replacing the reference would otherwise leave it
             * there with nothing pointing at it.
             */
            set popup(value) {
                const previous = this.installedPopup;
                this.installedPopup = value;
                if (value instanceof GradumPopup)
                    value.anchor = this;
                //Hidden until the button opens it, as a popup starts out.
                else if (value)
                    core.gradum(value).show(false);
                core.gradum(value).addClass(this.popupClasses);
                if (previous && previous !== value)
                    core.gradum(previous).destroy();
            }
            /**
             * @private
             * @description The popup currently installed, so the next one can tell what it is replacing.
             */
            installedPopup = __runInitializers(this, _popupClasses_extraInitializers);
            //A press outside the popup closes it through the popup's own dismissal, which also lets a popup opened from
            //inside it stay open, and closes them one at a time.
            setupUIListeners() {
                super.setupUIListeners();
                core.gradum(this).on(core.DefaultEventName.click, () => {
                    this.openPopup(!this.popupOpen);
                    return core.Propagation.stopPropagation;
                });
            }
            openPopup(b) {
                if (this.popupOpen != b)
                    showPopupFrom(this.popup, this, b);
            }
            /**
             * @description Take the button off the page, and its popup with it. The popup is parked in the shared
             * popup container rather than kept inside the button, so it is not carried off by the button being
             * removed — it has to be removed itself.
             */
            remove() {
                showPopupFrom(this.popup, this, false);
                core.gradum(this.popup).remove();
                super.remove();
            }
            /**
             * @function destroy
             * @description Get rid of the button and its popup, listeners included. What {@link GradumSelector.destroy}
             * calls when a subtree holding a button is destroyed.
             */
            destroy() {
                showPopupFrom(this.popup, this, false);
                core.gradum(this.popup).destroy();
                return this;
            }
        };
    })();
    core.define(GradumButtonPopup);

    var css_248z$3 = ".gradum-content-switch{align-items:flex-start;display:flex;flex-direction:column;overflow:hidden;position:relative}.gradum-content-switch>*{box-sizing:border-box;left:0;position:absolute;top:0}";
    styleInject(css_248z$3);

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
    exports.ContentSwitchMode = void 0;
    (function (ContentSwitchMode) {
        ContentSwitchMode["fadeLeft"] = "fadeLeft";
        ContentSwitchMode["fadeRight"] = "fadeRight";
        ContentSwitchMode["carousel"] = "carousel";
    })(exports.ContentSwitchMode || (exports.ContentSwitchMode = {}));

    /**
     * @group Event Handling
     * @category GradumEvents
     */
    class GradumSelectInputEvent extends core.GradumEvent {
        /**
         * @readonly
         * @description The entry whose selection changed and caused this event.
         */
        toggledEntry;
        /**
         * @readonly
         * @description The values of every entry selected after the change.
         */
        values;
        /**
         * @constructor
         * @description Create a selection-input event.
         * @param {GradumSelectInputEventProperties} properties - The event's configuration, including the
         * toggled entry and the resulting values.
         */
        constructor(properties) {
            super(properties);
            this.toggledEntry = properties.toggledEntry;
            this.values = properties.values;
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
    let GradumSelect = (() => {
        let _classSuper = core.GradumBaseElement;
        let _instanceExtraInitializers = [];
        let _set_parent_decorators;
        let _getValue_decorators;
        let _getValue_initializers = [];
        let _getValue_extraInitializers = [];
        let _getSecondaryValue_decorators;
        let _getSecondaryValue_initializers = [];
        let _getSecondaryValue_extraInitializers = [];
        let _createEntry_decorators;
        let _createEntry_initializers = [];
        let _createEntry_extraInitializers = [];
        let _set_multiSelection_decorators;
        let _forceSelection_decorators;
        let _forceSelection_initializers = [];
        let _forceSelection_extraInitializers = [];
        let _selectedEntriesClasses_decorators;
        let _selectedEntriesClasses_initializers = [];
        let _selectedEntriesClasses_extraInitializers = [];
        let _entriesClasses_decorators;
        let _entriesClasses_initializers = [];
        let _entriesClasses_extraInitializers = [];
        return class GradumSelect extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _set_parent_decorators = [core.auto()];
                _getValue_decorators = [core.auto({
                        defaultValue: (entry) => entry instanceof GradumRichElement ? entry.text
                            : entry instanceof HTMLElement ? entry.textContent
                                : entry instanceof Element ? entry.innerHTML
                                    : undefined
                    })];
                _getSecondaryValue_decorators = [core.auto({ defaultValue: () => "" })];
                _createEntry_decorators = [core.auto({
                        defaultValue: (value) => GradumRichElement.create({ text: core.stringify(value) })
                    })];
                _set_multiSelection_decorators = [core.auto({ defaultValue: false })];
                _forceSelection_decorators = [core.auto({
                        defaultValueCallback: function () {
                            return !this.multiSelection;
                        }
                    })];
                _selectedEntriesClasses_decorators = [core.auto({
                        callAfter: function (value) {
                            this.entries?.forEach((entry) => {
                                if (entry instanceof HTMLElement)
                                    core.gradum(entry).defaultSelectedClasses = value;
                            });
                        },
                    })];
                _entriesClasses_decorators = [core.auto({
                        callBefore: function (value) {
                            this.entries.forEach(entry => core.gradum(entry).removeClass(value));
                        },
                        callAfter: function (value) {
                            this.entries.forEach(entry => core.gradum(entry).addClass(value));
                        }
                    })];
                __esDecorate(this, null, _set_parent_decorators, { kind: "setter", name: "parent", static: false, private: false, access: { has: obj => "parent" in obj, set: (obj, value) => { obj.parent = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_multiSelection_decorators, { kind: "setter", name: "multiSelection", static: false, private: false, access: { has: obj => "multiSelection" in obj, set: (obj, value) => { obj.multiSelection = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _getValue_decorators, { kind: "field", name: "getValue", static: false, private: false, access: { has: obj => "getValue" in obj, get: obj => obj.getValue, set: (obj, value) => { obj.getValue = value; } }, metadata: _metadata }, _getValue_initializers, _getValue_extraInitializers);
                __esDecorate(null, null, _getSecondaryValue_decorators, { kind: "field", name: "getSecondaryValue", static: false, private: false, access: { has: obj => "getSecondaryValue" in obj, get: obj => obj.getSecondaryValue, set: (obj, value) => { obj.getSecondaryValue = value; } }, metadata: _metadata }, _getSecondaryValue_initializers, _getSecondaryValue_extraInitializers);
                __esDecorate(null, null, _createEntry_decorators, { kind: "field", name: "createEntry", static: false, private: false, access: { has: obj => "createEntry" in obj, get: obj => obj.createEntry, set: (obj, value) => { obj.createEntry = value; } }, metadata: _metadata }, _createEntry_initializers, _createEntry_extraInitializers);
                __esDecorate(null, null, _forceSelection_decorators, { kind: "field", name: "forceSelection", static: false, private: false, access: { has: obj => "forceSelection" in obj, get: obj => obj.forceSelection, set: (obj, value) => { obj.forceSelection = value; } }, metadata: _metadata }, _forceSelection_initializers, _forceSelection_extraInitializers);
                __esDecorate(null, null, _selectedEntriesClasses_decorators, { kind: "field", name: "selectedEntriesClasses", static: false, private: false, access: { has: obj => "selectedEntriesClasses" in obj, get: obj => obj.selectedEntriesClasses, set: (obj, value) => { obj.selectedEntriesClasses = value; } }, metadata: _metadata }, _selectedEntriesClasses_initializers, _selectedEntriesClasses_extraInitializers);
                __esDecorate(null, null, _entriesClasses_decorators, { kind: "field", name: "entriesClasses", static: false, private: false, access: { has: obj => "entriesClasses" in obj, get: obj => obj.entriesClasses, set: (obj, value) => { obj.entriesClasses = value; } }, metadata: _metadata }, _entriesClasses_initializers, _entriesClasses_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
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
            static create(properties) {
                return super.create.call(this, properties);
            }
            /**
             * @static
             * @description Default properties assigned to a new selection: selected entries get the `selected` class,
             * and disabled entries are hidden.
             */
            static defaultProperties = {
                selectedEntriesClasses: "selected",
                onEnabled: (b, entry) => {
                    if (!(entry instanceof HTMLElement))
                        return;
                    core.gradum(entry).setStyle("visibility", b ? "" : "hidden");
                }
            };
            _inputField = __runInitializers(this, _instanceExtraInitializers);
            _entries = [];
            _entriesData = new WeakMap();
            parentObserver;
            _onSelect = new core.Delegate();
            /**
             * @description Fired whenever an entry is selected or deselected, with the new state, the entry, and its
             * index. Assigning a function subscribes it rather than replacing the existing subscribers.
             */
            get onSelect() {
                return this._onSelect;
            }
            set onSelect(value) {
                if (value)
                    this._onSelect.add(value);
            }
            _onEnabled = new core.Delegate();
            /**
             * @description Fired whenever an entry is enabled or disabled. Assigning a function subscribes it rather
             * than replacing the existing subscribers.
             */
            get onEnabled() {
                return this._onEnabled;
            }
            set onEnabled(value) {
                if (value)
                    this._onEnabled.add(value);
            }
            _onEntryAdded = new core.Delegate();
            /**
             * @description Fired whenever an entry is added. Assigning a function subscribes it rather than replacing
             * the existing subscribers.
             */
            get onEntryAdded() {
                return this._onEntryAdded;
            }
            set onEntryAdded(value) {
                if (value)
                    this.onEntryAdded.add(value);
            }
            _onEntryRemoved = new core.Delegate();
            /**
             * @description Fired whenever an entry is removed. Assigning a function subscribes it rather than
             * replacing the existing subscribers.
             */
            get onEntryRemoved() {
                return this._onEntryRemoved;
            }
            set onEntryRemoved(value) {
                if (value)
                    this.onEntryRemoved.add(value);
            }
            _onEntryClicked = new core.Delegate();
            /**
             * @description Fired whenever an entry is clicked, whether or not the click changes the selection.
             * Assigning a function subscribes it rather than replacing the existing subscribers.
             */
            get onEntryClicked() {
                return this._onEntryClicked;
            }
            set onEntryClicked(value) {
                if (value)
                    this.onEntryClicked.add(value);
            }
            /**
             * @description This selection's entries, in order. Assigning a new list replaces them all.
             */
            get entries() {
                return this._entries;
            }
            set entries(value) {
                this.enableObserver(false);
                const previouslySelectedValues = this.selectedValues;
                this.clear(false);
                this._entries = (Array.isArray(value) ? value : Array.from(value))
                    .filter(entry => entry !== this.inputField);
                if (value instanceof HTMLCollection && value.item(0))
                    this.parent = value.item(0).parentElement;
                const array = this.entries;
                for (let i = 0; i < array.length; i++) {
                    this.onEntryAdded.fire(array[i], i);
                    core.gradum(array[i]).addClass(this.entriesClasses);
                    this.placeEntry(array[i], i);
                }
                this.deselectAll();
                for (let i = 0; i < array.length; i++) {
                    if (previouslySelectedValues.includes(this.getValue(array[i])))
                        this.select(array[i]);
                }
                if (this.selectedEntries.length === 0)
                    this.initializeSelection();
                this.refreshInputField();
                this.enableObserver(true);
            }
            /**
             * @description The values of this selection's entries. Assigning a new list rebuilds the entries to match.
             */
            get values() {
                return this.entries.map(entry => this.getValue(entry));
            }
            set values(values) {
                const entries = [];
                values.forEach(value => {
                    const entry = this.createEntry(value);
                    if (entry instanceof Node && this.parent)
                        core.gradum(this.parent).addChild(entry);
                    entries.push(entry);
                });
                this.entries = entries;
            }
            get selectedEntries() {
                return this.entries.filter(entry => this.getEntryData(entry).selected);
            }
            set selectedEntries(value) {
                this.deselectAll();
                if (!value)
                    return;
                value.forEach(entry => this.select(entry));
            }
            set parent(value) {
                if (!(value instanceof Element))
                    return;
                core.gradum(value).addChild(this.entries.filter(entry => entry instanceof Node));
                if (this.inputField)
                    value.appendChild(this.inputField);
                this.setupParentObserver();
            }
            getValue = __runInitializers(this, _getValue_initializers, void 0);
            getSecondaryValue = (__runInitializers(this, _getValue_extraInitializers), __runInitializers(this, _getSecondaryValue_initializers, void 0));
            createEntry = (__runInitializers(this, _getSecondaryValue_extraInitializers), __runInitializers(this, _createEntry_initializers, void 0));
            /**
             * The dropdown's underlying hidden input. Might be undefined.
             */
            get inputName() {
                return this.inputField?.name;
            }
            set inputName(value) {
                if (!this._inputField)
                    this._inputField = core.input({
                        value: this.stringSelectedValue,
                        type: "hidden",
                        parent: this.parent ?? document.body
                    });
                this.inputField.name = value;
            }
            get inputField() {
                return this._inputField;
            }
            set multiSelection(value) {
                this.forceSelection = !value;
            }
            forceSelection = (__runInitializers(this, _createEntry_extraInitializers), __runInitializers(this, _forceSelection_initializers, void 0));
            /**
             * @description The CSS classes carried by a selected entry. Handed to each entry as its own
             * {@link GradumSelector.defaultSelectedClasses}, so they are applied by the entry being selected rather
             * than alongside it; assigning a new value moves them over on whichever entries are selected now.
             */
            selectedEntriesClasses = (__runInitializers(this, _forceSelection_extraInitializers), __runInitializers(this, _selectedEntriesClasses_initializers, void 0));
            entriesClasses = (__runInitializers(this, _selectedEntriesClasses_extraInitializers), __runInitializers(this, _entriesClasses_initializers, void 0));
            /**
             * @function customCreate
             * @static
             * @protected
             * @description Build a selection, deferring the initial entries and selected values until the element
             * exists so they are not lost during construction.
             * @param {GradumSelectProperties} properties - The selection's configuration.
             * @returns {object} The created selection.
             */
            static customCreate(properties) {
                const { selectedValues, parent } = properties;
                const obj = super.customCreate({ ...properties, selectedValues: undefined, parent: undefined });
                obj.parent = parent;
                obj.selectedValues = selectedValues || [];
                return obj;
            }
            /**
             * @description Create a selection.
             */
            constructor() {
                super();
                __runInitializers(this, _entriesClasses_extraInitializers);
                this.onEntryClicked.add((entry) => this.select(entry, !this.isSelected(entry)));
                this.onEntryAdded.add((entry) => {
                    this.initializeSelection();
                    core.gradum(entry).on(core.DefaultEventName.click, (e) => {
                        this.onEntryClicked.fire(entry, e);
                        return core.Propagation.stopPropagation;
                    });
                });
            }
            getEntryData(entry) {
                if (!entry)
                    return {};
                let data = this._entriesData.get(entry);
                if (!data) {
                    data = { selected: false, enabled: true };
                    this._entriesData.set(entry, data);
                }
                return data;
            }
            clearEntryData(entry) {
                this._entriesData.delete(entry);
                const index = this.entries.indexOf(entry);
                if (index >= 0)
                    this.entries.splice(index, 1);
            }
            addEntry(entry, index = this.entries.length) {
                if (index === undefined || typeof index !== "number" || index > this.entries.length)
                    index = this.entries.length;
                if (index < 0)
                    index = 0;
                this.enableObserver(false);
                this.onEntryAdded.fire(entry, index);
                core.gradum(entry).addClass(this.entriesClasses);
                if (Array.isArray(this.entries) && !this.entries.includes(entry))
                    this.entries.splice(index, 0, entry);
                this.placeEntry(entry, index);
                this.enableObserver(true);
                requestAnimationFrame(() => this.select(this.selectedEntry));
            }
            removeEntry(value) {
                const entry = this.getEntry(value);
                if (!entry)
                    return this;
                this.enableObserver(false);
                if (this.getEntryData(entry).selected && this.forceSelection) {
                    const fallback = this.enabledEntries.find(e => e !== entry);
                    if (fallback)
                        this.select(fallback);
                }
                this.onEntryRemoved.fire(entry);
                //Taken off the list unselected, so an entry kept hold of elsewhere does not go on answering that
                //it is selected by a select it no longer belongs to.
                if (entry instanceof HTMLElement && core.gradum(entry).selected)
                    core.gradum(entry).selected = false;
                if (entry instanceof Node && entry.parentElement)
                    entry.parentElement.removeChild(entry);
                this.clearEntryData(entry);
                this.refreshInputField();
                this.enableObserver(true);
                return this;
            }
            getEntryFromSecondaryValue(value) {
                return this.entries.find((entry) => this.getSecondaryValue(entry) === value);
            }
            isSelected(entry) {
                return this.selectedEntries.includes(entry);
            }
            getEntry(value) {
                let entry;
                try {
                    const fromValue = this.find(value);
                    if (fromValue)
                        entry = fromValue;
                    else {
                        const isEntry = this.entries.find(entry => entry === value);
                        if (isEntry)
                            entry = isEntry;
                    }
                }
                catch {
                }
                return entry;
            }
            /**
             * @function select
             * @description Select or deselect an entry. In single-selection mode selecting one entry deselects
             * whichever was selected before.
             * @param {ValueType | EntryType} value - The entry to select, or the value identifying it.
             * @param {boolean} [selected=true] - Whether to select the entry, or deselect it.
             * @returns {this} Itself, allowing for method chaining.
             */
            select(value, selected = true) {
                if (core.isNull(value) || core.isUndefined(value))
                    return this;
                let entry;
                try {
                    const fromValue = this.getEntry(value);
                    if (fromValue)
                        entry = fromValue;
                    else {
                        const isEntry = this.entries.find(entry => entry === value);
                        if (isEntry)
                            entry = isEntry;
                    }
                }
                catch {
                }
                if (!entry)
                    return this;
                const wasSelected = this.isSelected(entry);
                if (selected === wasSelected)
                    return this;
                if (!selected && wasSelected && this.selectedEntries.length <= 1 && this.forceSelection)
                    return this;
                if (!this.multiSelection)
                    this.deselectAll();
                this.getEntryData(entry).selected = selected;
                //Set through the library's own notion of selected rather than by toggling the class beside it.
                //That applies the class as part of its own contract, and it is what an entry reads to answer
                //`gradum(entry).selected` and what fires `gradum(entry).onSelected` — the only way an entry that is
                //itself a component can learn it has been selected, having no reference to the select that owns it.
                if (entry instanceof HTMLElement) {
                    core.gradum(entry).defaultSelectedClasses = this.selectedEntriesClasses;
                    core.gradum(entry).selected = selected;
                }
                this.initializeSelection();
                this.refreshInputField();
                this.onSelect.fire(selected, entry, this.getIndex(entry));
                (this.parent ?? document).dispatchEvent(new GradumSelectInputEvent({
                    toggledEntry: entry,
                    values: this.selectedValues
                }));
                return this;
            }
            /**
             * @function selectByIndex
             * @description Select the entry at the given index.
             * @param {number} index - The index of the entry to select.
             * @param {(index: number, entriesCount: number, zero?: number) => number} [preprocess=trim] - Applied to the
             * index before use. Defaults to `trim`, which clamps it into range; pass `mod` to wrap around instead.
             * @returns {this} Itself, allowing for method chaining.
             */
            selectByIndex(index, preprocess = core.trim) {
                index = preprocess(index, this.entries.length - 1, 0);
                return this.select(this.entries[index]);
            }
            getIndex(entry) {
                return this.entries.indexOf(entry);
            }
            deselectAll() {
                this.selectedEntries.forEach(entry => {
                    if (entry instanceof HTMLElement)
                        core.gradum(entry).selected = false;
                    this.getEntryData(entry).selected = false;
                });
                this.refreshInputField();
            }
            reset() {
                this.deselectAll();
                // todo this.onEntryClick(this.enabledEntries[0]);
            }
            get enabledEntries() {
                return this.entries.filter(entry => this.getEntryData(entry).enabled);
            }
            get enabledValues() {
                return this.enabledEntries.map(entry => this.getValue(entry));
            }
            get enabledSecondaryValues() {
                return this.enabledEntries.map(entry => this.getSecondaryValue(entry));
            }
            find(value) {
                return this.entries.find((entry) => this.getValue(entry) === value);
            }
            findBySecondaryValue(value) {
                return this.entries.find((entry) => this.getSecondaryValue(entry) === value);
            }
            findAll(...values) {
                return this.entries.filter(entry => values.includes(this.getValue(entry)));
            }
            findAllBySecondaryValue(...values) {
                return this.entries.filter((entry) => values.includes(this.getSecondaryValue(entry)));
            }
            enable(b, ...entries) {
                if (!entries || entries.length === 0)
                    entries = this.entries;
                entries.forEach(value => {
                    const entry = this.getEntry(value);
                    if (!entry)
                        return;
                    this.getEntryData(entry).enabled = b;
                    this.onEnabled.fire(b, entry, this.getIndex(entry));
                });
            }
            /**
             * @description The dropdown's currently selected entries
             */
            get selectedEntry() {
                return this.selectedEntries[0];
            }
            get selectedIndex() {
                return this.getIndex(this.selectedEntry);
            }
            set selectedIndex(value) {
                this.selectByIndex(value);
            }
            get selectedIndices() {
                return this.selectedEntries.map(entry => this.getIndex(entry));
            }
            set selectedValues(values) {
                if (!this.forceSelection)
                    this.deselectAll();
                this.entries.forEach(entry => {
                    if (values.includes(this.getValue(entry)))
                        this.select(entry);
                });
            }
            /**
             * @description The dropdown's currently selected values
             */
            get selectedValues() {
                return this.selectedEntries.map(entry => this.getValue(entry));
            }
            get selectedValue() {
                const selectedEntry = this.selectedEntry;
                if (!selectedEntry)
                    return;
                return this.getValue(selectedEntry);
            }
            get selectedSecondaryValues() {
                return this.selectedEntries.map(entry => this.getSecondaryValue(entry));
            }
            get selectedSecondaryValue() {
                const selectedEntry = this.selectedEntry;
                if (!selectedEntry)
                    return;
                return this.getSecondaryValue(selectedEntry);
            }
            get stringSelectedValue() {
                return this.selectedEntries.map(entry => core.stringify(this.getValue(entry))).join(", ");
            }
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
            placeEntry(entry, index) {
                //Dressed now, so it is right even if something selects it directly rather than through this select.
                if (entry instanceof HTMLElement)
                    core.gradum(entry).defaultSelectedClasses = this.selectedEntriesClasses;
                if (entry instanceof Node && !entry.parentElement && this.parent)
                    core.gradum(this.parent).addChild(entry, index);
            }
            clear(disableObserver = true) {
                if (disableObserver)
                    this.enableObserver(false);
                for (let index = this.entries.length - 1; index >= 0; index--) {
                    const entry = this.entries[index];
                    this.onEntryRemoved.fire(entry);
                    if (this.parent && entry instanceof HTMLElement)
                        entry.remove();
                }
                this._entries = [];
                this.refreshInputField();
                if (disableObserver)
                    this.enableObserver(true);
            }
            refreshInputField() {
                if (this.inputField)
                    this.inputField.value = this.stringSelectedValue;
            }
            destroy() {
                this.enableObserver(false);
                this.parentObserver = null;
                return this;
            }
            enableObserver(value) {
                if (!value)
                    return this.parentObserver?.disconnect();
                if (this.parent instanceof Element && this.parentObserver)
                    this.parentObserver.observe(this.parent, { childList: true });
            }
            initializeSelection() {
                if (this.forceSelection && this.enabledEntries.length && this.selectedEntries.length === 0) {
                    const fallback = this.enabledEntries[0];
                    if (fallback)
                        this.select(fallback);
                }
            }
            setupParentObserver() {
                this.enableObserver(false);
                this.parentObserver = new MutationObserver(records => {
                    for (const record of records) {
                        for (const node of record.addedNodes) {
                            if (!(node instanceof Element) || node.parentElement !== this.parent)
                                continue;
                            if (node === this.inputField)
                                continue;
                            const entry = node;
                            const children = Array.from(this.parent.children)
                                .filter(el => el !== this.inputField)
                                .filter(el => this.entries.includes(el) || el === entry);
                            const targetIndex = children.indexOf(entry);
                            if (targetIndex < 0)
                                continue;
                            if (targetIndex === 0)
                                this.entries.splice(targetIndex, 0, entry);
                            else {
                                const previousIndex = this.entries.indexOf(children[targetIndex - 1]);
                                this.entries.splice(previousIndex + 1, 0, entry);
                            }
                            this.getEntryData(entry);
                            this.onEntryAdded.fire(entry, this.getIndex(entry));
                            core.gradum(entry).addClass(this.entriesClasses);
                        }
                        for (const node of record.removedNodes) {
                            if (!(node instanceof Element))
                                continue;
                            if (node === this.inputField)
                                continue;
                            queueMicrotask(() => {
                                if (node.isConnected)
                                    return;
                                const data = this.getEntryData(node);
                                if (data.selected && this.forceSelection && this.enabledEntries.length) {
                                    const fallback = this.enabledEntries[0];
                                    if (fallback)
                                        this.select(fallback);
                                }
                                data.selected = false;
                                this.onEntryRemoved.fire(node);
                                this.clearEntryData(node);
                            });
                        }
                    }
                });
                this.enableObserver(true);
            }
        };
    })();
    core.define(GradumSelect);

    /**
     * @class GradumSelectElement
     * @group Components
     * @category Basics
     *
     * @extends GradumElement
     * @description Select element class for creating Gradum button elements.
     */
    let GradumSelectElement = (() => {
        let _classSuper = core.GradumElement;
        let _instanceExtraInitializers = [];
        let _selectedEntries_decorators;
        let _selectedEntries_initializers = [];
        let _selectedEntries_extraInitializers = [];
        let _selectedEntry_decorators;
        let _selectedEntry_initializers = [];
        let _selectedEntry_extraInitializers = [];
        let _selectedIndex_decorators;
        let _selectedIndex_initializers = [];
        let _selectedIndex_extraInitializers = [];
        let _selectedIndices_decorators;
        let _selectedIndices_initializers = [];
        let _selectedIndices_extraInitializers = [];
        let _entriesClasses_decorators;
        let _entriesClasses_initializers = [];
        let _entriesClasses_extraInitializers = [];
        let _selectedEntriesClasses_decorators;
        let _selectedEntriesClasses_initializers = [];
        let _selectedEntriesClasses_extraInitializers = [];
        let _inputName_decorators;
        let _inputName_initializers = [];
        let _inputName_extraInitializers = [];
        let _inputField_decorators;
        let _inputField_initializers = [];
        let _inputField_extraInitializers = [];
        let _multiSelection_decorators;
        let _multiSelection_initializers = [];
        let _multiSelection_extraInitializers = [];
        let _forceSelection_decorators;
        let _forceSelection_initializers = [];
        let _forceSelection_extraInitializers = [];
        let _enabledEntries_decorators;
        let _enabledEntries_initializers = [];
        let _enabledEntries_extraInitializers = [];
        let _enabledValues_decorators;
        let _enabledValues_initializers = [];
        let _enabledValues_extraInitializers = [];
        let _enabledSecondaryValues_decorators;
        let _enabledSecondaryValues_initializers = [];
        let _enabledSecondaryValues_extraInitializers = [];
        let _selectedValue_decorators;
        let _selectedValue_initializers = [];
        let _selectedValue_extraInitializers = [];
        let _selectedValues_decorators;
        let _selectedValues_initializers = [];
        let _selectedValues_extraInitializers = [];
        let _selectedSecondaryValues_decorators;
        let _selectedSecondaryValues_initializers = [];
        let _selectedSecondaryValues_extraInitializers = [];
        let _selectedSecondaryValue_decorators;
        let _selectedSecondaryValue_initializers = [];
        let _selectedSecondaryValue_extraInitializers = [];
        let _stringSelectedValue_decorators;
        let _stringSelectedValue_initializers = [];
        let _stringSelectedValue_extraInitializers = [];
        let _set_transitionReifect_decorators;
        return class GradumSelectElement extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _selectedEntries_decorators = [core.expose("select")];
                _selectedEntry_decorators = [core.expose("select", false)];
                _selectedIndex_decorators = [core.expose("select")];
                _selectedIndices_decorators = [core.expose("select", false)];
                _entriesClasses_decorators = [core.expose("select")];
                _selectedEntriesClasses_decorators = [core.expose("select")];
                _inputName_decorators = [core.expose("select")];
                _inputField_decorators = [core.expose("select", false)];
                _multiSelection_decorators = [core.expose("select")];
                _forceSelection_decorators = [core.expose("select")];
                _enabledEntries_decorators = [core.expose("select", false)];
                _enabledValues_decorators = [core.expose("select", false)];
                _enabledSecondaryValues_decorators = [core.expose("select", false)];
                _selectedValue_decorators = [core.expose("select", false)];
                _selectedValues_decorators = [core.expose("select", false)];
                _selectedSecondaryValues_decorators = [core.expose("select", false)];
                _selectedSecondaryValue_decorators = [core.expose("select", false)];
                _stringSelectedValue_decorators = [core.expose("select", false)];
                _set_transitionReifect_decorators = [core.auto({
                        preprocessValue: function (value) {
                            if (!value)
                                return;
                            if (value instanceof core.Reifect)
                                return value;
                            return new core.Reifect(value);
                        }
                    })];
                __esDecorate(this, null, _selectedEntries_decorators, { kind: "accessor", name: "selectedEntries", static: false, private: false, access: { has: obj => "selectedEntries" in obj, get: obj => obj.selectedEntries, set: (obj, value) => { obj.selectedEntries = value; } }, metadata: _metadata }, _selectedEntries_initializers, _selectedEntries_extraInitializers);
                __esDecorate(this, null, _selectedEntry_decorators, { kind: "accessor", name: "selectedEntry", static: false, private: false, access: { has: obj => "selectedEntry" in obj, get: obj => obj.selectedEntry, set: (obj, value) => { obj.selectedEntry = value; } }, metadata: _metadata }, _selectedEntry_initializers, _selectedEntry_extraInitializers);
                __esDecorate(this, null, _selectedIndex_decorators, { kind: "accessor", name: "selectedIndex", static: false, private: false, access: { has: obj => "selectedIndex" in obj, get: obj => obj.selectedIndex, set: (obj, value) => { obj.selectedIndex = value; } }, metadata: _metadata }, _selectedIndex_initializers, _selectedIndex_extraInitializers);
                __esDecorate(this, null, _selectedIndices_decorators, { kind: "accessor", name: "selectedIndices", static: false, private: false, access: { has: obj => "selectedIndices" in obj, get: obj => obj.selectedIndices, set: (obj, value) => { obj.selectedIndices = value; } }, metadata: _metadata }, _selectedIndices_initializers, _selectedIndices_extraInitializers);
                __esDecorate(this, null, _inputName_decorators, { kind: "accessor", name: "inputName", static: false, private: false, access: { has: obj => "inputName" in obj, get: obj => obj.inputName, set: (obj, value) => { obj.inputName = value; } }, metadata: _metadata }, _inputName_initializers, _inputName_extraInitializers);
                __esDecorate(this, null, _inputField_decorators, { kind: "accessor", name: "inputField", static: false, private: false, access: { has: obj => "inputField" in obj, get: obj => obj.inputField, set: (obj, value) => { obj.inputField = value; } }, metadata: _metadata }, _inputField_initializers, _inputField_extraInitializers);
                __esDecorate(this, null, _multiSelection_decorators, { kind: "accessor", name: "multiSelection", static: false, private: false, access: { has: obj => "multiSelection" in obj, get: obj => obj.multiSelection, set: (obj, value) => { obj.multiSelection = value; } }, metadata: _metadata }, _multiSelection_initializers, _multiSelection_extraInitializers);
                __esDecorate(this, null, _forceSelection_decorators, { kind: "accessor", name: "forceSelection", static: false, private: false, access: { has: obj => "forceSelection" in obj, get: obj => obj.forceSelection, set: (obj, value) => { obj.forceSelection = value; } }, metadata: _metadata }, _forceSelection_initializers, _forceSelection_extraInitializers);
                __esDecorate(this, null, _enabledEntries_decorators, { kind: "accessor", name: "enabledEntries", static: false, private: false, access: { has: obj => "enabledEntries" in obj, get: obj => obj.enabledEntries, set: (obj, value) => { obj.enabledEntries = value; } }, metadata: _metadata }, _enabledEntries_initializers, _enabledEntries_extraInitializers);
                __esDecorate(this, null, _enabledValues_decorators, { kind: "accessor", name: "enabledValues", static: false, private: false, access: { has: obj => "enabledValues" in obj, get: obj => obj.enabledValues, set: (obj, value) => { obj.enabledValues = value; } }, metadata: _metadata }, _enabledValues_initializers, _enabledValues_extraInitializers);
                __esDecorate(this, null, _enabledSecondaryValues_decorators, { kind: "accessor", name: "enabledSecondaryValues", static: false, private: false, access: { has: obj => "enabledSecondaryValues" in obj, get: obj => obj.enabledSecondaryValues, set: (obj, value) => { obj.enabledSecondaryValues = value; } }, metadata: _metadata }, _enabledSecondaryValues_initializers, _enabledSecondaryValues_extraInitializers);
                __esDecorate(this, null, _selectedValue_decorators, { kind: "accessor", name: "selectedValue", static: false, private: false, access: { has: obj => "selectedValue" in obj, get: obj => obj.selectedValue, set: (obj, value) => { obj.selectedValue = value; } }, metadata: _metadata }, _selectedValue_initializers, _selectedValue_extraInitializers);
                __esDecorate(this, null, _selectedValues_decorators, { kind: "accessor", name: "selectedValues", static: false, private: false, access: { has: obj => "selectedValues" in obj, get: obj => obj.selectedValues, set: (obj, value) => { obj.selectedValues = value; } }, metadata: _metadata }, _selectedValues_initializers, _selectedValues_extraInitializers);
                __esDecorate(this, null, _selectedSecondaryValues_decorators, { kind: "accessor", name: "selectedSecondaryValues", static: false, private: false, access: { has: obj => "selectedSecondaryValues" in obj, get: obj => obj.selectedSecondaryValues, set: (obj, value) => { obj.selectedSecondaryValues = value; } }, metadata: _metadata }, _selectedSecondaryValues_initializers, _selectedSecondaryValues_extraInitializers);
                __esDecorate(this, null, _selectedSecondaryValue_decorators, { kind: "accessor", name: "selectedSecondaryValue", static: false, private: false, access: { has: obj => "selectedSecondaryValue" in obj, get: obj => obj.selectedSecondaryValue, set: (obj, value) => { obj.selectedSecondaryValue = value; } }, metadata: _metadata }, _selectedSecondaryValue_initializers, _selectedSecondaryValue_extraInitializers);
                __esDecorate(this, null, _stringSelectedValue_decorators, { kind: "accessor", name: "stringSelectedValue", static: false, private: false, access: { has: obj => "stringSelectedValue" in obj, get: obj => obj.stringSelectedValue, set: (obj, value) => { obj.stringSelectedValue = value; } }, metadata: _metadata }, _stringSelectedValue_initializers, _stringSelectedValue_extraInitializers);
                __esDecorate(this, null, _set_transitionReifect_decorators, { kind: "setter", name: "transitionReifect", static: false, private: false, access: { has: obj => "transitionReifect" in obj, set: (obj, value) => { obj.transitionReifect = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _entriesClasses_decorators, { kind: "field", name: "entriesClasses", static: false, private: false, access: { has: obj => "entriesClasses" in obj, get: obj => obj.entriesClasses, set: (obj, value) => { obj.entriesClasses = value; } }, metadata: _metadata }, _entriesClasses_initializers, _entriesClasses_extraInitializers);
                __esDecorate(null, null, _selectedEntriesClasses_decorators, { kind: "field", name: "selectedEntriesClasses", static: false, private: false, access: { has: obj => "selectedEntriesClasses" in obj, get: obj => obj.selectedEntriesClasses, set: (obj, value) => { obj.selectedEntriesClasses = value; } }, metadata: _metadata }, _selectedEntriesClasses_initializers, _selectedEntriesClasses_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /**
             * @static
             * @description Default properties assigned to a new select element. Entries are built as
             * {@link GradumRichElement}s unless another tag is given.
             */
            static defaultProperties = {
                entriesTag: "gradum-rich-element"
            };
            /**
             * @protected
             * @description The pending timer that clears the container's fixed size once the resize animation ends.
             */
            _sizeTransitionTimeout = __runInitializers(this, _instanceExtraInitializers);
            /**
             * @readonly
             * @description The selection logic backing this element. It owns the entries and their selected state;
             * this element renders them.
             */
            select = GradumSelect.create();
            /**
             * @description The tag used to build entries from plain values.
             */
            entriesTag;
            /**
             * @description The element's entries, in order. Assigning a new list replaces them all.
             */
            get entries() {
                return this.select.entries;
            }
            set entries(value) {
                this.select.entries = value;
            }
            /**
             * @description The values of the element's entries. Assigning a new list rebuilds the entries from it.
             */
            get values() {
                return this.select.values;
            }
            set values(value) {
                this.givenValues = value;
                this.select.values = value;
            }
            /**
             * @private
             * @description The values last assigned to {@link values}, so the entries can be rebuilt from them when
             * {@link createEntry} arrives after them. Entries can't always be asked for their values: an entry that
             * isn't on the page yet may not report its text.
             */
            givenValues;
            #selectedEntries_accessor_storage = __runInitializers(this, _selectedEntries_initializers, void 0);
            get selectedEntries() { return this.#selectedEntries_accessor_storage; }
            set selectedEntries(value) { this.#selectedEntries_accessor_storage = value; }
            #selectedEntry_accessor_storage = (__runInitializers(this, _selectedEntries_extraInitializers), __runInitializers(this, _selectedEntry_initializers, void 0));
            get selectedEntry() { return this.#selectedEntry_accessor_storage; }
            set selectedEntry(value) { this.#selectedEntry_accessor_storage = value; }
            #selectedIndex_accessor_storage = (__runInitializers(this, _selectedEntry_extraInitializers), __runInitializers(this, _selectedIndex_initializers, void 0));
            get selectedIndex() { return this.#selectedIndex_accessor_storage; }
            set selectedIndex(value) { this.#selectedIndex_accessor_storage = value; }
            #selectedIndices_accessor_storage = (__runInitializers(this, _selectedIndex_extraInitializers), __runInitializers(this, _selectedIndices_initializers, void 0));
            get selectedIndices() { return this.#selectedIndices_accessor_storage; }
            set selectedIndices(value) { this.#selectedIndices_accessor_storage = value; }
            entriesClasses = (__runInitializers(this, _selectedIndices_extraInitializers), __runInitializers(this, _entriesClasses_initializers, void 0));
            selectedEntriesClasses = (__runInitializers(this, _entriesClasses_extraInitializers), __runInitializers(this, _selectedEntriesClasses_initializers, void 0));
            #inputName_accessor_storage = (__runInitializers(this, _selectedEntriesClasses_extraInitializers), __runInitializers(this, _inputName_initializers, void 0));
            get inputName() { return this.#inputName_accessor_storage; }
            set inputName(value) { this.#inputName_accessor_storage = value; }
            #inputField_accessor_storage = (__runInitializers(this, _inputName_extraInitializers), __runInitializers(this, _inputField_initializers, void 0));
            get inputField() { return this.#inputField_accessor_storage; }
            set inputField(value) { this.#inputField_accessor_storage = value; }
            #multiSelection_accessor_storage = (__runInitializers(this, _inputField_extraInitializers), __runInitializers(this, _multiSelection_initializers, void 0));
            get multiSelection() { return this.#multiSelection_accessor_storage; }
            set multiSelection(value) { this.#multiSelection_accessor_storage = value; }
            #forceSelection_accessor_storage = (__runInitializers(this, _multiSelection_extraInitializers), __runInitializers(this, _forceSelection_initializers, void 0));
            get forceSelection() { return this.#forceSelection_accessor_storage; }
            set forceSelection(value) { this.#forceSelection_accessor_storage = value; }
            #enabledEntries_accessor_storage = (__runInitializers(this, _forceSelection_extraInitializers), __runInitializers(this, _enabledEntries_initializers, void 0));
            get enabledEntries() { return this.#enabledEntries_accessor_storage; }
            set enabledEntries(value) { this.#enabledEntries_accessor_storage = value; }
            #enabledValues_accessor_storage = (__runInitializers(this, _enabledEntries_extraInitializers), __runInitializers(this, _enabledValues_initializers, void 0));
            get enabledValues() { return this.#enabledValues_accessor_storage; }
            set enabledValues(value) { this.#enabledValues_accessor_storage = value; }
            #enabledSecondaryValues_accessor_storage = (__runInitializers(this, _enabledValues_extraInitializers), __runInitializers(this, _enabledSecondaryValues_initializers, void 0));
            get enabledSecondaryValues() { return this.#enabledSecondaryValues_accessor_storage; }
            set enabledSecondaryValues(value) { this.#enabledSecondaryValues_accessor_storage = value; }
            #selectedValue_accessor_storage = (__runInitializers(this, _enabledSecondaryValues_extraInitializers), __runInitializers(this, _selectedValue_initializers, void 0));
            get selectedValue() { return this.#selectedValue_accessor_storage; }
            set selectedValue(value) { this.#selectedValue_accessor_storage = value; }
            #selectedValues_accessor_storage = (__runInitializers(this, _selectedValue_extraInitializers), __runInitializers(this, _selectedValues_initializers, void 0));
            get selectedValues() { return this.#selectedValues_accessor_storage; }
            set selectedValues(value) { this.#selectedValues_accessor_storage = value; }
            #selectedSecondaryValues_accessor_storage = (__runInitializers(this, _selectedValues_extraInitializers), __runInitializers(this, _selectedSecondaryValues_initializers, void 0));
            get selectedSecondaryValues() { return this.#selectedSecondaryValues_accessor_storage; }
            set selectedSecondaryValues(value) { this.#selectedSecondaryValues_accessor_storage = value; }
            #selectedSecondaryValue_accessor_storage = (__runInitializers(this, _selectedSecondaryValues_extraInitializers), __runInitializers(this, _selectedSecondaryValue_initializers, void 0));
            get selectedSecondaryValue() { return this.#selectedSecondaryValue_accessor_storage; }
            set selectedSecondaryValue(value) { this.#selectedSecondaryValue_accessor_storage = value; }
            #stringSelectedValue_accessor_storage = (__runInitializers(this, _selectedSecondaryValue_extraInitializers), __runInitializers(this, _stringSelectedValue_initializers, void 0));
            get stringSelectedValue() { return this.#stringSelectedValue_accessor_storage; }
            set stringSelectedValue(value) { this.#stringSelectedValue_accessor_storage = value; }
            //The select's callbacks and entry functions, forwarded so they can be given to the element (at creation or
            //later) like any other select property. Without these, `create({onSelect})` stored the callback on the
            //element and the select never saw it.
            /**
             * @description Fired when an entry's selected state changes, with the new state, the entry and its index.
             * Assigning a function adds it as a listener.
             */
            get onSelect() {
                return this.select.onSelect;
            }
            set onSelect(value) {
                this.select.onSelect = value;
            }
            /**
             * @description Fired when an entry's enabled state changes, with the new state, the entry and its index.
             * Assigning a function adds it as a listener.
             */
            get onEnabled() {
                return this.select.onEnabled;
            }
            set onEnabled(value) {
                this.select.onEnabled = value;
            }
            /**
             * @description Fired when an entry is added, with the entry and its index. Assigning a function adds it as
             * a listener.
             */
            get onEntryAdded() {
                return this.select.onEntryAdded;
            }
            set onEntryAdded(value) {
                this.select.onEntryAdded = value;
            }
            /**
             * @description Fired when an entry is removed, with the entry. Assigning a function adds it as a listener.
             */
            get onEntryRemoved() {
                return this.select.onEntryRemoved;
            }
            set onEntryRemoved(value) {
                this.select.onEntryRemoved = value;
            }
            /**
             * @description Fired when an entry is clicked, with the entry and the event. Assigning a function adds it
             * as a listener.
             */
            get onEntryClicked() {
                return this.select.onEntryClicked;
            }
            set onEntryClicked(value) {
                this.select.onEntryClicked = value;
            }
            /**
             * @description Reads the value carried by an entry.
             */
            get getValue() {
                return this.select.getValue;
            }
            set getValue(value) {
                this.select.getValue = value;
            }
            /**
             * @description Reads the secondary value carried by an entry.
             */
            get getSecondaryValue() {
                return this.select.getSecondaryValue;
            }
            set getSecondaryValue(value) {
                this.select.getSecondaryValue = value;
            }
            /**
             * @description Builds an entry for a value in `values`. Entries already built from values (when `values`
             * was given first) are rebuilt with it, keeping the selection.
             */
            get createEntry() {
                return this.select.createEntry;
            }
            set createEntry(value) {
                this.select.createEntry = value;
                if (!value || !this.givenValues || this.select.entries.length === 0)
                    return;
                const selected = this.select.selectedIndices;
                this.select.values = this.givenValues;
                this.select.selectedEntries = selected.map(index => this.select.entries[index]).filter(entry => !!entry);
            }
            /**
             * @function initialize
             * @description Set the element up and select its initial entry.
             */
            initialize() {
                this.select.onSelect.add(() => this.applyTransition());
                super.initialize();
                if (!this.select.parent)
                    this.select.parent = this;
            }
            _transitionDuration = (__runInitializers(this, _stringSelectedValue_extraInitializers), 0);
            get transitionDuration() {
                return this._transitionDuration;
            }
            /**
             * @description Duration of the container size transition in seconds. Kept in sync with
             * `switchTransitionReifect` — set this to change both at once.
             */
            set transitionDuration(value) {
                this._transitionDuration = value;
                if (value <= 0)
                    return;
                if (!this.transitionReifect)
                    this.transitionReifect = new core.Reifect({});
                this.transitionReifect.styles = `transition: width ${value}s ease-in-out, height ${value}s ease-in-out`;
            }
            set transitionReifect(value) {
                if (!value)
                    return;
                value.attach(this);
            }
            get transitionReifect() { return; }
            /**
             * @description Animates the container from its current size to the selected entry's natural
             * size. Subclasses should call `super.applyTransition()` then add their own entry-level logic.
             * The sequence:
             * 1. Freeze container at current px size (gives CSS transition a `from` value)
             * 2. Call `beforeResize()` — subclass hook to prepare entries before the frame
             * 3. Next frame: read selected entry's natural size, animate container to it
             * 4. After `transitionDuration`ms: release explicit container size
             */
            applyTransition() {
                if (this.transitionDuration <= 0 || !this.transitionReifect)
                    return;
                const selectedEntry = this.selectedEntry;
                if (!selectedEntry)
                    return;
                this.transitionReifect.unapply(this);
                core.gradum(this).setStyles({ width: `${this.offsetWidth}px`, height: `${this.offsetHeight}px` }, true);
                this.transitionReifect.apply(this);
                this.beforeResize(selectedEntry);
                requestAnimationFrame(() => core.gradum(this).setStyles({
                    width: `${selectedEntry.offsetWidth}px`,
                    height: `${selectedEntry.offsetHeight}px`
                }));
                clearTimeout(this._sizeTransitionTimeout);
                this._sizeTransitionTimeout = setTimeout(() => {
                    core.gradum(this).setStyles({ width: "", height: "" });
                    this.afterResize(selectedEntry);
                }, this.transitionDuration * 1000);
            }
            /**
             * @description Called synchronously inside `applyTransition`, before the rAF that reads the
             * selected entry's new size. Use this to reposition/reflow entries so the size read is correct.
             * @param {EntryType} selectedEntry - The newly selected entry.
             */
            beforeResize(selectedEntry) { }
            /**
             * @description Called after the container size transition completes.
             * @param {EntryType} selectedEntry - The entry that is now selected.
             */
            afterResize(selectedEntry) { }
        };
    })();
    core.define(GradumSelectElement);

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
    let GradumContentSwitch = (() => {
        let _classSuper = GradumSelectElement;
        let _instanceExtraInitializers = [];
        let _set_mode_decorators;
        let _set_entryTransitionReifect_decorators;
        let _set_movementReifect_decorators;
        let _set_transitionDuration_decorators;
        return class GradumContentSwitch extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _set_mode_decorators = [core.auto({ defaultValue: exports.ContentSwitchMode.fadeRight })];
                _set_entryTransitionReifect_decorators = [core.auto({
                        preprocessValue: function (value) {
                            if (!value)
                                return;
                            if (value instanceof core.Reifect)
                                return value;
                            return new core.Reifect(value);
                        }
                    })];
                _set_movementReifect_decorators = [core.auto({
                        preprocessValue: function (value) {
                            if (!value)
                                return;
                            if (value instanceof core.Reifect)
                                return value;
                            return new core.Reifect(value);
                        }
                    })];
                _set_transitionDuration_decorators = [core.auto({ override: true })];
                __esDecorate(this, null, _set_mode_decorators, { kind: "setter", name: "mode", static: false, private: false, access: { has: obj => "mode" in obj, set: (obj, value) => { obj.mode = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_entryTransitionReifect_decorators, { kind: "setter", name: "entryTransitionReifect", static: false, private: false, access: { has: obj => "entryTransitionReifect" in obj, set: (obj, value) => { obj.entryTransitionReifect = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_movementReifect_decorators, { kind: "setter", name: "movementReifect", static: false, private: false, access: { has: obj => "movementReifect" in obj, set: (obj, value) => { obj.movementReifect = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_transitionDuration_decorators, { kind: "setter", name: "transitionDuration", static: false, private: false, access: { has: obj => "transitionDuration" in obj, set: (obj, value) => { obj.transitionDuration = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /**
             * @static
             * @description Default properties assigned to a new content switch. Entries cross over 0.3 seconds.
             */
            static defaultProperties = { transitionDuration: 0.3 };
            /**
             * @description The transition played when the selected entry changes. Assigning a new mode rebuilds
             * the movement reifect, so the next switch uses it. Defaults to `ContentSwitchMode.fadeRight`.
             */
            set mode(value) {
                this.reloadMovementReifect();
            }
            /**
             * @description The reifect controlling how each entry itself fades. Assigning a properties object
             * builds a {@link Reifect} from it, and the result is attached to every current entry.
             */
            set entryTransitionReifect(value) {
                if (!value)
                    return;
                if (this.entries.length > 0)
                    value.attach(...this.entries);
            }
            get entryTransitionReifect() { return; }
            /**
             * @description The reifect controlling how entries slide, which {@link GradumContentSwitch.mode}
             * regenerates. Assigning a properties object builds a {@link Reifect} from it, and the result is
             * attached to every current entry.
             */
            set movementReifect(value) {
                if (value && this.entries.length > 0)
                    value.attach(...this.entries);
            }
            get movementReifect() { return; }
            /**
             * @description How long the entry transition lasts, in seconds. Assigning a value rewrites the entry
             * reifect's CSS transition, creating that reifect if it does not exist yet. Values of `0` or less are
             * ignored. Defaults to `0.3`.
             * @override
             */
            set transitionDuration(value) {
                if (value <= 0)
                    return;
                if (!this.entryTransitionReifect)
                    this.entryTransitionReifect = new core.Reifect({});
                this.entryTransitionReifect.styles = `transition: transform ${value}s ease-in-out, opacity ${value}s ease-in-out`;
            }
            initialize() {
                this.select.onEntryAdded.add(entry => this.setupEntry(entry));
                this.select.onEntryRemoved.add(entry => {
                    this.entryTransitionReifect?.detach(entry);
                    this.movementReifect?.detach(entry);
                });
                super.initialize();
                this.reloadMovementReifect();
            }
            setupEntry(entry) {
                core.gradum(entry).setStyles({ position: "relative", width: "", height: "", top: "0", left: "0" }, true);
                this.entryTransitionReifect?.attach(entry);
                this.movementReifect?.attach(entry);
                requestAnimationFrame(() => {
                    if (entry !== this.selectedEntry)
                        this.freezeAndHide(entry);
                });
            }
            freezeAndHide(entry, isRelative = false) {
                core.gradum(entry).setStyles({
                    width: isRelative ? "" : `${entry.offsetWidth}px`,
                    height: isRelative ? "" : `${entry.offsetHeight}px`,
                    position: isRelative ? "relative" : "absolute",
                    top: "0",
                    left: "0",
                }, true);
            }
            reloadMovementReifect() {
                if (!this.movementReifect)
                    this.movementReifect = new core.Reifect({});
                this.movementReifect.styles = (index) => {
                    const offset = index - this.selectedIndex;
                    if (offset === 0)
                        return "transform: translateX(0); opacity: 1; pointer-events: all;";
                    if (this.mode === exports.ContentSwitchMode.carousel)
                        return `transform: translateX(${offset > 0 ? "100%" : "-100%"}); opacity: 0; pointer-events: none;`;
                    const dx = this.mode === exports.ContentSwitchMode.fadeLeft ? "-100%" : "100%";
                    return `transform: translateX(${dx}); opacity: 0; pointer-events: none;`;
                };
            }
            beforeResize(selectedEntry) {
                this.select.entries.forEach(entry => this.freezeAndHide(entry, entry === selectedEntry));
                this.movementReifect?.apply(this.select.entries, { recomputeProperties: true });
            }
            constructor() {
                super(...arguments);
                __runInitializers(this, _instanceExtraInitializers);
            }
        };
    })();
    core.define(GradumContentSwitch, "gradum-content-switch");

    var css_248z$2 = ".gradum-drawer{align-items:center;direction:ltr;display:inline-flex}.gradum-drawer-panel-container{align-items:center;display:flex;overflow:hidden;position:relative}.gradum-drawer-thumb{display:inline-block;position:relative}.gradum-drawer.top-drawer,.top-drawer .gradum-drawer-panel-container{flex-direction:column}.bottom-drawer .gradum-drawer-panel-container,.gradum-drawer.bottom-drawer{flex-direction:column-reverse}.gradum-drawer.left-drawer,.left-drawer .gradum-drawer-panel-container{flex-direction:row}.gradum-drawer.right-drawer,.right-drawer .gradum-drawer-panel-container{flex-direction:row-reverse}";
    styleInject(css_248z$2);

    /**
     * @group Components
     * @category Basics
     */
    let GradumIconSwitch = (() => {
        let _classSuper = GradumIcon;
        let _instanceExtraInitializers = [];
        let _set_switchReifect_decorators;
        let _set_defaultState_decorators;
        let _set_appendStateToIconName_decorators;
        return class GradumIconSwitch extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _set_switchReifect_decorators = [core.auto({
                        preprocessValue: function (value) {
                            if (value instanceof core.StatefulReifect)
                                return value;
                            else
                                return new core.StatefulReifect(value || {});
                        }
                    })];
                _set_defaultState_decorators = [core.auto()];
                _set_appendStateToIconName_decorators = [core.auto()];
                __esDecorate(this, null, _set_switchReifect_decorators, { kind: "setter", name: "switchReifect", static: false, private: false, access: { has: obj => "switchReifect" in obj, set: (obj, value) => { obj.switchReifect = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_defaultState_decorators, { kind: "setter", name: "defaultState", static: false, private: false, access: { has: obj => "defaultState" in obj, set: (obj, value) => { obj.defaultState = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_appendStateToIconName_decorators, { kind: "setter", name: "appendStateToIconName", static: false, private: false, access: { has: obj => "appendStateToIconName" in obj, set: (obj, value) => { obj.appendStateToIconName = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /**
             * @description The reifect that swaps the icon between its states. Assign reifect properties to build one.
             */
            get switchReifect() { return; }
            set switchReifect(value) {
                this.switchReifect.attach(this);
                if (this.defaultState)
                    this.switchReifect.apply(this.defaultState, this);
            }
            set defaultState(value) {
                this.switchReifect?.apply(value, this);
            }
            set appendStateToIconName(value) {
                if (value) {
                    const properties = this.switchReifect.properties;
                    this.switchReifect.states.forEach(state => {
                        properties[state] = { ...properties[state], icon: this.icon + "-" + state.toString() };
                    });
                    this.switchReifect.properties = properties;
                }
            }
            /**
             * @function initialize
             * @description Set the icon up in its default state.
             */
            initialize() {
                //The state comes first, since it may rename the icon, which is loaded as it is initialized.
                if (this.defaultState)
                    this.switchReifect?.apply(this.defaultState, this);
                super.initialize();
            }
            constructor() {
                super(...arguments);
                __runInitializers(this, _instanceExtraInitializers);
            }
        };
    })();
    core.define(GradumIconSwitch);

    //TODO TRY TO SEE IF HIDDEN OVERFLOW ELEMENT CAN CONTAIN ELEMENT THAT OVERFLOWS PAST PARENT
    /**
     * @group Components
     * @category Containers
     */
    let GradumDrawer = (() => {
        let _classSuper = core.GradumElement;
        let _instanceExtraInitializers = [];
        let _set_thumb_decorators;
        let _set_panel_decorators;
        let _set_icon_decorators;
        let _set_hideOverflow_decorators;
        let _set_attachSideToIconName_decorators;
        let _set_rotateIconBasedOnSide_decorators;
        let _set_side_decorators;
        let _set_offset_decorators;
        let _set_open_decorators;
        let _set_translation_decorators;
        let _transition_decorators;
        let _transition_initializers = [];
        let _transition_extraInitializers = [];
        return class GradumDrawer extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _set_thumb_decorators = [core.auto({
                        setIfUndefined: true,
                        //Off whatever is holding it, not off the drawer: `remChild` goes through `childHandler`, which
                        //the drawer points at its panel once the layout is up, so removing a thumb from `this` asked the
                        //panel to remove a node that was never its child. The removal failed, and `setupUILayout` then
                        //collected the replaced thumb as loose content and moved it *into* the panel.
                        callBefore: function () { this.thumb?.remove(); },
                        preprocessValue: (value) => value instanceof HTMLElement ? value : core.div(value)
                    })];
                _set_panel_decorators = [core.auto({
                        setIfUndefined: true,
                        //As with the thumb: off its own parent, the panel container. Removing it through the drawer's
                        //`childHandler` — the panel itself by then — failed, leaving the replaced panel in the container
                        //beside the new one, two panels deep for the drawer to measure and clip around.
                        callBefore: function () { this.panel?.remove(); },
                        preprocessValue: (value) => value instanceof HTMLElement ? value : core.div(value)
                    })];
                _set_icon_decorators = [core.auto({
                        callBefore: function () { if (this.icon?.parentElement === this.thumb)
                            this.thumb.removeChild(this.icon); },
                        preprocessValue: function (value) {
                            if (value instanceof Element)
                                return value;
                            if (typeof value === "string" && !this.attachSideToIconName && !this.rotateIconBasedOnSide)
                                this.attachSideToIconName = true;
                            return GradumIconSwitch.create(typeof value === "object" ? value : {
                                icon: value,
                                switchReifect: { states: Object.values(core.Side) },
                                defaultState: this.open ? this.getOppositeSide() : this.side,
                                appendStateToIconName: this.attachSideToIconName,
                            });
                        }
                    })];
                _set_hideOverflow_decorators = [core.auto({ defaultValue: false })];
                _set_attachSideToIconName_decorators = [core.auto({ defaultValue: false })];
                _set_rotateIconBasedOnSide_decorators = [core.auto({ defaultValue: false })];
                _set_side_decorators = [core.auto({ defaultValue: core.Side.bottom, cancelIfUnchanged: false })];
                _set_offset_decorators = [core.auto({
                        defaultValue: { open: 0, closed: 0 },
                        preprocessValue: (value) => typeof value === "number" ? { open: value, closed: value } : {
                            open: value?.open || 0,
                            closed: value?.closed || 0
                        }
                    })];
                _set_open_decorators = [core.auto({ defaultValue: false })];
                _set_translation_decorators = [core.auto({ cancelIfUnchanged: false })];
                _transition_decorators = [core.auto({
                        defaultValueCallback: function () {
                            return new core.Reifect({
                                transitionProperties: ["transform", this.isVertical ? "height" : "width"],
                                transitionDuration: 0.2,
                                transitionTimingFunction: "ease-out",
                            });
                        },
                        callAfter: function () { this.transition.attach(this, this.panelContainer); },
                    })];
                __esDecorate(this, null, _set_thumb_decorators, { kind: "setter", name: "thumb", static: false, private: false, access: { has: obj => "thumb" in obj, set: (obj, value) => { obj.thumb = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_panel_decorators, { kind: "setter", name: "panel", static: false, private: false, access: { has: obj => "panel" in obj, set: (obj, value) => { obj.panel = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_icon_decorators, { kind: "setter", name: "icon", static: false, private: false, access: { has: obj => "icon" in obj, set: (obj, value) => { obj.icon = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_hideOverflow_decorators, { kind: "setter", name: "hideOverflow", static: false, private: false, access: { has: obj => "hideOverflow" in obj, set: (obj, value) => { obj.hideOverflow = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_attachSideToIconName_decorators, { kind: "setter", name: "attachSideToIconName", static: false, private: false, access: { has: obj => "attachSideToIconName" in obj, set: (obj, value) => { obj.attachSideToIconName = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_rotateIconBasedOnSide_decorators, { kind: "setter", name: "rotateIconBasedOnSide", static: false, private: false, access: { has: obj => "rotateIconBasedOnSide" in obj, set: (obj, value) => { obj.rotateIconBasedOnSide = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_side_decorators, { kind: "setter", name: "side", static: false, private: false, access: { has: obj => "side" in obj, set: (obj, value) => { obj.side = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_offset_decorators, { kind: "setter", name: "offset", static: false, private: false, access: { has: obj => "offset" in obj, set: (obj, value) => { obj.offset = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_open_decorators, { kind: "setter", name: "open", static: false, private: false, access: { has: obj => "open" in obj, set: (obj, value) => { obj.open = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_translation_decorators, { kind: "setter", name: "translation", static: false, private: false, access: { has: obj => "translation" in obj, set: (obj, value) => { obj.translation = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _transition_decorators, { kind: "field", name: "transition", static: false, private: false, access: { has: obj => "transition" in obj, get: obj => obj.transition, set: (obj, value) => { obj.transition = value; } }, metadata: _metadata }, _transition_initializers, _transition_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            _panelContainer = __runInitializers(this, _instanceExtraInitializers);
            /**
             * @private
             * @description Guards {@link setupUILayout} against re-entering itself. Reading `thumb` or `panel`
             * creates them on first access, and their setters call `setupUILayout` again — so the layout would
             * otherwise run nested, and the inner run would leave `childHandler` pointing at the panel while the
             * outer run is still going.
             */
            layingOutUI = false;
            /**
             * @readonly
             * @description The element wrapping the panel. It is the one that resizes as the drawer opens and
             * closes; the panel itself keeps its natural size.
             */
            get panelContainer() { return this._panelContainer; }
            dragging = false;
            //The frame booked by `refresh` to measure the panel again, once pending style changes are laid out.
            remeasureFrame;
            //Whether the observer acts on resizes yet: not before the drawer has been laid out and shown.
            observing = false;
            /**
             * @protected
             * @description Watches the panel while the drawer is open, so the drawer follows its content when
             * that content changes size.
             */
            resizeObserver;
            /**
             * @description The handle used to open and close the drawer. Assign an element to use it directly, or
             * properties to build one. Clicking it toggles the drawer; dragging it moves the drawer with the pointer.
             */
            set thumb(value) {
                core.gradum(value).addClass("gradum-drawer-thumb");
                if (this.initialized)
                    this.setupUILayout();
            }
            get thumb() { return; }
            /**
             * @description The drawer's content panel. Assign an element to use it directly, or properties to build
             * one. Any children already on the drawer are moved into it when the layout is set up.
             */
            set panel(value) {
                core.gradum(value).addClass("gradum-drawer-panel");
                if (this.initialized)
                    this.setupUILayout();
            }
            get panel() { return; }
            /**
             * @description The icon shown inside the thumb. Assign an icon name, an element, or icon-switch
             * properties. Given a name, a {@link GradumIconSwitch} is built that tracks the drawer's side so the
             * icon points the right way.
             */
            set icon(_value) {
                if (this.initialized)
                    this.setupUILayout();
            }
            get icon() { return; }
            /**
             * @description Whether content overflowing the panel is clipped rather than spilling out of the drawer.
             */
            set hideOverflow(value) {
                core.gradum(this.panelContainer).setStyle("overflow", value ? "hidden" : "");
                //The position is carried by a different style on either side of this flag, so the drawer is laid
                //out again to move it there. Instantly: this is a change of how the drawer is built, not a change
                //of where it stands, and there is nothing to animate between the two.
                if (this.initialized)
                    this.refresh(true);
            }
            /**
             * @description Whether the drawer's side is appended to the icon's name, so a different icon file is
             * loaded per side. Turning this on turns {@link GradumDrawer.rotateIconBasedOnSide} off.
             */
            set attachSideToIconName(value) {
                if (this.icon instanceof GradumIconSwitch)
                    this.icon.appendStateToIconName = value;
                if (value)
                    this.rotateIconBasedOnSide = false;
            }
            /**
             * @description Whether one icon is rotated to suit the drawer's side instead of swapping files.
             * Turning this on turns {@link GradumDrawer.attachSideToIconName} off.
             */
            set rotateIconBasedOnSide(value) {
                if (value)
                    this.attachSideToIconName = false;
                if (this.icon instanceof GradumIconSwitch)
                    this.icon.switchReifect.styles = {
                        top: "transform: rotate(180deg)",
                        bottom: "transform: rotate(0deg)",
                        left: "transform: rotate(90deg)",
                        right: "transform: rotate(270deg)",
                    };
            }
            /**
             * @description The edge the drawer is attached to. Assigning it swaps the matching CSS class and
             * refreshes the drawer's position.
             */
            set side(value) {
                core.gradum(this).toggleClass("top-drawer", value == core.Side.top)
                    .toggleClass("bottom-drawer", value == core.Side.bottom)
                    .toggleClass("left-drawer", value == core.Side.left)
                    .toggleClass("right-drawer", value == core.Side.right);
                //Instantly, as with `hideOverflow`: the drawer is moving to another edge, not travelling there,
                //and the axis its position is written on changes with it.
                this.refresh(true);
            }
            /**
             * @description How far the drawer sits from its edge, in pixels, given separately for its open and
             * closed states. Assign a single number to use it for both.
             */
            set offset(value) { }
            get offset() { return; }
            /**
             * @readonly
             * @description Whether the drawer opens along the vertical axis, i.e. it is attached to the top or
             * bottom edge.
             */
            get isVertical() {
                return this.side == core.Side.top || this.side == core.Side.bottom;
            }
            /**
             * @description Whether the drawer is open. Assigning it animates the drawer to its new position.
             */
            set open(value) {
                if (value)
                    this.resizeObserver?.observe(this.panel, { box: "border-box" });
                else
                    this.resizeObserver?.unobserve(this.panel);
                this.refresh();
            }
            set translation(value) {
                this.applyTranslation(value);
            }
            transition = __runInitializers(this, _transition_initializers, void 0);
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
            get translation() { return; }
            /**
             * @function initialize
             * @description Set the drawer up and settle it into the position its state calls for without
             * animating, then enable transitions on the next frame so later changes animate normally.
             */
            initialize() {
                super.initialize();
                core.gradum(this).show(false);
                this.enableTransition(false);
                this.setupResizeObserver();
                //Laying the drawer out here, rather than waiting for something about it to change. Nothing has to
                //change for a drawer to need a position: a closed one is `open === false` from the moment it
                //exists, so the `open = false` that used to stand here was dropped as unchanged and `refresh`
                //never ran — and what `side` did write while properties were being applied went to a panel
                //container `setupUIElements` had not created yet. With `hideOverflow` on, that left the container
                //at the panel's natural size: a drawer standing fully open while reporting itself closed, whose
                //first click only set `open` to what it already looked like.
                if (this.open)
                    this.resizeObserver?.observe(this.panel, { box: "border-box" });
                this.refresh(true);
                //And again whenever it arrives somewhere, because a drawer built before it is in the document has
                //nothing to measure: the panel's offset size is 0 while it is detached, so an open one would lay
                //itself out collapsed and stay that way. The observer is no help there — it is held off until the
                //drawer's first transition.
                this.onAttach.add(() => this.refresh(true));
                this.onDetach.add(() => {
                    if (this.remeasureFrame !== undefined)
                        cancelAnimationFrame(this.remeasureFrame);
                    this.remeasureFrame = undefined;
                });
                requestAnimationFrame(() => {
                    core.gradum(this).show(true);
                    this.enableTransition(true);
                    this.observing = true;
                });
            }
            /**
             * @inheritDoc
             */
            setupUIElements() {
                super.setupUIElements();
                this._panelContainer = core.div({ classes: "gradum-drawer-panel-container" });
            }
            /**
             * @inheritDoc
             */
            setupUILayout() {
                //Reading `thumb`/`panel` below creates them on first access, and their setters call back into this
                //method. Let the outermost call do the work: it sees the finished elements either way.
                if (this.layingOutUI)
                    return;
                this.layingOutUI = true;
                try {
                    super.setupUILayout();
                    core.gradum(this).childHandler = this;
                    const panelChildren = core.gradum(this).childrenArray
                        .filter(el => el !== this.panelContainer && el !== this.thumb);
                    core.gradum(this).addChild([this.thumb, this.panelContainer]);
                    core.gradum(this.panel).addChild(panelChildren);
                    core.gradum(this.panelContainer).addChild(this.panel);
                    core.gradum(this.thumb).addChild(this.icon);
                    core.gradum(this).childHandler = this.panel;
                }
                finally {
                    this.layingOutUI = false;
                }
            }
            /**
             * @inheritDoc
             */
            setupUIListeners() {
                core.gradum(this.thumb).on(core.DefaultEventName.click, (e) => {
                    this.open = !this.open;
                    return core.Propagation.stopPropagation;
                }).on(core.GradumEventName.dragStart, (e) => {
                    this.dragging = true;
                    this.enableTransition(false);
                    return core.Propagation.stopPropagation;
                }).on(core.GradumEventName.drag, (e) => {
                    if (!this.dragging)
                        return;
                    this.translation += this.isVertical ? e.scaledDeltaPosition.y : e.scaledDeltaPosition.x;
                    return core.Propagation.stopPropagation;
                }).on(core.GradumEventName.dragEnd, (e) => {
                    if (!this.dragging)
                        return;
                    this.dragging = false;
                    const delta = e.positions.first.sub(e.origins.first);
                    switch (this.side) {
                        case core.Side.top:
                            if (this.open && delta.y > 100)
                                this.open = false;
                            else if (!this.open && delta.y < -100)
                                this.open = true;
                            break;
                        case core.Side.bottom:
                            if (this.open && delta.y < -100)
                                this.open = false;
                            else if (!this.open && delta.y > 100)
                                this.open = true;
                            break;
                        case core.Side.left:
                            if (this.open && delta.x > 100)
                                this.open = false;
                            else if (!this.open && delta.x < -100)
                                this.open = true;
                            break;
                        case core.Side.right:
                            if (this.open && delta.x < -100)
                                this.open = false;
                            else if (!this.open && delta.x > 100)
                                this.open = true;
                            break;
                    }
                    this.enableTransition(true);
                    this.refresh();
                    return true;
                });
            }
            /**
             * @function getOppositeSide
             * @description Get the side facing the given one — top against bottom, left against right.
             * @param {Side} [side=this.side] - The side to invert. Defaults to the drawer's own side.
             * @returns {Side} The opposite side.
             */
            getOppositeSide(side = this.side) {
                switch (side) {
                    case core.Side.top:
                        return core.Side.bottom;
                    case core.Side.bottom:
                        return core.Side.top;
                    case core.Side.left:
                        return core.Side.right;
                    case core.Side.right:
                        return core.Side.left;
                }
            }
            /**
             * @function getAdjacentSide
             * @description Get the side a quarter-turn from the given one, used to rotate the thumb's icon.
             * @param {Side} [side=this.side] - The side to rotate from. Defaults to the drawer's own side.
             * @returns {Side} The adjacent side.
             */
            getAdjacentSide(side = this.side) {
                switch (side) {
                    case core.Side.top:
                        return core.Side.right;
                    case core.Side.bottom:
                        return core.Side.left;
                    case core.Side.left:
                        return core.Side.top;
                    case core.Side.right:
                        return core.Side.bottom;
                }
            }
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
            refresh(instant = false) {
                if (this.icon instanceof GradumIconSwitch)
                    this.icon.switchReifect.apply(this.open ? this.getOppositeSide() : this.side);
                const translation = (this.open ? this.offset.open : this.offset.closed)
                    + (this.open ? this.measurePanel() : 0);
                this.translation = translation;
                if (instant)
                    this.applyTranslation(translation, true);
                this.bookRemeasure();
            }
            //Measures the open panel again on the next frame, once, however many refreshes asked for it.
            bookRemeasure() {
                if (this.remeasureFrame !== undefined || !this.open)
                    return;
                this.remeasureFrame = requestAnimationFrame(() => {
                    this.remeasureFrame = undefined;
                    if (!this.open || !this.isConnected)
                        return;
                    const translation = this.offset.open + this.measurePanel();
                    if (translation === this.translation)
                        return;
                    this.translation = translation;
                    this.applyTranslation(translation, true);
                });
            }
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
            applyTranslation(value, instant = false) {
                const size = this.isVertical ? "height" : "width";
                if (this.hideOverflow) {
                    core.gradum(this).setStyle("transform", "", instant);
                    core.gradum(this.panelContainer).setStyle(this.isVertical ? "width" : "height", "", instant)
                        .setStyle(size, value + "px", instant);
                }
                else {
                    core.gradum(this.panelContainer).setStyle("width", "", instant).setStyle("height", "", instant);
                    core.gradum(this).setStyle("transform", `translate${this.isVertical ? "Y" : "X"}(${-value}px)`, instant);
                }
            }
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
            measurePanel() {
                const axis = this.isVertical ? "offsetHeight" : "offsetWidth";
                if (!this.hideOverflow)
                    return this.panel[axis];
                core.gradum(this.panel).setStyle("position", "absolute", true);
                const size = this.panel[axis];
                core.gradum(this.panel).setStyle("position", "relative", true);
                return size;
            }
            /**
             * @function enableTransition
             * @protected
             * @description Turn the drawer's open/close animation on or off, to move it instantly while dragging.
             * @param {boolean} b - Whether the transition is enabled.
             */
            enableTransition(b) {
                this.transition.enabled = b;
                this.transition.apply();
            }
            /**
             * @function setupResizeObserver
             * @protected
             * @description Start following the panel's size while the drawer is open, so the drawer grows and
             * shrinks with its content. Resizes are ignored mid-drag, and while the drawer itself is moving, where
             * the size is already being driven deliberately; the drawer measures again once the move ends.
             */
            setupResizeObserver() {
                //Only the drawer's own moves count: transitions inside the panel bubble up here too, and one that is
                //cancelled never ends.
                let moving = 0;
                const own = (e) => e.target === this || e.target === this.panelContainer;
                const ended = (e) => {
                    if (!own(e))
                        return;
                    moving = Math.max(0, moving - 1);
                    if (moving === 0 && this.open && !this.dragging)
                        this.refresh();
                };
                core.gradum(this).on("transitionstart", (e) => { if (own(e))
                    moving++; })
                    .on("transitionend", ended)
                    .on("transitioncancel", ended);
                this.resizeObserver = new ResizeObserver(() => {
                    if (!this.observing || !this.open || this.dragging || moving > 0)
                        return;
                    this.refresh();
                });
            }
            constructor() {
                super(...arguments);
                __runInitializers(this, _transition_extraInitializers);
            }
        };
    })();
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
    function drawer(properties) {
        // if (!properties.tag) properties.tag = "gradum-drawer";
        return GradumDrawer.create(properties);
    }
    core.define(GradumDrawer);

    var css_248z$1 = ".gradum-dropdown{display:inline-block;position:relative}.gradum-dropdown>.gradum-popup{display:flex;flex-direction:column}.gradum-dropdown>gradum-select-entry{width:100%}";
    styleInject(css_248z$1);

    /**
     * @class GradumDropdown
     * @group Components
     * @category Menus
     *
     * @extends GradumElement
     * @description Dropdown class for creating Gradum button elements.
     */
    let GradumDropdown = (() => {
        let _classSuper = GradumSelectElement;
        let _instanceExtraInitializers = [];
        let _selectorClasses_decorators;
        let _selectorClasses_initializers = [];
        let _selectorClasses_extraInitializers = [];
        let _popupClasses_decorators;
        let _popupClasses_initializers = [];
        let _popupClasses_extraInitializers = [];
        let _set_selector_decorators;
        let _set_popup_decorators;
        return class GradumDropdown extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _selectorClasses_decorators = [core.auto({
                        callBefore: function () { core.gradum(this.selector).removeClass(this.selectorClasses); },
                        callAfter: function () { core.gradum(this.selector).addClass(this.selectorClasses); }
                    })];
                _popupClasses_decorators = [core.auto({
                        callBefore: function () { core.gradum(this.popup).removeClass(this.popupClasses); },
                        callAfter: function () { core.gradum(this.popup).addClass(this.popupClasses); }
                    })];
                _set_selector_decorators = [core.auto({
                        setIfUndefined: true,
                        preprocessValue: function (value) {
                            if (value instanceof HTMLElement)
                                return value;
                            const text = typeof value === "string" ? value : core.stringify(this.select.getValue(this.entries[0]));
                            //A button already built is relabelled rather than replaced — and handed back, since what this
                            //returns is what gets stored. Returning nothing here would store nothing.
                            if (this.selector instanceof GradumButton) {
                                this.selector.text = text;
                                return this.selector;
                            }
                            return GradumButton.create({ text, elementTag: this.selectorTag });
                        }
                    })];
                _set_popup_decorators = [core.auto({ defaultValueCallback: () => GradumPopup.create() })];
                __esDecorate(this, null, _set_selector_decorators, { kind: "setter", name: "selector", static: false, private: false, access: { has: obj => "selector" in obj, set: (obj, value) => { obj.selector = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_popup_decorators, { kind: "setter", name: "popup", static: false, private: false, access: { has: obj => "popup" in obj, set: (obj, value) => { obj.popup = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _selectorClasses_decorators, { kind: "field", name: "selectorClasses", static: false, private: false, access: { has: obj => "selectorClasses" in obj, get: obj => obj.selectorClasses, set: (obj, value) => { obj.selectorClasses = value; } }, metadata: _metadata }, _selectorClasses_initializers, _selectorClasses_extraInitializers);
                __esDecorate(null, null, _popupClasses_decorators, { kind: "field", name: "popupClasses", static: false, private: false, access: { has: obj => "popupClasses" in obj, get: obj => obj.popupClasses, set: (obj, value) => { obj.popupClasses = value; } }, metadata: _metadata }, _popupClasses_initializers, _popupClasses_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /**
             * @static
             * @description Default properties assigned to a new dropdown. Its selector is rendered as an `<h4>`.
             */
            static defaultProperties = {
                selectorTag: "h4",
            };
            /**
             * @readonly
             * @description The selection logic backing this dropdown. Clicking an entry closes the popup.
             */
            select = (__runInitializers(this, _instanceExtraInitializers), GradumSelect.create({
                onEntryClicked: () => this.openPopup(false)
            }));
            /**
             * @readonly
             * @description Whether the popup is shown, however it was shown or hidden: by the selector, by picking an
             * entry, by a press outside it, by the Escape key, or by code of your own.
             */
            get popupOpen() {
                return !!this.popup && core.gradum(this.popup).isShown;
            }
            /**
             * @description The tag used to build the selector element that shows the current selection.
             */
            selectorTag;
            selectorClasses = __runInitializers(this, _selectorClasses_initializers, void 0);
            popupClasses = (__runInitializers(this, _selectorClasses_extraInitializers), __runInitializers(this, _popupClasses_initializers, void 0));
            /**
             * @description The element that shows the current selection and opens the popup when clicked. Assign an
             * element to use your own; assign a string, or leave it unset, and the dropdown builds a
             * {@link GradumButton} carrying that text — or the selected value's — and keeps its text in step with
             * what is selected.
             */
            set selector(value) {
                if (!(value instanceof HTMLElement))
                    return;
                core.gradum(value)
                    .addClass(this.selectorClasses)
                    .on(core.DefaultEventName.click, (e) => {
                    this.openPopup(!this.popupOpen);
                    return core.Propagation.stopPropagation;
                });
                if (this.popup instanceof GradumPopup)
                    this.popup.anchor = value;
                core.gradum(this).addChild(value);
                if (value instanceof GradumButton)
                    this.select.onSelect = () => value.text = this.stringSelectedValue;
            }
            //Declared for the read type — `@auto` installs the accessor that actually answers, as it does for the
            //stub getters on GradumRichElement. Without one here, reads would be typed as the setter's input.
            get selector() { return; }
            /**
             * @description The popup the entries sit in, shown when the selector is clicked. One is built on first
             * use if none is given; supplying your own replaces it, and the one it replaces is destroyed.
             */
            set popup(value) {
                const previous = this.installedPopup;
                this.installedPopup = value;
                if (value instanceof GradumPopup)
                    value.anchor = this.selector;
                //Hidden until the selector opens it, as a popup starts out.
                else if (value)
                    core.gradum(value).show(false);
                core.gradum(value).addClass(this.popupClasses);
                //Before the old one is destroyed, so the entries are carried across rather than taken down with it.
                this.select.parent = value;
                //A popup is parked in the shared popup container rather than kept inside the dropdown, so replacing
                //the reference is not enough to be rid of it — nothing would be left pointing at it. The one being
                //replaced is usually the default, built on the first read of `popup`: assigning a `selector` reads
                //it to anchor against, which happens before a supplied popup is applied.
                if (previous && previous !== value)
                    core.gradum(previous).destroy();
            }
            /**
             * @private
             * @description The popup currently installed, so the next one can tell what it is replacing.
             */
            installedPopup = __runInitializers(this, _popupClasses_extraInitializers);
            //A press outside the popup closes it through the popup's own dismissal, which also lets a popup opened from
            //inside it stay open, and closes them one at a time.
            initialize() {
                super.initialize();
                this.selector;
            }
            openPopup(b) {
                if (this.popupOpen != b)
                    showPopupFrom(this.popup, this.selector, b);
            }
            /**
             * @description Take the dropdown off the page, and its popup with it. The popup is parked in the shared
             * popup container rather than kept inside the dropdown, so it is not carried off by the dropdown being
             * removed — it has to be removed itself.
             */
            remove() {
                showPopupFrom(this.popup, this.selector, false);
                core.gradum(this.popup).remove();
                super.remove();
            }
            /**
             * @function destroy
             * @description Get rid of the dropdown and its popup, listeners included. What
             * {@link GradumSelector.destroy} calls when a subtree holding a dropdown is destroyed.
             */
            destroy() {
                showPopupFrom(this.popup, this.selector, false);
                core.gradum(this.popup).destroy();
                return this;
            }
        };
    })();
    core.define(GradumDropdown);

    /**
     * @group Components
     * @category Basics
     */
    let GradumIconToggle = (() => {
        let _classSuper = GradumIcon;
        let _instanceExtraInitializers = [];
        let _set_toggled_decorators;
        let _set_toggleOnClick_decorators;
        return class GradumIconToggle extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _set_toggled_decorators = [core.auto({ initialValue: false })];
                _set_toggleOnClick_decorators = [core.auto({ initialValue: false })];
                __esDecorate(this, null, _set_toggled_decorators, { kind: "setter", name: "toggled", static: false, private: false, access: { has: obj => "toggled" in obj, set: (obj, value) => { obj.toggled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_toggleOnClick_decorators, { kind: "setter", name: "toggleOnClick", static: false, private: false, access: { has: obj => "toggleOnClick" in obj, set: (obj, value) => { obj.toggleOnClick = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /**
             * @description Whether a click that toggles this icon stops propagating, keeping ancestors from also
             * reacting to it.
             */
            stopPropagationOnClick = (__runInitializers(this, _instanceExtraInitializers), true);
            /**
             * @description Called with the new state whenever the icon is toggled.
             */
            onToggle;
            clickListener = () => {
                this.toggle();
                return this.stopPropagationOnClick;
            };
            /**
             * @description Whether the icon is currently toggled on. Assigning fires
             * {@link GradumIconToggle.onToggle}.
             */
            set toggled(value) {
                if (this.onToggle)
                    this.onToggle(value, this);
            }
            /**
             * @description Whether clicking the icon toggles it. Assigning attaches or removes the click listener.
             */
            set toggleOnClick(value) {
                if (value)
                    core.gradum(this).on(core.DefaultEventName.click, this.clickListener);
                else
                    core.gradum(this).removeListener(core.DefaultEventName.click, this.clickListener);
            }
            /**
             * @function toggle
             * @description Flip the icon's state, firing {@link GradumIconToggle.onToggle}.
             */
            toggle() {
                this.toggled = !this.toggled;
            }
        };
    })();
    core.define(GradumIconToggle);

    /**
     * @internal
     * @class GradumInputInputInteractor
     * @description The interactor {@link GradumInput} attaches to itself to keep its value and size in step
     * with what the user types. It also holds back updates during IME composition, so mid-composition text
     * is not read as a committed value.
     */
    let GradumInputInputInteractor = (() => {
        let _classSuper = core.GradumInteractor;
        let _instanceExtraInitializers = [];
        let _focusIn_decorators;
        let _focusOut_decorators;
        let _compositionStart_decorators;
        let _compositionEnd_decorators;
        let _input_decorators;
        return class GradumInputInputInteractor extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _focusIn_decorators = [core.listener()];
                _focusOut_decorators = [core.listener()];
                _compositionStart_decorators = [core.listener({ options: { capture: true } })];
                _compositionEnd_decorators = [core.listener({ options: { capture: true } })];
                _input_decorators = [core.listener({ options: { capture: true } })];
                __esDecorate(this, null, _focusIn_decorators, { kind: "method", name: "focusIn", static: false, private: false, access: { has: obj => "focusIn" in obj, get: obj => obj.focusIn }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _focusOut_decorators, { kind: "method", name: "focusOut", static: false, private: false, access: { has: obj => "focusOut" in obj, get: obj => obj.focusOut }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _compositionStart_decorators, { kind: "method", name: "compositionStart", static: false, private: false, access: { has: obj => "compositionStart" in obj, get: obj => obj.compositionStart }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _compositionEnd_decorators, { kind: "method", name: "compositionEnd", static: false, private: false, access: { has: obj => "compositionEnd" in obj, get: obj => obj.compositionEnd }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _input_decorators, { kind: "method", name: "input", static: false, private: false, access: { has: obj => "input" in obj, get: obj => obj.input }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /**
             * @description The key this interactor is registered under on its input.
             */
            keyName = (__runInitializers(this, _instanceExtraInitializers), "__input__interactor__");
            _composing = false;
            _resizeQueued = false;
            /**
             * @readonly
             * @description The element the listeners are bound to — the input's inner `<input>` or `<textarea>`
             * rather than the component itself.
             */
            get target() {
                return this.element?.element;
            }
            /**
             * @inheritDoc
             */
            setupChangedCallbacks() {
                super.setupChangedCallbacks();
                this.emitter.add("valueSet", () => this.handleInput());
            }
            focusIn(e) {
                if (this.element.locked) {
                    this.target.blur();
                    return core.Propagation.propagate;
                }
                if (this.element.selectTextOnFocus)
                    requestAnimationFrame(() => {
                        try {
                            this.target.select?.();
                        }
                        catch { }
                    });
                this.element.onFocus.fire();
            }
            focusOut(e) {
                this.element.rawValue = this.element.element?.value ?? "";
                this.element.onBlur.fire();
            }
            compositionStart(e) {
                this._composing = true;
            }
            compositionEnd(e) {
                this._composing = false;
                this.handleInput();
                this.emitter.fire("processValue");
            }
            input(e) {
                this.handleInput();
                this.emitter.fire("processValue");
            }
            handleInput() {
                if (this._composing)
                    return;
                if (this.element.dynamicVerticalResize && this.target instanceof HTMLTextAreaElement) {
                    if (!this._resizeQueued) {
                        this._resizeQueued = true;
                        queueMicrotask(() => {
                            this._resizeQueued = false;
                            core.gradum(this.target)
                                .setStyle("height", "auto", true)
                                .setStyle("height", this.target.scrollHeight + "px", true);
                        });
                    }
                }
            }
        };
    })();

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
    let GradumLabelElement = (() => {
        let _classSuper = GradumRichElement;
        let _instanceExtraInitializers = [];
        let _defaultId_decorators;
        let _defaultId_initializers = [];
        let _defaultId_extraInitializers = [];
        let _labelElement_decorators;
        let _labelElement_initializers = [];
        let _labelElement_extraInitializers = [];
        let _get_element_decorators;
        let _updateId_decorators;
        return class GradumLabelElement extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _defaultId_decorators = [core.signal];
                _labelElement_decorators = [core.signal];
                _get_element_decorators = [core.signal];
                _updateId_decorators = [core.effect];
                __esDecorate(this, null, _get_element_decorators, { kind: "getter", name: "element", static: false, private: false, access: { has: obj => "element" in obj, get: obj => obj.element }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _updateId_decorators, { kind: "method", name: "updateId", static: false, private: false, access: { has: obj => "updateId" in obj, get: obj => obj.updateId }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _defaultId_decorators, { kind: "field", name: "defaultId", static: false, private: false, access: { has: obj => "defaultId" in obj, get: obj => obj.defaultId, set: (obj, value) => { obj.defaultId = value; } }, metadata: _metadata }, _defaultId_initializers, _defaultId_extraInitializers);
                __esDecorate(null, null, _labelElement_decorators, { kind: "field", name: "labelElement", static: false, private: false, access: { has: obj => "labelElement" in obj, get: obj => obj.labelElement, set: (obj, value) => { obj.labelElement = value; } }, metadata: _metadata }, _labelElement_initializers, _labelElement_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            defaultId = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _defaultId_initializers, "gradum-id-" + core.randomId()));
            labelElement = (__runInitializers(this, _defaultId_extraInitializers), __runInitializers(this, _labelElement_initializers, void 0));
            /**
             * @description The wrapper holding everything except the label, with the class `gradum-label-element-content`.
             * It becomes the element's child handler, so children added later land inside it rather than beside the label.
             */
            content = __runInitializers(this, _labelElement_extraInitializers);
            /**
             * @description The label's text. Assigning a non-empty string creates the `<label>`, with the class
             * `gradum-label-element-label`, and places it before the content; assigning an empty value removes it. The label is linked to the inner element's `id`, so
             * clicking it focuses that element.
             */
            set label(value) {
                if (!value || value.length === 0) {
                    if (this.labelElement)
                        this.labelElement.remove();
                    return;
                }
                if (!this.labelElement) {
                    this.labelElement = core.element({ tag: "label", classes: "gradum-label-element-label" });
                    core.gradum(this).childHandler = this;
                    core.gradum(this).addChild(this.labelElement, 0);
                    if (this.content)
                        core.gradum(this).childHandler = this.content;
                }
                this.labelElement.textContent = value;
            }
            get label() {
                return this.labelElement?.textContent;
            }
            get element() {
                return super.element;
            }
            set element(value) {
                super.element = value;
                if (this.element) {
                    if (!this.element.id)
                        this.element.id = this.defaultId;
                    else if (this.labelElement)
                        this.labelElement.htmlFor = this.element.id;
                }
            }
            /**
             * @inheritDoc
             */
            setupUIElements() {
                super.setupUIElements();
                this.content = core.div({ classes: "gradum-label-element-content" });
            }
            /**
             * @inheritDoc
             */
            setupUILayout() {
                super.setupUILayout();
                core.gradum(this.content).addChild(core.gradum(this).childrenArray);
                core.gradum(this).addChild([this.labelElement, this.content]);
                core.gradum(this).childHandler = this.content;
            }
            updateId() {
                if (this.element && !this.element.id)
                    this.element.id = this.defaultId;
                if (this.labelElement)
                    this.labelElement.htmlFor = this.element?.id ?? this.defaultId;
            }
        };
    })();
    core.define(GradumLabelElement);

    var css_248z = ".gradum-input-plain,.gradum-input-plain input,.gradum-input-plain textarea{background:transparent;border:none;border-radius:0;box-shadow:none;color:inherit;font:inherit;letter-spacing:inherit;margin:0;padding:0;text-align:inherit;text-transform:inherit}.gradum-input-plain input:focus,.gradum-input-plain textarea:focus{outline:none}.gradum-input-fit input,.gradum-input-fit textarea{field-sizing:content;min-width:0}.gradum-input-fit,.gradum-input-fit>*{max-width:100%;min-width:0;width:-moz-fit-content;width:fit-content}";
    styleInject(css_248z);

    /**
     * @group Components
     * @category Basics
     */
    let GradumInput = (() => {
        let _classSuper = GradumLabelElement;
        let _instanceExtraInitializers = [];
        let _locked_decorators;
        let _locked_initializers = [];
        let _locked_extraInitializers = [];
        let _selectTextOnFocus_decorators;
        let _selectTextOnFocus_initializers = [];
        let _selectTextOnFocus_extraInitializers = [];
        let _dynamicVerticalResize_decorators;
        let _dynamicVerticalResize_initializers = [];
        let _dynamicVerticalResize_extraInitializers = [];
        let _fitContent_decorators;
        let _fitContent_initializers = [];
        let _fitContent_extraInitializers = [];
        let _plain_decorators;
        let _plain_initializers = [];
        let _plain_extraInitializers = [];
        let _get_element_decorators;
        let _type_decorators;
        let _type_initializers = [];
        let _type_extraInitializers = [];
        let _placeholder_decorators;
        let _placeholder_initializers = [];
        let _placeholder_extraInitializers = [];
        let _name_decorators;
        let _name_initializers = [];
        let _name_extraInitializers = [];
        let _pattern_decorators;
        let _pattern_initializers = [];
        let _pattern_extraInitializers = [];
        let _size_decorators;
        let _size_initializers = [];
        let _size_extraInitializers = [];
        let _autocomplete_decorators;
        let _autocomplete_initializers = [];
        let _autocomplete_extraInitializers = [];
        let _inputMode_decorators;
        let _inputMode_initializers = [];
        let _inputMode_extraInitializers = [];
        let _minLength_decorators;
        let _minLength_initializers = [];
        let _minLength_extraInitializers = [];
        let _maxLength_decorators;
        let _maxLength_initializers = [];
        let _maxLength_extraInitializers = [];
        let _readOnly_decorators;
        let _readOnly_initializers = [];
        let _readOnly_extraInitializers = [];
        let _disabled_decorators;
        let _disabled_initializers = [];
        let _disabled_extraInitializers = [];
        let _required_decorators;
        let _required_initializers = [];
        let _required_extraInitializers = [];
        let _spellcheck_decorators;
        let _spellcheck_initializers = [];
        let _spellcheck_extraInitializers = [];
        let _rows_decorators;
        let _rows_initializers = [];
        let _rows_extraInitializers = [];
        let _cols_decorators;
        let _cols_initializers = [];
        let _cols_extraInitializers = [];
        let _applyFitContent_decorators;
        let _applyPlain_decorators;
        let _get_value_decorators;
        let _get_rawValue_decorators;
        return class GradumInput extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _locked_decorators = [core.signal];
                _selectTextOnFocus_decorators = [core.signal];
                _dynamicVerticalResize_decorators = [core.signal];
                _fitContent_decorators = [core.signal];
                _plain_decorators = [core.signal];
                _get_element_decorators = [core.signal];
                _type_decorators = [core.expose("element")];
                _placeholder_decorators = [core.expose("element")];
                _name_decorators = [core.expose("element")];
                _pattern_decorators = [core.expose("element")];
                _size_decorators = [core.expose("element")];
                _autocomplete_decorators = [core.expose("element")];
                _inputMode_decorators = [core.expose("element")];
                _minLength_decorators = [core.expose("element")];
                _maxLength_decorators = [core.expose("element")];
                _readOnly_decorators = [core.expose("element")];
                _disabled_decorators = [core.expose("element")];
                _required_decorators = [core.expose("element")];
                _spellcheck_decorators = [core.expose("element")];
                _rows_decorators = [core.expose("element")];
                _cols_decorators = [core.expose("element")];
                _applyFitContent_decorators = [core.effect];
                _applyPlain_decorators = [core.effect];
                _get_value_decorators = [core.signal];
                _get_rawValue_decorators = [core.signal];
                __esDecorate(this, null, _get_element_decorators, { kind: "getter", name: "element", static: false, private: false, access: { has: obj => "element" in obj, get: obj => obj.element }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _type_decorators, { kind: "accessor", name: "type", static: false, private: false, access: { has: obj => "type" in obj, get: obj => obj.type, set: (obj, value) => { obj.type = value; } }, metadata: _metadata }, _type_initializers, _type_extraInitializers);
                __esDecorate(this, null, _placeholder_decorators, { kind: "accessor", name: "placeholder", static: false, private: false, access: { has: obj => "placeholder" in obj, get: obj => obj.placeholder, set: (obj, value) => { obj.placeholder = value; } }, metadata: _metadata }, _placeholder_initializers, _placeholder_extraInitializers);
                __esDecorate(this, null, _name_decorators, { kind: "accessor", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
                __esDecorate(this, null, _pattern_decorators, { kind: "accessor", name: "pattern", static: false, private: false, access: { has: obj => "pattern" in obj, get: obj => obj.pattern, set: (obj, value) => { obj.pattern = value; } }, metadata: _metadata }, _pattern_initializers, _pattern_extraInitializers);
                __esDecorate(this, null, _size_decorators, { kind: "accessor", name: "size", static: false, private: false, access: { has: obj => "size" in obj, get: obj => obj.size, set: (obj, value) => { obj.size = value; } }, metadata: _metadata }, _size_initializers, _size_extraInitializers);
                __esDecorate(this, null, _autocomplete_decorators, { kind: "accessor", name: "autocomplete", static: false, private: false, access: { has: obj => "autocomplete" in obj, get: obj => obj.autocomplete, set: (obj, value) => { obj.autocomplete = value; } }, metadata: _metadata }, _autocomplete_initializers, _autocomplete_extraInitializers);
                __esDecorate(this, null, _inputMode_decorators, { kind: "accessor", name: "inputMode", static: false, private: false, access: { has: obj => "inputMode" in obj, get: obj => obj.inputMode, set: (obj, value) => { obj.inputMode = value; } }, metadata: _metadata }, _inputMode_initializers, _inputMode_extraInitializers);
                __esDecorate(this, null, _minLength_decorators, { kind: "accessor", name: "minLength", static: false, private: false, access: { has: obj => "minLength" in obj, get: obj => obj.minLength, set: (obj, value) => { obj.minLength = value; } }, metadata: _metadata }, _minLength_initializers, _minLength_extraInitializers);
                __esDecorate(this, null, _maxLength_decorators, { kind: "accessor", name: "maxLength", static: false, private: false, access: { has: obj => "maxLength" in obj, get: obj => obj.maxLength, set: (obj, value) => { obj.maxLength = value; } }, metadata: _metadata }, _maxLength_initializers, _maxLength_extraInitializers);
                __esDecorate(this, null, _readOnly_decorators, { kind: "accessor", name: "readOnly", static: false, private: false, access: { has: obj => "readOnly" in obj, get: obj => obj.readOnly, set: (obj, value) => { obj.readOnly = value; } }, metadata: _metadata }, _readOnly_initializers, _readOnly_extraInitializers);
                __esDecorate(this, null, _disabled_decorators, { kind: "accessor", name: "disabled", static: false, private: false, access: { has: obj => "disabled" in obj, get: obj => obj.disabled, set: (obj, value) => { obj.disabled = value; } }, metadata: _metadata }, _disabled_initializers, _disabled_extraInitializers);
                __esDecorate(this, null, _required_decorators, { kind: "accessor", name: "required", static: false, private: false, access: { has: obj => "required" in obj, get: obj => obj.required, set: (obj, value) => { obj.required = value; } }, metadata: _metadata }, _required_initializers, _required_extraInitializers);
                __esDecorate(this, null, _spellcheck_decorators, { kind: "accessor", name: "spellcheck", static: false, private: false, access: { has: obj => "spellcheck" in obj, get: obj => obj.spellcheck, set: (obj, value) => { obj.spellcheck = value; } }, metadata: _metadata }, _spellcheck_initializers, _spellcheck_extraInitializers);
                __esDecorate(this, null, _rows_decorators, { kind: "accessor", name: "rows", static: false, private: false, access: { has: obj => "rows" in obj, get: obj => obj.rows, set: (obj, value) => { obj.rows = value; } }, metadata: _metadata }, _rows_initializers, _rows_extraInitializers);
                __esDecorate(this, null, _cols_decorators, { kind: "accessor", name: "cols", static: false, private: false, access: { has: obj => "cols" in obj, get: obj => obj.cols, set: (obj, value) => { obj.cols = value; } }, metadata: _metadata }, _cols_initializers, _cols_extraInitializers);
                __esDecorate(this, null, _applyFitContent_decorators, { kind: "method", name: "applyFitContent", static: false, private: false, access: { has: obj => "applyFitContent" in obj, get: obj => obj.applyFitContent }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _applyPlain_decorators, { kind: "method", name: "applyPlain", static: false, private: false, access: { has: obj => "applyPlain" in obj, get: obj => obj.applyPlain }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _get_value_decorators, { kind: "getter", name: "value", static: false, private: false, access: { has: obj => "value" in obj, get: obj => obj.value }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _get_rawValue_decorators, { kind: "getter", name: "rawValue", static: false, private: false, access: { has: obj => "rawValue" in obj, get: obj => obj.rawValue }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _locked_decorators, { kind: "field", name: "locked", static: false, private: false, access: { has: obj => "locked" in obj, get: obj => obj.locked, set: (obj, value) => { obj.locked = value; } }, metadata: _metadata }, _locked_initializers, _locked_extraInitializers);
                __esDecorate(null, null, _selectTextOnFocus_decorators, { kind: "field", name: "selectTextOnFocus", static: false, private: false, access: { has: obj => "selectTextOnFocus" in obj, get: obj => obj.selectTextOnFocus, set: (obj, value) => { obj.selectTextOnFocus = value; } }, metadata: _metadata }, _selectTextOnFocus_initializers, _selectTextOnFocus_extraInitializers);
                __esDecorate(null, null, _dynamicVerticalResize_decorators, { kind: "field", name: "dynamicVerticalResize", static: false, private: false, access: { has: obj => "dynamicVerticalResize" in obj, get: obj => obj.dynamicVerticalResize, set: (obj, value) => { obj.dynamicVerticalResize = value; } }, metadata: _metadata }, _dynamicVerticalResize_initializers, _dynamicVerticalResize_extraInitializers);
                __esDecorate(null, null, _fitContent_decorators, { kind: "field", name: "fitContent", static: false, private: false, access: { has: obj => "fitContent" in obj, get: obj => obj.fitContent, set: (obj, value) => { obj.fitContent = value; } }, metadata: _metadata }, _fitContent_initializers, _fitContent_extraInitializers);
                __esDecorate(null, null, _plain_decorators, { kind: "field", name: "plain", static: false, private: false, access: { has: obj => "plain" in obj, get: obj => obj.plain, set: (obj, value) => { obj.plain = value; } }, metadata: _metadata }, _plain_initializers, _plain_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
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
            static create(properties) {
                return super.create.call(this, properties);
            }
            /**
             * @static
             * @description Default properties assigned to a new input: an `<input>` element, wired to the
             * interactor that keeps its value and size in step with what the user types.
             */
            static defaultProperties = {
                inputTag: "input",
                interactors: GradumInputInputInteractor
            };
            /**
             * @function customCreate
             * @static
             * @protected
             * @description Build an input, deferring the initial `value` until the underlying element exists so it
             * is not lost during construction.
             * @param {GradumInputProperties} properties - The input's configuration.
             * @returns {object} The created input.
             */
            static customCreate(properties) {
                const elementTag = properties.inputTag ?? "input";
                const value = properties.value;
                //The field's own attributes go to the field as it is built: set on the input, they would come before it.
                const field = core.gradum(properties, true).extract([...GradumInput.fieldProperties]);
                for (const key of Object.keys(field))
                    if (field[key] === undefined)
                        delete field[key];
                const given = properties.input;
                const element = given instanceof Element ? Object.assign(given, field) : { ...field, ...(given ?? {}) };
                const input = super.customCreate({ ...properties, elementTag, element,
                    value: undefined, input: undefined, inputTag: undefined });
                if (value !== undefined && value !== null)
                    input.value = value;
                return input;
            }
            /**
             * @description Whether the input rejects focus, so clicking it does nothing.
             */
            locked = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _locked_initializers, false));
            /**
             * @description Whether the input's whole text is selected when it gains focus.
             */
            selectTextOnFocus = (__runInitializers(this, _locked_extraInitializers), __runInitializers(this, _selectTextOnFocus_initializers, false));
            /**
             * @description Whether the input grows and shrinks vertically to fit its content, for `<textarea>`
             * elements that should not scroll.
             */
            dynamicVerticalResize = (__runInitializers(this, _selectTextOnFocus_extraInitializers), __runInitializers(this, _dynamicVerticalResize_initializers, false));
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
            fitContent = (__runInitializers(this, _dynamicVerticalResize_extraInitializers), __runInitializers(this, _fitContent_initializers, false));
            /**
             * @description Whether the input is drawn as plain text: no box, no border, no outline, and colour,
             * font and alignment taken from whatever it sits in. For a field that stands in for a line of text —
             * a title edited in place — rather than one in a form.
             */
            plain = (__runInitializers(this, _fitContent_extraInitializers), __runInitializers(this, _plain_initializers, false));
            /**
             * @private
             * @static
             * @description The offscreen element every input measures its text in. Shared: it carries the font of
             * whichever input is asking at the time, and only for as long as the measurement takes.
             */
            static measurer;
            /**
             * @readonly
             * @static
             * @description Whether the browser sizes a field to its content by itself.
             */
            static get supportsFieldSizing() {
                return typeof CSS !== "undefined" && CSS.supports?.("field-sizing", "content");
            }
            /**
             * @description A pattern the value must match while typing. Input that fails it is sanitized if
             * possible, and otherwise reverted to the last value that passed.
             */
            inputRegexCheck = __runInitializers(this, _plain_extraInitializers);
            /**
             * @description A pattern the value must match once editing ends. Stricter than
             * {@link GradumInput.inputRegexCheck}, so partial input is allowed mid-typing but not left behind.
             */
            blurRegexCheck;
            lastValidForInput = "";
            lastValidForBlur = "";
            /**
             * @private
             * @description The last value assigned through {@link GradumInput.value}, kept for its type rather than
             * its contents: it is what tells a read which type to parse the element's text back into. Nothing else
             * holds it — the element stores text, and the string form written to it cannot be turned back into a
             * `Point` or a `Color` without knowing that is what it was.
             */
            typedValue;
            /**
             * @readonly
             * @description Fired when the input gains focus.
             */
            onFocus = new core.Delegate();
            /**
             * @readonly
             * @description Fired when the input loses focus.
             */
            onBlur = new core.Delegate();
            /**
             * @readonly
             * @description Fired on every accepted change to the input's value.
             */
            onInput = new core.Delegate();
            /**
             * @description The underlying `<input>` or `<textarea>` element. An alias of `element`, kept for
             * readability where the distinction matters.
             */
            get input() {
                return this.element;
            }
            set input(value) {
                this.element = value;
            }
            get element() {
                return super.element;
            }
            set element(value) {
                if (!(value instanceof Node) && typeof value === "object") {
                    if (!value.name)
                        value.name = core.randomId();
                    if (this.elementTag === "input" && !value.type)
                        value.type = "text";
                }
                super.element = value;
            }
            /**
             * @static
             * @description The attributes of the inner field that the input carries as its own fields, such as
             * `placeholder` or `maxLength`. Given to {@link create}, in a subclass's `defaultProperties` too, they are
             * passed on to the field as it is built, and read and written on it afterwards.
             */
            static fieldProperties = ["type", "placeholder", "name", "pattern", "size", "autocomplete", "inputMode", "minLength", "maxLength", "readOnly", "disabled", "required", "spellcheck", "rows", "cols"];
            #type_accessor_storage = __runInitializers(this, _type_initializers, void 0);
            get type() { return this.#type_accessor_storage; }
            set type(value) { this.#type_accessor_storage = value; }
            #placeholder_accessor_storage = (__runInitializers(this, _type_extraInitializers), __runInitializers(this, _placeholder_initializers, void 0));
            get placeholder() { return this.#placeholder_accessor_storage; }
            set placeholder(value) { this.#placeholder_accessor_storage = value; }
            #name_accessor_storage = (__runInitializers(this, _placeholder_extraInitializers), __runInitializers(this, _name_initializers, void 0));
            get name() { return this.#name_accessor_storage; }
            set name(value) { this.#name_accessor_storage = value; }
            #pattern_accessor_storage = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _pattern_initializers, void 0));
            get pattern() { return this.#pattern_accessor_storage; }
            set pattern(value) { this.#pattern_accessor_storage = value; }
            #size_accessor_storage = (__runInitializers(this, _pattern_extraInitializers), __runInitializers(this, _size_initializers, void 0));
            get size() { return this.#size_accessor_storage; }
            set size(value) { this.#size_accessor_storage = value; }
            #autocomplete_accessor_storage = (__runInitializers(this, _size_extraInitializers), __runInitializers(this, _autocomplete_initializers, void 0));
            get autocomplete() { return this.#autocomplete_accessor_storage; }
            set autocomplete(value) { this.#autocomplete_accessor_storage = value; }
            #inputMode_accessor_storage = (__runInitializers(this, _autocomplete_extraInitializers), __runInitializers(this, _inputMode_initializers, void 0));
            get inputMode() { return this.#inputMode_accessor_storage; }
            set inputMode(value) { this.#inputMode_accessor_storage = value; }
            #minLength_accessor_storage = (__runInitializers(this, _inputMode_extraInitializers), __runInitializers(this, _minLength_initializers, void 0));
            get minLength() { return this.#minLength_accessor_storage; }
            set minLength(value) { this.#minLength_accessor_storage = value; }
            #maxLength_accessor_storage = (__runInitializers(this, _minLength_extraInitializers), __runInitializers(this, _maxLength_initializers, void 0));
            get maxLength() { return this.#maxLength_accessor_storage; }
            set maxLength(value) { this.#maxLength_accessor_storage = value; }
            #readOnly_accessor_storage = (__runInitializers(this, _maxLength_extraInitializers), __runInitializers(this, _readOnly_initializers, void 0));
            get readOnly() { return this.#readOnly_accessor_storage; }
            set readOnly(value) { this.#readOnly_accessor_storage = value; }
            #disabled_accessor_storage = (__runInitializers(this, _readOnly_extraInitializers), __runInitializers(this, _disabled_initializers, void 0));
            get disabled() { return this.#disabled_accessor_storage; }
            set disabled(value) { this.#disabled_accessor_storage = value; }
            #required_accessor_storage = (__runInitializers(this, _disabled_extraInitializers), __runInitializers(this, _required_initializers, void 0));
            get required() { return this.#required_accessor_storage; }
            set required(value) { this.#required_accessor_storage = value; }
            #spellcheck_accessor_storage = (__runInitializers(this, _required_extraInitializers), __runInitializers(this, _spellcheck_initializers, void 0));
            get spellcheck() { return this.#spellcheck_accessor_storage; }
            set spellcheck(value) { this.#spellcheck_accessor_storage = value; }
            #rows_accessor_storage = (__runInitializers(this, _spellcheck_extraInitializers), __runInitializers(this, _rows_initializers, void 0));
            get rows() { return this.#rows_accessor_storage; }
            set rows(value) { this.#rows_accessor_storage = value; }
            #cols_accessor_storage = (__runInitializers(this, _rows_extraInitializers), __runInitializers(this, _cols_initializers, void 0));
            get cols() { return this.#cols_accessor_storage; }
            set cols(value) { this.#cols_accessor_storage = value; }
            /**
             * @inheritDoc
             */
            setupChangedCallbacks() {
                super.setupChangedCallbacks();
                this.emitter?.add("processValue", () => this.processInputValue());
            }
            /**
             * @description Keep the field as wide as its value while {@link GradumInput.fitContent} is on. Reads
             * the value, so it follows what is typed: every accepted change marks it dirty.
             * @protected
             */
            applyFitContent() {
                const fit = this.fitContent;
                const value = this.rawValue;
                const element = this.element;
                if (!(element instanceof HTMLInputElement) && !(element instanceof HTMLTextAreaElement))
                    return;
                core.gradum(this).toggleClass("gradum-input-fit", fit);
                //The browser's own sizing is applied by the class, and nothing needs writing.
                if (!fit || GradumInput.supportsFieldSizing) {
                    core.gradum(element).setStyle("width", "", true);
                    return;
                }
                core.gradum(element).setStyle("width", `${this.measureValueWidth(value)}px`, true);
            }
            /**
             * @description Dress the field down to plain text while {@link GradumInput.plain} is on.
             * @protected
             */
            applyPlain() {
                core.gradum(this).toggleClass("gradum-input-plain", this.plain);
            }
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
            measureValueWidth(text) {
                const element = this.element;
                const style = getComputedStyle(element);
                const measurer = GradumInput.measurer ??= document.createElement("div");
                measurer.style.cssText = "position:absolute; top:-9999px; left:-9999px; visibility:hidden; white-space:pre";
                //Re-attached rather than attached once: it is shared and lives as long as the page, so anything
                //that replaces the body would otherwise leave it orphaned and every measurement at zero.
                if (!measurer.isConnected)
                    document.body.appendChild(measurer);
                for (const property of ["fontStyle", "fontVariant", "fontWeight", "fontStretch", "fontSize",
                    "fontFamily", "letterSpacing", "wordSpacing", "textTransform"]) {
                    measurer.style[property] = style[property];
                }
                measurer.textContent = text || element.placeholder || "";
                const around = ["paddingLeft", "paddingRight", "borderLeftWidth", "borderRightWidth"]
                    .reduce((total, property) => total + (parseFloat(style[property]) || 0), 0);
                //One pixel over, so the caret at the end of the text has somewhere to sit rather than being clipped.
                return measurer.offsetWidth + around + 1;
            }
            /**
             * @inheritDoc
             */
            setupUIListeners() {
                super.setupUIListeners();
                core.gradum(this).on(core.DefaultEventName.click, () => {
                    if (!this.locked)
                        this.element?.focus();
                    return core.Propagation.propagate;
                });
            }
            /**
             * @description The input's value, parsed from its text. Text that reads as a whole number is returned
             * as one, text left over from a value that exposes `fromString` is parsed back into that value's type,
             * and anything else is tried as JSON before being handed back as the string it is. Assigning writes
             * the value's string form to the element and remembers the type it came in as.
             *
             * *Note: a number wins over `fromString`, so an input holding a `Point` whose text reads `"5"` gives
             * back `5` rather than a point.*
             */
            get value() {
                const value = this.rawValue;
                if (!value)
                    return undefined;
                //Whole-number-or-nothing, rather than `parseFloat`, which reads "3 clips" as 3 and would turn any
                //description starting with a digit into a number.
                const trimmed = value.trim();
                if (trimmed) {
                    const num = Number(trimmed);
                    if (!Number.isNaN(num))
                        return num;
                }
                //The last value assigned, for its type: `this.value` here would be this getter calling itself.
                const current = this.typedValue;
                if (current && typeof current === "object" && "fromString" in current
                    && typeof current.fromString === "function")
                    return current.fromString(value);
                try {
                    return JSON.parse(value);
                }
                catch { }
                return value;
            }
            set value(value) {
                this.typedValue = value;
                this.rawValue = value.toString();
            }
            /**
             * @description The input's text exactly as it appears in the element, with no parsing. Assigning
             * checks it against {@link GradumInput.blurRegexCheck} and reverts to the last valid text if it fails.
             */
            get rawValue() {
                return this.element?.value ?? "";
            }
            set rawValue(value) {
                if (!(this.element instanceof HTMLInputElement) && !(this.element instanceof HTMLTextAreaElement))
                    return;
                let strValue = value.toString();
                if (this.blurRegexCheck) {
                    const re = new RegExp(this.blurRegexCheck);
                    if (!re.test(strValue))
                        strValue = this.lastValidForBlur;
                }
                this.element.value = strValue;
                //Asked of the emitter only if there is one. An input built on its own — no model, no view — has
                //none, and assigning to it is still the ordinary way to fill it in.
                this.emitter?.fire("valueSet");
            }
            /**
             * @function setValueSilently
             * @description Write a value into the element without running the regex checks or announcing the
             * change. Use it to sync the input from an external source without echoing an update back out.
             * @param {ValueType} value - The value to write.
             */
            setValueSilently(value) {
                if (!(this.element instanceof HTMLInputElement) && !(this.element instanceof HTMLTextAreaElement))
                    return;
                //Remembered here too, or the type a read parses back into would be the one before this write.
                this.typedValue = value;
                this.element.value = typeof value?.toString === "function" ? value.toString() : String(value);
            }
            /**
             * @function processInputValue
             * @protected
             * @description Validate the element's current text against the configured patterns, sanitizing or
             * reverting it as needed, and record it as the last known-good value.
             * @param {string} [value=this.element.value] - The text to validate. Defaults to the element's.
             */
            processInputValue(value = this.element.value) {
                if (this.inputRegexCheck) {
                    const re = new RegExp(this.inputRegexCheck);
                    if (!re.test(value)) {
                        const attemptSanitize = this.sanitizeByRegex(value, this.inputRegexCheck);
                        if (re.test(attemptSanitize))
                            value = attemptSanitize;
                        else
                            value = this.lastValidForInput;
                    }
                }
                this.lastValidForInput = value.toString();
                if (this.blurRegexCheck) {
                    const re = new RegExp(this.blurRegexCheck);
                    if (re.test(value.toString()))
                        this.lastValidForBlur = value;
                }
                else {
                    this.lastValidForBlur = value;
                }
                if (this.element instanceof HTMLInputElement || this.element instanceof HTMLTextAreaElement)
                    this.element.value = value;
                core.markDirty(this, "rawValue");
                this.onInput.fire();
            }
            sanitizeByRegex(value, rule) {
                const src = typeof rule === "string" ? rule : rule.source;
                const flags = typeof rule === "string" ? "" : rule.flags.replace("g", "");
                const re = new RegExp(src, flags);
                let out = "";
                for (const ch of value) {
                    const candidate = out + ch;
                    re.lastIndex = 0;
                    if (re.test(candidate))
                        out = candidate;
                }
                return out;
            }
            constructor() {
                super(...arguments);
                __runInitializers(this, _cols_extraInitializers);
            }
        };
    })();
    //Named outright rather than derived from the class name: a build that renames the class — vitest's
    //esbuild pass renames it to `_GradumInput` — would otherwise derive a tag the browser rejects.
    core.define(GradumInput, "gradum-input", "GradumInput");

    /**
     * @group Components
     * @category Basics
     */
    class GradumNumericalInput extends GradumInput {
        /**
         * @static
         * @description Default properties assigned to a new numerical input: patterns that allow a number to be
         * typed one character at a time, but require a complete number once editing ends.
         */
        static defaultProperties = {
            inputRegexCheck: /^(?!-0?(\.0+)?$)-?(0|[1-9]\d*)?(\.\d+)?\.?$|^-$|^$/,
            blurRegexCheck: /^(?!-0?(\.0+)?$)-?(0|[1-9]\d*)?(\.\d+)?(?<=\d)$/,
        };
        /**
         * @description A factor between the displayed text and the value read back, for showing a value in one
         * unit while storing it in another. The text is divided by it on read and multiplied on write.
         */
        multiplier = 1;
        /**
         * @description How many decimal places values are rounded to. Leave unset to keep full precision.
         */
        decimalPlaces;
        /**
         * @description The lowest accepted value. Anything lower is clamped up to it.
         */
        min;
        /**
         * @description The highest accepted value. Anything higher is clamped down to it.
         */
        max;
        /**
         * @description The input's numeric value. Assigning clamps it to the configured range, rounds it to the
         * configured precision, and writes the scaled result back to the element.
         */
        get value() {
            return this.element ? Number.parseFloat(this.element.value) / this.multiplier : undefined;
        }
        set value(value) {
            if (!value || value == "")
                value = 0;
            if (typeof value == "string")
                value = Number.parseFloat(value);
            value *= this.multiplier;
            if (this.min != undefined && value < this.min)
                value = this.min;
            if (this.max != undefined && value > this.max)
                value = this.max;
            if (this.decimalPlaces != undefined) {
                value = Math.round(value * Math.pow(10, this.decimalPlaces)) / Math.pow(10, this.decimalPlaces);
            }
            super.value = value;
        }
    }
    core.define(GradumNumericalInput);

    /**
     * @internal
     * @function fitAxis
     * @description How a marking menu keeps its entries within the viewport along one axis: whether to mirror its arc
     * on that axis, and how far to shift it.
     * @param {MarkingMenuExtent} extent - Where the entries reach, as laid out and mirrored.
     * @param {number} viewportSize - The viewport's size on that axis.
     * @param {number} margin - The gap to keep from the viewport's edges.
     * @param {PopupFallbackMode} mode - `invert` mirrors the arc, then shifts it if that is not enough. `offset` only
     * shifts it. `none` leaves it.
     * @returns {{mirror: boolean, shift: number}} Whether to mirror, and by how much to move it.
     */
    function fitAxis(extent, viewportSize, margin, mode) {
        const low = margin, high = viewportSize - margin;
        const overflow = ([min, max]) => Math.max(0, low - min) + Math.max(0, max - high);
        //Moved back in from the side it went out on, the start first when it is too large for both.
        const shiftOf = ([min, max]) => min < low ? low - min : max > high ? high - max : 0;
        if (mode === exports.PopupFallbackMode.none || !overflow(extent.base))
            return { mirror: false, shift: 0 };
        if (mode === exports.PopupFallbackMode.offset)
            return { mirror: false, shift: shiftOf(extent.base) };
        const mirror = overflow(extent.mirrored) < overflow(extent.base);
        return { mirror, shift: shiftOf(mirror ? extent.mirrored : extent.base) };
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
    let GradumMarkingMenu = (() => {
        let _classSuper = GradumSelectElement;
        let _instanceExtraInitializers = [];
        let _openedOn_decorators;
        let _openedOn_initializers = [];
        let _openedOn_extraInitializers = [];
        let _set_fallbackModes_decorators;
        let _mirrored_decorators;
        let _mirrored_initializers = [];
        let _mirrored_extraInitializers = [];
        let _position_decorators;
        let _position_initializers = [];
        let _position_extraInitializers = [];
        let _set_anchor_decorators;
        let _semiMajor_decorators;
        let _semiMajor_initializers = [];
        let _semiMajor_extraInitializers = [];
        let _semiMinor_decorators;
        let _semiMinor_initializers = [];
        let _semiMinor_extraInitializers = [];
        let _startAngle_decorators;
        let _startAngle_initializers = [];
        let _startAngle_extraInitializers = [];
        let _endAngle_decorators;
        let _endAngle_initializers = [];
        let _endAngle_extraInitializers = [];
        let _angleSkew_decorators;
        let _angleSkew_initializers = [];
        let _angleSkew_extraInitializers = [];
        let _set_transition_decorators;
        let _updatePosition_decorators;
        let _layoutEntries_decorators;
        return class GradumMarkingMenu extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _openedOn_decorators = [core.signal];
                _set_fallbackModes_decorators = [core.auto({
                        initialValue: exports.PopupFallbackMode.invert,
                        preprocessValue: (value) => typeof value !== "object" ? { x: value, y: value } : value
                    })];
                _mirrored_decorators = [core.signal];
                _position_decorators = [core.signal];
                _set_anchor_decorators = [core.signal, core.auto({
                        initialValue: core.Anchor.Center,
                        preprocessValue: (value) => value instanceof core.AnchorPoint ? value : new core.AnchorPoint(value ?? core.Anchor.Center)
                    })];
                _semiMajor_decorators = [core.signal];
                _semiMinor_decorators = [core.signal];
                _startAngle_decorators = [core.signal];
                _endAngle_decorators = [core.signal];
                _angleSkew_decorators = [core.signal];
                _set_transition_decorators = [core.signal, core.auto({
                        initialValue: {},
                        //Left in place, the previous transition would go on adding its styles to the new one's.
                        callBefore: function () {
                            if (this.entries.length)
                                this.transition?.unapply(this.entries).detach(...this.entries);
                        },
                        preprocessValue: function (value) {
                            return value instanceof core.StatefulReifect ? value : this.createTransition(value);
                        }
                    })];
                _updatePosition_decorators = [core.effect];
                _layoutEntries_decorators = [core.effect];
                __esDecorate(this, null, _set_fallbackModes_decorators, { kind: "setter", name: "fallbackModes", static: false, private: false, access: { has: obj => "fallbackModes" in obj, set: (obj, value) => { obj.fallbackModes = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_anchor_decorators, { kind: "setter", name: "anchor", static: false, private: false, access: { has: obj => "anchor" in obj, set: (obj, value) => { obj.anchor = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_transition_decorators, { kind: "setter", name: "transition", static: false, private: false, access: { has: obj => "transition" in obj, set: (obj, value) => { obj.transition = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _updatePosition_decorators, { kind: "method", name: "updatePosition", static: false, private: false, access: { has: obj => "updatePosition" in obj, get: obj => obj.updatePosition }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _layoutEntries_decorators, { kind: "method", name: "layoutEntries", static: false, private: false, access: { has: obj => "layoutEntries" in obj, get: obj => obj.layoutEntries }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _openedOn_decorators, { kind: "field", name: "openedOn", static: false, private: false, access: { has: obj => "openedOn" in obj, get: obj => obj.openedOn, set: (obj, value) => { obj.openedOn = value; } }, metadata: _metadata }, _openedOn_initializers, _openedOn_extraInitializers);
                __esDecorate(null, null, _mirrored_decorators, { kind: "field", name: "mirrored", static: false, private: false, access: { has: obj => "mirrored" in obj, get: obj => obj.mirrored, set: (obj, value) => { obj.mirrored = value; } }, metadata: _metadata }, _mirrored_initializers, _mirrored_extraInitializers);
                __esDecorate(null, null, _position_decorators, { kind: "field", name: "position", static: false, private: false, access: { has: obj => "position" in obj, get: obj => obj.position, set: (obj, value) => { obj.position = value; } }, metadata: _metadata }, _position_initializers, _position_extraInitializers);
                __esDecorate(null, null, _semiMajor_decorators, { kind: "field", name: "semiMajor", static: false, private: false, access: { has: obj => "semiMajor" in obj, get: obj => obj.semiMajor, set: (obj, value) => { obj.semiMajor = value; } }, metadata: _metadata }, _semiMajor_initializers, _semiMajor_extraInitializers);
                __esDecorate(null, null, _semiMinor_decorators, { kind: "field", name: "semiMinor", static: false, private: false, access: { has: obj => "semiMinor" in obj, get: obj => obj.semiMinor, set: (obj, value) => { obj.semiMinor = value; } }, metadata: _metadata }, _semiMinor_initializers, _semiMinor_extraInitializers);
                __esDecorate(null, null, _startAngle_decorators, { kind: "field", name: "startAngle", static: false, private: false, access: { has: obj => "startAngle" in obj, get: obj => obj.startAngle, set: (obj, value) => { obj.startAngle = value; } }, metadata: _metadata }, _startAngle_initializers, _startAngle_extraInitializers);
                __esDecorate(null, null, _endAngle_decorators, { kind: "field", name: "endAngle", static: false, private: false, access: { has: obj => "endAngle" in obj, get: obj => obj.endAngle, set: (obj, value) => { obj.endAngle = value; } }, metadata: _metadata }, _endAngle_initializers, _endAngle_extraInitializers);
                __esDecorate(null, null, _angleSkew_decorators, { kind: "field", name: "angleSkew", static: false, private: false, access: { has: obj => "angleSkew" in obj, get: obj => obj.angleSkew, set: (obj, value) => { obj.angleSkew = value; } }, metadata: _metadata }, _angleSkew_initializers, _angleSkew_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            static openMenu;
            /**
             * @static
             * @readonly
             * @description The marking menu open, if any. Opening another closes it.
             */
            static get current() {
                return this.openMenu;
            }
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
            static takesOver(candidate, current) {
                return !candidate.contains(current);
            }
            /**
             * @description The element the menu was opened from, such as the one held. Set by {@link open}.
             */
            opener = __runInitializers(this, _instanceExtraInitializers);
            /**
             * @description What the menu was opened on: the {@link opener}, or something it stands for, such as the card a
             * handle belongs to. Set by {@link open}. Reactive, so that entries can follow it.
             */
            openedOn = __runInitializers(this, _openedOn_initializers, void 0);
            /**
             * @description Fired when an entry is chosen with {@link choose}: released over, flicked toward, or clicked.
             */
            onChoose = (__runInitializers(this, _openedOn_extraInitializers), new core.Delegate());
            /**
             * @description Whether choosing an entry closes the menu. Defaults to `true`.
             */
            closeOnChoose = true;
            /**
             * @description Whether a press outside the menu, or the Escape key, closes it. Defaults to `true`.
             */
            dismissible = true;
            /**
             * @description Whether the Escape key closes the menu, when it is {@link dismissible}. Defaults to `true`.
             */
            dismissOnEscape = true;
            /**
             * @description Whether a press outside the menu, when it was opened from inside a popup or anything else closed
             * by {@link lightDismiss}, also closes that one, and so on, stopping at the first one the press is inside.
             * Defaults to `true`, so a press outside closes everything the menu came from. Set it to `false` to close only
             * the menu. The Escape key always closes only the menu.
             */
            dismissOpeners = true;
            /**
             * @description Whether releasing a press the menu follows (see {@link followPress}) chooses the entry it was
             * released toward. Leave it `false` to only highlight while the press lasts, and choose with a click. Defaults
             * to `true`.
             */
            releaseChooses = true;
            /**
             * @description Whether clicking an entry chooses it, as a menu left open to be clicked needs: one opened on
             * release, or whose press was released without choosing (see {@link releaseOutside}). Leave it `false` for a
             * click to mean something else, through `onEntryClicked`. Defaults to `true`.
             */
            clickChooses = true;
            /**
             * @description What a press the menu follows highlights as it moves: `"direction"`, the entry in the direction
             * of the pointer, as {@link getEntryInDirection} gives it; `"hover"`, only the entry under the pointer;
             * `"none"`, nothing. Defaults to `"direction"`.
             */
            highlight = "direction";
            /**
             * @description Whether a press the menu follows is taken from the rest of the page, which then neither drags
             * nor clicks anything with it (see `GradumEventManager.claimPress`). Leave it `false` to share the press, with
             * the page carrying on as if the menu were not there. Defaults to `true`.
             */
            exclusive = true;
            /**
             * @description What releasing a press the menu follows does when it chooses no entry, such as when the pointer
             * comes back up where it went down: `"keep"` leaves the menu open, to be clicked; `"close"` closes it. Defaults
             * to `"keep"`.
             */
            releaseOutside = "keep";
            /**
             * @description How the menu keeps its entries within the window, per axis: `invert` mirrors its arc on that
             * axis, so that entries fanning to the right fan to the left near the right edge, and shifts it if that is not
             * enough; `offset` only shifts it; `none` leaves it where it is put. Assign a single mode for both axes.
             * Defaults to `invert`.
             */
            set fallbackModes(value) { }
            get fallbackModes() { return; }
            /**
             * @description The gap, in pixels, kept between the entries and the window's edges. Defaults to `8`.
             */
            viewportMargin = 8;
            /**
             * @description Whether the arc is mirrored, horizontally and vertically, to keep the entries within the
             * window. Set when the menu opens (see {@link fallbackModes}).
             */
            mirrored = __runInitializers(this, _mirrored_initializers, { x: false, y: false });
            /**
             * @protected
             * @description Stops what the menu listens to while it is open: dismissal, and the press it follows.
             */
            stopWhileOpen = (__runInitializers(this, _mirrored_extraInitializers), []);
            /**
             * @description Where the menu's {@link anchor} is, in viewport coordinates. Assigning it moves the menu.
             */
            position = __runInitializers(this, _position_initializers, new core.Point());
            /**
             * @description The point of the ellipse's bounding box that sits at {@link position}. Defaults to
             * `Anchor.Center`. With `Anchor.TopLeft`, for instance, the ellipse extends down and to the right from there.
             * Accepts a named {@link Anchor}, or a {@link Point} in percentages from `-100` to `100`. *Note: entries sit
             * on the outside of the ellipse, so they can extend past its bounding box.*
             */
            set anchor(value) { }
            get anchor() { return; }
            /**
             * @description How far the pointer must travel, in pixels, before a drag counts as choosing an entry
             * rather than a stray movement.
             */
            minDragDistance = (__runInitializers(this, _position_extraInitializers), 20);
            /**
             * @description How far from an entry's direction the pointer can be, in radians, and still choose it. Leave it
             * `undefined` for half the gap to the neighbouring entry: on a full ring every direction then chooses one,
             * and on a partial arc the directions more than half a gap past its ends choose none. A smaller value asks for
             * precise aim, a larger one forgives more.
             */
            maxAngleFromEntry = undefined;
            /**
             * @description The radius of the ring the entries are arranged on, along its wider axis, in pixels.
             */
            semiMajor = __runInitializers(this, _semiMajor_initializers, 50);
            /**
             * @description The radius of the ring the entries are arranged on, along its narrower axis, in pixels.
             * Set it differently from the wider radius to lay the entries out on an ellipse.
             */
            semiMinor = (__runInitializers(this, _semiMajor_extraInitializers), __runInitializers(this, _semiMinor_initializers, 45));
            /**
             * @description The angle of the first entry, in radians. 0 is the top, and angles grow clockwise.
             */
            startAngle = (__runInitializers(this, _semiMinor_extraInitializers), __runInitializers(this, _startAngle_initializers, 0));
            /**
             * @description The angle the entries end at, in radians. See {@link startAngle}.
             */
            endAngle = (__runInitializers(this, _startAngle_extraInitializers), __runInitializers(this, _endAngle_initializers, Math.PI * 2));
            /**
             * @description How much entries are pushed away from the diagonals, in radians, which leaves wide entries
             * more room. Set it to 0 to space entries evenly.
             */
            angleSkew = (__runInitializers(this, _endAngle_extraInitializers), __runInitializers(this, _angleSkew_initializers, 0.2));
            /**
             * @description How long the menu stays visible once hidden, in seconds, which gives its entries time to leave.
             * Make it at least as long as the `out` part of {@link transition}, delays included.
             */
            hideDelay = (__runInitializers(this, _angleSkew_extraInitializers), 0.15);
            /**
             * @description The transition that moves entries between the center and their place on the ring. Accepts a
             * reifect, or properties to merge with the default one. *Note: giving `styles` replaces the default ones, which
             * place the entries. Read them from the current transition's `styles` to build on them.*
             */
            set transition(value) { }
            get transition() { return; }
            constructor() {
                super();
                //Here rather than in `initialize`, since entries given at creation arrive before that.
                this.forceSelection = false;
            }
            /**
             * @readonly
             * @description The center of the ellipse, in viewport coordinates. Follows from {@link position} and
             * {@link anchor}.
             */
            get center() {
                return this.position.sub(this.anchor.offsetIn({ x: this.semiMajor * 2, y: this.semiMinor * 2 }));
            }
            /**
             * @description The angle the entries are spread over, in radians.
             */
            get totalAngle() {
                let totalAngle = this.endAngle - this.startAngle;
                while (totalAngle > Math.PI * 2)
                    totalAngle -= Math.PI * 2;
                return totalAngle;
            }
            initialize() {
                core.gradum(this).setStyles({ position: "fixed", top: 0, left: 0 });
                //Neither the shown state nor the list of entries is a signal, so the layout has to be told of changes.
                const refresh = () => queueMicrotask(() => this.layoutEntries());
                core.gradum(this).showTransition = new core.StatefulReifect({
                    states: core.Shown,
                    styles: (state) => ({
                        visibility: state,
                        transition: `visibility ${this.hideDelay}s`,
                        //So that an entry can't be picked on its way out.
                        pointerEvents: state === core.Shown.hidden ? "none" : ""
                    })
                });
                core.gradum(this).showTransition.attach(this, refresh)
                    .initialize(core.Shown.hidden, this, { applyStylesInstantly: true });
                this.onEntryAdded.add(refresh);
                this.onEntryRemoved.add(refresh);
                this.onEnabled.add(refresh);
                this.onEntryClicked.add(entry => {
                    if (this.clickChooses)
                        this.choose(entry);
                });
                super.initialize();
            }
            /**
             * @description Show or hide the menu. Showing it closes any other marking menu open, and keeps its entries
             * within the window (see {@link fallbackModes}). {@link open} also says what it is opened from.
             * @param {boolean} [b] - Whether to show it. Toggles it when omitted.
             * @param {Point} [position] - Where to put its {@link anchor}, in viewport coordinates. Stays in place when omitted.
             * @returns {this} Itself, allowing for method chaining.
             */
            show(b = !core.gradum(this).isShown, position) {
                if (position)
                    this.position = position;
                if (!b)
                    return this.hide();
                const open = GradumMarkingMenu.openMenu;
                if (open && open !== this)
                    open.close();
                GradumMarkingMenu.openMenu = this;
                this.keepOnScreen();
                core.gradum(this).show(true);
                if (this.dismissible && !this.stopWhileOpen.length)
                    this.stopWhileOpen.push(lightDismiss(this, {
                        escape: this.dismissOnEscape,
                        dismissOpeners: this.dismissOpeners,
                        //Opened from an entry of a popup, it belongs to that popup.
                        openedFrom: this.opener,
                        onDismiss: () => this.close()
                    }));
                return this;
            }
            hide() {
                for (const stop of this.stopWhileOpen.splice(0))
                    stop();
                if (GradumMarkingMenu.openMenu === this)
                    GradumMarkingMenu.openMenu = undefined;
                core.gradum(this).show(false);
                return this;
            }
            /**
             * @description Open the menu at a point, from an element, with nothing highlighted.
             * @param {Point} position - Where to put its {@link anchor}, in viewport coordinates.
             * @param {{opener?: Node, openedOn?: object}} [from] - The element it is opened from, and what it is opened on
             * if that is something else. See {@link opener} and {@link openedOn}.
             * @returns {this} Itself, allowing for method chaining.
             */
            open(position, from = {}) {
                this.opener = from.opener;
                this.openedOn = from.openedOn ?? from.opener;
                this.select.deselectAll();
                return this.show(true, position);
            }
            /**
             * @description Close the menu, and stop following the press that opened it.
             * @returns {this} Itself, allowing for method chaining.
             */
            close() {
                return this.show(false);
            }
            /**
             * @description Choose an entry: select it, fire {@link onChoose}, and close the menu if {@link closeOnChoose}.
             * @param {EntryType} entry - The entry chosen.
             */
            choose(entry) {
                if (!entry)
                    return;
                this.select.deselectAll();
                this.select.select(entry);
                this.onChoose.fire(entry, this.getValue?.(entry));
                if (this.closeOnChoose)
                    this.close();
            }
            /**
             * @description Follow the press in progress, as the menu's own: highlight as it moves (see {@link highlight}),
             * and choose on release (see {@link releaseChooses} and {@link releaseOutside}). The press is taken from the
             * rest of the page if the menu is {@link exclusive}. Call it from whatever opened the menu, while the press is
             * still down: a hold, flick and release then chooses without the ring having to be seen.
             * @param {GradumEventManager} [manager=GradumEventManager.instance] - The event manager the press belongs to.
             * @returns {boolean} Whether there was a press to follow.
             */
            followPress(manager = core.GradumEventManager.instance) {
                const shown = () => core.gradum(this).isShown;
                const onMove = (position) => {
                    if (shown())
                        this.highlightAt(position);
                };
                const onRelease = (position) => {
                    if (!shown())
                        return;
                    const entry = this.releaseChooses ? this.entryAt(position) : null;
                    if (entry)
                        this.choose(entry);
                    else if (this.releaseOutside === "close")
                        this.close();
                    else if (this.releaseChooses)
                        this.select.deselectAll();
                };
                const onCancel = () => this.close();
                if (this.exclusive)
                    return manager.claimPress(this, { onMove, onRelease, onCancel });
                if (manager.currentClick === core.ClickMode.none)
                    return false;
                //Shared, the press goes on to the page as well: followed beside it, on the document.
                const move = (e) => onMove(new core.Point(e.clientX, e.clientY));
                const up = (e) => {
                    stop();
                    onRelease(new core.Point(e.clientX, e.clientY));
                };
                const cancel = () => {
                    stop();
                    onCancel();
                };
                const stop = () => {
                    document.removeEventListener("pointermove", move);
                    document.removeEventListener("pointerup", up);
                    document.removeEventListener("pointercancel", cancel);
                };
                document.addEventListener("pointermove", move);
                document.addEventListener("pointerup", up);
                document.addEventListener("pointercancel", cancel);
                this.stopWhileOpen.push(stop);
                return true;
            }
            /**
             * @protected
             * @description Highlight what a press the menu follows is on, as {@link highlight} says.
             * @param {Point} position - Where the pointer is, in viewport coordinates.
             */
            highlightAt(position) {
                if (this.highlight === "none")
                    return;
                const entry = this.highlight === "hover" ? this.entryUnder(position) : this.getEntryInDirection(position);
                if (entry === this.selectedEntry)
                    return;
                this.select.deselectAll();
                if (entry)
                    this.select.select(entry);
            }
            /**
             * @protected
             * @description The entry a press the menu follows is released on: the one under the pointer, or else the one
             * in its direction.
             * @param {Point} position - Where the pointer is, in viewport coordinates.
             * @returns {EntryType | null} The entry, or `null` for none.
             */
            entryAt(position) {
                return this.entryUnder(position) ?? (this.highlight === "hover" ? null : this.getEntryInDirection(position));
            }
            /**
             * @protected
             * @description The enabled entry under a point, if any.
             * @param {Point} position - The point, in viewport coordinates.
             * @returns {EntryType | null} The entry, or `null` for none.
             */
            entryUnder(position) {
                const node = document.elementFromPoint?.(position.x, position.y);
                return this.enabledEntries.find(entry => entry === node || entry.contains(node)) ?? null;
            }
            /**
             * @protected
             * @description Mirror and shift the menu so that its entries are within the window, as {@link fallbackModes}
             * says. Entries are measured by their size, which their placement does not change, so it can run before the
             * menu shows.
             */
            keepOnScreen() {
                const entries = this.enabledEntries;
                const modes = this.fallbackModes;
                if (!entries.length || (modes.x === exports.PopupFallbackMode.none && modes.y === exports.PopupFallbackMode.none)) {
                    this.mirrored = { x: false, y: false };
                    return;
                }
                const center = this.center;
                const extent = (axis) => {
                    const reach = (mirror) => {
                        let min = Infinity, max = -Infinity;
                        entries.forEach((entry, index) => {
                            const angle = this.baseAngle(index, entries.length);
                            const direction = (axis === "x" ? Math.cos(angle) : Math.sin(angle)) * (mirror ? -1 : 1);
                            const radius = axis === "x" ? this.semiMajor : this.semiMinor;
                            const size = axis === "x" ? entry.offsetWidth : entry.offsetHeight;
                            //Entries touch the ring with the side facing the center (see the transition).
                            const start = center[axis] + radius * direction - size * (1 - direction) / 2;
                            min = Math.min(min, start);
                            max = Math.max(max, start + size);
                        });
                        return [min, max];
                    };
                    return { base: reach(false), mirrored: reach(true) };
                };
                const x = fitAxis(extent("x"), window.innerWidth, this.viewportMargin, modes.x);
                const y = fitAxis(extent("y"), window.innerHeight, this.viewportMargin, modes.y);
                this.mirrored = { x: x.mirror, y: y.mirror };
                if (x.shift || y.shift)
                    this.position = this.position.add(new core.Point(x.shift, y.shift));
            }
            /**
             * @description The enabled entry lying in the direction of a point, seen from the {@link center} of the menu.
             * @param {Point} position - The point, in viewport coordinates.
             * @returns {EntryType | null} The entry, or `null` if the point is closer than
             * {@link minDragDistance} to the menu's {@link position}, or further than {@link maxAngleFromEntry} from
             * every entry's direction.
             */
            getEntryInDirection(position) {
                if (!position || core.Point.dist(position, this.position) < this.minDragDistance)
                    return null;
                const { x, y } = position.sub(this.center);
                const angle = Math.atan2(y, x);
                const entries = this.enabledEntries;
                const count = entries.length;
                if (!count)
                    return null;
                const angles = entries.map((_, index) => this.computeAngle(index, count));
                const offsets = angles.map(entryAngle => this.angleBetween(angle, entryAngle));
                const index = offsets.indexOf(Math.min(...offsets));
                return offsets[index] <= this.catchmentOf(index, angle, angles) ? entries[index] : null;
            }
            /**
             * @protected
             * @description How far from its direction an entry can be chosen, on the side of a given direction.
             * @param {number} index - The entry's position among the enabled entries.
             * @param {number} angle - The direction the pointer is in, in radians.
             * @param {number[]} angles - The directions of all the enabled entries, in radians.
             * @returns {number} The largest angle, in radians.
             */
            catchmentOf(index, angle, angles) {
                if (this.maxAngleFromEntry !== undefined)
                    return this.maxAngleFromEntry;
                const count = angles.length;
                if (count < 2)
                    return Math.PI;
                const isRing = this.totalAngle >= Math.PI * 2;
                //Which neighbour lies on the pointer's side: angles grow clockwise, toward the next entry.
                const towardNext = Math.sin(angle - angles[index]) > 0;
                const neighbourOf = (step) => {
                    const next = index + step;
                    return isRing ? angles[(next + count) % count] : angles[next];
                };
                //The ends of an arc have no neighbour outside it: they reach as far out as they do in.
                const neighbour = neighbourOf(towardNext ? 1 : -1) ?? neighbourOf(towardNext ? -1 : 1);
                return this.angleBetween(angles[index], neighbour) / 2;
            }
            angleBetween(a, b) {
                const difference = Math.abs(a - b) % (Math.PI * 2);
                return Math.min(difference, Math.PI * 2 - difference);
            }
            /**
             * @description Select the entry lying in the direction of a point, if any. See {@link getEntryInDirection}.
             * @param {Point} position - The point, in viewport coordinates.
             */
            selectEntryInDirection(position) {
                this.select.select(this.getEntryInDirection(position));
            }
            /**
             * @protected
             * @description Put the menu's anchor at its position, with its box around the center.
             */
            updatePosition() {
                const { x, y } = this.center;
                core.gradum(this).setStyle("transform", `translate3d(calc(${x}px - 50%), calc(${y}px - 50%), 0)`, true);
            }
            /**
             * @protected
             * @description Place the enabled entries on the ring if the menu is shown, and at its center otherwise.
             */
            layoutEntries() {
                const state = core.gradum(this).isShown ? core.InOut.in : core.InOut.out;
                const entries = this.enabledEntries;
                if (entries.length)
                    this.transition.apply(state, entries);
            }
            /**
             * @protected
             * @description The angle an entry sits at, in radians, where 0 points right and angles grow clockwise.
             * @param {number} index - The entry's position among the enabled entries.
             * @param {number} totalCount - How many entries are enabled.
             * @returns {number} The angle.
             */
            computeAngle(index, totalCount) {
                const angle = this.baseAngle(index, totalCount);
                const { x, y } = this.mirrored;
                //Mirrored horizontally, an entry on the right goes to the left. Vertically, one at the top goes to the bottom.
                return (x ? Math.PI - angle : angle) * (y ? -1 : 1);
            }
            /**
             * @protected
             * @description The angle an entry sits at before any mirroring, in radians. See {@link computeAngle}.
             * @param {number} index - The entry's position among the enabled entries.
             * @param {number} totalCount - How many entries are enabled.
             * @returns {number} The angle.
             */
            baseAngle(index, totalCount) {
                //A full circle has no last entry to put at its end: that is where the first one is.
                const gaps = this.totalAngle < Math.PI * 2 ? Math.max(totalCount - 1, 1) : totalCount;
                const angle = this.startAngle + this.totalAngle * index / gaps;
                return angle + Math.sin(angle * 2) * this.angleSkew - Math.PI / 2;
            }
            createTransition(properties) {
                return new core.StatefulReifect({
                    states: core.InOut,
                    styles: (state, index, totalCount) => {
                        const isIn = state === core.InOut.in;
                        const angle = this.computeAngle(index, totalCount);
                        const [x, y] = isIn ? [Math.cos(angle), Math.sin(angle)] : [0, 0];
                        return {
                            position: "absolute",
                            opacity: isIn ? 1 : 0,
                            left: `calc(50% + ${this.semiMajor * x}px)`,
                            top: `calc(50% + ${this.semiMinor * y}px)`,
                            //Shifted by its own size, so that an entry touches the ring with the side facing the center.
                            transform: `translate3d(${ -50 * (1 - x)}%, ${ -50 * (1 - y)}%, 0)`,
                            transition: `0.1s ${isIn ? "ease-out" : "ease-in"}`,
                            transitionProperty: "opacity, left, top, transform"
                        };
                    },
                    ...properties
                });
            }
        };
    })();
    //Named outright rather than derived from the class name: a build that renames the class — vitest's esbuild pass
    //renames it to `_GradumMarkingMenu`, once it refers to itself — would otherwise derive a tag the browser rejects.
    core.define(GradumMarkingMenu, "gradum-marking-menu", "GradumMarkingMenu");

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
    let GradumMarkingMenuInteractor = (() => {
        let _classSuper = core.GradumInteractor;
        let _instanceExtraInitializers = [];
        let _longPress_decorators;
        let _drag_decorators;
        let _clickEnd_decorators;
        return class GradumMarkingMenuInteractor extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _longPress_decorators = [core.listener()];
                _drag_decorators = [core.listener()];
                _clickEnd_decorators = [core.listener()];
                __esDecorate(this, null, _longPress_decorators, { kind: "method", name: "longPress", static: false, private: false, access: { has: obj => "longPress" in obj, get: obj => obj.longPress }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _drag_decorators, { kind: "method", name: "drag", static: false, private: false, access: { has: obj => "drag" in obj, get: obj => obj.drag }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _clickEnd_decorators, { kind: "method", name: "clickEnd", static: false, private: false, access: { has: obj => "clickEnd" in obj, get: obj => obj.clickEnd }, metadata: _metadata }, null, _instanceExtraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            keyName = (__runInitializers(this, _instanceExtraInitializers), "markingMenu");
            /**
             * @static
             * @template {new (...args: any[]) => GradumMarkingMenuInteractor} Type - The interactor class this is called on.
             * @description This interactor with some of its fields set in advance, such as its {@link menu}: a class to
             * give an element's `interactors`.
             * @param {Partial<InstanceType<Type>>} settings - The values to assign to each new instance.
             * @returns {Type} The new interactor class.
             */
            static with(settings) {
                return class extends this {
                    constructor(...args) {
                        super(...args);
                        Object.assign(this, settings);
                    }
                };
            }
            /**
             * @description The menu to open.
             */
            menu;
            /**
             * @description The input devices a hold opens the menu with. Defaults to all of them.
             */
            devices = [core.InputDevice.unknown, core.InputDevice.mouse, core.InputDevice.trackpad, core.InputDevice.touch];
            /**
             * @description The buttons a hold opens the menu with. A single finger counts as `ClickMode.left`. Defaults to
             * `[ClickMode.left]`.
             */
            clickModes = [core.ClickMode.left];
            /**
             * @description When the menu opens, for one device or per device, such as `{touch: "release"}`: `"hold"`, as
             * soon as the hold is long enough; `"release"`, once the held pointer comes back up without having strayed past
             * {@link strayTolerance}, which leaves a hold that goes on into a drag to the page. Defaults to `"hold"`.
             */
            openOn = "hold";
            /**
             * @description How far, in pixels, a hold that opens on release can stray between the hold and the release.
             * Defaults to `16`.
             */
            strayTolerance = 16;
            /**
             * @description Whether the menu follows the press that opened it on a hold, so that a flick and a release
             * choose (see {@link GradumMarkingMenu.followPress}). Defaults to `true`.
             */
            followPress = true;
            /**
             * @description Whether the press that opens the menu on a hold stops being the page's, which then neither
             * drags nor clicks anything with it. Only used when the menu does not follow the press: an exclusive menu
             * following it takes it already. Defaults to `true`.
             */
            consumePress = true;
            /**
             * @protected
             * @description The hold waiting for its release, for a menu that opens on release.
             */
            heldBy;
            /**
             * @description Whether a press opens the menu: one of the {@link devices} and {@link clickModes}, and, when
             * another marking menu is already open for the same press, one that may take over from it (see
             * {@link GradumMarkingMenu.takesOver}). Override it to add rules of your own.
             * @param {GradumEvent} e - The hold.
             * @returns {boolean} Whether the menu opens.
             */
            canOpen(e) {
                if (!this.menu || !this.devices.includes(e.inputDevice) || !this.clickModes.includes(e.clickMode))
                    return false;
                const open = GradumMarkingMenu.current;
                if (!open || open === this.menu || !open.opener || open.opener === this.element)
                    return true;
                return GradumMarkingMenu.takesOver(this.element, open.opener);
            }
            /**
             * @description What the menu is opened on (see {@link GradumMarkingMenu.openedOn}). Defaults to the element
             * carrying the interactor. Override it for something the element stands for.
             * @param {GradumEvent} e - The hold.
             * @returns {object} What the menu is opened on.
             */
            targetOf(e) {
                return this.element;
            }
            /**
             * @description Where the menu opens, in viewport coordinates. Defaults to where the press began.
             * @param {GradumEvent} e - The hold.
             * @returns {Point} The point to put the menu's anchor at.
             */
            positionOf(e) {
                return e.position;
            }
            /**
             * @description When the menu opens for a device. See {@link openOn}.
             * @param {InputDevice} device - The device.
             * @returns {MarkingMenuOpening} `"hold"` or `"release"`.
             */
            openingFor(device) {
                const openOn = this.openOn;
                if (typeof openOn === "string")
                    return openOn;
                return openOn?.[core.InputDevice[device]] ?? "hold";
            }
            /**
             * @description Open the menu for a hold, from the element carrying the interactor.
             * @param {GradumEvent} e - The hold.
             */
            open(e) {
                this.menu.open(this.positionOf(e), { opener: this.element, openedOn: this.targetOf(e) });
            }
            longPress(e) {
                this.heldBy = undefined;
                if (!this.canOpen(e))
                    return;
                if (this.openingFor(e.inputDevice) === "release") {
                    this.heldBy = e;
                    return;
                }
                this.open(e);
                if (this.followPress)
                    this.menu.followPress(this.manager);
                else if (this.consumePress)
                    this.manager.claimPress(this.menu);
            }
            drag(e) {
                if (this.heldBy && core.Point.dist(e.position, this.heldBy.position) > this.strayTolerance)
                    this.heldBy = undefined;
            }
            clickEnd(e) {
                const hold = this.heldBy;
                this.heldBy = undefined;
                //Asked again: another menu may have opened for this press since.
                if (hold && this.canOpen(hold))
                    this.open(hold);
            }
        };
    })();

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
    let GradumSelectWheel = (() => {
        let _classSuper = GradumSelectElement;
        let _instanceExtraInitializers = [];
        let _opacity_decorators;
        let _opacity_initializers = [];
        let _opacity_extraInitializers = [];
        let _set_size_decorators;
        let _set_entryTransitionReifect_decorators;
        let _set_transitionDuration_decorators;
        let _set_customReifect_decorators;
        let _set_alwaysOpen_decorators;
        let _set_open_decorators;
        return class GradumSelectWheel extends _classSuper {
            static {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
                _opacity_decorators = [core.auto({
                        defaultValue: { max: 1, min: 0 },
                        preprocessValue: (value) => ({
                            max: core.trim(value?.max ?? 1, 1),
                            min: core.trim(value?.min ?? 0, 1),
                        }),
                    })];
                _set_size_decorators = [core.auto({
                        defaultValue: { max: 100, min: -100 },
                        preprocessValue: (value) => typeof value === "object" ? value : { max: value ?? 100, min: -(value ?? 100) },
                    })];
                _set_entryTransitionReifect_decorators = [core.auto({
                        preprocessValue: function (value) {
                            if (!value)
                                return;
                            if (value instanceof core.Reifect)
                                return value;
                            return new core.Reifect(value);
                        }
                    })];
                _set_transitionDuration_decorators = [core.auto({ override: true })];
                _set_customReifect_decorators = [core.auto({
                        preprocessValue: function (value) {
                            if (!value)
                                return null;
                            if (value instanceof core.Reifect)
                                return value;
                            return new core.Reifect(value);
                        },
                    })];
                _set_alwaysOpen_decorators = [core.auto({ defaultValue: false })];
                _set_open_decorators = [core.auto()];
                __esDecorate(this, null, _set_size_decorators, { kind: "setter", name: "size", static: false, private: false, access: { has: obj => "size" in obj, set: (obj, value) => { obj.size = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_entryTransitionReifect_decorators, { kind: "setter", name: "entryTransitionReifect", static: false, private: false, access: { has: obj => "entryTransitionReifect" in obj, set: (obj, value) => { obj.entryTransitionReifect = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_transitionDuration_decorators, { kind: "setter", name: "transitionDuration", static: false, private: false, access: { has: obj => "transitionDuration" in obj, set: (obj, value) => { obj.transitionDuration = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_customReifect_decorators, { kind: "setter", name: "customReifect", static: false, private: false, access: { has: obj => "customReifect" in obj, set: (obj, value) => { obj.customReifect = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_alwaysOpen_decorators, { kind: "setter", name: "alwaysOpen", static: false, private: false, access: { has: obj => "alwaysOpen" in obj, set: (obj, value) => { obj.alwaysOpen = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(this, null, _set_open_decorators, { kind: "setter", name: "open", static: false, private: false, access: { has: obj => "open" in obj, set: (obj, value) => { obj.open = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
                __esDecorate(null, null, _opacity_decorators, { kind: "field", name: "opacity", static: false, private: false, access: { has: obj => "opacity" in obj, get: obj => obj.opacity, set: (obj, value) => { obj.opacity = value; } }, metadata: _metadata }, _opacity_initializers, _opacity_extraInitializers);
                if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            }
            /**
             * @static
             * @description Default properties assigned to a new wheel. Entries animate over 0.3 seconds.
             */
            static defaultProperties = { transitionDuration: 0.3 };
            _currentPosition = (__runInitializers(this, _instanceExtraInitializers), 0);
            _index = 0;
            /**
             * @protected
             * @readonly
             * @description Each entry's measured size along the wheel's axis, indexed by entry position. Refreshed
             * by {@link GradumSelectWheel.reloadEntrySizes}.
             */
            sizePerEntry = [];
            /**
             * @protected
             * @readonly
             * @description Each entry's offset from the start of the wheel, indexed by entry position.
             */
            positionPerEntry = [];
            /**
             * @protected
             * @description The combined size of every entry along the wheel's axis.
             */
            totalSize = 0;
            /**
             * @description How far past the first and last entries the wheel can be dragged, in pixels, before it
             * springs back.
             */
            dragLimitOffset = 30;
            /**
             * @description How long the wheel stays open after the last interaction, in milliseconds, unless
             * {@link GradumSelectWheel.alwaysOpen} is set.
             */
            openTimeout = 3000;
            /**
             * @description The axis the wheel scrolls along.
             */
            direction = core.Axis.horizontal;
            /**
             * @description The scale applied to entries at the centre of the wheel and at its edges. Entries in
             * between are scaled proportionally, producing the wheel's depth effect.
             */
            scale = { max: 1, min: 0.5 };
            /**
             * @description An optional hook replacing the wheel's built-in entry styling. It receives the computed
             * translation, opacity, and scale alongside the default styles, and returns the styles to apply instead.
             */
            generateCustomStyling;
            /**
             * @protected
             * @description Whether the wheel is currently being dragged.
             */
            dragging = false;
            /**
             * @private
             * @description Follows the entries' sizes, so a change in what an entry holds re-measures the wheel.
             * Absent where `ResizeObserver` is.
             */
            entrySizeObserver;
            /**
             * @private
             * @description Whether a re-measure is already booked for the next frame.
             */
            reloadScheduled = false;
            /**
             * @protected
             * @description The pending timer that will close the wheel once {@link GradumSelectWheel.openTimeout}
             * elapses.
             */
            openTimer;
            /**
             * @function initialize
             * @description Set the wheel up and start tracking its entries, re-measuring them whenever an entry is
             * added or removed.
             */
            initialize() {
                const initEntry = (entry) => {
                    core.gradum(entry).setStyles({ position: "absolute", whiteSpace: "nowrap" }, true);
                    this.entryTransitionReifect?.attach(entry);
                    this.customReifect?.attach(entry);
                    core.gradum(entry)
                        .on(core.DefaultEventName.dragStart, () => {
                        this.clearOpenTimer();
                        this.open = true;
                        this.dragging = true;
                        // Remove transitions instantly so the first drag frame isn't animated.
                        if (this.entryTransitionReifect)
                            this.entryTransitionReifect.unapply(undefined, { applyStylesInstantly: true });
                        this.reloadEntrySizes();
                        return core.Propagation.stopImmediatePropagation;
                    })
                        .on(core.DefaultEventName.drag, (e) => {
                        if (!this.dragging)
                            return;
                        this.currentPosition += this.computeDragDelta(e.scaledDeltaPosition);
                        return core.Propagation.stopImmediatePropagation;
                    })
                        .on(core.DefaultEventName.dragEnd, () => {
                        if (!this.dragging)
                            return;
                        this.dragging = false;
                        // recomputeProperties is required because unapplyStyles() clears resolvedValues.styles,
                        // so apply() without it finds styles["default"] === undefined and returns early,
                        // never calling reloadReifectsChainableStyles — leaving transition: "none" stuck.
                        if (this.entryTransitionReifect)
                            this.entryTransitionReifect.apply(undefined, { recomputeProperties: true });
                        this.snapToNearest();
                        if (!this.alwaysOpen)
                            this.setOpenTimer();
                        return core.Propagation.stopImmediatePropagation;
                    });
                    this.observeEntrySize(entry);
                    this.scheduleReloadEntrySizes();
                };
                this.select.onEntryAdded.add(initEntry);
                this.select.onEntryRemoved.add(entry => {
                    this.entryTransitionReifect?.detach(entry);
                    this.customReifect?.detach(entry);
                    if (entry instanceof Element)
                        this.entrySizeObserver?.unobserve(entry);
                    this.scheduleReloadEntrySizes();
                });
                super.initialize();
                core.gradum(this).setStyles({ display: "inline-block", position: "relative", overflow: "hidden" });
                // Entries set via create({values: [...]}) fire onEntryAdded before initialize() has a
                // chance to add the callback above. Replay initEntry for any such pre-existing entries.
                this.entries.forEach(initEntry);
            }
            opacity = __runInitializers(this, _opacity_initializers, void 0);
            /**
             * @description The wheel's extent on either side of its centre, in pixels. Assign a single number to
             * use it symmetrically.
             */
            set size(value) {
            }
            get size() {
                return;
            }
            /**
             * @description The reifect animating entries as they move through the wheel. Assign reifect properties
             * to build one. It is attached to every existing entry on assignment.
             */
            set entryTransitionReifect(value) {
                if (!value)
                    return;
                if (this.entries.length > 0)
                    value.attach(...this.entries);
            }
            get entryTransitionReifect() {
                return;
            }
            set transitionDuration(value) {
                if (value <= 0)
                    return;
                if (!this.entryTransitionReifect)
                    this.entryTransitionReifect = new core.Reifect({});
                this.entryTransitionReifect.styles = `transition: transform ${value}s ease-in-out, opacity ${value}s ease-in-out`;
            }
            /**
             * @description An extra reifect applied to entries alongside the built-in transition, for styling beyond
             * position and scale. Assign reifect properties to build one, or `null` to remove it.
             */
            set customReifect(value) {
                if (this.customReifect && this.entries.length > 0)
                    this.customReifect.attach(...this.entries);
            }
            get customReifect() {
                return;
            }
            _closeOnClick = (__runInitializers(this, _opacity_extraInitializers), () => this.open = false);
            set alwaysOpen(value) {
                if (value)
                    core.gradum(document.body).removeListener(core.DefaultEventName.click, this._closeOnClick);
                else
                    core.gradum(document.body).on(core.DefaultEventName.click, this._closeOnClick);
                this.open = value;
            }
            set open(value) {
                core.gradum(this).setStyle("overflow", value ? "visible" : "hidden");
                // When opening, entries may have had zero layout size if the wheel was off-screen or
                // hidden when first populated. Reload now that the wheel is visible.
                if (value)
                    this.scheduleReloadEntrySizes();
            }
            /**
             * @readonly
             * @description Whether the wheel scrolls vertically.
             */
            get isVertical() {
                return this.direction === core.Axis.vertical;
            }
            /** Fractional index — integer when snapped, fractional mid-drag. */
            get index() {
                return this._index;
            }
            set index(value) {
                this._index = value;
                this.select.selectByIndex(core.trim(Math.round(value), this.entries.length - 1));
            }
            // -------------------------------------------------------------------------
            // Position
            // -------------------------------------------------------------------------
            /**
             * @description How far the wheel is scrolled, in pixels from its start. Assigning clamps the value to
             * the draggable range, updates the selected index, and restyles every entry.
             */
            get currentPosition() {
                return this._currentPosition;
            }
            set currentPosition(value) {
                if (!this.sizePerEntry.length)
                    return;
                const min = -this.dragLimitOffset - this.sizePerEntry[0] / 2;
                const max = this.totalSize + this.dragLimitOffset - this.sizePerEntry[this.sizePerEntry.length - 1] / 2;
                this._currentPosition = Math.min(Math.max(value, min), max);
                this._index = this.positionToIndex(this._currentPosition);
                this.applyAllEntryStyles();
            }
            /**
             * @function computeDragDelta
             * @protected
             * @description Convert a drag delta into movement along the wheel's axis, inverted so dragging one way
             * scrolls the entries the other.
             * @param {Point} delta - The pointer's movement.
             * @returns {number} The distance to scroll, in pixels.
             */
            computeDragDelta(delta) {
                return -delta[this.isVertical ? "y" : "x"];
            }
            // -------------------------------------------------------------------------
            // Layout
            // -------------------------------------------------------------------------
            /**
             * @function destroy
             * @description Stop following the entries' sizes. Called when the wheel is destroyed; there is no need
             * to call it by hand.
             */
            destroy() {
                this.entrySizeObserver?.disconnect();
                this.entrySizeObserver = undefined;
                return this;
            }
            /**
             * @function scheduleReloadEntrySizes
             * @description Re-measure on the next animation frame, once however many times this is called before it
             * comes round. What to use when what changed will only have been laid out by then — an entry just
             * added, the wheel just opened, an entry's content just replaced.
             */
            scheduleReloadEntrySizes() {
                if (this.reloadScheduled)
                    return;
                this.reloadScheduled = true;
                requestAnimationFrame(() => {
                    this.reloadScheduled = false;
                    this.reloadEntrySizes();
                });
            }
            /**
             * @description Start following an entry's size, so the wheel re-measures when what is inside the entry
             * changes rather than only when the entries themselves do. Does nothing where `ResizeObserver` is not
             * available, leaving {@link GradumSelectWheel.reloadEntrySizes} as the way to say so by hand.
             * @param {EntryType} entry - The entry to follow.
             * @protected
             */
            observeEntrySize(entry) {
                if (typeof ResizeObserver === "undefined" || !(entry instanceof Element))
                    return;
                if (!this.entrySizeObserver)
                    this.entrySizeObserver =
                        new ResizeObserver(() => this.scheduleReloadEntrySizes());
                this.entrySizeObserver.observe(entry);
            }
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
            reloadEntrySizes() {
                this.sizePerEntry.length = 0;
                this.positionPerEntry.length = 0;
                this.totalSize = 0;
                this.entries.forEach(entry => {
                    const size = entry[this.isVertical ? "offsetHeight" : "offsetWidth"];
                    this.sizePerEntry.push(size);
                    this.positionPerEntry.push(this.totalSize);
                    this.totalSize += size;
                });
                if (!this.sizePerEntry.length) {
                    this._currentPosition = 0;
                    return;
                }
                // If the wheel or its ancestors weren't in layout yet (e.g. off-screen, hidden, or
                // added to the DOM after entries were created), all sizes read as 0. Retry next frame
                // so the browser has time to perform layout.
                if (this.totalSize === 0) {
                    this.scheduleReloadEntrySizes();
                    return;
                }
                this._currentPosition = this.indexToPosition(this._index);
                this.applyAllEntryStyles();
                if (this.selectedIndex >= 0)
                    this.applyTransition();
            }
            /**
             * @function indexToPosition
             * @protected
             * @description Get the scroll position at which the given entry sits at the centre of the wheel.
             * @param {number} index - The entry's index.
             * @returns {number} The corresponding scroll position, in pixels.
             */
            indexToPosition(index) {
                if (!this.sizePerEntry.length)
                    return 0;
                if (index < 0)
                    return -Math.abs(index) * this.sizePerEntry[0];
                if (index >= this.sizePerEntry.length)
                    return this.totalSize - this.sizePerEntry[this.sizePerEntry.length - 1] / 2;
                const floor = core.trim(Math.floor(index), this.sizePerEntry.length - 1);
                return this.positionPerEntry[floor] + this.sizePerEntry[floor] * (index - Math.floor(index));
            }
            /**
             * @function positionToIndex
             * @protected
             * @description Get the entry index a scroll position corresponds to. The result is fractional between
             * entries, which is what drives the wheel's scaling mid-drag.
             * @param {number} position - The scroll position, in pixels.
             * @returns {number} The fractional entry index.
             */
            positionToIndex(position) {
                if (!this.positionPerEntry.length)
                    return 0;
                let i = 0;
                while (i < this.positionPerEntry.length - 1 && this.positionPerEntry[i + 1] <= position)
                    i++;
                if (i >= this.sizePerEntry.length - 1)
                    return i;
                return i + Math.min((position - this.positionPerEntry[i]) / (this.sizePerEntry[i] || 1), 1);
            }
            /**
             * @function snapToNearest
             * @protected
             * @description Settle the wheel on the entry nearest its current position and select it. Called when a
             * drag ends.
             */
            snapToNearest() {
                const nearest = core.trim(Math.round(this.positionToIndex(this._currentPosition)), this.entries.length - 1);
                this.index = nearest;
                this._currentPosition = this.indexToPosition(nearest);
                this.applyAllEntryStyles();
            }
            // -------------------------------------------------------------------------
            // Transition (overrides GradumSelectElement — wheel sizes to selected entry directly)
            // -------------------------------------------------------------------------
            /**
             * @function applyTransition
             * @protected
             * @description Scroll the wheel to the selected entry and size the wheel to match it. Overrides the base
             * selection behaviour, which sizes to the entry element instead.
             */
            applyTransition() {
                const i = this.selectedIndex;
                if (i < 0)
                    return;
                this._index = i;
                this._currentPosition = this.indexToPosition(i);
                this.applyAllEntryStyles();
                // Size container to selected entry
                if (this.sizePerEntry.length) {
                    const entry = this.entries[i];
                    const w = this.isVertical ? entry.offsetWidth : this.sizePerEntry[i];
                    const h = this.isVertical ? this.sizePerEntry[i] : entry.offsetHeight;
                    core.$(this).setStyles({ width: `${w}px`, height: `${h}px` });
                }
            }
            // -------------------------------------------------------------------------
            // Styling
            // -------------------------------------------------------------------------
            /**
             * @function applyAllEntryStyles
             * @protected
             * @description Restyle every entry for the current scroll position. Styles are applied instantly while
             * dragging, so transforms are not queued behind a frame and left visibly lagging the pointer.
             */
            applyAllEntryStyles() {
                // Apply instantly during drag so transforms aren't queued behind a rAF while a CSS
                // transition is still active on the element, which would cause visual lag.
                const instant = this.dragging;
                this.entries.forEach((el, i) => {
                    const translationValue = (this.positionPerEntry[i] ?? 0) - this._currentPosition;
                    if (this.customReifect) {
                        this.customReifect.apply(el, { recomputeProperties: true });
                    }
                    else {
                        this.computeAndApplyStyling(el, translationValue, undefined, instant);
                    }
                });
            }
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
            computeAndApplyStyling(element, translationValue, size = this.size, instant = false) {
                const bound = translationValue > 0 ? size.max : size.min;
                const opacityValue = core.linearInterpolation(translationValue, 0, bound, this.opacity.max, this.opacity.min);
                const scaleValue = core.linearInterpolation(translationValue, 0, bound, this.scale.max, this.scale.min);
                // `transition` is a "chainable style field" — Reifect.unapply() clears its own
                // resolved state but reloadReifectsChainableStyles() only writes keys that still
                // have an active contribution, so the old inline transition is never explicitly
                // removed. Writing "none" here overrides it every drag frame.
                let styles = {
                    left: "50%",
                    top: "50%",
                    opacity: opacityValue,
                    ...(instant && { transition: "none" }),
                    transform: `translate3d(
                calc(${!this.isVertical ? translationValue : 0}px - 50%),
                calc(${this.isVertical ? translationValue : 0}px - 50%),
                0) scale3d(${scaleValue}, ${scaleValue}, 1)`,
                };
                if (this.generateCustomStyling)
                    styles = this.generateCustomStyling({
                        element, translationValue, opacityValue, scaleValue, size, defaultComputedStyles: styles,
                    });
                core.$(element).setStyles(styles, instant);
            }
            // -------------------------------------------------------------------------
            // Timer helpers
            // -------------------------------------------------------------------------
            /**
             * @function clearOpenTimer
             * @protected
             * @description Cancel the pending timer that would close the wheel.
             */
            clearOpenTimer() {
                if (this.openTimer)
                    clearTimeout(this.openTimer);
            }
            /**
             * @function setOpenTimer
             * @protected
             * @description Restart the timer that closes the wheel once {@link GradumSelectWheel.openTimeout} elapses.
             */
            setOpenTimer() {
                this.clearOpenTimer();
                if (typeof this.openTimeout !== "number" || this.openTimeout < 0)
                    return;
                this.openTimer = setTimeout(() => this.open = false, this.openTimeout);
            }
        };
    })();
    core.define(GradumSelectWheel);

    exports.GradumButton = GradumButton;
    exports.GradumButtonPopup = GradumButtonPopup;
    exports.GradumContentSwitch = GradumContentSwitch;
    exports.GradumDrawer = GradumDrawer;
    exports.GradumDropdown = GradumDropdown;
    exports.GradumIcon = GradumIcon;
    exports.GradumIconSwitch = GradumIconSwitch;
    exports.GradumIconToggle = GradumIconToggle;
    exports.GradumInput = GradumInput;
    exports.GradumLabelElement = GradumLabelElement;
    exports.GradumMarkingMenu = GradumMarkingMenu;
    exports.GradumMarkingMenuInteractor = GradumMarkingMenuInteractor;
    exports.GradumNumericalInput = GradumNumericalInput;
    exports.GradumPopup = GradumPopup;
    exports.GradumRichElement = GradumRichElement;
    exports.GradumSelect = GradumSelect;
    exports.GradumSelectElement = GradumSelectElement;
    exports.GradumSelectInputEvent = GradumSelectInputEvent;
    exports.GradumSelectWheel = GradumSelectWheel;
    exports.drawer = drawer;
    exports.lightDismiss = lightDismiss;

    return exports;

})({}, GradumCore);
