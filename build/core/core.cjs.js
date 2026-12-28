/**
 * @typedef {Object} KeyType
 * @group Core Types
 * @category Primitives
 *
 * @description Any value usable as an object key. Key paths throughout the MVC layer — model data,
 * observers, {@link GradumNestedMap} — are arrays of these.
 */

/**
 * @typedef {Object} FlatKeyType
 * @group Core Types
 * @category Primitives
 *
 * @description A whole key path collapsed into one value, so a nested entry can be addressed without an
 * array. Fully numeric paths flatten to a number; anything else to a `"k0|k1|k2"` string.
 */

/**
 * @typedef {Object} FlexRect
 * @group Core Types
 * @category Primitives
 *
 * @description A rectangle where every field is optional, for describing only the edges you care about.
 * Sides and dimensions may be mixed, and any that are omitted are left to the caller to infer.
 * @property {number} [top] - Distance from the top edge.
 * @property {number} [bottom] - Distance from the bottom edge.
 * @property {number} [left] - Distance from the left edge.
 * @property {number} [right] - Distance from the right edge.
 * @property {number} [x] - Horizontal origin.
 * @property {number} [y] - Vertical origin.
 * @property {number} [width] - Width of the rectangle.
 * @property {number} [height] - Height of the rectangle.
 */

/**
 * @typedef {Object} Coordinate
 * @group Core Types
 * @category Primitives
 *
 * @template Type - The type of each component. Defaults to `number`.
 * @description A pair of values on the x and y axes. Generic so the same shape can carry something other
 * than numbers, such as a coordinate per axis expressed as a range.
 * @property {Type} x - The horizontal component.
 * @property {Type} y - The vertical component.
 */

/**
 * @typedef {Object} PartialRecord
 * @group Core Types
 * @category Primitives
 *
 * @template {keyof any} Property - The union of allowed keys.
 * @template Value - The type stored at each key.
 * @description A `Record` whose every key is optional. Use it to accept any subset of a known set of keys.
 */

/**
 * @typedef {Object} StoreChange
 * @group MVC
 * @category Store
 *
 * @description One change a {@link ModelStore} reports about a container it observes.
 * - `set` / `delete`: the entry at `key` was written or removed.
 * - `insert` / `remove`: `count` entries were inserted or removed in a list, starting at `index`. Later
 * entries moved accordingly.
 * @property {"set" | "delete" | "insert" | "remove"} type - What happened.
 * @property {KeyType} [key] - The entry written or removed, for `set` and `delete`.
 * @property {number} [index] - Where the entries were inserted or removed, for `insert` and `remove`.
 * @property {number} [count] - How many entries were inserted or removed, for `insert` and `remove`.
 */

/**
 * @typedef {Object} StoreMapping
 * @group MVC
 * @category Store
 *
 * @template Type - The type the model holds.
 * @template Raw - What the data holds instead.
 * @description How a {@link ModelStore} stores values of a type its data can't hold as they are.
 * @property {abstract new (...args: any[]) => Type} type - The type to convert.
 * @property {(value: Type) => Raw} encode - Turns a value into what is stored.
 * @property {(raw: Raw) => Type} decode - Turns a stored value back into the type.
 */

/**
 * @typedef {Object} StoreClass
 * @group MVC
 * @category Store
 *
 * @template {ModelStore} Store - The store the class builds.
 * @description A {@link ModelStore} class, as given to {@link GradumModel.register}.
 */

/**
 * @typedef {Object} StoreRegistrationOptions
 * @group MVC
 * @category Store
 *
 * @description Options for {@link GradumModel.register}.
 * @property {number} [priority] - Rank among registered stores: the highest that claims some data is used
 * for it. Defaults to ten more than the highest priority registered so far.
 */

/**
 * @typedef {Object} GradumModelProxy
 * @group MVC
 * @category Model
 *
 * @template {object} DataType - The type of the wrapped data.
 * @template {KeyType} IdType - The type of the data's ID.
 * @description Plain data that reads and writes through a {@link GradumModel}, as returned by
 * {@link GradumModel.from}. Use the keys of the data directly; reach the backing model through `$model`.
 * @property {GradumModel} $model - The model backing this data.
 */

/**
 * @typedef {Object} GradumModelProperties
 * @group MVC
 * @category Model
 *
 * @template DataType - The type of data stored in the model.
 * @template IdType - The type of the data's ID.
 * @description Configuration object used when creating a {@link GradumModel}.
 * @property {IdType} [id] - Optional ID attached to the model. Useful to reference the data in a nested structure.
 * @property {DataType} [data] - Initial data.
 * @property {boolean} [initialize] - If true, {@link GradumModel.initialize} is called immediately after
 * construction.
 * @property {boolean} [enabledCallbacks=true] - Whether change callbacks and observers run.
 * @property {boolean} [bubbleChanges=false] - Whether changes in nested models are announced by this one too.
 * @property {boolean} [makeSignals] - If true, a signal is made for every entry of the data.
 * @property {StoreClass | ModelStore} [store] - The {@link ModelStore} to hold the data in, whatever it is.
 * By default, the store is picked from the data among the registered ones.
 */

/**
 * @typedef {Object} GradumObserverProperties
 * @group MVC
 * @category Model
 *
 * @template DataType - The type of data handled by the observer.
 * @template {object} ComponentType - The instance type created and managed by the observer.
 * @template {KeyType} DataKeyType - The per-item key type.
 * @description Options and lifecycle callbacks used to create a new {@link GradumObserver}.
 * *Note: `self` is the second argument of `onAdded` but the third of `onUpdated` and `onDeleted`, which take
 * the existing instance in second place.*
 * @property {new (...args: any[]) => GradumObserver<DataType, ComponentType, DataKeyType>} [customConstructor] -
 * Observer subclass to instantiate instead of the default {@link GradumObserver}.
 * @property {number} [depth] - How many levels below the attached path to watch. Defaults to the depth
 * implied by the key path the observer is registered on.
 * @property {boolean} [initialize] - If `true`, the observer is initialized on creation, so it immediately
 * reports every entry already present.
 * @property {(data: DataType, self: GradumObserver, ...keys: KeyType[]) => ComponentType | void} [onAdded] -
 * Called when a change is reported at a key path with no instance yet. Return an instance to have it stored
 * and handed back to later callbacks.
 * @property {(data: DataType, instance: ComponentType, self: GradumObserver, ...keys: KeyType[]) => void} [onUpdated] -
 * Called when an entry that already has an instance changes.
 * @property {(data: DataType, instance: ComponentType, self: GradumObserver, ...keys: KeyType[]) => void} [onDeleted] -
 * Called when an entry is removed.
 * @property {(prevData: DataType, newData: DataType, instance: ComponentType, self: GradumObserver, ...keys: KeyType[]) => boolean} [replaceOnUpdate] -
 * Called before `onUpdated`. Return `true` to destroy the existing instance and create a fresh one through
 * `onAdded` instead of updating it in place.
 * @property {(self: GradumObserver) => void} [onInitialize] - Called when the observer is initialized.
 * @property {(self: GradumObserver) => void} [onDestroy] - Called when the observer is destroyed.
 */

/**
 * @typedef {Object} GradumNestedModelOptions
 * @group MVC
 * @category Model
 *
 * @description Options for {@link GradumModel.setNested}.
 * @property {boolean} [isolated=false] - Leave the parent model's data untouched: the provided model's data
 * is not stored in it. Use it when that data already lives elsewhere (a Y.js type can only have one parent).
 */

/**
 * @typedef {Object} SignalEntry
 * @group Decorators
 * @category Signal
 *
 * @template Type - The type of the value held by the signal.
 * @description The read/write/subscribe surface shared by every signal. {@link SignalBox} adds
 * the ergonomic wrappers on top of this.
 * @property {() => Type} get - Read the current value.
 * @property {(value: Type) => void} set - Store a new value. Subscribers run only if the value actually changed.
 * @property {(updater: (previous: Type) => Type) => void} update - Store a new value derived from the previous one.
 * @property {(fn: SignalSubscriber) => () => void} sub - Subscribe to change notifications. Returns a function that
 * unsubscribes.
 * @property {() => void} emit - Notify subscribers without changing the value. Use it after mutating structural
 * data in place, which `set` cannot detect.
 *
 * @example
 * ```ts
 * const count: SignalEntry<number> = signal(0);
 * const unsub = count.sub(() => console.log("count:", count.get()));
 * count.set(1); // logs "count: 1"
 * count.update(c => c + 1); // logs "count: 2"
 * unsub();
 * ```
 */

/**
 * @typedef {Object} SignalBox
 * @group Decorators
 * @category Signal
 *
 * @template Type - The type of the value held by the signal.
 * @description A {@link SignalEntry} that can also be used directly as its underlying value. It
 * coerces to the inner value in string, number, and JSON contexts, so it can usually be dropped in
 * wherever the raw value was expected.
 * @property {Type} value - The current value. Mirrors `get()` and `set()`.
 * @property {() => Type} toJSON - The raw value, used by `JSON.stringify`.
 * @property {() => Type} valueOf - The raw value, used in arithmetic and comparison.
 * @property {(hint: "default" | "number" | "string") => string | number} [Symbol.toPrimitive] - Coerces to a number
 * for the `"number"` hint, and to a string for `"string"` and `"default"`.
 *
 * @example
 * ```ts
 * const count: SignalBox<number> = signal(0);
 *
 * // Read
 * console.log(count.get()); // 0
 * console.log(count.value); // 0
 * console.log(+count); // 0
 *
 * // Write
 * count.set(5);
 * count.value = 6;
 * count.update(v => v + 1); // 7
 *
 * // JSON / string
 * console.log(`${count}`); // "7"
 * console.log(JSON.stringify(count)); // 7
 *
 * // Reactivity
 * const unsub = count.sub(() => console.log("changed to", count.get()));
 * count.set(8); // triggers subscriber
 * unsub();
 * ```
 */

/**
 * @typedef {Object} DataSignalOptions
 * @group Decorators
 * @category Signal
 *
 * @description Options for {@link dataSignal}, given after its key path.
 * @property {Function} [type] - The type the field holds. Its value is read back as that type when its store
 * keeps it in another form, through a mapping added with {@link ModelStore.addMapping}.
 */

/**
 * @typedef {Object} GradumViewProperties
 * @group MVC
 * @category View
 *
 * @template {object} ElementType - The type of the element the view renders.
 * @template {GradumModel} ModelType - The element's model type.
 * @template {GradumEmitter} EmitterType - The element's emitter type.
 * @description Properties used to construct a {@link GradumView}.
 * @property {ElementType} element - The element this view renders into.
 * @property {ModelType} [model] - The model the view reads from. Omit for a view with no state of its own.
 * @property {EmitterType} [emitter] - The emitter shared with the element and its operators.
 */

/**
 * @typedef {Object} GradumOperatorProperties
 * @group MVC
 * @category Operator
 *
 * @extends {GradumViewProperties}
 * @template {object} ElementType - The type of the element.
 * @template {GradumView} ViewType - The element's view type, if any.
 * @template {GradumModel} ModelType - The element's model type, if any.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if any.
 *
 * @description  Options used to create a new {@link GradumOperator} attached to an element.
 * @property {ViewType} [view] - The MVC view.
 */

/**
 * @typedef {Object} PreventDefaultOptions
 * @group GradumSelector
 * @category Events
 *
 * @description The long form of {@link GradumSelector.preventDefaults}, for naming which event types the
 * decision should reach and what else to do with them. The short forms — a boolean or a predicate — are
 * this with everything but `on` left at its default.
 * @property {string[]} [types] - List of event types to affect. If omitted, defaults to {@link BasicInputEvents}.
 * @property {"capture" | "bubble"} [phase] - Which phase to prevent. Defaults to `"bubble"`.
 * @property {false | "stop" | "immediate"} [stop] - Whether to stop propagation when handling the event:
 * - `false`: do not stop propagation,
 * - `"stop"`: call `stopPropagation`,
 * - `"immediate"`: call `stopImmediatePropagation`.
 * @property {boolean | ((type: string, e: Event) => boolean)} [on=true] - The decision itself: whether to
 * cancel, or a predicate deciding per event.
 * @property {boolean} [clearPreviousListeners] - If true, clears previously installed prevent-default listeners
 * before installing new ones.
 * @property {GradumEventManager} [manager] - Event manager to use. Defaults to {@link GradumEventManager.instance}.
 */

/**
 * @typedef {Object} PreventDefaultsSetting
 * @group GradumSelector
 * @category Events
 *
 * @description What {@link GradumSelector.preventDefaults} accepts: `true` or `false` to settle it for a
 * subtree, a predicate to decide per event, or {@link PreventDefaultOptions} to also say which event types
 * the decision should reach.
 */

/**
 * @typedef {Object} ListenerProperties
 * @group Components
 * @category Data Structures
 *
 * @template {Node} TargetType - The type of the event target.
 * @template {ListenerCallback<TargetType>} CallbackType - The type of the callback executed by this listener.
 * @description Configuration object used to construct a {@link Listener}.
 * @property {string} type - Event type (e.g., `"click"`, `"pointermove"`).
 * @property {CallbackType} callback - Listener callback.
 * @property {TargetType} [target] - Target node.
 * @property {string} [toolName] - Tool name to bind this listener to (if applicable).
 * @property {ListenerOptions} [options] - Options controlling registration and execution behaviors.
 * @property {GradumEventManager} [manager] - Event manager to use. Defaults to {@link GradumEventManager.instance}.
 */

/**
 * @typedef {Object} MatchListenerProperties
 * @group Components
 * @category Data Structures
 *
 * @extends ListenerProperties
 * @template {Node} TargetType - The type of the event target.
 * @template {ListenerCallback<TargetType>} CallbackType - The type of the callback executed by this listener.
 * @description A partial {@link ListenerProperties} used as a search pattern by {@link Listener.match}.
 * Only the fields present are compared, so an empty pattern matches every listener.
 * @property {string[]} [optionsToSkip] - Option keys to ignore when comparing `options`.
 */

/**
 * @typedef {Object} ListenerOptions
 * @group Components
 * @category Data Structures
 * @extends AddEventListenerOptions
 * @description Options used for listeners.
 * @property {boolean} [checkConstrainers] - If true, checks constrainers before execution. Defaults to true.
 * @property {boolean} [solveConstrainers] - If true, triggers constrainer solving after execution. Defaults to true.
 * @property {number} [throttleEveryFrames] - Throttle execution to at most once every N animation frames.
 * @property {number} [throttleEveryMs] - Throttle execution to at most once every N milliseconds.
 */

/**
 * @typedef {Object} GradumInteractorProperties
 * @group MVC
 * @category Interactor
 *
 * @extends {GradumOperatorProperties}
 * @template {object} ElementType - The type of the element.
 * @template {GradumView} ViewType - The element's view type, if any.
 * @template {GradumModel} ModelType - The element's model type, if any.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if any.
 *
 * @description  Options used to create a new {@link GradumInteractor} attached to an element.
 * @property {string} [toolName] - The name of the tool (if any) that the event listeners will listen for.
 * @property {Node} [target] - The target that will listen for the events. Defaults to `this.element`.
 * @property {PartialRecord<DefaultEventNameKey, ListenerOptions>} [listenerOptions] - Custom default options to define
 * for all listeners.
 * @property {GradumEventManager} [manager] - The event manager instance the listeners should register against. Defaults
 * to `GradumEventManager.instance`.
 */

/**
 * @typedef {Object} MakeToolOptions
 * @group GradumSelector
 * @category Tools
 *
 * @description Options used to create a new tool attached to an element via {@link GradumSelector.makeTool}.
 * @property {() => void} [onActivate] - Function to execute when the tool is activated.
 * @property {() => void} [onDeactivate] - Function to execute when the tool is deactivated.
 * @property {(target: Node, toolInstance: object) => void} [onEngage] - Function to execute when this element
 * becomes the one the tool is being used through. Handed the tool object the behaviors will run against: this
 * element's `instance` if it has one.
 * @property {(target: Node, toolInstance: object) => void} [onDisengage] - Function to execute when another
 * element takes over.
 * @property {DefaultEventNameEntry} [activationEvent] - Custom activation event to listen to. Defaults to the
 * default click event name. Ignored while the tool is embedded (see {@link GradumSelector.embedTool}).
 * @property {ClickMode} [clickMode] -  Click mode that will hold this tool when activated. Defaults to `ClickMode.left`.
 * @property {(element: Gradum<Element>, manager: GradumEventManager) => void} [customActivation] - Custom activation
 * function. If provided, is called with `(el, manager)` to define when the tool is activated.
 * @property {string} [key] - Optional keyboard key to map to this tool. When pressed, it will be set as the current key tool.
 * @property {string[]} [variationOf] - Names of the tools this one is a variation of. An element that ignores any of
 * them ignores this tool too.
 * @property {string} [curryOf] - Name of the tool this one was curried from. Read by
 * {@link GradumSelector.toolIsCurryOf}.
 * @property {object} [instance] - The tool object of this element. While this element is the one the tool is used
 * through, the tool's `@behavior` methods run on it, so its own fields are the ones they read. A {@link GradumTool}
 * gives itself.
 * @property {string | string[]} [activeClasses] - Class or classes marking that this tool is active.
 * @property {Element} [activeClassesTarget] - What carries the active classes. Defaults to `document.body`.
 * @property {GradumEventManager} [manager] - The event manager instance this tool should register against. Defaults
 * to `GradumEventManager.instance`.
 */

/**
 * @typedef {Object} ToolBehaviorCallback
 * @group GradumSelector
 * @category Tools
 *
 * @description Function signature for a tool behavior. Returning `true` marks the behavior as handled/consumed,
 * leading to stopping the propagation of the event.
 * @param {Event} event - The original DOM/Gradum event.
 * @param {Node} target - The node the behavior should operate on (the object or its embedded target).
 * @param {ToolBehaviorOptions} [options] - Additional info (embedded context, etc.).
 * @returns {boolean} Whether to stop the propagation.
 */

/**
 * @typedef {Object} ToolBehaviorOptions
 * @group GradumSelector
 * @category Tools
 *
 * @description Options object passed to tool behaviors at execution time.
 * @property {boolean} [isEmbedded] - Indicates if the tool is embedded in a target node.
 * @property {Node} [embeddedTarget] - The target of the tool, if it is embedded.
 * @property {Node} [originalTarget] - The object the action was first performed on. Differs from the behavior's
 * target only when the action is repeated on other objects, such as a whole selection. Take measurements that
 * compare the pointer with an object, such as an angle, from this one, and apply the result to the target.
 * @property {object} [toolInstance] - The tool object of the element the tool is being used through, if it has one
 * (see {@link MakeToolOptions}). `@behavior` methods run on it.
 */

/**
 * @typedef {Object} GradumToolProperties
 * @group MVC
 * @category Tool
 *
 * @extends GradumOperatorProperties
 * @extends MakeToolOptions
 *
 * @template {object} ElementType - The type of the element.
 * @template {GradumView} ViewType - The element's view type, if any.
 * @template {GradumModel} ModelType - The element's model type, if any.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if any.
 *
 * @description Options used to create a new {@link GradumTool} attached to an element.
 * @property {string} [toolName] - The name of the tool.
 * @property {Node} [embeddedTarget] - If the tool is embedded, its target.
 */

/**
 * @typedef {Object} CurryToolProperties
 * @group MVC
 * @category Tool
 *
 * @template {object} ToolType - The type of the tool being curried.
 * @description What {@link GradumTool.curry} takes: any of the tool's own properties, plus the one below.
 * @property {boolean} [inheritIgnore=true] - Whether elements that ignore the original tool also ignore the
 * variation. If `false`, only ignoring the variation by its own name has an effect on it.
 */

/**
 * @typedef {Object} NodeListType
 * @group Components
 * @category Data Structures
 *
 * @template {object} EntryType - The type of the nodes held in the collection.
 * @description Anything a {@link GradumNodeList} accepts as a source of entries: another list, a live DOM
 * `HTMLCollection` or `NodeListOf`, a `Set`, or a plain array. Live DOM collections keep reflecting the
 * document after being added, so the list stays in sync with them.
 */

/**
 * @typedef {Object} NodeListSlot
 * @group Components
 * @category Data Structures
 *
 * @template {object} EntryType - The type of the nodes held in the collection.
 * @description One slot of a {@link GradumNodeList}: either a single entry, or a whole sub-collection
 * counted as one position. Unlike {@link NodeListType} it excludes `Set` and array, which are flattened
 * into individual slots when added.
 */

/**
 * @typedef {Object} MakeConstrainerOptions
 * @group GradumSelector
 * @category Constrainers
 *
 * @description Options for turning an object into a constrainer with
 * {@link GradumSelector.makeConstrainer}.
 * @property {() => void} [onActivate] - Callback function to execute when the constrainer is activated.
 * @property {() => void} [onDeactivate] - Callback function to execute when the constrainer is deactivated.
 * @property {number} [priority] - The priority of the constrainer. Higher priority constrainers (lower number) should
 * be resolved first. Defaults to 10.
 * @property {boolean} [active] - Whether the constrainer is active. Defaults to true.
 * @property {GradumConstrainer} [attachedInstance] - The optional GradumConstrainer instance to attach to the constrainer.
 */

/**
 * @typedef {Object} ConstrainerCallbackProperties
 * @group GradumSelector
 * @category Constrainers
 *
 * @description The context handed to a solver as its first argument, naming the constrainer, the object
 * being processed, and the event that triggered it. Passed when solving through
 * {@link GradumSelector.solveConstrainer}.
 * @property {string} [constrainer] - The targeted constrainer. Defaults to `currentConstrainer`.
 * @property {object} [constrainerHost] - The object to which the target constrainer is attached.
 * @property {object} [target] - The current object being processed by the solver. Property set by
 * {@link GradumSelector.solveConstrainer} when processing every object in the constrainer's list.
 * @property {Event} [event] - The event (if any) that fired the resolving of the constrainer.
 * @property {string} [eventType] - The type of the event.
 * @property {Node} [eventTarget] - The target of the event.
 * @property {string} [toolName] - The name of the active tool when the event was fired.
 * @property {ListenerOptions} [eventOptions] - The options of the event.
 * @property {GradumEventManager} [manager] - The event manager that captured the event. Defaults to the first
 * instantiated event manager.
 */

/**
 * @typedef {Object} ConstrainerMutatorProperties
 * @group GradumSelector
 * @category Constrainers
 *
 * @extends ConstrainerCallbackProperties
 * @template Type - The type of the value to mutate.
 * @description The context handed to a mutator as its first argument, naming which mutator to run and the
 * value it should transform. Passed when mutating through {@link GradumSelector.mutate}.
 * @property {string} [mutation] - The name of the mutator to execute.
 * @property {Type} [value] - The value to mutate.
 */

/**
 * @typedef {Object} ConstrainerAddCallbackProperties
 * @group GradumSelector
 * @category Constrainers
 * @template {ConstrainerChecker | ConstrainerMutator | ConstrainerSolver} Type - The type of callback.
 *
 * @description Options for registering a checker, mutator, or solver on an existing constrainer.
 * @property {string} [name] - The name of the callback to add.
 * @property {Type} [callback] - The callback to add.
 * @property {string} [constrainer] - The constrainer to add the callback to.
 * @property {number} [priority] - The priority of the callback.
 */

/**
 * @typedef {Object} GradumConstrainerProperties
 * @group MVC
 * @category Constrainer
 *
 * @extends GradumOperatorProperties
 * @extends MakeConstrainerOptions
 *
 * @template {object} ElementType - The type of the element.
 * @template {GradumView} ViewType - The element's view type, if any.
 * @template {GradumModel} ModelType - The element's model type, if any.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if any.
 *
 * @description Options used to create a new {@link GradumConstrainer} attached to an element.
 * @property {string} [constrainerName] - The name of the constrainer.
 */

/**
 * @typedef {Object} SVGTagMap
 * @group Core Types
 * @category SVG Tags
 *
 * @description The SVG tag-to-element map, minus `style`. That one tag is excluded because it collides
 * with the HTML `<style>` element of the same name, which would make the combined tag maps ambiguous.
 */

/**
 * @typedef {Object} ElementTagDefinition
 * @group Core Types
 * @category Element Tags
 * @description Represents an element's definition of its tag and its namespace (both optional).
 * @property {string} [tag="div"] - The HTML tag of the element (e.g., "div", "span", "input"). Defaults to "div."
 * @property {string} [namespace] - The namespace of the element. Defaults to HTML. If "svgManipulation" or "mathML"
 * is provided, the corresponding namespace will be used to create the element. Otherwise, the custom namespace
 * provided will be used.
 */

/**
 * @typedef {Object} GradumElementTagNameMap
 * @group Core Types
 * @category Element Tags
 *
 * @description Maps custom element tag names to their classes. Empty by design — every component adds its
 * own entry by augmenting this interface, which is what folds custom tags into {@link ElementTagMap} so
 * they resolve to a concrete class. Augment it the same way to make your own elements type-aware.
 *
 * @example
 * ```ts
 * declare module "gradum-kit" {
 *    interface GradumElementTagNameMap {
 *       "my-widget": MyWidget;
 *    }
 * }
 * ```
 */

/**
 * @typedef {Object} GradumElementPropertiesMap
 * @group Core Types
 * @category Element Tags
 *
 * @description Maps custom element tag names to their properties types, the counterpart of
 * {@link GradumElementTagNameMap}. Augment it alongside that one so the properties accepted when creating
 * your element are resolved from its tag.
 */

/**
 * @typedef {Object} CloneElementOptions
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

/**
 * @typedef {Object} FeedforwardProperties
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

/**
 * @typedef {Object} GradumProperties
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

/**
 * @typedef {Object} GradumElementProperties
 * @group MVC
 * @category Element Classes
 *
 * @extends GradumProperties
 * @template {GradumView} ViewType - The element's view type, if any.
 * @template {object} DataType - The element's data type, if any.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if any.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if any.
 *
 * @description Object containing properties for configuring a custom HTML element. Is basically GradumProperties
 * without the tag.
 */

/**
 * @typedef {Object} MvcProperties
 * @group MVC
 * @category Configuration
 *
 * @template {GradumView} ViewType - The element's view type, if any.
 * @template {GradumModel} ModelType - The element's model type, if any.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if any.
 *
 * @description The set of MVC pieces attached to an element. Pass one to `defaultProperties` or to
 * {@link GradumSelector.setMvc} to declare which classes fill each role; read the assembled set back from
 * {@link GradumSelector.mvc}. Every role is optional, and each accepts either a ready-made instance or a
 * constructor to build one from.
 * @property {MvcInstanceOrConstructor<ViewType, GradumViewProperties>} [view] - The view (or view constructor) to attach.
 * @property {ModelType | (new (data?: any, dataBlocksType?: "map" | "array") => ModelType)} [model] - The model
 * (or model constructor) to attach.
 * @property {MvcInstanceOrConstructor<EmitterType, ModelType>} [emitter] - The emitter (or emitter constructor) to
 * attach. If not defined, a default GradumEmitter will be created.
 * @property {MvcManyInstancesOrConstructors<GradumOperator, GradumOperatorProperties>} [operators] - The
 * operator, constructor of operator, or array of the latter, to attach.
 * @property {MvcManyInstancesOrConstructors<GradumHandler, ModelType>} [handlers] - The
 * handler, constructor of handler, or array of the latter, to attach.
 * @property {MvcManyInstancesOrConstructors<GradumInteractor, GradumInteractorProperties>} [interactors] - The
 * interactor, constructor of interactor, or array of the latter, to attach.
 * @property {MvcManyInstancesOrConstructors<GradumTool, GradumToolProperties>} [tools] - The
 * tool, constructor of tool, or array of the latter, to attach.
 * @property {MvcManyInstancesOrConstructors<GradumConstrainer, GradumConstrainerProperties>} [constrainers] - The
 * constrainer, constructor of constrainer, or array of the latter, to attach.
 */

/**
 * @typedef {Object} MvcGenerationProperties
 * @group MVC
 * @category Configuration
 *
 * @extends MvcProperties
 * @template {GradumView} ViewType - The element's view type, if any.
 * @template {object} DataType - The element's data type, if any.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if any.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if any.
 * @description Everything {@link MvcProperties} accepts, plus the data to seed the model with and whether
 * to initialize. This is the shape {@link GradumSelector.setMvc} takes, so the pieces can be attached and
 * brought up in one call.
 * @property {DataType} [data] - The data to attach to the model.
 * @property {boolean} [initialize] - Whether to initialize the MVC pieces after setting them or not. Defaults to true.
 */

/**
 * @typedef {Object} GradumHeadlessProperties
 * @group MVC
 * @category Element Classes
 *
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Object containing properties for configuring a headless (non-HTML) element, with possibly MVC properties.
 */

/**
 * @typedef {Object} ContextOptions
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

/**
 * @typedef {Object} ContextLevelTarget
 * @group Event Handling
 * @category GradumContextManager
 *
 * @description What a level can be given to: one object, or a class, for every instance of it and of its
 * subclasses.
 */

/**
 * @typedef {Object} GradumEventManagerStateProperties
 * @group Event Handling
 * @category GradumEventManager
 *
 * @description Whether a {@link GradumEventManager} is running, and which native default actions it
 * suppresses while it does.
 * @property {boolean} [enabled=true] - Whether the manager processes input at all. Set it to `false` to
 * silence every Gradum event without tearing the manager down.
 * @property {boolean} [preventDefaultWheel=false] - Whether to call `preventDefault` on wheel input,
 * suppressing native page zoom and scroll.
 * @property {boolean} [preventDefaultMouse=false] - Whether to call `preventDefault` on mouse input.
 * @property {boolean} [preventDefaultTouch=false] - Whether to call `preventDefault` on touch input,
 * suppressing native scrolling and pinch-zoom.
 */

/**
 * @typedef {Object} EnabledGradumEventTypes
 * @group Event Handling
 * @category GradumEventManager
 *
 * @description Which families of Gradum events a manager fires. The first four switch off input
 * *sources*; the last three switch off *interpretations* the manager derives from them, so you can keep
 * pointer input while dropping, say, drag events. All default to `true`.
 * @property {boolean} [keyEventsEnabled=true] - Whether keyboard input produces {@link GradumKeyEvent}s.
 * @property {boolean} [wheelEventsEnabled=true] - Whether wheel input produces {@link GradumWheelEvent}s.
 * @property {boolean} [mouseEventsEnabled=true] - Whether mouse input is processed.
 * @property {boolean} [touchEventsEnabled=true] - Whether touch input is processed.
 * @property {boolean} [clickEventsEnabled=true] - Whether click, long-press, and click start/end events fire.
 * @property {boolean} [dragEventsEnabled=true] - Whether drag and drag start/end events fire.
 * @property {boolean} [moveEventsEnabled=true] - Whether move events fire.
 */

/**
 * @typedef {Object} GradumEventManagerProperties
 * @group Event Handling
 * @category GradumEventManager
 *
 * @template {GradumEventManagerModel} ModelType - The manager's model type.
 * @description Properties used to construct a {@link GradumEventManager}. Combines the MVC properties of
 * a headless element with {@link GradumEventManagerStateProperties}, {@link EnabledGradumEventTypes}, and
 * the thresholds below.
 * @property {number} [moveThreshold=10] - How far, in pixels, a pointer must travel before the manager
 * treats the interaction as a drag rather than a click.
 * @property {number} [longPressDuration=500] - How long, in milliseconds, a pointer must be held still
 * before a long press fires.
 * @property {boolean | (() => boolean)} [authorizeEventScaling] - Whether fired events compute scaled
 * positions. Pass a callback to decide per event.
 * @property {(position: Point) => Point} [scaleEventPosition] - Converts a screen position into document
 * space for every event this manager fires. Set it to make events aware of a panned or zoomed canvas.
 * @property {GradumContextManager} [contextManager] - The context manager to use. Defaults to a new one.
 */

/**
 * @typedef {Object} GradumEventManagerLockStateProperties
 * @group Event Handling
 * @category GradumEventManager
 *
 * @description A {@link GradumEventManagerStateProperties} override held for the duration of one
 * interaction, together with the node that asked for it. Locking lets an element impose its own
 * prevent-default and enabled settings mid-gesture, then hand them back.
 * @property {Node} [lockOrigin] - The node that established the lock, and the only one that can lift it.
 */

/**
 * @typedef {Object} SetToolOptions
 * @group Event Handling
 * @category GradumEventManager
 *
 * @description Options for {@link GradumEventManager.setTool}, controlling the side effects of making a
 * tool current beyond the assignment itself.
 * @property {boolean} [select=true] - Whether to visually select the tool on every toolbar showing it.
 * @property {boolean} [activate=true] - Whether to fire the tool's activation callback.
 * @property {boolean} [setAsNoAction] - Whether the tool also becomes the one used for
 * `ClickMode.none`. Defaults to `true` when the click mode is `ClickMode.left`.
 */

/**
 * @typedef {Object} GradumRawEventProperties
 * @group Event Handling
 * @category GradumEvents
 *
 * @description The fields every Gradum event is built from. The concrete property types
 * ({@link GradumEventProperties}, {@link GradumDragEventProperties}, ...) extend this with whatever
 * positional data their event carries.
 * @property {ClickMode} [clickMode] - The pointer button or input mode the event belongs to. Defaults to
 * the manager's current click mode.
 * @property {InputDevice} [inputDevice] - The device that produced the event. Defaults to
 * `InputDevice.unknown`.
 * @property {string[]} [keys] - Keys held when the event fired. Defaults to the manager's current keys.
 * @property {GradumEventNameEntry} [eventName] - The name the event is dispatched under.
 * @property {GradumEventNameEntry} [inputEventName] - The name of the input event behind this one. Defaults to
 * `eventName`.
 * @property {GradumEventManager} [eventManager] - The manager firing the event. Defaults to
 * {@link GradumEventManager.instance}.
 * @property {string} [toolName] - The tool the event is attributed to, if any.
 * @property {boolean | (() => boolean)} [authorizeScaling=true] - Whether scaled positions are computed.
 * Pass a callback to decide per read.
 * @property {(position: Point) => Point} [scalePosition] - Converts a screen position into document
 * space. Defaults to returning the position unchanged.
 * @property {EventInit} [eventInitDict] - Native event options, merged over the defaults of `bubbles`
 * and `cancelable` set to `true`.
 */

/**
 * @typedef {Object} GradumEventProperties
 * @group Event Handling
 * @category GradumEvents
 *
 * @description Properties used to construct a {@link GradumEvent}. Extends
 * {@link GradumRawEventProperties} with the single point the event happened at.
 * @property {Point} [position] - The screen position the event was fired from.
 */

/**
 * @typedef {Object} GradumDragEventProperties
 * @group Event Handling
 * @category GradumEvents
 *
 * @description Properties used to construct a {@link GradumDragEvent}. Each map is keyed by pointer id,
 * so a multi-touch drag carries one entry per finger.
 * @property {GradumMap<number, Point>} [origins] - Where each pointer started its drag.
 * @property {GradumMap<number, Point>} [previousPositions] - Where each pointer was on the previous event.
 * @property {GradumMap<number, Point>} [positions] - Where each pointer is now. Its first entry becomes
 * the event's `position`.
 */

/**
 * @typedef {Object} GradumKeyEventProperties
 * @group Event Handling
 * @category GradumEvents
 *
 * @description Properties used to construct a {@link GradumKeyEvent}. Exactly one of the two keys is set,
 * depending on whether the event is a press or a release. Extends {@link GradumEventProperties}: a key event
 * carries a position like any other, defaulting to where the pointer was last seen.
 * @property {string} [keyPressed] - The key that was pressed.
 * @property {string} [keyReleased] - The key that was released.
 * @property {boolean} [repeat] - Whether this is the browser repeating a held key rather than a fresh press.
 */

/**
 * @typedef {Object} GradumWheelEventProperties
 * @group Event Handling
 * @category GradumEvents
 *
 * @description Properties used to construct a {@link GradumWheelEvent}. Extends
 * {@link GradumEventProperties}: a wheel event happens at a position like any other.
 * @property {Point} [delta] - How far the wheel or trackpad scrolled, per axis.
 */

/**
 * @typedef {Object} ScopedKey
 * @group Components
 * @category Data Structures
 *
 * @template KeyType - The per-item key type.
 * @template BlockKeyType - The block-grouping key type.
 * @description An item key together with the block it belongs to, used to address an entry that is
 * scoped to one block rather than to the store as a whole.
 * @property {BlockKeyType} [blockKey] - The block the item belongs to. Omit it to target the default block.
 * @property {KeyType} [key] - The item's key inside that block.
 */

/**
 * @typedef {Object} BlockStoreType
 * @group Components
 * @category Data Structures
 *
 * @template {"array" | "map"} Type - How the blocks are stored. Defaults to `"map"`.
 * @template {object} BlockType - The type of one block.
 * @description The container a nested store keeps its blocks in, resolved from `Type`: a `Map` keyed by
 * block name for `"map"`, or a plain array indexed by position for `"array"`.
 */

/**
 * @typedef {Object} AutoOptions
 * @group Decorators
 * @category Augmentation
 *
 * @template Type - The type of the decorated property.
 * @description Options for configuring the `@auto` decorator.
 * @property {boolean} [override] - If true, will try to override the defined property in `super`.
 * @property {boolean} [cancelIfUnchanged=true] - If true, cancels the setter if the new value is the same as the
 * current value. Defaults to `true`.
 * @property {(value: Type) => Type} [preprocessValue] - Optional callback to execute on the value and preprocess it
 * just before it is set. The returned value will be stored.
 * @property {(value: Type) => void} [callBefore] - Optional function to call before preprocessing and setting the value.
 * @property {(value: Type) => void} [callAfter] - Optional function to call after setting the value.
 * @property {boolean} [setIfUndefined] - If true, will fire the setter when the underlying value is `undefined` and
 * the program is trying to access it (maybe through its getter).
 * @property {boolean} [returnDefinedGetterValue] - If true and a custom getter is defined, the return value of this
 * getter will be returned when accessing the property. Otherwise, the underlying saved value will always be returned.
 * Defaults to `false`.
 * @property {boolean} [executeSetterBeforeStoring] - If true, when setting the value, the setter will execute first,
 * and then the value will be stored. In this case, accessing the value in the setter will return the previous value.
 * Defaults to `false`.
 * @property {Type} [defaultValue] - If defined, whenever the underlying value is `undefined` and trying to be
 * accessed, it will be set to `defaultValue` through the setter before getting accessed.
 * @property {() => Type} [defaultValueCallback] - If defined, whenever the underlying value is `undefined` and
 * trying to be accessed, it will be set to the return value of `defaultValueCallback` through the setter before
 * getting accessed.
 * @property {Type} [initialValue] - If defined, on initialization, the property will be set to `initialValue`.
 * @property {() => Type} [initialValueCallback] - If defined, on initialization, the property will be set to the
 * return value of `initialValueCallback`.
 */

/**
 * @typedef {Object} CacheOptions
 * @group Decorators
 * @category Cache
 *
 * @description Options for configuring the `@cache` decorator.
 *
 * Defines when and how cached values should expire, refresh, or invalidate.
 * These options apply equally to cached **methods**, **getters**, and **accessors**.
 * @property {number} [timeout]
 *  Duration in milliseconds after which the cached value automatically expires.
 *  Useful for time-based caching where values should refresh periodically.
 * @property {string | string[]} [onEvent]
 *  One or more event names (space-separated string or array) that, when fired on the instance,
 *  immediately clear the cache.
 *  This allows integration with custom event systems or reactive models.
 * @property {() => boolean | Promise<boolean>} [onCallback]
 *  Function (sync or async) periodically called to decide whether to invalidate the cache.
 *  If it returns `true`, the cache is cleared.
 * @property {number} [onCallbackFrequency]
 *  Frequency in milliseconds at which `onCallback` should be executed.
 *  Ignored if `onCallback` is not provided.
 * @property {string | Function | (string | Function)[]} [onFieldChange]
 *  One or more property names or methods to watch for changes.
 *  Whenever any of these fields or functions change, the cache for the decorated member is cleared.
 *  Can be a string, a function reference, or an array of both.
 * @property {boolean} [clearOnNextFrame]
 *  If `true`, clears the cache automatically on the **next animation frame** (or equivalent microtask fallback).
 *  Useful when the cached value is only valid for the current render/update cycle.
 */

/**
 * @typedef {Object} DefineOptions
 * @group Decorators
 * @category Registry
 *
 * @description Options object for the {@link define} decorator and imperative function.
 * @property {boolean} [injectAttributeBridge=true] - Whether to inject an `attributeChangedCallback`
 * into the class prototype if one is not already present. When enabled, HTML attribute changes are
 * automatically mirrored to their associated `@observe`-decorated fields, and vice versa.
 */

/**
 * @typedef {Object} RegistryEntry
 * @group Decorators
 * @category Registry
 *
 * @description Represents a single entry in the Gradum Kit class registry, as stored and returned
 * by {@link findRegistered} and related query functions.
 * @property {new (...args: any[]) => any} constructor - The registered class constructor.
 * @property {RegistryCategory | string} category - The category the class was registered under, either
 * passed explicitly to {@link define} or inferred from its inheritance chain. It is a plain string when
 * a custom category was supplied.
 * @property {string} name - The registered name of the class, used as the registry key.
 * Typically the class name as passed to {@link define}.
 * @property {string} [tag] - The custom element tag name associated with this class.
 * Only present for classes registered as custom HTML elements via {@link define}.
 */

/**
 * @typedef {Object} StylesRoot
 * @group GradumSelector
 * @category Style
 *
 * @description A type that represents entities that can hold a <style> object (Shadow root or HTML head).
 */

/**
 * @typedef {Object} StylesType
 * @group GradumSelector
 * @category Style
 *
 * @description A type that represents the types that are accepted as styles entries (mainly by the
 * HTMLElement.setStyles()
 * method). It includes strings, numbers, and records of CSS attributes to strings or numbers.
 */

/**
 * @typedef {Object} RectSpace
 * @group GradumSelector
 * @category Geometry
 *
 * @description The coordinates a rectangle is given in:
 * - `Space.screen` (or `"screen"`): the viewport, as `getBoundingClientRect()` and `GradumEvent.position` give it;
 * - `Space.scaled` (or `"scaled"`): the event manager's scaled space, as `GradumEvent.scaledPosition` gives it. For
 *   a panned or zoomed canvas, that is the canvas's own space, the one its objects' `position` is in;
 * - another object: relative to that object's box, from its top-left corner and along its axes, in screen
 *   pixels.
 */

/**
 * @typedef {Object} RectSource
 * @group GradumSelector
 * @category Geometry
 *
 * @description What an object's rectangle is read from:
 * - `"declared"`: where the object says it is, from its `position`, `size`, `rotation` and `anchor`, or a
 *   {@link GradumRect} its `getBoundingClientRect()` returns. This is in the scaled space;
 * - `"painted"`: its box as the browser draws it, in the screen space;
 * - `"auto"`: the declared rectangle if there is one, otherwise the painted one.
 */

/**
 * @typedef {Object} GetRectOptions
 * @group GradumSelector
 * @category Geometry
 *
 * @description Options for {@link GradumSelector.getRect}.
 * @property {RectSpace} [space=Space.screen] - The coordinates to give the rectangle in.
 * @property {RectSource} [source="auto"] - What to read it from.
 * @property {GradumEventManager} [manager] - The manager whose `scaleEventPosition` converts between the screen
 * and the scaled space. Defaults to `GradumEventManager.instance`.
 */

/**
 * @typedef {Object} Gradum
 * @group GradumSelector
 * @category Core
 *
 * @template {object} Type - The type of the wrapped object. Defaults to `Node`.
 * @description What {@link gradum} hands back: the wrapped object plus the whole selector API, intersected.
 * That means a wrapped element still answers to its own members — `el.textContent` works alongside
 * `el.addChild(...)` — so a `Gradum<HTMLDivElement>` can be used anywhere the raw element was.
 */

/**
 * @typedef {Object} GradumifyOptions
 * @group GradumSelector
 * @category Core
 *
 * @description Which families of selector functions {@link gradumify} should skip. Every family is installed
 * by default; set a flag to leave that family off the {@link GradumSelector} prototype. Excluding a family
 * means its functions simply do not exist, so only do it if you know nothing in your app calls them.
 * @property {boolean} [excludeHierarchyFunctions] - Skip `addChild`, `closest`, `childHandler`, and the rest of the DOM-hierarchy functions.
 * @property {boolean} [excludeMvcFunctions] - Skip `model`, `view`, `emitter`, and the MVC add/get/remove methods.
 * @property {boolean} [excludeStyleFunctions] - Skip `setStyle`, `setStyles`, `selected`, and `closestRoot`.
 * @property {boolean} [excludeGeometryFunctions] - Skip `getRect` and `rectResolver`.
 * @property {boolean} [excludeClassFunctions] - Skip `addClass`, `removeClass`, `toggleClass`, and `hasClass`.
 * @property {boolean} [excludeElementFunctions] - Skip `setProperties`, `clone`, `destroy`, and `feedforward`.
 * @property {boolean} [excludeEventFunctions] - Skip `on`, `onTool`, `executeAction`, and `preventDefault`.
 * @property {boolean} [excludeToolFunctions] - Skip `makeTool`, `applyTool`, and `embedTool`.
 * @property {boolean} [excludeConstrainerFunctions] - Skip `makeConstrainer`, `solveConstrainer`, and `mutate`.
 * @property {boolean} [excludeMiscFunctions] - Skip `apply`, `applyDefaults`, `extract`, and `getDifference`.
 * @property {boolean} [excludeReifectFunctions] - Skip `show`, `applyReifect`, and `attachReifect`.
 */

/**
 * @typedef {Object} ChildHandler
 * @group GradumSelector
 * @category Hierarchy
 *
 * @description A type that represents all entities that can hold and manage children (an element or a shadow root).
 */

/**
 * @typedef {Object} HierarchyReferenceList
 * @group GradumSelector
 * @category Hierarchy
 *
 * @description A list of children or siblings that an index is counted in, such as
 * {@link GradumSelector.childrenArray} or {@link GradumSelector.childElements}.
 */

/**
 * @typedef {Object} ApplyDefaultsOptions
 * @group GradumSelector
 * @category Misc
 *
 * @description Options for {@link GradumSelector.applyDefaults}.
 * @property {string[]} [mergeProperties] - Array-like keys to merge. Defaults to {@link ApplyDefaultsMergeProperties}.
 * @property {boolean} [removeDuplicates] - Whether to remove duplicates when merging arrays. Defaults to `true`.
 */

/**
 * @typedef {Object} StateSpecificProperty
 * @group Components
 * @category Reifects
 *
 * @template Type - The type of the configured value.
 * @template {object} ClassType - The type of the attached object.
 * @description A value for one state: either a fixed value, or a {@link ReifectInterpolator} that computes
 * it per object.
 */

/**
 * @typedef {Object} BasicPropertyConfig
 * @group Components
 * @category Reifects
 *
 * @template Type - The type of the configured value.
 * @template {KeyType} State - The set of states the reifect can switch between.
 * @description A property configured either per state, or as one value shared by every state. The
 * interpolator-free counterpart of {@link PropertyConfig}.
 */

/**
 * @typedef {Object} PropertyConfig
 * @group Components
 * @category Reifects
 *
 * @template Type - The type of the configured value.
 * @template {KeyType} State - The set of states the reifect can switch between.
 * @template {object} ClassType - The type of the attached object.
 * @description How a single reifect property may be configured: one value for every state, a value per
 * state (each optionally interpolated per object), or a single {@link StateInterpolator} covering both.
 */

/**
 * @typedef {Object} ReifectObjectData
 * @group Components
 * @category Reifects
 *
 * @template {KeyType} State - The set of states the reifect can switch between.
 * @template {object} ClassType - The type of the attached object.
 * @description The bookkeeping a {@link StatefulReifect} keeps for one attached object. The object is held
 * weakly, so attaching a reifect does not keep it alive once the rest of the application drops it.
 * @property {WeakRef<ClassType>} object - Weak reference to the attached object.
 * @property {ReifectEnabledObject} enabled - Which parts of the reifect apply to this object.
 * @property {State} [lastState] - The state the object was last switched to.
 * @property {ReifectObjectComputedProperties<State, ClassType>} [resolvedValues] - The per-state values
 * resolved for this object, so interpolated configurations are computed once rather than on every switch.
 * @property {number} [index] - The object's position among the attached objects.
 * @property {number} [total] - How many objects are attached in total.
 * @property {ReifectOnSwitchCallback<State, ClassType>} [onSwitch] - Called when this object switches state.
 * @property {() => void} [disposeEffect] - Tears down the effect tracking this object's reactive values.
 */

/**
 * @typedef {Object} StatefulReifectCoreProperties
 * @group Components
 * @category Reifects
 *
 * @template {KeyType} State - The set of states the reifect can switch between.
 * @template {object} ClassType - The type of the attached object.
 * @description What a {@link StatefulReifect} applies to its objects on each state switch. Beyond the
 * named entries, any other key is treated as a property to set on the object itself.
 * @property {PropertyConfig<StylesType, State, ClassType>} [styles] - Inline styles to apply per state.
 * @property {PropertyConfig<string | string[], State, ClassType>} [classes] - CSS classes to toggle per state.
 * @property {PropertyConfig<ClassType, State, ClassType>} [replaceWith] - An object to swap the attached one
 * out for, per state.
 */

/**
 * @typedef {Object} StatefulReifectProperties
 * @group Components
 * @category Reifects
 *
 * @extends StatefulReifectCoreProperties
 * @template {KeyType} State - The set of states the reifect can switch between.
 * @template {object} ClassType - The type of the attached object.
 * @description Options for constructing a {@link StatefulReifect}: everything it applies per state, plus
 * the states themselves and the objects to attach at creation.
 * @property {State[] | object} [states] - The available states, as an array or as an enum-like object.
 * @property {State | boolean} [initialState] - The state to start in.
 * @property {ClassType[]} [attachedObjects] - Objects to attach immediately.
 */

/**
 * @typedef {Object} ReifectAppliedOptions
 * @group Components
 * @category Reifects
 *
 * @template {KeyType} State - The set of states the reifect can switch between.
 * @template {object} ClassType - The type of the attached object.
 * @description Options controlling one application of a reifect — how widely it reaches, and how much of
 * its cached per-object data it recomputes first.
 * @property {boolean} [attachObjects] - Attach any object passed in that is not attached yet.
 * @property {boolean} [executeForAll] - Apply to every attached object rather than only the one given.
 * @property {boolean} [recomputeIndices] - Recompute each object's index and total before applying.
 * @property {boolean} [recomputeProperties] - Re-resolve interpolated values before applying.
 * @property {boolean} [applyStylesInstantly] - Set styles directly instead of on the next frame, skipping
 * any CSS transition.
 * @property {StatefulReifectCoreProperties<State, ClassType>} [propertiesOverride] - Values to use for this
 * application in place of the reifect's own.
 */

/**
 * @typedef {Object} ReifectEnabledObject
 * @group Components
 * @category Reifects
 *
 * @description Which parts of a reifect apply to a given object. Set `global` to `false` to disable the
 * reifect for that object entirely; the rest switch off one category each.
 * @property {boolean} [global] - Whether the reifect applies at all.
 * @property {boolean} [properties] - Whether property values are applied.
 * @property {boolean} [styles] - Whether inline styles are applied.
 * @property {boolean} [classes] - Whether CSS classes are toggled.
 * @property {boolean} [replaceWith] - Whether object replacement is performed.
 */

/**
 * @typedef {Object} YDocumentProperties
 * @group Utilities
 * @category Yjs
 *
 * @template {GradumView} ViewType - The element's view type.
 * @template {object} DataType - The element's data type.
 * @template {GradumModel<DataType>} ModelType - The element's model type.
 * @template {GradumEmitter} EmitterType - The element's emitter type.
 * @description Properties for an element backed by a Y.js document. Everything
 * {@link GradumElementProperties} accepts, plus the document the element's data lives in.
 * @property {YDoc} document - The Y.js document backing this element.
 */

/**
 * @typedef {Object} MetadataKeysTypes
 * @group GradumSelector
 * @category MVC
 *
 * @description The metadata key each trait is stored under: see {@link MetadataKeysTypes}. Assign another name to
 * have every tool and constrainer read the trait from there, so the names can match an application's own.
 * Assign it before the objects are created, as some tools read their objects' traits when they first meet them.
 *
 * @example
 * ```ts
 * MetadataKey.selectable = "canSelect";
 * gradum(card).metadata.set(true, MetadataKey.selectable);
 * ```
 */

/**
 * @typedef {Object} FontProperties
 * @group Utilities
 * @category Font
 *
 * @description Describes a local font to load with {@link loadLocalFont} — either a single file or a whole
 * family living in one directory. Which of the two is inferred from `pathOrDirectory`: a path with a file
 * extension is treated as one font, a path without one as a directory of them.
 * @property {string} name - The font family name to register it under. For a family, each file must also be
 * named `name-subName`, matching the keys of `stylesPerWeights`.
 * @property {string} pathOrDirectory - Path to the font file, or to the directory holding the family.
 * @property {Record<string, string> | Record<number, Record<string, string>>} [stylesPerWeights] - For a single
 * font, a `{weight: style}` record, defaulting to `{"normal": "normal"}`. For a family, a
 * `{weight: {subName: style}}` record, defaulting to common sub-names and styles for weights 100 through 900.
 * @property {string} [format="woff2"] - The font format declared in the generated `@font-face` rule.
 * @property {string} [extension=".ttf"] - The file extension of the family's files. A missing leading dot is
 * added for you.
 */

'use strict';

var yjs = require('yjs');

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
 * @function trim
 * @group Utilities
 * @category Numbers
 *
 * @description Clamp a number into a range. Anything that is not a number comes back as the fallback rather
 * than as `NaN`, so it is safe to pass unvalidated input straight in.
 * *Note: the bounds are given max-first.*
 * @param {number} value - The value to clamp.
 * @param {number} max - Upper bound, inclusive.
 * @param {number} [min=0] - Lower bound, inclusive.
 * @param {number} [fallback=0] - Returned when `value` is not a number.
 * @returns {number} The value clamped into `[min, max]`, or `fallback` if it was not a number.
 */
function trim(value, max, min = 0, fallback = 0) {
    if (value === undefined || typeof value !== "number")
        return fallback;
    if (value < min)
        value = min;
    if (value > max)
        value = max;
    return value;
}
/**
 * @function mod
 * @group Utilities
 * @category Numbers
 *
 * @description Wrap a number into `[0, modValue)`, so negative inputs come back positive — unlike the `%`
 * operator, which keeps the sign of its left operand. Use it to cycle an index around a list.
 * @param {number} value - The value to wrap.
 * @param {number} modValue - The modulus. Must be non-zero.
 * @returns {number} The wrapped value, always in `[0, modValue)`.
 * @throws {RangeError} If `modValue` is `0`, since no value can be wrapped into an empty range. Guard the
 * call when the modulus comes from a length that may be zero.
 */
function mod(value, modValue) {
    if (modValue === 0)
        throw new RangeError("mod: modValue must be non-zero.");
    return ((value % modValue) + modValue) % modValue;
}

/**
 * @group Components
 * @category Data Structures
 */
class Point {
    /**
     * @readonly
     * @description The point's x coordinate. Points are immutable — the arithmetic methods return new
     * points rather than changing this one.
     */
    x;
    /**
     * @readonly
     * @description The point's y coordinate.
     */
    y;
    constructor(x = 0, y = typeof x == "number" ? x : 0) {
        if (typeof x == "number") {
            this.x = x;
            this.y = y;
        }
        else if ("clientX" in x) {
            this.x = x.clientX;
            this.y = x.clientY;
        }
        else if ("x" in x) {
            this.x = x.x;
            this.y = x.y;
        }
        else {
            this.x = x[0];
            this.y = x[1];
        }
    }
    // Static methods
    /**
     * @description Calculate the distance between two Position2D points.
     * @param {Point} p1 - First point
     * @param {Point} p2 - Second point
     */
    static dist(p1, p2) {
        return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
    }
    /**
     * @description Calculate the mid-point from the provided points
     * @param {Point[]} arr - Undetermined number of point parameters
     */
    static midPoint(...arr) {
        const points = arr.filter(p => p != null);
        if (points.length == 0)
            return null;
        const x = points.reduce((sum, p) => sum + p.x, 0) / points.length;
        const y = points.reduce((sum, p) => sum + p.y, 0) / points.length;
        return new Point(x, y);
    }
    /**
     * @description Calculate the max on both x and y from the provided points
     * @param {Point[]} arr - Undetermined number of point parameters
     */
    static max(...arr) {
        const points = arr.filter(p => p != null);
        if (points.length == 0)
            return null;
        const x = points.reduce((max, p) => Math.max(max, p.x), -Infinity);
        const y = points.reduce((max, p) => Math.max(max, p.y), -Infinity);
        return new Point(x, y);
    }
    /**
     * @description Calculate the min on both x and y from the provided points
     * @param {Point[]} arr - Undetermined number of point parameters
     */
    static min(...arr) {
        const points = arr.filter(p => p != null);
        if (points.length == 0)
            return null;
        const x = points.reduce((min, p) => Math.min(min, p.x), Infinity);
        const y = points.reduce((min, p) => Math.min(min, p.y), Infinity);
        return new Point(x, y);
    }
    // Instance methods
    /**
     * @readonly
     * @description This point as a plain `{x, y}` object, detached from this instance.
     */
    get object() {
        return { x: this.x, y: this.y };
    }
    equals(x, y = 0) {
        if (typeof x == "number")
            return this.x == x && this.y == y;
        return this.x == x.x && this.y == x.y;
    }
    /**
     * @function boundX
     * @description Clamp this point's x coordinate to a range.
     * @param {number} x1 - The lower bound.
     * @param {number} x2 - The upper bound.
     * @returns {number} The clamped x coordinate. This point is left unchanged.
     */
    boundX(x1, x2) {
        return this.x < x1 ? x1
            : this.x > x2 ? x2
                : this.x;
    }
    /**
     * @function boundY
     * @description Clamp this point's y coordinate to a range.
     * @param {number} y1 - The lower bound.
     * @param {number} y2 - The upper bound.
     * @returns {number} The clamped y coordinate. This point is left unchanged.
     */
    boundY(y1, y2) {
        return this.y < y1 ? y1
            : this.y > y2 ? y2
                : this.y;
    }
    bound(x1, x2, y1, y2) {
        if (typeof x1 === "object" && typeof x2 === "object")
            return new Point(this.boundX(x1.x, x2.x), this.boundY(x1.y, x2.y));
        return new Point(this.boundX(x1, x2), this.boundY(y1 ?? x1, y2 ?? x2));
    }
    round(step = 1) {
        const stepX = typeof step === "number" ? step : step.x;
        const stepY = typeof step === "number" ? step : step.y;
        return new Point(Math.round(this.x / stepX) * stepX, Math.round(this.y / stepY) * stepY);
    }
    add(x, y) {
        if (typeof x == "number")
            return new Point(this.x + x, this.y + (y || y == 0 ? y : x));
        return new Point(this.x + x.x, this.y + x.y);
    }
    sub(x, y) {
        if (typeof x == "number")
            return new Point(this.x - x, this.y - (y || y == 0 ? y : x));
        return new Point(this.x - x.x, this.y - x.y);
    }
    mul(x, y) {
        if (typeof x == "number")
            return new Point(this.x * x, this.y * (y || y == 0 ? y : x));
        return new Point(this.x * x.x, this.y * x.y);
    }
    div(x, y) {
        if (typeof x == "number")
            return new Point(this.x / x, this.y / (y || y == 0 ? y : x));
        return new Point(this.x / x.x, this.y / x.y);
    }
    mod(x, y) {
        const modDiv = typeof x == "number" ?
            { x: x, y: (y || y == 0 ? y : x) } : { x: x.x, y: x.y };
        const temp = this.object;
        while (temp.x < 0)
            temp.x += modDiv.x;
        while (temp.x >= modDiv.x)
            temp.x -= modDiv.x;
        while (temp.y < 0)
            temp.y += modDiv.y;
        while (temp.y >= modDiv.y)
            temp.y -= modDiv.y;
        return new Point(temp);
    }
    /**
     * @description Calculate the absolute value of the coordinates
     * @returns {Point} A new point with both coordinates made positive. This point is left unchanged.
     */
    get abs() {
        return new Point(Math.abs(this.x), Math.abs(this.y));
    }
    /**
     * @description Get the maximum value between x and y coordinates
     * @returns {number} The larger of the two coordinates.
     */
    get max() {
        return Math.max(this.x, this.y);
    }
    /**
     * @description Get the minimum value between x and y coordinates
     * @returns {number} The smaller of the two coordinates.
     */
    get min() {
        return Math.min(this.x, this.y);
    }
    /**
     * @description Turn this point by an angle, about the origin or about another point.
     * @param {number} angle - The angle to turn by, in radians. Positive turns from the x axis towards the y.
     * @param {Coordinate} [around] - The point to turn around. Defaults to the origin, which turns this point
     * as a vector rather than as a position.
     * @returns {Point} A new point holding the result. This point is left unchanged.
     *
     * @example
     * ```ts
     * //A vector expressed in a box's own frame, brought back into screen space.
     * const screen = local.rotate(box.angleRad);
     * //A corner swung around the point it is pinned to.
     * const moved = corner.rotate(swept, pivot);
     * ```
     */
    rotate(angle, around) {
        if (!angle)
            return new Point(this.x, this.y);
        const cos = Math.cos(angle), sin = Math.sin(angle);
        const x = this.x - (around?.x ?? 0), y = this.y - (around?.y ?? 0);
        return new Point(x * cos - y * sin + (around?.x ?? 0), x * sin + y * cos + (around?.y ?? 0));
    }
    /**
     * @description The angle from this point to another, measured from the x axis.
     * @param {Coordinate} to - The point to measure towards.
     * @returns {number} The angle in radians, in (-π, π].
     */
    angleTo(to) {
        return Math.atan2(to.y - this.y, to.x - this.x);
    }
    /**
     * @description The angle swept around this point in going from one place to another — how far something
     * turned, treating this point as the pivot.
     *
     * The result is folded back into (-π, π]. Subtracting two raw angles instead would jump by a full turn
     * whenever the sweep crosses the seam directly behind the pivot, reporting a near-complete spin in the
     * opposite direction for what was a small movement.
     * @param {Coordinate} from - Where the sweep started.
     * @param {Coordinate} to - Where it ended.
     * @returns {number} The angle swept, in radians, in (-π, π].
     */
    angleBetween(from, to) {
        const swept = this.angleTo(to) - this.angleTo(from);
        return Math.atan2(Math.sin(swept), Math.cos(swept));
    }
    /**
     * @readonly
     * @description The squared distance from the origin to this point. Cheaper than {@link Point.length}
     * since it skips the square root — use it when comparing magnitudes.
     */
    get length2() {
        return this.x * this.x + this.y * this.y;
    }
    /**
     * @readonly
     * @description The distance from the origin to this point.
     */
    get length() {
        return Math.sqrt(this.length2);
    }
    /**
     * @function dot
     * @description Compute the dot product of this point and another, treating both as vectors.
     * @param {Point} p - The other vector.
     * @returns {number} The dot product. Zero means the two are perpendicular.
     */
    dot(p) {
        return this.x * p.x + this.y * p.y;
    }
    /**
     * @description Create a copy of the current point
     * @returns {Point} A new point with the same coordinates.
     */
    copy() {
        return new Point(this.x, this.y);
    }
    /**
     * @description Get the coordinates as an array
     * @returns {number[]} A two-element array, `[x, y]`.
     */
    arr() {
        return [this.x, this.y];
    }
    /**
     * @function positionOnSegment
     * @description Find how far along a segment this point projects, as a fraction from its start to its
     * end. Useful for snapping a position onto a line.
     * @param {Point} start - The segment's start.
     * @param {Point} end - The segment's end.
     * @returns {number} A value from `0` (at the start) to `1` (at the end), clamped to that range.
     * Returns `0` for a zero-length segment.
     */
    positionOnSegment(start, end) {
        const shiftedEnd = end.sub(start);
        const shiftedLength2 = shiftedEnd.length2;
        if (shiftedLength2 < 1e-9)
            return 0;
        return trim((this.sub(start).dot(shiftedEnd)) / shiftedLength2, 1);
    }
    /**
     * @function linearInterpolation
     * @static
     * @description Interpolate between two points.
     * @param {Point} start - The point at `t = 0`.
     * @param {Point} end - The point at `t = 1`.
     * @param {number} t - The interpolation fraction. Values outside `0`–`1` extrapolate past the ends.
     * @returns {Point} The interpolated point.
     */
    static linearInterpolation(start, end, t) {
        return start.add(end.sub(start).mul(t));
    }
    /**
     * @function toString
     * @description Serialize this point to a JSON string, in the form {@link Point.fromString} reads.
     * @returns {string} The serialized point, e.g. `'{"x":1,"y":2}'`.
     */
    toString() {
        return JSON.stringify({ x: this.x, y: this.y });
    }
    static from(value) {
        if (value instanceof Point)
            return value;
        if (typeof value === "number")
            return new Point(value);
        if (typeof value === "string") {
            try {
                const parsed = JSON.parse(value);
                if (typeof parsed?.x === "number" && typeof parsed?.y === "number")
                    return new Point(parsed.x, parsed.y);
            }
            catch { /* fall through to undefined */ }
            return undefined;
        }
        if (Array.isArray(value))
            return typeof value[0] === "number" && typeof value[1] === "number"
                ? new Point(value[0], value[1]) : undefined;
        if (value && typeof value === "object") {
            if (typeof value.x === "number" && typeof value.y === "number")
                return new Point(value.x, value.y);
            if (typeof value.clientX === "number" && typeof value.clientY === "number")
                return new Point(value.clientX, value.clientY);
        }
        return undefined;
    }
    /**
     * @function fromString
     * @description Parse a point from a JSON string produced by {@link Point.toString}. Delegates to
     * {@link Point.from}; it exists as an instance method because {@link GradumInput} discovers a value's
     * parser by looking for `fromString` on the value itself, which a static member would not satisfy.
     * @param {string} value - The string to parse.
     * @returns {Point} The parsed point, or `undefined` if the string is not valid JSON holding numeric
     * `x` and `y` fields.
     */
    fromString(value) {
        return Point.from(value);
    }
}

/**
 * @enum {Axis}
 * @group Core Types
 * @category Enums
 *
 * @description The axis a component lays out, scrolls, or moves along.
 * @property {Axis.vertical} vertical - Along the y axis.
 * @property {Axis.horizontal} horizontal - Along the x axis.
 * @property {Axis.both} both - Along both axes.
 * @property {Axis.none} none - Along neither.
 */
exports.Axis = void 0;
(function (Axis) {
    Axis["vertical"] = "vertical";
    Axis["horizontal"] = "horizontal";
    Axis["both"] = "both";
    Axis["none"] = "none";
})(exports.Axis || (exports.Axis = {}));
/**
 * @enum {Space}
 * @group Core Types
 * @category Enums
 *
 * @description The coordinates a position, a delta or a rectangle is given in.
 * @property {Space.scaled} scaled - The event manager's scaled space, as `GradumEvent.scaledPosition` gives it.
 * For a panned or zoomed canvas, that is the canvas's own space, the one its objects' `position` is in.
 * @property {Space.screen} screen - The viewport, in screen pixels, as `GradumEvent.position` and
 * `getBoundingClientRect()` give it.
 */
exports.Space = void 0;
(function (Space) {
    Space["scaled"] = "scaled";
    Space["screen"] = "screen";
})(exports.Space || (exports.Space = {}));
/**
 * @enum {SideH}
 * @group Core Types
 * @category Enums
 *
 * @description One of the two horizontal sides. Use {@link Side} when vertical sides are also valid.
 * @property {SideH.left} left - The left side.
 * @property {SideH.right} right - The right side.
 */
exports.SideH = void 0;
(function (SideH) {
    SideH["left"] = "left";
    SideH["right"] = "right";
})(exports.SideH || (exports.SideH = {}));
/**
 * @enum {SideV}
 * @group Core Types
 * @category Enums
 *
 * @description One of the two vertical sides. Use {@link Side} when horizontal sides are also valid.
 * @property {SideV.top} top - The top side.
 * @property {SideV.bottom} bottom - The bottom side.
 */
exports.SideV = void 0;
(function (SideV) {
    SideV["top"] = "top";
    SideV["bottom"] = "bottom";
})(exports.SideV || (exports.SideV = {}));
/**
 * @enum {Side}
 * @group Core Types
 * @category Enums
 *
 * @description Any one of the four sides of a rectangle or element — which edge a
 * {@link GradumDrawer} slides from, for instance.
 * @property {Side.top} top - The top side.
 * @property {Side.bottom} bottom - The bottom side.
 * @property {Side.left} left - The left side.
 * @property {Side.right} right - The right side.
 */
exports.Side = void 0;
(function (Side) {
    Side["top"] = "top";
    Side["bottom"] = "bottom";
    Side["left"] = "left";
    Side["right"] = "right";
})(exports.Side || (exports.Side = {}));
/**
 * @enum {InOut}
 * @group Core Types
 * @category Enums
 *
 * @description Whether a motion travels toward a centre or away from it, such as the direction of a
 * {@link GradumMarkingMenu} gesture.
 * @property {InOut.in} in - Inward, toward the centre.
 * @property {InOut.out} out - Outward, away from the centre.
 */
exports.InOut = void 0;
(function (InOut) {
    InOut["in"] = "in";
    InOut["out"] = "out";
})(exports.InOut || (exports.InOut = {}));
/**
 * @enum {OnOff}
 * @group Core Types
 * @category Enums
 *
 * @description A two-state toggle, for states better named on/off than `true`/`false`.
 * @property {OnOff.on} on - Enabled.
 * @property {OnOff.off} off - Disabled.
 */
exports.OnOff = void 0;
(function (OnOff) {
    OnOff["on"] = "on";
    OnOff["off"] = "off";
})(exports.OnOff || (exports.OnOff = {}));
/**
 * @enum {Open}
 * @group Core Types
 * @category Enums
 *
 * @description Whether a container currently exposes its content.
 * @property {Open.open} open - Content is exposed.
 * @property {Open.closed} closed - Content is collapsed away.
 */
exports.Open = void 0;
(function (Open) {
    Open["open"] = "open";
    Open["closed"] = "closed";
})(exports.Open || (exports.Open = {}));
/**
 * @enum {Shown}
 * @group Core Types
 * @category Enums
 *
 * @description Whether an element is displayed. Used as the pair of states a reifect transitions
 * between, and by {@link GradumContentSwitch} to pick the active child.
 * @property {Shown.visible} visible - Displayed.
 * @property {Shown.hidden} hidden - Not displayed.
 */
exports.Shown = void 0;
(function (Shown) {
    Shown["visible"] = "visible";
    Shown["hidden"] = "hidden";
})(exports.Shown || (exports.Shown = {}));
/**
 * @enum {AccessLevel}
 * @group Core Types
 * @category Enums
 *
 * @description How widely a member is exposed, mirroring the TypeScript access modifiers.
 * @property {AccessLevel.public} public - Reachable from anywhere.
 * @property {AccessLevel.protected} protected - Reachable from the declaring class and its subclasses.
 * @property {AccessLevel.private} private - Reachable only from the declaring class.
 */
exports.AccessLevel = void 0;
(function (AccessLevel) {
    AccessLevel["public"] = "public";
    AccessLevel["protected"] = "protected";
    AccessLevel["private"] = "private";
})(exports.AccessLevel || (exports.AccessLevel = {}));
/**
 * @enum {Range}
 * @group Core Types
 * @category Enums
 *
 * @description Which end of a bounded range a value refers to.
 * @property {Range.min} min - The lower bound.
 * @property {Range.max} max - The upper bound.
 */
exports.Range = void 0;
(function (Range) {
    Range["min"] = "min";
    Range["max"] = "max";
})(exports.Range || (exports.Range = {}));
/**
 * @enum {Anchor}
 * @group Core Types
 * @category Enums
 *
 * @description A reference point on a rectangle — the nine combinations of a vertical and a horizontal
 * position. Used to anchor a {@link GradumRect} or an {@link AnchorPoint}.
 * @property {Anchor.TopLeft} TopLeft - Top-left corner.
 * @property {Anchor.TopMiddle} TopMiddle - Centre of the top edge.
 * @property {Anchor.TopRight} TopRight - Top-right corner.
 * @property {Anchor.CenterLeft} CenterLeft - Centre of the left edge.
 * @property {Anchor.Center} Center - Centre of the rectangle.
 * @property {Anchor.CenterRight} CenterRight - Centre of the right edge.
 * @property {Anchor.BottomLeft} BottomLeft - Bottom-left corner.
 * @property {Anchor.BottomMiddle} BottomMiddle - Centre of the bottom edge.
 * @property {Anchor.BottomRight} BottomRight - Bottom-right corner.
 */
exports.Anchor = void 0;
(function (Anchor) {
    Anchor["TopLeft"] = "topLeft";
    Anchor["TopRight"] = "topRight";
    Anchor["TopMiddle"] = "topMiddle";
    Anchor["BottomLeft"] = "bottomLeft";
    Anchor["BottomMiddle"] = "bottomMiddle";
    Anchor["BottomRight"] = "bottomRight";
    Anchor["Center"] = "center";
    Anchor["CenterLeft"] = "centerLeft";
    Anchor["CenterRight"] = "centerRight";
})(exports.Anchor || (exports.Anchor = {}));

/**
 * @internal
 */
class AutoUtils {
    constructorMap = new WeakMap();
    constructorData(target) {
        let obj = this.constructorMap.get(target);
        if (!obj) {
            obj = { installed: new Map() };
            this.constructorMap.set(target, obj);
        }
        return obj;
    }
}

/**
 * @function isNull
 * @group Utilities
 * @category Null Check
 *
 * @description Check whether a value is `null`. Treats `undefined` as distinct, so pair it with
 * {@link isUndefined} to cover both.
 * @param {any} value - The value to test.
 * @returns {boolean} `true` if the value is `null`.
 */
function isNull(value) {
    return value === null;
}
/**
 * @function isUndefined
 * @group Utilities
 * @category Null Check
 *
 * @description Check whether a value is `undefined`. Uses a `typeof` test, so it is safe on names that were
 * never declared, and it does not treat `null` as undefined.
 * @param {any} value - The value to test.
 * @returns {boolean} `true` if the value is `undefined`.
 */
function isUndefined(value) {
    return typeof value == "undefined";
}
/**
 * @function alphabeticalSorting
 * @group Utilities
 * @category Sorting
 *
 * @description Comparator for `Array.prototype.sort` that orders keys naturally: strings by locale, numbers
 * by value, and symbols by their description. Pairs of mixed types are left in place.
 * @param {string | number | symbol} a - The first key.
 * @param {string | number | symbol} b - The second key.
 * @returns {number} A negative number, zero, or a positive number, as `sort` expects.
 */
function alphabeticalSorting(a, b) {
    if (typeof a === "symbol")
        a = String(a);
    if (typeof b === "symbol")
        b = String(b);
    if (typeof a == "string" && typeof b == "string")
        return a.localeCompare(b);
    else if (typeof a == "number" && typeof b == "number")
        return a - b;
    return 0;
}

/**
 * @function getFirstDescriptorInChain
 * @group Utilities
 * @category Prototype
 *
 * @description Find how a property is defined on an object or the closest ancestor that declares it, giving
 * you the getter, setter, or value rather than just the resolved result. The search starts at the object
 * itself and stops before `Object.prototype`, so inherited built-ins are never returned.
 * @param {object} object - The object to search from.
 * @param {PropertyKey} key - The property to look for.
 * @returns {PropertyDescriptor} The nearest descriptor, or `undefined` if nothing in the chain declares it.
 */
function getFirstDescriptorInChain(object, key) {
    let currentObject = object;
    while (currentObject && currentObject !== Object.prototype) {
        const descriptor = Object.getOwnPropertyDescriptor(currentObject, key);
        if (descriptor)
            return descriptor;
        currentObject = Object.getPrototypeOf(currentObject);
    }
    return undefined;
}
/**
 * @function hasPropertyInChain
 * @group Utilities
 * @category Prototype
 *
 * @description Check whether an object or any of its ancestors declares a property as its own. Unlike `in`,
 * the search stops before `Object.prototype`, so built-ins such as `toString` do not count as a match.
 * @param {object} object - The object to search from.
 * @param {PropertyKey} key - The property to look for.
 * @returns {boolean} `true` if the property is declared anywhere in the chain.
 */
function hasPropertyInChain(object, key) {
    let currentObject = object;
    while (currentObject && currentObject !== Object.prototype) {
        if (Object.prototype.hasOwnProperty.call(currentObject, key))
            return true;
        currentObject = Object.getPrototypeOf(currentObject);
    }
    return false;
}
/**
 * @function getFirstPrototypeInChainWith
 * @group Utilities
 * @category Prototype
 *
 * @description Find the nearest ancestor prototype that declares a property, skipping the object itself. Use
 * it to locate which class in a hierarchy a member came from.
 * @param {object} object - The object to search from.
 * @param {PropertyKey} key - The property to look for.
 * @returns {any} The nearest prototype declaring it, or `undefined` if none does.
 */
function getFirstPrototypeInChainWith(object, key) {
    let currentObject = Object.getPrototypeOf(object);
    while (currentObject && currentObject !== Object.prototype) {
        const descriptor = Object.getOwnPropertyDescriptor(currentObject, key);
        if (descriptor)
            return currentObject;
        currentObject = Object.getPrototypeOf(currentObject);
    }
    return undefined;
}
/**
 * @function getDeclaringPrototype
 * @group Utilities
 * @category Prototype
 *
 * @description Find which prototype in a chain declared a particular getter, setter, or method — the one
 * whose own descriptor still holds the given function. Where {@link getFirstPrototypeInChainWith} answers
 * "who declares this name", this answers "who declares *this* function", so an override of the same name is
 * passed over rather than matched.
 *
 * Use it when a decorator needs the class a member was written on: a decorator's initializer runs for
 * instances of subclasses too, and those report their own prototype rather than the declaring one.
 *
 * The search starts at `object` itself, unlike {@link getFirstPrototypeInChainWith}, and stops before
 * `Object.prototype`.
 *
 * *Note: the answer is only available while the member is still in place. Once something has redefined the
 * property — a decorator installing a wrapper over it, say — the function is nowhere in the chain and the
 * result is `undefined`, so look it up before replacing anything.*
 * @param {object} object - The object or prototype to search from.
 * @param {PropertyKey} key - The property the function is defined under.
 * @param {Function} member - The function to look for: a getter, a setter, or a method.
 * @returns {any} The prototype declaring it, or `undefined` if the function is nowhere in the chain.
 */
function getDeclaringPrototype(object, key, member) {
    let currentObject = object;
    while (currentObject && currentObject !== Object.prototype) {
        const descriptor = Object.getOwnPropertyDescriptor(currentObject, key);
        if (descriptor && (descriptor.get === member || descriptor.set === member
            || descriptor.value === member))
            return currentObject;
        currentObject = Object.getPrototypeOf(currentObject);
    }
    return undefined;
}
/**
 * @function getSuperMethod
 * @group Utilities
 * @category Prototype
 *
 * @description Find the inherited implementation a wrapper is standing in for, so a decorator or patched
 * method can call through to it. The wrapper itself is skipped, which is what stops a patched method from
 * finding and recursing into itself.
 * @param {object} object - The object whose ancestors to search.
 * @param {PropertyKey} key - The member to look for.
 * @param {Function} wrapperFn - The wrapping function to skip over.
 * @returns {Function} The inherited implementation, or `undefined` if there is none.
 */
function getSuperMethod(object, key, wrapperFn) {
    let currentObject = Object.getPrototypeOf(object);
    while (currentObject && currentObject !== Object.prototype) {
        const descriptor = Object.getOwnPropertyDescriptor(currentObject, key);
        const fn = descriptor?.value ?? descriptor?.get ?? descriptor?.set;
        if (typeof fn === "function" && fn !== wrapperFn)
            return fn;
        currentObject = Object.getPrototypeOf(currentObject);
    }
    return undefined;
}
/**
 * @function getSuperDescriptor
 * @group Utilities
 * @category Prototype
 *
 * @description Find how a property is defined one level further up than {@link getFirstPrototypeInChainWith}
 * looks, skipping both the object and its immediate prototype. Use it from inside a class to reach the
 * definition its own prototype is overriding.
 * @param {object} object - The object whose ancestors to search.
 * @param {PropertyKey} key - The property to look for.
 * @returns {PropertyDescriptor} The inherited descriptor, or `undefined` if none exists.
 */
function getSuperDescriptor(object, key) {
    let currentObject = Object.getPrototypeOf(object);
    if (currentObject)
        currentObject = Object.getPrototypeOf(currentObject);
    while (currentObject && currentObject !== Object.prototype) {
        const descriptor = Object.getOwnPropertyDescriptor(currentObject, key);
        if (descriptor)
            return descriptor;
        currentObject = Object.getPrototypeOf(currentObject);
    }
    return undefined;
}
/**
 * @function getPrototypeChain
 * @group Utilities
 * @category Prototype
 *
 * @description List an object's prototype chain, nearest first. Passing a class lists the class and its
 * ancestors; passing an instance starts at its prototype. Used to walk a hierarchy and merge each level's
 * static defaults.
 * @param {object} object - The instance or class to walk.
 * @returns {any[]} The chain from nearest to furthest, stopping before `Function.prototype`.
 */
function getPrototypeChain(object) {
    const chain = [];
    let constructor = typeof object === "function" ? object : Object.getPrototypeOf(object);
    while (constructor && constructor !== Function.prototype) {
        chain.push(constructor);
        constructor = Object.getPrototypeOf(constructor);
    }
    return chain;
}
/**
 * @function getConstructorChain
 * @group Utilities
 * @category Prototype
 *
 * @description List the constructors an object inherits from, nearest first. Where {@link getPrototypeChain}
 * yields prototypes, this yields the classes themselves.
 * @param {object} object - The instance or class to walk.
 * @returns {any[]} The constructors from nearest to furthest, stopping before `Object`.
 */
function getConstructorChain(object) {
    const chain = [];
    let constructor = typeof object === "function" ? object : object.constructor;
    while (constructor && constructor !== Object) {
        chain.push(constructor);
        constructor = Object.getPrototypeOf(constructor);
    }
    return chain;
}

const utils$d = new AutoUtils();
/**
 * @decorator
 * @function auto
 * @group Decorators
 * @category Augmentation
 *
 * @description Stage-3 decorator that augments fields, getters, setters, and accessors. Useful to quickly create a setter
 * and only define additional functionality on set. The decorator takes an optional object as parameter to configure
 * it, allowing you to, among other things:
 * - Preprocess the value when it is set,
 * - Specify callbacks to call before/after the value is set,
 * - Define a default value to return instead of `undefined` when calling the getter, and
 * - Fire the setter when the underlying value is `undefined`.
 *
 * *Note: If you want to chain decorators, place `@auto` closest to the property to ensure it runs first and sets
 * up the accessor for other decorators.*
 * @param {AutoOptions} [options] - Options object to define custom behaviors.
 *
 * @example
 * ```ts
 * @auto() public set color(value: string) {
 *    this.style.backgroundColor = value;
 * }
 * ```
 *Is equivalent to:
 * ```ts
 * private _color: string;
 * public get color(): string {
 *    return this._color;
 * }
 *
 * public set color(value: string) {
 *    this._color = value;
 *    this.style.backgroundColor = value;
 * }
 * ```
 */
function auto(options) {
    return function (value, context) {
        if (!options)
            options = {};
        const { kind, name, static: isStatic } = context;
        const key = name;
        const backing = Symbol(`__auto_${key}`);
        context.addInitializer(function () {
            const prototype = isStatic ? this : getFirstPrototypeInChainWith(this, key);
            const superDescriptor = getSuperDescriptor(this, key);
            let customGetter;
            let customSetter;
            const baseRead = function () {
                if (customGetter && options?.returnDefinedGetterValue)
                    return customGetter.call(this);
                if (options.override && superDescriptor?.get)
                    return superDescriptor.get.call(this);
                return this[backing];
            };
            const baseWrite = function (value) {
                if (options.override && superDescriptor?.set)
                    superDescriptor.set.call(this, value);
                this[backing] = value;
            };
            let readFlag = false;
            const read = function () {
                let value = baseRead.call(this);
                if (readFlag)
                    return value;
                readFlag = true;
                if (!options.returnDefinedGetterValue && isUndefined(value)) {
                    //Asked whether a default was given, not whether it is truthy: `0`, `""` and `false` are
                    //all perfectly good defaults, and a member declaring one of them used to get none.
                    const hasDefault = !isUndefined(options.defaultValue);
                    if (hasDefault)
                        value = options.defaultValue;
                    else if (options.defaultValueCallback)
                        value = options.defaultValueCallback.call(this);
                    if (options.setIfUndefined || hasDefault || options.defaultValueCallback) {
                        write.call(this, value);
                        value = baseRead.call(this);
                    }
                }
                readFlag = false;
                return value;
            };
            let writeFlag = false;
            const write = function (value) {
                if (writeFlag)
                    return baseWrite.call(this, value);
                writeFlag = true;
                options.callBefore?.call(this, value);
                let next = options?.preprocessValue ? options.preprocessValue.call(this, value) : value;
                if ((options.cancelIfUnchanged ?? true) && Object.is(baseRead.call(this), next)) {
                    writeFlag = false;
                    return;
                }
                if (options.executeSetterBeforeStoring && customSetter)
                    customSetter.call(this, next);
                baseWrite.call(this, next);
                if (!options.executeSetterBeforeStoring && customSetter)
                    customSetter.call(this, next);
                options.callAfter?.call(this, next);
                writeFlag = false;
            };
            //The member's own accessor pair, for `accessor` and field members. Captured before the initial
            //value is resolved, but not installed as the custom getter/setter until further below, so
            //`baseRead` keeps behaving as it did while the initial value is being worked out.
            const declared = (kind === "field" || kind === "accessor")
                ? value
                : undefined;
            if (isUndefined(baseRead.call(this))) {
                let initialValue = kind === "field" ? value : undefined;
                if (isUndefined(initialValue)) {
                    if (!isUndefined(options.initialValue))
                        initialValue = options.initialValue;
                    else if (options.initialValueCallback)
                        initialValue = options.initialValueCallback.call(this);
                }
                //Falling back to the value the member was declared with. Both an `accessor`'s slot and a
                //plain field are already populated by the time this initializer runs, and redefining the
                //property below would otherwise throw that value away, leaving the property `undefined`
                //until something writes to it. `initialValue` still wins, being the more explicit of the two.
                if (isUndefined(initialValue)) {
                    if (kind === "accessor" && declared?.get)
                        initialValue = declared.get.call(this);
                    else if (kind === "field")
                        initialValue = this[key];
                }
                if (!isUndefined(initialValue) && options.preprocessValue)
                    initialValue = options.preprocessValue.call(this, initialValue);
                this[backing] = initialValue;
            }
            if (kind === "field" || kind === "accessor") {
                if (declared?.get)
                    customGetter = declared.get;
                if (declared?.set)
                    customSetter = declared.set;
                const descriptor = getFirstDescriptorInChain(this, key) ?? { enumerable: true };
                Object.defineProperty(this, key, {
                    configurable: true,
                    enumerable: descriptor.enumerable ?? true,
                    get: () => read.call(this),
                    set: (value) => write.call(this, value),
                });
            }
            else if (kind === "getter" || kind === "setter") {
                const installed = utils$d.constructorData(prototype).installed;
                if (installed.get(key))
                    return;
                installed.set(key, true);
                const descriptor = getFirstDescriptorInChain(prototype, key) ?? { enumerable: true };
                if (typeof descriptor.get === "function")
                    customGetter = descriptor.get;
                if (typeof descriptor.set === "function")
                    customSetter = descriptor.set;
                Object.defineProperty(prototype, key, {
                    configurable: true,
                    enumerable: descriptor.enumerable ?? true,
                    get: function () { return read.call(this); },
                    set: function (value) { write.call(this, value); },
                });
            }
        });
    };
}

/**
 * @class AnchorPoint
 * @group Components
 * @category Data Structures
 *
 * @description A position within a box, expressed either as one of the nine named {@link Anchor} values
 * or as a free {@link Point} in percentages from `-100` to `100`. The two forms are interchangeable —
 * assign whichever is convenient and read back whichever you need.
 */
let AnchorPoint = (() => {
    let _instanceExtraInitializers = [];
    let _set_value_decorators;
    return class AnchorPoint {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _set_value_decorators = [auto({
                    preprocessValue: function (value) {
                        if (typeof value === "object" && value instanceof Point)
                            return value;
                        if (Object.values(exports.Anchor).includes(value))
                            return AnchorPoint.enumToPoint(value);
                        return this._value;
                    }
                })];
            __esDecorate(this, null, _set_value_decorators, { kind: "setter", name: "value", static: false, private: false, access: { has: obj => "value" in obj, set: (obj, value) => { obj.value = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        /**
         * @constructor
         * @description Create an anchor point.
         * @param {Point | Anchor} [anchor] - The starting position, as a named anchor or a point.
         */
        constructor(anchor) {
            __runInitializers(this, _instanceExtraInitializers);
            this.value = anchor;
        }
        /**
         * @description The anchor's position as a point. Assigning a named {@link Anchor} converts it; assigning
         * anything unrecognized leaves the current value untouched.
         */
        set value(value) { }
        get value() { return; }
        /**
         * @readonly
         * @description This position as a fraction of the box, from `-0.5` at the left or top edge through `0`
         * at the centre to `+0.5` at the right or bottom. The same value as {@link AnchorPoint.value}, which is
         * a percentage, scaled into the form that multiplies a size directly.
         *
         * @example
         * ```ts
         * //Where a box's anchor sits, measured from its middle.
         * const offset = new AnchorPoint(Anchor.TopLeft).fraction.mul(size); //(-w/2, -h/2)
         * ```
         */
        get fraction() {
            return this.value.div(200);
        }
        /**
         * @function offsetIn
         * @description The vector from the middle of a box out to this anchor. Turned by `rotation`, so it
         * points where the anchor actually is on a box that has been rotated about its middle, rather than
         * where it would sit on an upright one.
         * @param {Coordinate} size - The box's width and height.
         * @param {number} [rotation=0] - The box's rotation in radians.
         * @returns {Point} The offset from the middle of the box.
         *
         * @example
         * ```ts
         * //The screen position of a rotated box's top-left corner.
         * const corner = middle.add(new AnchorPoint(Anchor.TopLeft).offsetIn(size, angleRad));
         * ```
         */
        offsetIn(size, rotation = 0) {
            return this.fraction.mul(size).rotate(rotation);
        }
        /**
         * @readonly
         * @description The named {@link Anchor} nearest this position, snapping each axis to its closest edge
         * or centre.
         */
        get enum() {
            return AnchorPoint.pointToEnum(this.value);
        }
        /**
         * @function pointToEnum
         * @static
         * @description Snap a point to the nearest named anchor. Each axis rounds to the closest of its two
         * edges or its centre.
         * @param {Point} value - The point to convert.
         * @returns {Anchor} The nearest named anchor. Defaults to `Anchor.Center` for a missing point.
         */
        static pointToEnum(value) {
            if (!value)
                return exports.Anchor.Center;
            const snapAxis = (n) => n < -50 ? -100 : n > 50 ? 100 : 0;
            const x = snapAxis(value.x);
            const y = snapAxis(value.y);
            if (y === -100) {
                if (x === -100)
                    return exports.Anchor.TopLeft;
                if (x === 0)
                    return exports.Anchor.TopMiddle;
                return exports.Anchor.TopRight;
            }
            if (y === 0) {
                if (x === -100)
                    return exports.Anchor.CenterLeft;
                if (x === 0)
                    return exports.Anchor.Center;
                return exports.Anchor.CenterRight;
            }
            if (x === -100)
                return exports.Anchor.BottomLeft;
            if (x === 0)
                return exports.Anchor.BottomMiddle;
            return exports.Anchor.BottomRight;
        }
        /**
         * @function enumToPoint
         * @static
         * @description Convert a named anchor to its point, in percentages from `-100` to `100`.
         * @param {Anchor} value - The anchor to convert.
         * @returns {Point} The corresponding point. Returns the origin for a missing anchor.
         */
        static enumToPoint(value) {
            if (!value)
                return new Point();
            switch (value) {
                case exports.Anchor.TopLeft:
                    return new Point(-100, -100);
                case exports.Anchor.TopMiddle:
                    return new Point(0, -100);
                case exports.Anchor.TopRight:
                    return new Point(100, -100);
                case exports.Anchor.CenterLeft:
                    return new Point(-100, 0);
                case exports.Anchor.Center:
                    return new Point(0, 0);
                case exports.Anchor.CenterRight:
                    return new Point(100, 0);
                case exports.Anchor.BottomLeft:
                    return new Point(-100, 100);
                case exports.Anchor.BottomMiddle:
                    return new Point(0, 100);
                case exports.Anchor.BottomRight:
                    return new Point(100, 100);
            }
        }
    };
})();

/**
 * @function randomId
 * @group Utilities
 * @category Random
 *
 * @description Generate a random identifier from the platform's cryptographic random source. Prefer it over
 * {@link randomString} whenever the value has to be unpredictable, such as an element or record ID.
 * @param {number} [length=8] - How many characters the ID should be.
 * @returns {string} A random alphanumeric ID of the requested length.
 */
function randomId(length = 8) {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array)
        .map(b => b.toString(36).padStart(2, "0"))
        .join("")
        .slice(0, length);
}
/**
 * @function randomFromRange
 * @group Utilities
 * @category Random
 *
 * @description Pick a random number between two bounds. The bounds may be given in either order, and
 * non-numeric input yields `0` rather than `NaN`.
 * @param {number} n1 - One end of the range.
 * @param {number} n2 - The other end of the range.
 * @returns {number} A number in `[min, max)`, or `0` if either bound was not a number.
 */
function randomFromRange(n1, n2) {
    if (typeof n1 != "number" || typeof n2 != "number")
        return 0;
    const min = Math.min(n1, n2);
    const max = Math.max(n1, n2);
    return (Math.random() * (max - min)) + min;
}
/**
 * @function randomString
 * @group Utilities
 * @category Random
 *
 * @description Generate a random alphanumeric string from `Math.random`. Suitable for filler and test data;
 * use {@link randomId} instead when the value must be unguessable.
 * @param {number} [length=12] - How many characters the string should be.
 * @returns {string} A random string of the requested length.
 */
function randomString(length = 12) {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < length; i++)
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    return result;
}

/**
 * @class Color
 * @group Utilities
 * @category Color
 *
 * @description Unified color class. Parses any CSS color string (hex, rgb/rgba, hsl/hsla), stores the color
 * internally as RGBA, and provides conversions, interpolation, luminance, and contrast utilities.
 * All channels are kept in sync: setting any of r/g/b/a/h/s/l/hex updates the rest automatically.
 */
let Color = (() => {
    let _instanceExtraInitializers = [];
    let _set_r_decorators;
    let _set_g_decorators;
    let _set_b_decorators;
    let _set_a_decorators;
    let _set_h_decorators;
    let _set_s_decorators;
    let _set_l_decorators;
    let _set_hex_decorators;
    return class Color {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _set_r_decorators = [auto({ preprocessValue: (value) => trim(value, 255) })];
            _set_g_decorators = [auto({ preprocessValue: (value) => trim(value, 255) })];
            _set_b_decorators = [auto({ preprocessValue: (value) => trim(value, 255) })];
            _set_a_decorators = [auto({ preprocessValue: (value) => trim(value, 1) })];
            _set_h_decorators = [auto({ preprocessValue: (value) => ((value % 360) + 360) % 360 })];
            _set_s_decorators = [auto({ preprocessValue: (value) => trim(value, 100) })];
            _set_l_decorators = [auto({ preprocessValue: (value) => trim(value, 100) })];
            _set_hex_decorators = [auto()];
            __esDecorate(this, null, _set_r_decorators, { kind: "setter", name: "r", static: false, private: false, access: { has: obj => "r" in obj, set: (obj, value) => { obj.r = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_g_decorators, { kind: "setter", name: "g", static: false, private: false, access: { has: obj => "g" in obj, set: (obj, value) => { obj.g = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_b_decorators, { kind: "setter", name: "b", static: false, private: false, access: { has: obj => "b" in obj, set: (obj, value) => { obj.b = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_a_decorators, { kind: "setter", name: "a", static: false, private: false, access: { has: obj => "a" in obj, set: (obj, value) => { obj.a = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_h_decorators, { kind: "setter", name: "h", static: false, private: false, access: { has: obj => "h" in obj, set: (obj, value) => { obj.h = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_s_decorators, { kind: "setter", name: "s", static: false, private: false, access: { has: obj => "s" in obj, set: (obj, value) => { obj.s = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_l_decorators, { kind: "setter", name: "l", static: false, private: false, access: { has: obj => "l" in obj, set: (obj, value) => { obj.l = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_hex_decorators, { kind: "setter", name: "hex", static: false, private: false, access: { has: obj => "hex" in obj, set: (obj, value) => { obj.hex = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        syncing = (__runInitializers(this, _instanceExtraInitializers), false);
        set r(value) {
            this.syncFromRgb();
        }
        set g(value) {
            this.syncFromRgb();
        }
        set b(value) {
            this.syncFromRgb();
        }
        set a(value) {
            this.syncHex();
        }
        set h(value) {
            this.syncFromHsl();
        }
        set s(value) {
            this.syncFromHsl();
        }
        set l(value) {
            this.syncFromHsl();
        }
        set hex(value) {
            this.syncFromHex();
        }
        /**
         * @constructor
         * @param {number} r - Red channel (0–255).
         * @param {number} g - Green channel (0–255).
         * @param {number} b - Blue channel (0–255).
         * @param {number} [a=1] - Alpha channel (0–1).
         */
        constructor(r = 0, g = 0, b = 0, a = 1) {
            this.syncing = true;
            this.r = r;
            this.g = g;
            this.b = b;
            this.a = a;
            this.syncing = false;
            this.syncFromRgb();
        }
        /**
         * @description Returns the color as a CSS `rgb()` string (alpha ignored).
         * @returns {string} - e.g. `"rgb(255 136 0)"`.
         */
        get rgb() {
            return `rgb(${this.r} ${this.g} ${this.b})`;
        }
        /**
         * @description Returns the color as a CSS `rgb()` string with alpha.
         * @returns {string} - e.g. `"rgb(255 136 0 / 0.5)"`.
         */
        get rgba() {
            return `rgb(${this.r} ${this.g} ${this.b} / ${+this.a.toFixed(4)})`;
        }
        /**
         * @description Returns the color as a CSS `hsl()` string (alpha ignored).
         * @returns {string} - e.g. `"hsl(32 100% 50%)"`.
         */
        get hsl() {
            return `hsl(${this.h} ${this.s}% ${this.l}%)`;
        }
        /**
         * @description Returns the color as a CSS `hsl()` string with alpha.
         * @returns {string} - e.g. `"hsl(32 100% 50% / 0.5)"`.
         */
        get hsla() {
            return `hsl(${this.h} ${this.s}% ${this.l}% / ${+this.a.toFixed(4)})`;
        }
        /**
         * @description Returns `rgb()` for opaque colors and `rgb()` with alpha for semi-transparent ones.
         */
        toString() {
            return this.a < 1 ? this.rgba : this.rgb;
        }
        fromString(value) {
            return Color.from(value);
        }
        syncFromRgb() {
            if (this.syncing)
                return;
            this.syncing = true;
            const { h, s, l } = Color.rgbToHsl(this.r, this.g, this.b);
            this.h = h;
            this.s = s;
            this.l = l;
            this.hex = Color.toHexStr(this.r, this.g, this.b, this.a);
            this.syncing = false;
        }
        syncFromHsl() {
            if (this.syncing)
                return;
            this.syncing = true;
            const { r, g, b } = Color.hslToRgb(this.h, this.s, this.l);
            this.r = r;
            this.g = g;
            this.b = b;
            this.hex = Color.toHexStr(this.r, this.g, this.b, this.a);
            this.syncing = false;
        }
        syncFromHex() {
            if (this.syncing)
                return;
            const parsed = Color.fromHexString(this.hex);
            if (!parsed)
                return;
            this.syncing = true;
            this.r = parsed.r;
            this.g = parsed.g;
            this.b = parsed.b;
            this.a = parsed.a;
            const { h, s, l } = Color.rgbToHsl(this.r, this.g, this.b);
            this.h = h;
            this.s = s;
            this.l = l;
            this.syncing = false;
        }
        syncHex() {
            this.syncing = true;
            this.hex = Color.toHexStr(this.r, this.g, this.b, this.a);
            this.syncing = false;
        }
        /**
         * @description Creates a Color from a CSS color string or an existing Color instance.
         * Supports hex (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`), `rgb()`/`rgba()`, and `hsl()`/`hsla()`.
         * Returns `Color(0, 0, 0)` if the string cannot be parsed.
         * @param {string | Color} color - The CSS color string or Color instance to parse.
         * @returns {Color}
         */
        static from(color) {
            if (!color)
                return new Color();
            if (color instanceof Color)
                return color;
            color = color.trim();
            if (color.startsWith("#"))
                return Color.fromHexString(color) ?? new Color();
            if (/^hsla?\s*\(/i.test(color))
                return Color.fromHslString(color) ?? new Color();
            if (/^rgba?\s*\(/i.test(color))
                return Color.fromRgbString(color) ?? new Color();
            return new Color(0, 0, 0);
        }
        /**
         * @description Creates a Color from a hex string (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`).
         * @param {string} hex - The hex color string.
         * @returns {Color | null} - Null if the string is not a valid hex color.
         */
        static fromHexString(hex) {
            if (!hex)
                return new Color();
            const raw = hex.replace(/^#/, "");
            const color = new Color();
            if (raw.length === 3 || raw.length === 4) {
                color.r = parseInt(raw[0] + raw[0], 16);
                color.g = parseInt(raw[1] + raw[1], 16);
                color.b = parseInt(raw[2] + raw[2], 16);
                if (raw.length === 4)
                    color.a = parseInt(raw[3] + raw[3], 16) / 255;
            }
            else if (raw.length === 6 || raw.length === 8) {
                color.r = parseInt(raw.slice(0, 2), 16);
                color.g = parseInt(raw.slice(2, 4), 16);
                color.b = parseInt(raw.slice(4, 6), 16);
                if (raw.length === 8)
                    color.a = parseInt(raw.slice(6, 8), 16) / 255;
            }
            else
                return new Color();
            if (isNaN(color.r) || isNaN(color.g) || isNaN(color.b))
                return new Color();
            return color;
        }
        /**
         * @description Creates a Color from HSL components.
         * @param {number} h - Hue, 0–360.
         * @param {number} s - Saturation, 0–100.
         * @param {number} l - Lightness, 0–100.
         * @param {number} [a=1] - Alpha, 0–1.
         * @returns {Color}
         */
        static fromHsl(h, s, l, a = 1) {
            const { r, g, b } = Color.hslToRgb(h, s, l);
            return new Color(r, g, b, a);
        }
        /**
         * @description Creates a Color from a CSS `hsl()`/`hsla()` string.
         * Handles both comma-separated (CSS Level 3) and space-separated (CSS Level 4) syntax,
         * with or without `%` signs and `deg` units, and optional alpha via `/` or as a fourth argument.
         * @param {string} color - The HSL color string.
         * @returns {Color | null} - Null if parsing fails.
         */
        static fromHslString(color) {
            const inner = color.match(/hsla?\s*\(([^)]+)\)/i)?.[1];
            if (!inner)
                return new Color();
            const parts = Color.extractNumbers(inner);
            if (parts.length < 3)
                return new Color();
            return Color.fromHsl(parts[0], parts[1], parts[2], parts[3] ?? 1);
        }
        /**
         * @description Creates a Color from a CSS `rgb()`/`rgba()` string.
         * Handles both comma-separated (CSS Level 3) and space-separated (CSS Level 4) syntax,
         * and optional alpha via `/` or as a fourth argument.
         * @param {string} color - The RGB color string.
         * @returns {Color | null} - Null if parsing fails.
         */
        static fromRgbString(color) {
            const inner = color.match(/rgba?\s*\(([^)]+)\)/i)?.[1];
            if (!inner)
                return new Color();
            const parts = Color.extractNumbers(inner);
            if (parts.length < 3)
                return new Color();
            return new Color(parts[0], parts[1], parts[2], parts[3] ?? 1);
        }
        /**
         * @description The WCAG 2.1 relative luminance of the color (0 = black, 1 = white).
         * @returns {number}
         */
        get luminance() {
            const lin = (c) => {
                c /= 255;
                return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
            };
            return 0.2126 * lin(this.r) + 0.7152 * lin(this.g) + 0.0722 * lin(this.b);
        }
        /**
         * @description Computes the WCAG 2.1 contrast ratio between this color and another.
         * @param {Color | string} other - The color to compare against.
         * @returns {number} - Contrast ratio, 1–21.
         */
        contrast(other) {
            const l1 = this.luminance, l2 = Color.from(other).luminance;
            return (Math.max(l1, l2) + 0.1) / (Math.min(l1, l2) + 0.1);
        }
        /**
         * @description Returns whichever of the two candidate colors has better contrast against this color.
         * Defaults to black and white if candidates are not provided.
         * @param {Color | string} [dark="#000000"] - The dark candidate.
         * @param {Color | string} [light="#ffffff"] - The light candidate.
         * @returns {Color}
         */
        bestOverlay(dark = "#000000", light = "#ffffff") {
            const d = Color.from(dark), l = Color.from(light);
            return this.contrast(l) >= this.contrast(d) ? l : d;
        }
        /**
         * @description Linearly interpolates between this color and another in RGB space.
         * Works regardless of the original format of the input color.
         * @param {Color | string} other - The target color.
         * @param {number} t - Interpolation factor (0 = this, 1 = other).
         * @returns {Color}
         */
        interpolate(other, t) {
            const c = Color.from(other);
            return new Color(this.r + (c.r - this.r) * t, this.g + (c.g - this.g) * t, this.b + (c.b - this.b) * t, this.a + (c.a - this.a) * t);
        }
        /**
         * @description Checks whether this color is equal to another color or CSS color string,
         * comparing all four channels within an optional tolerance.
         * @param {Color | string} other - The color to compare against.
         * @param {number} [tolerance=0] - Maximum allowed difference per channel.
         * @returns {boolean}
         */
        equals(other, tolerance = 0) {
            const c = Color.from(other);
            return Math.abs(this.r - c.r) <= tolerance
                && Math.abs(this.g - c.g) <= tolerance
                && Math.abs(this.b - c.b) <= tolerance
                && Math.abs(this.a - c.a) <= tolerance;
        }
        /**
         * @description Linearly interpolates between two colors in RGB space.
         * Accepts any mix of `Color` instances and CSS color strings of any supported format.
         * @param {Color | string} color1 - The start color.
         * @param {Color | string} color2 - The end color.
         * @param {number} t - Interpolation factor (0 = color1, 1 = color2).
         * @returns {Color}
         */
        static interpolate(color1, color2, t) {
            return Color.from(color1).interpolate(color2, t);
        }
        /**
         * @description Interpolates along a multi-stop gradient.
         * `t = 0` returns the first color, `t = 1` returns the last color.
         * @param {(Color | string)[]} colors - Two or more color stops.
         * @param {number} t - Gradient position (0–1).
         * @returns {Color}
         */
        static gradient(colors, t) {
            if (colors.length === 0)
                return new Color(0, 0, 0);
            if (colors.length === 1)
                return Color.from(colors[0]);
            t = Math.max(0, Math.min(1, t));
            const segments = colors.length - 1;
            const index = Math.min(Math.floor(t * segments), segments - 1);
            const localT = t * segments - index;
            return Color.from(colors[index]).interpolate(colors[index + 1], localT);
        }
        /**
         * @description Computes the WCAG 2.1 contrast ratio between two colors.
         * @param {Color | string} color1
         * @param {Color | string} color2
         * @returns {number}
         */
        static contrast(color1, color2) {
            return Color.from(color1).contrast(color2);
        }
        /**
         * @description Computes the WCAG 2.1 relative luminance of a color.
         * @param {Color | string} color
         * @returns {number}
         */
        static luminance(color) {
            return Color.from(color).luminance;
        }
        /**
         * @description Returns whichever of the two candidates has better contrast against the base color.
         * @param {Color | string} base
         * @param {Color | string} [dark="#000000"]
         * @param {Color | string} [light="#ffffff"]
         * @returns {Color}
         */
        static bestOverlay(base, dark = "#000000", light = "#ffffff") {
            return Color.from(base).bestOverlay(dark, light);
        }
        /**
         * @function random
         * @description Generate a random color with a random hue, constrained to the given saturation and
         * lightness. The defaults produce muted pastel tones rather than fully saturated ones.
         * @param {number | [number, number]} [saturation=[50, 70]] - Saturation percentage, or a `[min, max]`
         * range to pick one from.
         * @param {number | [number, number]} [lightness=[70, 85]] - Lightness percentage, or a `[min, max]`
         * range to pick one from.
         * @returns {Color} The generated color.
         * @static
         */
        static random(saturation = [50, 70], lightness = [70, 85]) {
            if (typeof saturation != "number" && saturation.length >= 2)
                saturation = randomFromRange(saturation[0], saturation[1]);
            if (typeof lightness != "number" && lightness.length >= 2)
                lightness = randomFromRange(lightness[0], lightness[1]);
            return Color.fromHsl(Math.random() * 360, saturation, lightness);
        }
        static rgbToHsl(r, g, b) {
            r /= 255;
            g /= 255;
            b /= 255;
            const max = Math.max(r, g, b), min = Math.min(r, g, b);
            const d = max - min;
            const l = (max + min) / 2;
            if (d === 0)
                return { h: 0, s: 0, l: Math.round(l * 100) };
            const s = d / (1 - Math.abs(2 * l - 1));
            let h = 0;
            if (max === r)
                h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
            else if (max === g)
                h = ((b - r) / d + 2) / 6;
            else
                h = ((r - g) / d + 4) / 6;
            return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
        }
        static hslToRgb(h, s, l) {
            s /= 100;
            l /= 100;
            h = ((h % 360) + 360) % 360;
            const C = (1 - Math.abs(2 * l - 1)) * s;
            const X = C * (1 - Math.abs((h / 60) % 2 - 1));
            const m = l - C / 2;
            let r1 = 0, g1 = 0, b1 = 0;
            if (h < 60) {
                r1 = C;
                g1 = X;
                b1 = 0;
            }
            else if (h < 120) {
                r1 = X;
                g1 = C;
                b1 = 0;
            }
            else if (h < 180) {
                r1 = 0;
                g1 = C;
                b1 = X;
            }
            else if (h < 240) {
                r1 = 0;
                g1 = X;
                b1 = C;
            }
            else if (h < 300) {
                r1 = X;
                g1 = 0;
                b1 = C;
            }
            else {
                r1 = C;
                g1 = 0;
                b1 = X;
            }
            return {
                r: Math.round((r1 + m) * 255),
                g: Math.round((g1 + m) * 255),
                b: Math.round((b1 + m) * 255),
            };
        }
        static toHexStr(r, g, b, a) {
            const h = (n) => Math.round(n).toString(16).padStart(2, "0");
            const base = `#${h(r)}${h(g)}${h(b)}`;
            return a < 1 ? base + h(a * 255) : base;
        }
        static extractNumbers(str) {
            return (str.match(/-?[\d.]+(?:e[+-]?\d+)?/gi) ?? []).map(Number);
        }
    };
})();

/**
 * @internal
 * @class SimpleDelegate
 * @template {(...args: any[]) => any} CallbackType - The type of callbacks accepted by the delegate.
 * @description Class representing a set of callbacks that can be maintained and executed together.
 */
class SimpleDelegate {
    callbacks = new Set();
    /**
     * @function add
     * @description Register a callback. Adding the same callback twice has no effect.
     * @param {CallbackType} callback - The callback to register.
     */
    add(callback) {
        this.callbacks.add(callback);
    }
    /**
     * @function remove
     * @description Unregister a callback.
     * @param {CallbackType} callback - The callback to unregister.
     * @returns {boolean} Whether the callback was registered and has been removed.
     */
    remove(callback) {
        return this.callbacks.delete(callback);
    }
    /**
     * @function has
     * @description Check whether a callback is registered.
     * @param {CallbackType} callback - The callback to look for.
     * @returns {boolean} Whether the callback is registered.
     */
    has(callback) {
        return this.callbacks.has(callback);
    }
    /**
     * @function fire
     * @description Invoke every registered callback with the given arguments. A callback that throws is
     * logged and skipped, so one failure does not stop the rest.
     * @param {...Parameters<CallbackType>} args - Arguments passed to each callback.
     * @returns {ReturnType<CallbackType>} The last value returned by a callback, ignoring those that
     * returned `undefined`.
     */
    fire(...args) {
        let returnValue;
        for (const callback of this.callbacks) {
            try {
                const value = callback(...args);
                if (!isUndefined(value))
                    returnValue = value;
            }
            catch (error) {
                console.error("Error invoking callback:", error);
            }
        }
        return returnValue;
    }
    /**
     * @function every
     * @description Ask every registered callback, in the order they were added, whether something may happen.
     * Stops at the first that returns `false`, so a delegate of checks can veto. A callback returning anything
     * else, `undefined` included, has no objection. A callback that throws is logged and skipped.
     * @param {...Parameters<CallbackType>} args - Arguments passed to each callback.
     * @returns {boolean} `false` if a callback returned `false`, otherwise `true`.
     */
    every(...args) {
        for (const callback of this.callbacks) {
            try {
                if (callback(...args) === false)
                    return false;
            }
            catch (error) {
                console.error("Error invoking callback:", error);
            }
        }
        return true;
    }
    /**
     * @function clear
     * @description Unregister every callback.
     */
    clear() {
        this.callbacks.clear();
    }
}
/**
 * @class Delegate
 * @group Components
 * @category Data Structures
 *
 * @template {(...args: any[]) => any} CallbackType - The type of callbacks accepted by the delegate.
 * @description A set of callbacks kept together and fired as one, used throughout the library wherever a
 * component announces something (`onChanged`, `onSelected`, ...). Subscribe with {@link Delegate.add} and
 * drop the subscription with {@link Delegate.remove}. Unlike its plain counterpart, this one announces
 * its own subscriptions through {@link Delegate.onAdded}.
 */
class Delegate extends SimpleDelegate {
    /**
     * @description Fired whenever a callback is registered on this delegate, with the new callback as its
     * argument. Use it to react to something starting to listen.
     */
    onAdded = new SimpleDelegate();
    /**
     * @function add
     * @description Register a callback, then fire {@link Delegate.onAdded} with it.
     * @param {CallbackType} callback - The callback to register.
     */
    add(callback) {
        super.add(callback);
        this.onAdded.fire(callback);
    }
}

/**
 * @enum {ActionMode}
 * @group Event Handling
 * @category Event Modes
 *
 * @description What the manager has decided the current interaction is. A press starts as `click` and
 * becomes `longPress` or `drag` once it outlasts `longPressDuration` or travels past `moveThreshold`.
 * @property {ActionMode.none} none - No interaction in progress.
 * @property {ActionMode.click} click - A press that has neither moved far nor been held long.
 * @property {ActionMode.longPress} longPress - A press held in place past the long-press duration.
 * @property {ActionMode.drag} drag - A press that has moved past the move threshold.
 */
exports.ActionMode = void 0;
(function (ActionMode) {
    ActionMode[ActionMode["none"] = 0] = "none";
    ActionMode[ActionMode["click"] = 1] = "click";
    ActionMode[ActionMode["longPress"] = 2] = "longPress";
    ActionMode[ActionMode["drag"] = 3] = "drag";
})(exports.ActionMode || (exports.ActionMode = {}));
/**
 * @enum {ClickMode}
 * @group Event Handling
 * @category Event Modes
 *
 * @description Which pointer button or input mode an interaction belongs to. The manager holds one
 * current tool per mode, so a different tool can be bound to each button.
 * @property {ClickMode.none} none - No button held.
 * @property {ClickMode.left} left - Primary button.
 * @property {ClickMode.right} right - Secondary button.
 * @property {ClickMode.middle} middle - Middle button.
 * @property {ClickMode.other} other - Any further button.
 * @property {ClickMode.key} key - Interaction driven by a mapped keyboard key rather than a button.
 */
exports.ClickMode = void 0;
(function (ClickMode) {
    ClickMode[ClickMode["none"] = 0] = "none";
    ClickMode[ClickMode["left"] = 1] = "left";
    ClickMode[ClickMode["right"] = 2] = "right";
    ClickMode[ClickMode["middle"] = 3] = "middle";
    ClickMode[ClickMode["other"] = 4] = "other";
    ClickMode[ClickMode["key"] = 5] = "key";
})(exports.ClickMode || (exports.ClickMode = {}));
/**
 * @enum {InputDevice}
 * @group Event Handling
 * @category Event Modes
 *
 * @description The device the manager believes is driving input. *Note: this is inferred from event
 * shape and is not fully reliable, particularly between `mouse` and `trackpad`.*
 * @property {InputDevice.unknown} unknown - Not yet identified.
 * @property {InputDevice.mouse} mouse - A mouse.
 * @property {InputDevice.trackpad} trackpad - A trackpad.
 * @property {InputDevice.touch} touch - A touchscreen.
 */
exports.InputDevice = void 0;
(function (InputDevice) {
    InputDevice[InputDevice["unknown"] = 0] = "unknown";
    InputDevice[InputDevice["mouse"] = 1] = "mouse";
    InputDevice[InputDevice["trackpad"] = 2] = "trackpad";
    InputDevice[InputDevice["touch"] = 3] = "touch";
})(exports.InputDevice || (exports.InputDevice = {}));

/**
 * @class GradumSelector
 * @group GradumSelector
 * @category Core
 *
 * @template {object} Type - The type of the object it wraps.
 * @description Selector class that wraps an object and augments it with useful functions to manipulate it. It also
 * proxies the object, so you can access properties and methods on the underlying object directly through the selector.
 */
class GradumSelector {
    /**
     * @category Core
     * @description The underlying, wrapped object. Every method on the selector reads and writes through it.
     */
    element;
    #generateProxy() {
        return new Proxy(this, {
            get(target, prop, receiver) {
                if (prop in target)
                    return Reflect.get(target, prop, receiver);
                const value = target.element?.[prop];
                return typeof value === "function" ? value.bind(target.element) : value;
            },
            set(target, prop, value, receiver) {
                if (prop in target)
                    return Reflect.set(target, prop, value, receiver);
                target.element[prop] = value;
                return true;
            },
            has(target, prop) {
                return prop in target || prop in target.element;
            },
            ownKeys(target) {
                return Array.from([...Reflect.ownKeys(target), ...Reflect.ownKeys(target.element)]);
            },
            getOwnPropertyDescriptor(target, prop) {
                return Reflect.getOwnPropertyDescriptor(target, prop)
                    || Object.getOwnPropertyDescriptor(target.element, prop)
                    || undefined;
            }
        });
    }
    /**
     * @category Core
     * @constructor
     * @description Create a bare selector. Prefer {@link gradum} (or `g`, `gr`, `$`), which caches one
     * selector per target and wires up {@link GradumSelector.element} for you. The instance returned is a
     * proxy, so properties not found on the selector fall through to the wrapped object.
     */
    constructor() {
        return this.#generateProxy();
    }
}

/**
 * @internal
 * @class HierarchyFunctionsUtils
 * @description Shared helpers and per-element state behind the DOM hierarchy functions on {@link GradumSelector}.
 */
class HierarchyFunctionsUtils {
    dataMap = new WeakMap;
    data(element) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element)
            return {};
        if (!this.dataMap.has(element))
            this.dataMap.set(element, {});
        return this.dataMap.get(element);
    }
}

/**
 * @internal
 * @description The node set of the operator whose UI phases are running, if any. Kept in a module of its own,
 * with no imports, so the hierarchy functions can record into it without importing the MVC classes.
 */
let currentOwner;
/**
 * @internal
 * @function recordOwnedNode
 * @description Record a node or virtual object just added as a child as belonging to the operator whose UI
 * phases are running.
 * Called by {@link GradumSelector.addChild} and {@link GradumSelector.addChildBefore}; does nothing outside
 * those phases.
 * @param {object} node - The node or virtual object that was added.
 */
function recordOwnedNode(node) {
    currentOwner?.add(node);
}
/**
 * @internal
 * @function removeOwnedNode
 * @description Take an owned node out of its parent, or an owned virtual object out of its virtual parent.
 * @param {object} node - The node or object.
 */
function removeOwnedNode(node) {
    if (node instanceof Node)
        node.parentNode?.removeChild(node);
    else
        ownedNodeRemover?.(node);
}
/**
 * @internal
 * @description How {@link removeOwnedNode} takes a virtual object out of its parent. Set by the hierarchy
 * functions, so this module stays free of imports.
 */
let ownedNodeRemover;
/**
 * @internal
 * @function setOwnedNodeRemover
 * @description Tell {@link removeOwnedNode} how to take a virtual object out of its parent.
 * @param {(node: object) => void} remover - Takes the object out.
 */
function setOwnedNodeRemover(remover) {
    ownedNodeRemover = remover;
}
/**
 * @internal
 * @function runWithOwner
 * @description Run some work with `owner` collecting every node it adds through `gradum(...).addChild`.
 * Nests: the previous owner is restored afterwards, whether the work returns or throws. Pass `undefined` to
 * run work whose additions belong to no operator, such as a view's phases.
 * @template Type - What the work returns.
 * @param {Set<object> | undefined} owner - The set to collect into.
 * @param {() => Type} work - The work to run.
 * @returns {Type} Whatever the work returned.
 */
function runWithOwner(owner, work) {
    const previous = currentOwner;
    currentOwner = owner;
    try {
        return work();
    }
    finally {
        currentOwner = previous;
    }
}
/**
 * @internal
 * @description The set of the piece whose setup is running, collecting the observers it creates, if any.
 */
let currentDisposableOwner;
/**
 * @internal
 * @function recordOwnedDisposable
 * @description Record something just created, such as an observer from {@link GradumModel.generateObserver}, as
 * belonging to the view or operator whose setup is running. Does nothing outside a setup.
 * @param {OwnedDisposable} disposable - What was created.
 */
function recordOwnedDisposable(disposable) {
    currentDisposableOwner?.add(disposable);
}
/**
 * @internal
 * @function runWithDisposableOwner
 * @description Run some work with `owner` collecting every observer it creates. Nests like {@link runWithOwner}:
 * the previous owner is restored afterwards. Pass `undefined` to run work whose observers belong to no piece.
 * @template Type - What the work returns.
 * @param {Set<OwnedDisposable> | undefined} owner - The set to collect into.
 * @param {() => Type} work - The work to run.
 * @returns {Type} Whatever the work returned.
 */
function runWithDisposableOwner(owner, work) {
    const previous = currentDisposableOwner;
    currentDisposableOwner = owner;
    try {
        return work();
    }
    finally {
        currentDisposableOwner = previous;
    }
}

/**
 * @class GradumNodeList
 * @group Components
 * @category Data Structures
 *
 * @template {object} Type - The type of the nodes held in the list.
 * @description A composable, Set-like collection of nodes. A single list can mix individual nodes, live
 * DOM collections ([HTMLCollection](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCollection) or
 * [NodeList](https://developer.mozilla.org/en-US/docs/Web/API/NodeList)), and nested
 * {@link GradumNodeList}s. Iteration resolves all of them in order and de-duplicates, so entries added
 * to a sub-list or to the DOM show up without re-registering anything. Entries are held weakly, so a
 * node removed from the document drops out of the list on its own.
 */
let GradumNodeList = (() => {
    let _instanceExtraInitializers = [];
    let _set_observeDomLists_decorators;
    return class GradumNodeList {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(this, null, _set_observeDomLists_decorators, { kind: "setter", name: "observeDomLists", static: false, private: false, access: { has: obj => "observeDomLists" in obj, set: (obj, value) => { obj.observeDomLists = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        slots = (__runInitializers(this, _instanceExtraInitializers), []);
        ignoredMap = new WeakMap();
        domListObservers = new Map();
        subNodeListHandlers = new Map();
        /**
         * @description Delegate fired whenever an entry is added to or removed from the list, including entries
         * from nested {@link GradumNodeList}s, `HTMLCollection`s, and `NodeListOf` instances.
         */
        onChanged = new Delegate();
        /**
         * @constructor
         * @param {...(Type | NodeListType<Type>)[]} [values] - Optional initial value(s) to populate the list with.
         */
        constructor(...values) {
            this.add(...values);
        }
        /**
         * @description Whether to watch the live `HTMLCollection`s and `NodeList`s in the list, so that
         * {@link onChanged} also reports the nodes the DOM adds to them or takes out of them. Holds for the collection
         * itself, so a collection that is still empty when this is turned on is watched as well.
         */
        set observeDomLists(value) {
            if (value) {
                for (const entry of this.slots) {
                    const obj = entry.deref();
                    if (this.isDomList(obj))
                        this.attachObserver(obj);
                }
            }
            else {
                for (const [, observer] of this.domListObservers)
                    observer.disconnect();
                this.domListObservers.clear();
            }
        }
        /**
         * @description A `Set` snapshot of all entries in this list, without duplicates.
         */
        get list() {
            return new Set(this);
        }
        set list(value) {
            if (!value)
                return;
            this.clear();
            this.addEntry(value);
        }
        /**
         * @description An array snapshot of all entries in this list, without duplicates.
         */
        get array() {
            return Array.from(this);
        }
        /**
         * @description The number of resolved unique entries in this list. For the number of slots, see
         * {@link slotCount}.
         */
        get size() {
            let count = 0;
            for (const _ of this)
                count++;
            return count;
        }
        /**
         * @description The number of slots in this list. Individual entries, `HTMLCollection`s,
         * `NodeListOf` instances, and nested {@link GradumNodeList}s each count as one slot, regardless
         * of how many entries they contain. For the number of resolved entries, see {@link size}.
         */
        get slotCount() {
            return this.slots.length;
        }
        /**
         * @function isGradumNodeList
         * @description Type guard — returns true if the given value is a {@link GradumNodeList}.
         * @param {any} entry - The value to check.
         * @returns {boolean} Whether the value is a {@link GradumNodeList}.
         * @protected
         */
        isGradumNodeList(entry) {
            return entry instanceof GradumNodeList;
        }
        /**
         * @function isDomList
         * @description Type guard — returns true if the given value is an `HTMLCollection` or
         * `NodeListOf`.
         * @param {any} entry - The value to check.
         * @returns {boolean} Whether the value is a DOM list.
         * @protected
         */
        isDomList(entry) {
            return entry instanceof NodeList || entry instanceof HTMLCollection;
        }
        /**
         * @function isSet
         * @description Type guard — returns true if the given value is a `Set` or an array.
         * @param {any} entry - The value to check.
         * @returns {boolean} Whether the value is a Set or array.
         * @protected
         */
        isSet(entry) {
            return entry instanceof Set || Array.isArray(entry);
        }
        /**
         * @function isEntry
         * @description Type guard — returns true if the given value is an individual node entry (i.e. not a
         * {@link GradumNodeList}, DOM list, Set, array, or `WeakRef`).
         * @param {any} entry - The value to check.
         * @returns {boolean} Whether the value is an individual entry.
         * @protected
         */
        isEntry(entry) {
            return typeof entry === "object" && entry !== null
                && !this.isGradumNodeList(entry)
                && !this.isDomList(entry)
                && !this.isSet(entry)
                && !(entry instanceof WeakRef);
        }
        /**
         * @description Iterates over all resolved unique entries in slot order, skipping ignored and duplicate
         * entries.
         */
        *[(_set_observeDomLists_decorators = [auto({ cancelIfUnchanged: true })], Symbol.iterator)]() {
            const seen = new Set();
            for (const slot of this.slots) {
                for (const entry of this.resolveSlot(slot)) {
                    if (!this.ignoredMap.get(entry) && !seen.has(entry)) {
                        seen.add(entry);
                        yield entry;
                    }
                }
            }
        }
        /**
         * @function resolveSlot
         * @description Expand a single slot into the entries it currently stands for — every entry of a
         * sub-list or DOM list, or the one node of an individual slot. Yields nothing once the slot's
         * referent has been garbage-collected, which is how dead entries leave the list.
         * @param {WeakRef<NodeListSlot<Type>>} slot - The slot to resolve.
         * @returns {IterableIterator<Type>} The entries this slot resolves to, in order.
         * @protected
         */
        *resolveSlot(slot) {
            const obj = slot.deref();
            if (!obj)
                return;
            if (this.isGradumNodeList(obj))
                yield* obj;
            else if (this.isDomList(obj))
                yield* Array.from(obj);
            else
                yield obj;
        }
        /**
         * @description Run a callback for each resolved unique entry, in slot order. Ignored and duplicate
         * entries are skipped.
         * @param {(value: Type, set: this) => void} callback - Called once per entry.
         * @param {any} [thisArg] - Value to bind as `this` inside the callback.
         * @returns {this} Itself, allowing for method chaining.
         */
        forEach(callback, thisArg) {
            for (const entry of this) {
                callback.call(thisArg, entry, entry, this);
            }
            return this;
        }
        /**
         * @function add
         * @description Adds one or more entries to the end of the list. Entries may be individual nodes,
         * arrays, `Set`s, `HTMLCollection`s, `NodeListOf` instances, or nested
         * {@link GradumNodeList}s.
         * @param {...(NodeListType<Type> | Type)[]} entries - The entries to add.
         * @returns {this} Itself, allowing for method chaining.
         */
        add(...entries) {
            entries.forEach(entry => this.addEntry(entry));
            return this;
        }
        /**
         * @function addAt
         * @description Adds one or more entries at the given resolved size index. The index refers to the position
         * among resolved unique entries, not slots. Arrays and `Set`s are expanded inline.
         * @param {number} index - The resolved entry index to insert at.
         * @param {...(NodeListType<Type> | Type)[]} entries - The entries to add.
         * @returns {this} Itself, allowing for method chaining.
         */
        addAt(index, ...entries) {
            return this.addAtSlot(this.sizeIndexToSlotIndex(index), ...entries);
        }
        /**
         * @function addAtSlot
         * @description Adds one or more entries at the given slot index. Subsequent entries are inserted
         * consecutively after the previous one. Arrays and `Set`s are expanded inline, each item
         * occupying the next slot index.
         * @param {number} index - The slot index to insert at.
         * @param {...(NodeListType<Type> | Type)[]} entries - The entries to add.
         * @returns {this} Itself, allowing for method chaining.
         */
        addAtSlot(index, ...entries) {
            entries.forEach(entry => index = this.addEntry(entry, index));
            return this;
        }
        /**
         * @function remove
         * @description Removes one or more entries from the list. Entries may be individual nodes, arrays,
         * `Set`s, `HTMLCollection`s, `NodeListOf` instances, or nested
         * {@link GradumNodeList}s.
         * @param {...(NodeListType<Type> | Type)[]} entries - The entries to remove.
         * @returns {this} Itself, allowing for method chaining.
         */
        remove(...entries) {
            entries.forEach(entry => this.removeEntry(entry));
            return this;
        }
        /**
         * @function removeAtSlot
         * @description Removes one or more slots starting at the given slot index. Each slot removed may
         * correspond to an individual entry, a DOM list, or a nested {@link GradumNodeList}.
         * @param {number} index - The slot index to start removing from.
         * @param {number} [count=1] - The number of consecutive slots to remove.
         * @returns {this} Itself, allowing for method chaining.
         */
        removeAtSlot(index, count = 1) {
            const toRemove = this.slots.slice(index, index + count)
                .map(s => s.deref()).filter(Boolean);
            for (const slot of toRemove)
                this.removeEntry(slot);
            return this;
        }
        /**
         * @function move
         * @description Moves an existing entry to the given resolved size index. If the entry is a member of a
         * nested {@link GradumNodeList}, it is moved within that sub-list. If it belongs to a DOM list, it is
         * repositioned in the DOM accordingly.
         * @param {Type} entry - The entry to move.
         * @param {number} index - The resolved entry index to move the entry to.
         * @returns {this} Itself, allowing for method chaining.
         */
        move(entry, index) {
            const currentSlotIndex = this.slots.findIndex(s => s.deref() === entry);
            if (currentSlotIndex > -1)
                return this.moveToSlot(entry, this.sizeIndexToSlotIndex(index));
            const container = this.findContainingSlot(entry);
            if (!container)
                return this;
            if (this.isGradumNodeList(container)) {
                container.move(entry, index);
                return this;
            }
            if (this.isDomList(container)) {
                if (!(entry instanceof Node))
                    return this;
                const parent = entry.parentNode;
                if (!parent)
                    return this;
                const siblings = Array.from(container).filter(n => n !== entry);
                const ref = siblings[Math.max(0, Math.min(index, siblings.length))] ?? null;
                parent.insertBefore(entry, ref);
                return this;
            }
        }
        /**
         * @function moveToSlot
         * @description Moves an existing entry to the given slot index.
         * @param {Type} entry - The entry to move.
         * @param {number} index - The slot index to move the entry to.
         * @returns {this} Itself, allowing for method chaining.
         */
        moveToSlot(entry, index) {
            if (!entry || !this.has(entry))
                return this;
            const currentSlotIndex = this.slots.findIndex(s => s.deref() === entry);
            if (currentSlotIndex === -1)
                return this;
            index = trim(index, this.slots.length, 0, this.slots.length);
            if (currentSlotIndex === index)
                return this;
            this.slots.splice(currentSlotIndex, 1);
            this.slots.splice(index > currentSlotIndex ? index - 1 : index, 0, new WeakRef(entry));
            return this;
        }
        /**
         * @function has
         * @description Checks whether the given entry or entries are present in the list.
         * - For {@link GradumNodeList}s and DOM lists, checks if they belong to this list.
         * - For arrays and `Set`s, returns true only if every item is present.
         * @param {Type | NodeListType<Type>} entry - The entry or entries to check.
         * @returns {boolean} Whether the entry or entries are present in the list.
         */
        has(entry) {
            if (!entry)
                return false;
            if (this.isGradumNodeList(entry) || this.isDomList(entry))
                return this.slots.some(s => s.deref() === entry);
            if (this.isSet(entry)) {
                const arr = Array.from(entry);
                return arr.length > 0 && arr.every(item => this.has(item));
            }
            if (this.ignoredMap.get(entry))
                return false;
            for (const resolved of this)
                if (resolved === entry)
                    return true;
            return false;
        }
        /**
         * @function clear
         * @description Clears all entries from the list, firing {@link onChanged} for every resolved entry.
         * @returns {this} Itself, allowing for method chaining.
         */
        clear() {
            for (const entry of this)
                this.onChanged.fire(entry, "removed");
            for (const [_, observer] of this.domListObservers)
                observer.disconnect();
            this.domListObservers.clear();
            for (const [subNodeList, handler] of this.subNodeListHandlers)
                subNodeList.onChanged.remove(handler);
            this.subNodeListHandlers.clear();
            this.slots = [];
            this.ignoredMap = new WeakMap();
            return this;
        }
        /**
         * @function addEntry
         * @description Add one value of any accepted shape. Arrays and sets are expanded so each item takes
         * its own slot; everything else occupies a single slot. Values already present are ignored, and
         * sub-lists and DOM lists start being watched from here.
         * @param {Type | NodeListType<Type>} entry - The entry to add.
         * @param {number} [index] - The slot index to insert at. Defaults to the end of the slot array.
         * @returns {number} The next available slot index after this insertion, for consecutive chaining.
         * @protected
         */
        addEntry(entry, index) {
            if (index === undefined)
                index = this.slots.length;
            if (!entry)
                return index;
            if (this.isSet(entry)) {
                for (const item of entry)
                    index = this.addEntry(item, index);
                return index;
            }
            if (this.isEntry(entry) && !this.has(entry)) {
                this.ignoredMap.delete(entry);
                return this.insertOrRemoveSlot(entry, "added", index);
            }
            if (this.slots.some(s => s.deref() === entry))
                return index;
            index = this.insertOrRemoveSlot(entry, "added", index);
            if (this.isGradumNodeList(entry)) {
                const handler = (subEntry, state) => {
                    if (state === "added" && this.ignoredMap.get(subEntry))
                        return;
                    this.onChanged.fire(subEntry, state);
                };
                this.subNodeListHandlers.set(entry, handler);
                entry.onChanged.add(handler);
            }
            else if (this.isDomList(entry) && this.observeDomLists)
                this.attachObserver(entry);
            return index;
        }
        /**
         * @function removeEntry
         * @description Remove one value of any accepted shape. Arrays and sets are expanded and removed
         * item by item. An individual entry stays suppressed even if a sub-list or DOM list it belongs to
         * still resolves to it, and sub-lists and DOM lists stop being watched from here.
         * @param {Type | NodeListType<Type>} entry - The entry to remove.
         * @protected
         */
        removeEntry(entry) {
            if (!entry)
                return;
            if (this.isSet(entry)) {
                for (const item of entry)
                    this.removeEntry(item);
                return;
            }
            if (this.isEntry(entry)) {
                if (this.has(entry)) {
                    this.ignoredMap.set(entry, true);
                    this.insertOrRemoveSlot(entry, "removed");
                }
                return;
            }
            if (this.isGradumNodeList(entry)) {
                const handler = this.subNodeListHandlers.get(entry);
                if (handler) {
                    entry.onChanged.remove(handler);
                    this.subNodeListHandlers.delete(entry);
                }
            }
            else if (this.isDomList(entry)) {
                const observer = this.domListObservers.get(entry);
                if (observer) {
                    observer.disconnect();
                    this.domListObservers.delete(entry);
                }
            }
            this.insertOrRemoveSlot(entry, "removed");
        }
        /**
         * @function insertOrRemoveSlot
         * @description Insert or drop a single slot and announce it, firing {@link onChanged} once per
         * entry the slot resolves to. An out-of-range insertion index is clamped to the ends.
         * @param {NodeListSlot<Type>} slot - The slot value to insert or remove.
         * @param {"added" | "removed"} state - Whether to insert or remove the slot.
         * @param {number} [index] - Slot index for insertion. Ignored on removal.
         * @returns {number} The next available slot index after the operation, for consecutive chaining.
         * @protected
         */
        insertOrRemoveSlot(slot, state, index) {
            if (state === "added") {
                index = trim(index, this.slots.length, 0, this.slots.length);
                this.slots.splice(index, 0, new WeakRef(slot));
            }
            else {
                index = this.slots.findIndex(s => s.deref() === slot);
                if (index !== -1)
                    this.slots.splice(index, 1);
            }
            if (this.isEntry(slot))
                this.onChanged.fire(slot, state);
            else
                for (const entry of this.isDomList(slot) ? Array.from(slot) : slot) {
                    if (!this.ignoredMap.get(entry))
                        this.onChanged.fire(entry, state);
                }
            return index + 1;
        }
        /**
         * @function attachObserver
         * @description Watch a DOM list, firing {@link onChanged} for each node it gains or loses. After every batch of
         * DOM changes, the list's members are compared with what they were, so it works for any live collection —
         * `children`, `childNodes`, `getElementsByClassName`... — including one that is still empty. Watches the
         * document, and the shadow roots its nodes are in. Does nothing if the list is already watched.
         * @param {HTMLCollection | NodeListOf<Type & Node>} domList - The DOM list to watch.
         * @protected
         */
        attachObserver(domList) {
            if (this.domListObservers.has(domList))
                return;
            let members = new Set(Array.from(domList));
            const watched = new Set();
            const watch = (nodes) => {
                for (const node of nodes) {
                    const root = node instanceof Node ? node.getRootNode() : undefined;
                    if (!(root instanceof ShadowRoot) || watched.has(root))
                        continue;
                    watched.add(root);
                    observer.observe(root, { childList: true, subtree: true });
                }
            };
            const observer = new MutationObserver(() => {
                const current = new Set(Array.from(domList));
                for (const node of members) {
                    if (!current.has(node) && !this.ignoredMap.get(node))
                        this.onChanged.fire(node, "removed");
                }
                for (const node of current) {
                    if (!members.has(node) && !this.ignoredMap.get(node))
                        this.onChanged.fire(node, "added");
                }
                members = current;
                watch(current);
            });
            observer.observe(document, { childList: true, subtree: true });
            watched.add(document);
            watch(members);
            this.domListObservers.set(domList, observer);
        }
        /**
         * @function sizeIndexToSlotIndex
         * @description Translate a position among resolved entries into the slot index that holds it. The
         * two differ whenever a slot resolves to more than one entry, as DOM lists and sub-lists do.
         * @param {number} sizeIndex - The resolved entry index, clamped to the current size.
         * @returns {number} The matching slot index.
         * @protected
         */
        sizeIndexToSlotIndex(sizeIndex) {
            const size = this.size;
            sizeIndex = trim(sizeIndex, size, 0, size);
            let count = 0;
            for (let i = 0; i < this.slots.length; i++) {
                if (count === sizeIndex)
                    return i;
                for (const _ of this.resolveSlot(this.slots[i])) {
                    count++;
                    if (count === sizeIndex)
                        return i + 1;
                }
            }
            return this.slots.length;
        }
        /**
         * @function findContainingSlot
         * @description Finds the slot that directly contains or resolves to the given entry.
         * Returns the slot itself if the entry is a direct slot, the nested {@link GradumNodeList}
         * that contains it, or the DOM list that contains it.
         * @param {Type} entry - The entry to locate.
         * @returns {NodeListSlot<Type> | undefined} The containing slot, or undefined if not found.
         * @protected
         */
        findContainingSlot(entry) {
            for (const slot of this.slots) {
                const obj = slot.deref();
                if (!obj)
                    continue;
                if (obj === entry)
                    return obj;
                if (this.isGradumNodeList(obj) && obj.has(entry))
                    return obj;
                else if (this.isDomList(obj) && Array.from(obj).includes(entry))
                    return obj;
            }
        }
    };
})();

/**
 * @internal
 * @class VirtualTree
 * @description The parent and child links of virtual objects: objects that are children of something without being
 * DOM nodes, such as shapes painted on a canvas. A parent holds its virtual children strongly, as the DOM holds its
 * nodes, and a child holds its parent weakly, so naming a parent never keeps it alive.
 *
 * Read and changed through the hierarchy functions on {@link GradumSelector}: `virtualChildren`, `virtualParent`,
 * `addChild`, `remChild` and the rest.
 */
class VirtualTree {
    childrenMap = new WeakMap();
    listMap = new WeakMap();
    parentMap = new WeakMap();
    /** @description A parent's virtual children, bottom first. Empty when it has none. */
    childrenOf(parent) {
        return (parent && this.childrenMap.get(parent)) ?? [];
    }
    /** @description A live list of a parent's virtual children, bottom first, created on first use. */
    listOf(parent) {
        let list = this.listMap.get(parent);
        if (!list) {
            list = new GradumNodeList(...this.childrenOf(parent));
            this.listMap.set(parent, list);
        }
        return list;
    }
    /** @description The parent a virtual object was added to, if it is still there. */
    parentOf(child) {
        return (child && this.parentMap.get(child)?.deref()) ?? undefined;
    }
    /**
     * @description Make an object a virtual child of a parent, taking it from its previous parent first.
     * @param {object} parent - The parent.
     * @param {object} child - The object. Never a DOM node.
     * @param {number} [index] - Its place among the parent's virtual children. On top by default.
     */
    insert(parent, child, index) {
        this.detach(child);
        let children = this.childrenMap.get(parent);
        if (!children)
            this.childrenMap.set(parent, children = []);
        if (index === undefined || index < 0 || index > children.length)
            index = children.length;
        children.splice(index, 0, child);
        this.listMap.get(parent)?.addAt(index, child);
        this.parentMap.set(child, new WeakRef(parent));
    }
    /**
     * @description Take a virtual object from its parent.
     * @returns {boolean} Whether it had one.
     */
    detach(child) {
        const parent = this.parentOf(child);
        this.parentMap.delete(child);
        const children = parent && this.childrenMap.get(parent);
        const index = children?.indexOf(child) ?? -1;
        if (index < 0)
            return false;
        children.splice(index, 1);
        this.listMap.get(parent)?.remove(child);
        return true;
    }
}
/** @internal */
const virtualTree = new VirtualTree();
/**
 * @internal
 * @function isVirtual
 * @description Whether a child is a virtual object rather than a DOM node.
 */
function isVirtual(child) {
    return !!child && typeof child === "object" && !(child instanceof Node);
}
/**
 * @internal
 * @function parentOf
 * @description One step up the tree, for a DOM node and a virtual object alike: the DOM parent when there is one,
 * otherwise the virtual parent, otherwise the object's own `parent` field.
 * @param {object} node - The node or object to climb from.
 * @returns {object} The parent, or `undefined` at the top of the chain.
 */
function parentOf(node) {
    if (!node || typeof node !== "object")
        return undefined;
    //Window is not a Node, and its `parent` is the parent *window*: itself, at top level. Following that would
    //never end, and nothing sits above it in a dispatch anyway.
    if (typeof Window !== "undefined" && node instanceof Window)
        return undefined;
    if (node instanceof Node)
        return node.parentElement ?? node.parentNode ?? virtualTree.parentOf(node) ?? undefined;
    return virtualTree.parentOf(node) ?? node.parent ?? undefined;
}

const utils$c = new HierarchyFunctionsUtils();
/**
 * @internal
 * @function unwrap
 * @description The object a value stands for: a selector's element, or the value itself.
 */
const unwrap = (value) => value instanceof GradumSelector ? value.element : value;
/**
 * @internal
 * @function toArray
 * @description A snapshot of a reference list, whatever kind it is.
 */
const toArray = (list) => Array.isArray(list) ? list : list ? Array.from(list) : [];
/**
 * @internal
 * @function insertChild
 * @description Put one child under a parent, before a sibling. DOM children always stay above virtual ones, so a
 * sibling of the other kind places the child as close to it as that allows: a virtual child goes to the top of the
 * virtual children, and a DOM child to the bottom of the DOM children. A sibling that is not a child of the parent
 * places the child on top of its kind.
 */
const insertChild = (parent, child, sibling) => {
    const parentObject = parent.element;
    if (isVirtual(child)) {
        //Out first, so the sibling's index is the one it has once the child is gone.
        if (child === sibling)
            return;
        virtualTree.detach(child);
        const siblings = virtualTree.childrenOf(parentObject);
        const index = isVirtual(sibling) ? siblings.indexOf(sibling) : -1;
        virtualTree.insert(parentObject, child, index < 0 ? undefined : index);
        recordOwnedNode(child);
        return;
    }
    const handler = parent.childHandler;
    if (!(handler instanceof Node)) {
        console.warn("A DOM node can only be added to a DOM node, not to", parentObject);
        return;
    }
    let reference = null;
    if (sibling instanceof Node && sibling.parentNode === handler)
        reference = sibling;
    else if (isVirtual(sibling) && virtualTree.parentOf(sibling) === parentObject) {
        reference = Array.from(handler.childNodes).find(node => node.nodeType === 1 && node !== child) ?? null;
    }
    if (reference === child)
        return;
    handler.insertBefore(child, reference);
    recordOwnedNode(child);
};
/**
 * @internal
 * @function setupHierarchyFunctions
 * @description Install the hierarchy functions (`addChild`, `closest`, `childHandler`, ...) onto the
 * {@link GradumSelector} prototype. Called once by {@link gradumify}; the matching `exclude` option skips it.
 */
function setupHierarchyFunctions() {
    setOwnedNodeRemover(node => virtualTree.detach(node));
    const define = (name, get, set) => Object.defineProperty(GradumSelector.prototype, name, { get, set, configurable: false, enumerable: true });
    //Readonly fields
    /**
     * @description The child handler object associated with the node. It is the node itself (if it is handling
     * its children) or its shadow root (if defined). Set it to change the node where the children are added/removed/
     * queried from when manipulating the node's children.
     */
    Object.defineProperty(GradumSelector.prototype, "childHandler", {
        set: function (value) {
            if (value instanceof GradumSelector)
                value = value.element;
            utils$c.data(this).childHandler = value;
        },
        get: function () {
            const childHandler = utils$c.data(this).childHandler;
            if (childHandler)
                return childHandler;
            if (this.element instanceof Element && this.element.shadowRoot)
                return this.element.shadowRoot;
            return this.element;
        },
        configurable: false,
        enumerable: true
    });
    //Parents
    /** @description The parent, of whatever kind: the DOM parent of a node, the virtual parent of an object. */
    define("parent", function () {
        return parentOf(this.element);
    });
    /** @description The parent a virtual object was added to. Assigning one adds the object to it. */
    define("virtualParent", function () {
        return virtualTree.parentOf(this.element);
    }, function (value) {
        if (!isVirtual(this.element))
            return console.warn("Only a virtual object has a virtual parent:", this.element);
        value = unwrap(value);
        if (value)
            $(value, true).addChild(this.element);
        else
            virtualTree.detach(this.element);
    });
    //Children
    /** @description A live list of every child, elements and virtual objects alike, virtual ones first. */
    define("children", function () {
        const data = utils$c.data(this.element);
        const handler = this.childHandler;
        if (data.children && data.childrenHandler === handler)
            return data.children;
        const virtual = virtualTree.listOf(this.element);
        const elements = handler instanceof Element || handler instanceof ShadowRoot ? handler.children : undefined;
        //Held here as well: a list holds what it is made of only weakly.
        data.childrenSources = [virtual, elements];
        data.childrenHandler = handler;
        return data.children = elements ? new GradumNodeList(virtual, elements) : new GradumNodeList(virtual);
    });
    /** @description A live list of the child elements. */
    define("childElements", function () {
        const data = utils$c.data(this.element);
        const handler = this.childHandler;
        if (data.childElements && data.childElementsHandler === handler)
            return data.childElements;
        const elements = handler instanceof Element || handler instanceof ShadowRoot ? handler.children : undefined;
        data.childElementsSource = elements;
        data.childElementsHandler = handler;
        return data.childElements = elements ? new GradumNodeList(elements) : new GradumNodeList();
    });
    /** @description A live list of the virtual children, bottom first. */
    define("virtualChildren", function () {
        return virtualTree.listOf(this.element);
    });
    /** @description Every child, elements and virtual objects alike: virtual ones first, then elements. */
    define("childrenArray", function () {
        return [...this.virtualChildrenArray, ...this.childElementsArray];
    });
    /** @description The child elements. */
    define("childElementsArray", function () {
        return this.childNodesArray.filter((node) => node.nodeType === 1);
    });
    /** @description The child nodes, text included. */
    define("childNodesArray", function () {
        const nodes = this.element ? this.childHandler?.childNodes : undefined;
        return nodes ? Array.from(nodes) : [];
    });
    /** @description The virtual children, bottom first. */
    define("virtualChildrenArray", function () {
        return [...virtualTree.childrenOf(this.element)];
    });
    //Siblings
    /** @description Every child of the parent, this one included, elements and virtual objects alike. */
    define("siblings", function () {
        const parent = parentOf(this.element);
        return parent ? $(parent, true).childrenArray : [];
    });
    /** @description The elements under the parent element, this one included if it is one. */
    define("siblingElements", function () {
        const parent = this.element?.parentElement;
        return parent ? $(parent).childElementsArray : [];
    });
    /** @description The nodes under the parent node, this one included. */
    define("siblingNodes", function () {
        const parent = this.element?.parentNode;
        return parent ? $(parent).childNodesArray : [];
    });
    /** @description The virtual children of the virtual parent, this one included. */
    define("virtualSiblings", function () {
        const parent = virtualTree.parentOf(this.element);
        return parent ? [...virtualTree.childrenOf(parent)] : [];
    });
    //Self manipulation
    GradumSelector.prototype.bringToFront = function _bringToFront(referenceList = this.siblings) {
        const parent = parentOf(this.element);
        const list = toArray(referenceList);
        const last = list[list.length - 1];
        if (!parent || !last || last === this.element)
            return this;
        const all = $(parent, true).childrenArray;
        const index = all.indexOf(last);
        if (index >= 0)
            insertChild($(parent, true), this.element, all[index + 1]);
        return this;
    };
    GradumSelector.prototype.sendToBack = function _sendToBack(referenceList = this.siblings) {
        const parent = parentOf(this.element);
        const first = toArray(referenceList)[0];
        if (!parent || !first || first === this.element)
            return this;
        if ($(parent, true).childrenArray.includes(first))
            insertChild($(parent, true), this.element, first);
        return this;
    };
    /**
     * @description Takes the node out of its parent, or the virtual object out of its virtual parent.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.remove = function _remove() {
        const element = this.element;
        if (element instanceof Node)
            element.parentNode?.removeChild(element);
        else if (element)
            virtualTree.detach(element);
        return this;
    };
    //Child manipulation
    GradumSelector.prototype.addChild = function _addChild(children, index, referenceList = this.childrenArray) {
        if (!this.element || !children)
            return this;
        const list = toArray(referenceList);
        if (index !== undefined && (index < 0 || index > list.length))
            index = undefined;
        return this.addChildBefore(children, index === undefined ? undefined : list[index]);
    };
    GradumSelector.prototype.addChildBefore = function _addChildBefore(children, sibling) {
        if (!this.element || !children)
            return this;
        sibling = unwrap(sibling);
        try {
            for (const child of Array.isArray(children) ? children : [children]) {
                if (child)
                    insertChild(this, unwrap(child), sibling);
            }
        }
        catch (e) {
            console.error(e);
        }
        return this;
    };
    /**
     * @description Remove one or more children. Anything that is not a child is left alone.
     * @param {object | object[]} [children] - The child or children to remove.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.remChild = function _remChild(children) {
        if (!this.element || !children)
            return this;
        for (let child of Array.isArray(children) ? children : [children]) {
            child = unwrap(child);
            if (!child)
                continue;
            if (child instanceof Node) {
                if (child.parentNode === this.childHandler)
                    this.childHandler.removeChild(child);
            }
            else if (virtualTree.parentOf(child) === this.element)
                virtualTree.detach(child);
        }
        return this;
    };
    GradumSelector.prototype.removeChildAt = function _removeChildAt(index, count = 1, referenceList = this.childrenArray) {
        const list = toArray(referenceList);
        if (!this.element || index === undefined || index < 0 || index >= list.length)
            return this;
        return this.remChild(list.slice(index, index + count));
    };
    GradumSelector.prototype.removeAllChildren = function _removeAllChildren(referenceList = this.childrenArray) {
        if (!this.element)
            return this;
        return this.remChild(toArray(referenceList));
    };
    //Child identification
    GradumSelector.prototype.childAt = function _childAt(index, referenceList = this.childrenArray) {
        const list = toArray(referenceList);
        if (!this.element || index === undefined || list.length === 0)
            return null;
        if (index >= list.length)
            index = list.length - 1;
        while (index < 0)
            index += list.length;
        return list[index];
    };
    GradumSelector.prototype.indexOfChild = function _indexOfChild(child, referenceList = this.childrenArray) {
        if (!this.element || !child)
            return -1;
        return toArray(referenceList).indexOf(unwrap(child));
    };
    GradumSelector.prototype.hasChild = function _hasChild(children) {
        if (!this.element || !children)
            return false;
        const nodes = this.element instanceof Node ? Array.from(this.element.childNodes) : [];
        return (Array.isArray(children) ? children : [children]).every(child => {
            child = unwrap(child);
            return isVirtual(child) ? virtualTree.parentOf(child) === this.element : nodes.includes(child);
        });
    };
    /**
     * @description The nearest object, from this one up through its parents, DOM and virtual, that holds a piece of
     * the given class, with that piece. Shared by {@link GradumSelector.closest} and {@link GradumSelector.closestPiece}.
     * @param {object} start - Where to start.
     * @param {new (...args: any[]) => object} type - The piece class to match.
     * @returns {[object, object] | undefined} The holder and its piece, or `undefined` if none is found.
     */
    const findClosestPiece = (start, type) => {
        if (typeof type !== "function" || type === Element || type.prototype instanceof Element)
            return undefined;
        for (let node = start; node; node = parentOf(node)) {
            const piece = $(node, true).findPiece(type);
            if (piece)
                return [node, piece];
        }
        return undefined;
    };
    /**
     * @description Finds the closest ancestor of the current object (or the object itself) that matches the provided
     * type, climbing through DOM and virtual parents alike. Accepts a class (matched via `instanceof`), a string, or
     * the class of an MVC piece. A string is first resolved to a constructor via `customElements` (so
     * `"my-component"` matches any element that is an `instanceof MyComponent`); if no custom element is registered
     * for that name it is matched as a CSS selector. A piece class matches the nearest object holding a piece of
     * that class.
     * @param {string | (new (...args: any[]) => object)} type - Custom-element tag name, CSS selector, class, or
     * piece class to match.
     * @returns {object | null} The matching ancestor, or null if no match is found.
     */
    GradumSelector.prototype.closest = function _closest(type) {
        if (!this.element || !type)
            return null;
        //Any other class may be a piece's. If no piece of it is found, it is matched as a class below.
        const holder = typeof type === "function" ? findClosestPiece(this.element, type)?.[0] : undefined;
        if (holder)
            return holder;
        const ctor = typeof type === "string" ? customElements.get(type) : type;
        const matches = (node) => ctor ? node instanceof ctor
            : node instanceof Element && node.matches(type);
        for (let node = this.element; node; node = parentOf(node))
            if (matches(node))
                return node;
        return null;
    };
    GradumSelector.prototype.closestPiece = function _closestPiece(type) {
        if (!this.element || !type)
            return null;
        return findClosestPiece(this.element, type)?.[1] ?? null;
    };
    //Parent identification
    GradumSelector.prototype.findInParents = function _findInParents(parents) {
        if (!parents || !this.element)
            return false;
        const wanted = (Array.isArray(parents) ? parents : [parents]).map(unwrap);
        let count = 0;
        for (let node = this.element; node && count < wanted.length; node = parentOf(node)) {
            if (wanted.includes(node))
                count++;
        }
        return count === wanted.length;
    };
    GradumSelector.prototype.findInSubTree = function _findInSubTree(children) {
        if (!children || !this.element)
            return false;
        const wanted = (Array.isArray(children) ? children : [children]).map(unwrap);
        let count = 0;
        const recur = (node) => {
            if (wanted.includes(node))
                count++;
            if (count >= wanted.length)
                return;
            virtualTree.childrenOf(node).forEach(recur);
            if (node instanceof Node)
                node.childNodes.forEach(recur);
        };
        recur(this.element);
        return count >= wanted.length;
    };
    GradumSelector.prototype.indexInParent = function _indexInParent(referenceList = this.siblings) {
        if (!referenceList || !this.element)
            return -1;
        return toArray(referenceList).indexOf(this.element);
    };
    //Parent manipulation
    GradumSelector.prototype.addToParent = function _addToParent(parent, index, referenceList) {
        if (!this.element || !parent)
            return this;
        $(unwrap(parent), true).addChild(this.element, index, referenceList);
        return this;
    };
}

/**
 * @constant
 * @group GradumSelector
 * @category Misc
 * @description Default array-like keys to merge when applying defaults with {@link GradumSelector.applyDefaults}.
 */
const ApplyDefaultsMergeProperties = ["interactors", "tools", "constrainers", "operators", "handlers"];

/**
 * @internal
 * @function setupMiscFunctions
 * @description Install the miscellaneous object helpers (`apply`, `applyDefaults`, `extract`, `getDifference`,
 * ...) onto the {@link GradumSelector} prototype. Called once by
 * {@link gradumify}; the matching `exclude` option skips it.
 */
function setupMiscFunctions() {
    /**
     * @description Execute a callback on the node while still benefiting from chaining.
     * @param {(el: this) => void} callback The function to execute, with 1 parameter representing the instance itself.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.execute = function _execute(callback) {
        callback(this);
        return this;
    };
    GradumSelector.prototype.apply = function apply(properties) {
        if (!this.element || typeof this.element !== "object")
            return this;
        if (!properties || typeof properties !== "object")
            return this;
        for (const [key, value] of Object.entries(properties)) {
            try {
                this.element[key] = value;
            }
            catch { }
        }
        return this;
    };
    GradumSelector.prototype.removeFields = function removeFields(keys) {
        if (!this.element || typeof this.element !== "object")
            return this;
        if (!keys || !Array.isArray(keys))
            return this;
        for (const key of keys) {
            try {
                delete this.element[key];
            }
            catch {
                try {
                    delete this.element[key];
                }
                catch { }
            }
        }
        return this;
    };
    GradumSelector.prototype.getDefaults = function getDefaults(defaults) {
        if (!this.element || typeof this.element !== "object")
            return {};
        if (!defaults || typeof defaults !== "object")
            return {};
        const result = {};
        for (const key of defaults) {
            if (!isUndefined(this.element[key]))
                result[key] = this.element[key];
        }
        return result;
    };
    GradumSelector.prototype.getIntersection = function getIntersection(other) {
        if (!this.element || typeof this.element !== "object")
            return {};
        if (!other || typeof other !== "object")
            return {};
        const result = {};
        for (const key of Object.keys(other)) {
            if (!isUndefined(this.element[key]))
                result[key] = this.element[key];
        }
        return result;
    };
    GradumSelector.prototype.getDifference = function getDifference(other) {
        if (!this.element || typeof this.element !== "object")
            return {};
        if (!other || typeof other !== "object")
            return {};
        const result = {};
        for (const key of Object.keys(this.element)) {
            if (isUndefined(other[key]))
                result[key] = this.element[key];
        }
        return result;
    };
    GradumSelector.prototype.extract = function extract(keys) {
        if (!this.element || typeof this.element !== "object")
            return {};
        if (!keys || !Array.isArray(keys))
            return {};
        const result = {};
        for (const key of keys) {
            if (isUndefined(this.element[key]))
                continue;
            result[key] = this.element[key];
            delete this.element[key];
        }
        return result;
    };
    GradumSelector.prototype.applyDefaults = function applyDefaults(defaults, options = {}) {
        if (!this.element || typeof this.element !== "object")
            return this;
        if (!defaults || typeof defaults !== "object")
            return this;
        const { mergeProperties = ApplyDefaultsMergeProperties, removeDuplicates = true } = options;
        for (const [key, value] of Object.entries(defaults)) {
            const isMergeKey = mergeProperties?.includes(key);
            if (isMergeKey) {
                const defaultArray = Array.isArray(value) ? value : [value];
                const currentArray = isUndefined(this.element[key]) ? []
                    : Array.isArray(this.element[key]) ? this.element[key].slice()
                        : [this.element[key]];
                let merged = currentArray.concat(defaultArray);
                if (removeDuplicates)
                    merged = Array.from(new Set(merged));
                this.element[key] = merged;
            }
            else if (isUndefined(this.element[key])) {
                this.element[key] = value;
            }
        }
        return this;
    };
}

/**
 * @internal
 * @class ClassFunctionsUtils
 * @description Shared helpers behind the CSS-class functions on {@link GradumSelector}.
 */
class ClassFunctionsUtils {
    /**
     * @function operateOnClasses
     * @description Run a callback once per CSS class, accepting either a space-separated string or an array
     * so every class function can take both forms.
     * @param {GradumSelector} selector - The selector whose element the classes belong to.
     * @param {string | string[]} [classes] - Classes separated by spaces, or an array of class names.
     * @param {(classEntry: string) => void} [callback] - Called once per class name.
     * @returns {GradumSelector} The given selector, allowing for method chaining.
     */
    operateOnClasses(selector, classes, callback = (() => { })) {
        if (!selector || !classes || !selector.element)
            return selector;
        try {
            // If string provided --> split by spaces
            if (typeof classes === "string")
                classes = classes.split(" ");
            classes.filter(entry => entry.trim().length > 0)
                .forEach(entry => callback(entry));
        }
        catch (e) {
            console.error(e);
        }
        return selector;
    }
}

const utils$b = new ClassFunctionsUtils();
/**
 * @internal
 * @function setupClassFunctions
 * @description Install the CSS-class functions (`addClass`, `removeClass`, `toggleClass`, `hasClass`) onto the
 * {@link GradumSelector} prototype. Called once by
 * {@link gradumify}; the matching `exclude` option skips it.
 */
function setupClassFunctions() {
    /**
     * @description Add one or more CSS classes to the element.
     * @param {string | string[]} [classes] - String of classes separated by spaces, or array of strings.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.addClass = function _addClass(classes) {
        if (!(this.element instanceof Element))
            return this;
        return utils$b.operateOnClasses(this, classes, entry => this.element.classList.add(entry));
    };
    /**
     * @description Remove one or more CSS classes from the element.
     * @param {string | string[]} [classes] - String of classes separated by spaces, or array of strings.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.removeClass = function _removeClass(classes) {
        if (!(this.element instanceof Element))
            return this;
        return utils$b.operateOnClasses(this, classes, entry => this.element.classList.remove(entry));
    };
    /**
     * @description Toggle one or more CSS classes in the element.
     * @param {string | string[]} [classes] - String of classes separated by spaces, or array of strings.
     * @param {boolean} force - (Optional) Boolean that turns the toggle into a one way-only operation. If set to false,
     * then the class will only be removed, but not added. If set to true, then token will only be added, but not removed.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.toggleClass = function _toggleClass(classes, force) {
        if (!(this.element instanceof Element))
            return this;
        return utils$b.operateOnClasses(this, classes, entry => this.element.classList.toggle(entry, force));
    };
    /**
     * @description Check if the element's class list contains the provided class(es).
     * @param {string | string[]} [classes] - String of classes separated by spaces, or array of strings.
     * @returns {boolean} Whether the element carries every one of the given classes.
     */
    GradumSelector.prototype.hasClass = function _hasClass(classes) {
        if (!classes || !(this.element instanceof Element))
            return false;
        if (typeof classes === "string")
            return this.element.classList.contains(classes);
        for (let entry of classes) {
            if (!this.element.classList.contains(entry))
                return false;
        }
        return true;
    };
}

/**
 * @group Core Types
 * @category SVG Tags
 * @description URL to the SVG namespace.
 */
const SvgNamespace = "http://www.w3.org/2000/svg";
/**
 * @group Core Types
 * @category SVG Tags
 * @description Set of Valid SVG tags.
 */
const SvgTags = new Set([
    "a", "animate", "animateMotion", "animateTransform", "circle", "clipPath", "defs", "desc", "ellipse",
    "feBlend", "feColorMatrix", "feComponentTransfer", "feComposite", "feConvolveMatrix", "feDiffuseLighting",
    "feDisplacementMap", "feDistantLight", "feDropShadow", "feFlood", "feFuncA", "feFuncB", "feFuncG", "feFuncR",
    "feGaussianBlur", "feImage", "feMerge", "feMergeNode", "feMorphology", "feOffset", "fePointLight",
    "feSpecularLighting", "feSpotLight", "feTile", "feTurbulence", "filter", "foreignObject", "g", "image",
    "line", "linearGradient", "marker", "mask", "metadata", "mpath", "path", "pattern", "polygon", "polyline",
    "radialGradient", "rect", "script", "set", "stop", "style", "svg", "switch", "symbol", "text", "textPath",
    "title", "tspan", "use", "view",
]);

/**
 * @group Core Types
 * @category MathML Tags
 * @description URL to the MathML namespace.
 */
const MathMLNamespace = "http://www.w3.org/1998/Math/MathML";
/**
 * @group Core Types
 * @category MathML Tags
 * @description Set of Valid MathML tags.
 */
const MathMLTags = new Set([
    "annotation", "annotation-xml", "maction", "math", "merror", "mfrac", "mi", "mmultiscripts", "mn", "mo",
    "mover", "mpadded", "mphantom", "mprescripts", "mroot", "mrow", "ms", "mspace", "msqrt", "mstyle", "msub",
    "msubsup", "msup", "mtable", "mtd", "mtext", "mtr", "munder", "munderover", "semantics",
]);

/**
 * @function generateTagFunction
 * @group Element Creation
 * @category Creation Functions
 *
 * @template {ValidTag} Tag - The tag the generated function creates.
 * @description Build a creation function bound to one tag, so callers no longer have to pass the tag
 * themselves. Use it to add a shorthand builder for a tag this library does not already ship one for —
 * the result behaves like the built-in {@link div} and {@link span}.
 * @param {Tag} tag - The tag the returned function creates.
 * @returns {(properties?: GradumProperties<Tag>) => ValidElement<Tag>} A function that creates an
 * element of that tag from the given properties.
 *
 * @example
 * ```ts
 * const section = generateTagFunction("section");
 * const el = section({classes: "panel"});
 * ```
 */
function generateTagFunction(tag) {
    return (properties = {}) => {
        properties.tag = tag;
        return element({ ...properties, tag: tag });
    };
}
/**
 * @function element
 * @group Element Creation
 * @category Creation Functions
 *
 * @template {ValidTag} Tag - The tag of the element to create.
 * @description Create an element from a properties object and apply those properties to it. The
 * namespace is taken from `properties.namespace`: pass `"svg"` or `"mathML"` for those documents, or a
 * namespace URI directly. Use {@link blindElement} instead to have the namespace inferred from the tag.
 * @param {GradumProperties<Tag>} [properties] - Object containing properties of the element. Defaults
 * to a `<div>` when no tag is given.
 * @returns {ValidElement<Tag>} The created element, with the given properties already applied.
 */
function element(properties = {}) {
    let element;
    if (properties.namespace) {
        if (properties.namespace == "svg")
            element = document.createElementNS(SvgNamespace, properties.tag || "svg");
        else if (properties.namespace == "mathML")
            element = document.createElementNS(MathMLNamespace, properties.tag || "math");
        else
            element = document.createElementNS(properties.namespace, properties.tag || "div");
    }
    else {
        element = document.createElement(properties.tag || "div");
    }
    gradum(element, true).setProperties(properties);
    return element;
}
/**
 * @function blindElement
 * @group Element Creation
 * @category Creation Functions
 *
 * @template {ValidTag} Tag - The tag of the element to create.
 * @description Create an element from a properties object, working out the namespace from the tag alone
 * — SVG tags land in the SVG namespace, MathML tags in the MathML one, everything else in HTML. Use it
 * when the tag is only known at runtime; use {@link element} when you can state the namespace yourself.
 * @param {GradumProperties<Tag>} [properties] - Object containing properties of the element. Defaults
 * to a `<div>` when no tag is given.
 * @returns {ValidElement<Tag>} The created element, with the given properties already applied.
 */
function blindElement(properties = {}) {
    let element;
    if (isSvgTag(properties.tag))
        element = document.createElementNS(SvgNamespace, properties.tag || "svg");
    else if (isMathMLTag(properties.tag))
        element = document.createElementNS(MathMLNamespace, properties.tag || "math");
    else
        element = document.createElement(properties.tag || "div");
    gradum(element, true).setProperties(properties);
    return element;
}
/**
 * @internal
 * @function isSvgTag
 * @description Whether a tag belongs to the SVG namespace. Recognizes the known SVG tag list, plus any
 * tag starting with `svg`.
 * @param {string} [tag] - The tag to test.
 * @returns {boolean} `true` if the tag should be created in the SVG namespace.
 */
function isSvgTag(tag) {
    return SvgTags.has(tag) || tag?.startsWith("svg");
}
/**
 * @internal
 * @function isMathMLTag
 * @description Whether a tag belongs to the MathML namespace. Recognizes the known MathML tag list, plus
 * any tag starting with `math`.
 * @param {string} [tag] - The tag to test.
 * @returns {boolean} `true` if the tag should be created in the MathML namespace.
 */
function isMathMLTag(tag) {
    return MathMLTags.has(tag) || tag?.startsWith("math");
}

/**
 * @function a
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates an `<a>` element with the specified properties.
 * @param {GradumProperties<"a">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"a">} The created element, with the given properties already applied.
 */
function a(properties = {}) {
    return element({ ...properties, tag: "a" });
}
/**
 * @function canvas
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<canvas>` element with the specified properties.
 * @param {GradumProperties<"canvas">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"canvas">} The created element, with the given properties already applied.
 */
function canvas(properties = {}) {
    return element({ ...properties, tag: "canvas" });
}
/**
 * @function div
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<div>` element with the specified properties.
 * @param {GradumProperties<"div">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"div">} The created element, with the given properties already applied.
 */
function div(properties = {}) {
    return element({ ...properties, tag: "div" });
}
/**
 * @function form
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<form>` element with the specified properties.
 * @param {GradumProperties<"form">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"form">} The created element, with the given properties already applied.
 */
function form(properties = {}) {
    return element({ ...properties, tag: "form" });
}
/**
 * @function h1
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<h1>` element with the specified properties.
 * @param {GradumProperties<"h1">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"h1">} The created element, with the given properties already applied.
 */
function h1(properties = {}) {
    return element({ ...properties, tag: "h1" });
}
/**
 * @function h2
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<h2>` element with the specified properties.
 * @param {GradumProperties<"h2">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"h2">} The created element, with the given properties already applied.
 */
function h2(properties = {}) {
    return element({ ...properties, tag: "h2" });
}
/**
 * @function h3
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<h3>` element with the specified properties.
 * @param {GradumProperties<"h3">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"h3">} The created element, with the given properties already applied.
 */
function h3(properties = {}) {
    return element({ ...properties, tag: "h3" });
}
/**
 * @function h4
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<h4>` element with the specified properties.
 * @param {GradumProperties<"h4">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"h4">} The created element, with the given properties already applied.
 */
function h4(properties = {}) {
    return element({ ...properties, tag: "h4" });
}
/**
 * @function h5
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<h5>` element with the specified properties.
 * @param {GradumProperties<"h5">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"h5">} The created element, with the given properties already applied.
 */
function h5(properties = {}) {
    return element({ ...properties, tag: "h5" });
}
/**
 * @function h6
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<h6>` element with the specified properties.
 * @param {GradumProperties<"h6">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"h6">} The created element, with the given properties already applied.
 */
function h6(properties = {}) {
    return element({ ...properties, tag: "h6" });
}
/**
 * @function img
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates an `<img>` element with the specified properties.
 * @param {GradumProperties<"img">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"img">} The created element, with the given properties already applied.
 */
function img(properties = {}) {
    return element({ ...properties, tag: "img" });
}
/**
 * @function input
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates an `<input>` element with the specified properties.
 * @param {GradumProperties<"input">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"input">} The created element, with the given properties already applied.
 */
function input(properties = {}) {
    return element({ ...properties, tag: "input" });
}
/**
 * @function link
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<link>` element with the specified properties.
 * @param {GradumProperties<"link">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"link">} The created element, with the given properties already applied.
 */
function link(properties = {}) {
    return element({ ...properties, tag: "link" });
}
/**
 * @function p
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<p>` element with the specified properties.
 * @param {GradumProperties<"p">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"p">} The created element, with the given properties already applied.
 */
function p(properties = {}) {
    return element({ ...properties, tag: "p" });
}
/**
 * @function span
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<span>` element with the specified properties.
 * @param {GradumProperties<"span">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"span">} The created element, with the given properties already applied.
 */
function span(properties = {}) {
    return element({ ...properties, tag: "span" });
}
/**
 * @function style
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<style>` element with the specified properties.
 * @param {GradumProperties<"style">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"style">} The created element, with the given properties already applied.
 */
function style(properties = {}) {
    return element({ ...properties, tag: "style" });
}
/**
 * @function textarea
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<textarea>` element with the specified properties.
 * @param {GradumProperties<"textarea">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"textarea">} The created element, with the given properties already applied.
 */
function textarea(properties = {}) {
    return element({ ...properties, tag: "textarea" });
}
/**
 * @function video
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<video>` element with the specified properties.
 * @param {GradumProperties<"video">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"video">} The created element, with the given properties already applied.
 */
function video(properties = {}) {
    return element({ ...properties, tag: "video" });
}
/**
 * @function button
 * @group Element Creation
 * @category Base Elements
 *
 * @description Creates a `<button>` element with the specified properties.
 * @param {GradumProperties<"button">} [properties] - Object containing properties of the element.
 * @returns {ValidElement<"button">} The created element, with the given properties already applied.
 */
function button(properties = {}) {
    return element({ ...properties, tag: "button" });
}

/**
 * @function stylesheet
 * @group Element Creation
 * @category Creation Functions
 *
 * @description Add a CSS string to the document as a new `<style>` element. Pass a shadow root to
 * scope the styles to one component instead of the whole page. Does nothing if `styles` is empty.
 * @param {string} [styles] - The CSS to add. Use the {@link css} literal function for autocompletion.
 * @param {StylesRoot} [root=document.head] - The shadow root or document head to add the element to.
 */
function stylesheet(styles, root = document.head) {
    if (!styles)
        return;
    const stylesheet = style({ innerHTML: styles });
    $(root).addChild(stylesheet);
}

/**
 * @group Event Handling
 * @category Event Names
 *
 * @description The key event names dispatched by {@link GradumEventManager}. Listen for these to receive
 * the manager's normalized key events rather than the raw DOM ones.
 * @property {string} keyPressed - Fired while a key is held down.
 * @property {string} keyReleased - Fired when a key is let go.
 */
const GradumKeyEventName = {
    keyPressed: "gradum-key-pressed",
    keyReleased: "gradum-key-released"
};
/**
 * @group Event Handling
 * @category Event Names
 *
 * @description The key events components listen for out of the box. Both map to their native DOM
 * equivalents, since the platform already provides them.
 * @property {string} keyPressed - `keydown`.
 * @property {string} keyReleased - `keyup`.
 */
const DefaultKeyEventName = {
    keyPressed: "keydown",
    keyReleased: "keyup",
};
/**
 * @group Event Handling
 * @category Event Names
 *
 * @description The click event names dispatched by {@link GradumEventManager}. These are pointer-type
 * agnostic — a mouse, a touch, and a pen all produce the same names.
 * @property {string} click - Fired on a completed click.
 * @property {string} clickStart - Fired when the pointer goes down.
 * @property {string} clickEnd - Fired when the pointer comes back up.
 * @property {string} longPress - Fired when the pointer is held past the manager's long-press duration.
 */
const GradumClickEventName = {
    click: "gradum-click",
    clickStart: "gradum-click-start",
    clickEnd: "gradum-click-end",
    longPress: "gradum-long-press"
};
/**
 * @group Event Handling
 * @category Event Names
 *
 * @description The click events components listen for out of the box. `click`, `clickStart`, and `clickEnd`
 * map to their native DOM equivalents; `longPress` keeps the Gradum name, because the platform has no
 * equivalent and only {@link GradumEventManager} can produce it.
 * @property {string} click - `click`.
 * @property {string} clickStart - `mousedown`.
 * @property {string} clickEnd - `mouseup`.
 * @property {string} longPress - The Gradum long-press name.
 */
const DefaultClickEventName = {
    click: "click",
    clickStart: "mousedown",
    clickEnd: "mouseup",
    longPress: GradumClickEventName.longPress
};
/**
 * @group Event Handling
 * @category Event Names
 *
 * @description The pointer-move event name dispatched by {@link GradumEventManager}.
 * @property {string} move - Fired as the pointer moves.
 */
const GradumMoveEventName = {
    move: "gradum-move"
};
/**
 * @group Event Handling
 * @category Event Names
 *
 * @description The move event components listen for out of the box, mapped to its native DOM equivalent.
 * @property {string} move - `mousemove`.
 */
const DefaultMoveEventName = {
    move: "mousemove"
};
/**
 * @group Event Handling
 * @category Event Names
 *
 * @description The drag event names dispatched by {@link GradumEventManager}. A drag begins once the pointer
 * travels past the manager's move threshold while held.
 * @property {string} drag - Fired repeatedly as the pointer moves during a drag.
 * @property {string} dragStart - Fired once, when the drag begins.
 * @property {string} dragEnd - Fired once, when the pointer is released.
 */
const GradumDragEventName = {
    drag: "gradum-drag",
    dragStart: "gradum-drag-start",
    dragEnd: "gradum-drag-end"
};
/**
 * @group Event Handling
 * @category Event Names
 *
 * @description The drag events components listen for out of the box. All three keep their Gradum names —
 * the native HTML drag-and-drop events are a separate mechanism, so {@link GradumEventManager} is the only
 * source of these.
 * @property {string} drag - The Gradum drag name.
 * @property {string} dragStart - The Gradum drag-start name.
 * @property {string} dragEnd - The Gradum drag-end name.
 */
const DefaultDragEventName = {
    drag: GradumDragEventName.drag,
    dragStart: GradumDragEventName.dragStart,
    dragEnd: GradumDragEventName.dragEnd,
};
/**
 * @group Event Handling
 * @category Event Names
 *
 * @description The wheel event names dispatched by {@link GradumEventManager}, which separates a plain
 * wheel turn from a pinch gesture.
 * @property {string} scroll - Fired on a wheel turn without a modifier.
 * @property {string} pinch - Fired on a trackpad pinch, which the browser reports as a modified wheel event.
 */
const GradumWheelEventName = {
    scroll: "gradum-scroll",
    pinch: "gradum-pinch",
};
/**
 * @group Event Handling
 * @category Event Names
 *
 * @description The wheel events components listen for out of the box. Both map to the native `wheel` event,
 * since the browser reports scrolling and pinching through the same one — it is the manager that tells them
 * apart and fires the distinct {@link GradumWheelEventName} names.
 * @property {string} scroll - `wheel`.
 * @property {string} pinch - `wheel`.
 */
const DefaultWheelEventName = {
    scroll: "wheel",
    pinch: "wheel",
};
/**
 * @group Event Handling
 * @category Event Names
 *
 * @description The name of the event {@link GradumEventManager} dispatches for any user input. It accompanies
 * every click, key, move, drag, and wheel event, so one listener hears all of them. Read
 * {@link GradumEvent.inputEventName} to know which one it came with.
 * @property {string} interact - Fired right before each of the manager's other events.
 */
const GradumInteractEventName = {
    interact: "gradum-interact"
};
/**
 * @group Event Handling
 * @category Event Names
 *
 * @description Every event name {@link GradumEventManager} can dispatch, combining the key, click, move,
 * drag, and wheel families with the interact and select-input events.
 * @property {string} selectInput - Fired when a selection component's value changes.
 */
const GradumEventName = {
    ...GradumClickEventName,
    ...GradumKeyEventName,
    ...GradumMoveEventName,
    ...GradumDragEventName,
    ...GradumWheelEventName,
    ...GradumInteractEventName,
    selectInput: "gradum-select-input",
};
/**
 * @group Event Handling
 * @category Event Names
 *
 * @description Object containing the names of events fired by default by the gradumComponents. Modifying it (prior to
 * setting up new gradum components) will subsequently alter the events that the instantiated components will listen for.
 */
const DefaultEventName = {
    ...DefaultKeyEventName,
    ...DefaultClickEventName,
    ...DefaultMoveEventName,
    ...DefaultDragEventName,
    ...DefaultWheelEventName,
    ...GradumInteractEventName,
    wheel: "wheel",
    scroll: "scroll",
    input: "input",
    change: "change",
    focus: "focus",
    focusIn: "focusin",
    focusOut: "focusout",
    blur: "blur",
    resize: "resize",
    compositionStart: "compositionstart",
    compositionEnd: "compositionend",
};

/**
 * @function stringify
 * @group Utilities
 * @category String
 *
 * @description Render any value as a string that {@link parse} can turn back into an equivalent value. Dates
 * become ISO strings, arrays are stringified entry by entry, and DOM elements collapse to the placeholder
 * `"[DOM ELEMENT]"` rather than being serialized.
 * @param {any} value - The value to render.
 * @returns {string} The string form, or `undefined` when the value is `null` or `undefined`.
 */
function stringify(value) {
    if (value === null || value === undefined)
        return undefined;
    switch (typeof value) {
        case "string":
            return value;
        case "number":
        case "boolean":
        case "bigint":
        case "symbol":
        case "function":
            return value.toString();
        case "object":
            if (Array.isArray(value))
                return JSON.stringify(value.map(entry => stringify(entry)));
            else if (value instanceof Date)
                return value.toISOString();
            else if (value instanceof Element)
                return "[DOM ELEMENT]";
            else {
                try {
                    return JSON.stringify(value);
                }
                catch {
                    return "[object Object]";
                }
            }
        default:
            return String(value);
    }
}
/**
 * @function parse
 * @group Utilities
 * @category String
 *
 * @description Turn a string produced by {@link stringify} back into a value, recovering booleans, `null`,
 * numbers, bigints, objects, and arrays. Anything it cannot place comes back unchanged as the original string.
 * *Note: strings that look like function source are evaluated, so only parse input you trust.*
 * @param {string} str - The string to convert back.
 * @returns {any} The recovered value, or the original string if it matched no known form.
 */
function parse(str) {
    if (isUndefined(str))
        return undefined;
    switch (str) {
        case "null":
            return null;
        case "true":
            return true;
        case "false":
            return false;
    }
    if (str !== "" && !isNaN(Number(str)))
        return Number(str);
    if (/^\d+n$/.test(str))
        return BigInt(str.slice(0, -1));
    if (str.startsWith("function") || str.startsWith("(")) {
        try {
            const parsedFunction = new Function(`return (${str})`)();
            if (typeof parsedFunction === "function")
                return parsedFunction;
        }
        catch {
        }
    }
    try {
        const parsed = JSON.parse(str);
        if (typeof parsed === "object" && parsed != null)
            return parsed;
    }
    catch {
    }
    return str;
}

/**
 * @function areEqual
 * @group Utilities
 * @category Equity
 *
 * @template Type - The type of the compared entries.
 * @description Check whether every entry is the same value, compared with `Object.is`. Use it for identity;
 * reach for {@link areSimilar} when two distinct objects holding the same content should count as equal.
 * @param {...Type[]} entries - The entries to compare. Fewer than two entries always counts as equal.
 * @returns {boolean} `true` if all entries are the same value.
 */
function areEqual(...entries) {
    if (entries.length < 2)
        return true;
    for (let i = 0; i < entries.length - 1; i++) {
        if (!Object.is(entries[i], entries[i + 1]))
            return false;
    }
    return true;
}
/**
 * @function areSimilar
 * @group Utilities
 * @category Equity
 *
 * @template Type - The type of the compared entries.
 * @description Check whether every entry holds the same content, even if they are different objects. Falls
 * back through three strategies per pair: identity, the entries' own `equals` method if they define one, then
 * matching JSON and string representations. Non-objects that are not identical are never similar.
 * @param {...Type[]} entries - The entries to compare. Fewer than two entries always counts as similar.
 * @returns {boolean} `true` if all entries are equivalent in content.
 */
function areSimilar(...entries) {
    if (entries.length < 2)
        return true;
    for (let i = 0; i < entries.length - 1; i++) {
        const e1 = entries[i];
        const e2 = entries[i + 1];
        if (e1 === e2)
            continue;
        if (typeof e1 !== "object" || typeof e2 !== "object")
            return false;
        if (Object.is(e1, e2))
            continue;
        if (e1 !== null && "equals" in e1 && typeof e1.equals === "function") {
            const value = e1.equals(e2);
            if (typeof value === "boolean")
                return value;
        }
        if (e1 != null && e2 != null) {
            let cont = false;
            try {
                if (JSON.stringify(e1) === JSON.stringify(e2) && e1.toString() === e2.toString())
                    cont = true;
            }
            catch { }
            if (!cont)
                return false;
        }
    }
    return true;
}
/**
 * @function equalToAny
 * @group Utilities
 * @category Equity
 *
 * @template Type - The type of the compared entries.
 * @description Check whether one entry matches at least one of the given values, compared loosely (`==`).
 * @param {Type} entry - The entry to look for.
 * @param {...Type[]} values - The values to match against. Passing none counts as a match.
 * @returns {boolean} `true` if `entry` equals any of the values.
 */
function equalToAny(entry, ...values) {
    if (values.length < 1)
        return true;
    for (const value of values) {
        if (entry == value)
            return true;
    }
    return false;
}
/**
 * @function eachEqualToAny
 * @group Utilities
 * @category Equity
 *
 * @template Type - The type of the compared entries.
 * @description Check whether every entry matches at least one of the allowed values, compared loosely (`==`).
 * Use it to validate that a set of inputs all fall within a known set.
 * @param {Type[]} values - The allowed values.
 * @param {...Type[]} entries - The entries to check. Passing none counts as a match.
 * @returns {boolean} `true` if every entry equals one of the allowed values.
 */
function eachEqualToAny(values, ...entries) {
    if (entries.length < 1)
        return true;
    for (const entry of entries) {
        let equals = false;
        for (const value of values) {
            if (entry == value)
                equals = true;
        }
        if (!equals)
            return false;
    }
    return true;
}

/**
 * @internal
 * @class ElementFunctionsUtils
 * @description Shared helpers and per-element state behind the element functions on {@link GradumSelector}.
 */
class ElementFunctionsUtils {
    dataMap = new WeakMap;
    /**
     * @function isDataKey
     * @description Whether a property name is a `data-*` attribute rather than a field to assign. The bare
     * `"data-"` is not one: it names no attribute.
     * @param {string} key - The property name to test.
     * @returns {boolean} Whether it names a `data-*` attribute.
     */
    isDataKey = (key) => {
        return typeof key === "string" && key.startsWith("data-") && key.length > "data-".length;
    };
    data(element) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element || !this.dataMap.has(element)) {
            const entry = {
                feedforwardElements: new Map(),
                defaultFeedforwardProperties: {}
            };
            if (element)
                this.dataMap.set(element, entry);
        }
        return this.dataMap.get(element);
    }
}

/**
 * @internal
 * @class ReactivityUtils
 * @description Shared state store behind the reactivity decorators. Owns the per-constructor and
 * per-instance maps that {@link SignalUtils} and {@link EffectUtils} read and write, and tracks which
 * effect is currently running so signal reads can be attributed to it.
 */
class ReactivityUtils {
    constructorMap = new WeakMap();
    dataMap = new WeakMap();
    activeEffect = null;
    constructorData(target) {
        let obj = this.constructorMap.get(target);
        if (!obj) {
            obj = { installed: new Map() };
            this.constructorMap.set(target, obj);
        }
        return obj;
    }
    data(target) {
        let obj = this.dataMap.get(target);
        if (!obj) {
            obj = { propertyKeyMap: new Map(), pathMap: new Map(), pathSignals: new Map() };
            this.dataMap.set(target, obj);
        }
        return obj;
    }
    track(entry) {
        if (this.activeEffect)
            this.activeEffect.dependencies.add(entry);
    }
    createSignalEntry(initial, target, key, read, write, options) {
        const subs = new Set();
        const self = this;
        if (!options)
            options = { diffOnWrite: true };
        if (!write)
            write = (value) => Reflect.set(target, key, value, target);
        if (!read) {
            if (target && !isUndefined(key))
                read = () => Reflect.get(target, key);
            else
                read = () => initial;
        }
        const entry = {
            get() {
                self.track(entry);
                return read();
            },
            set(value) {
                if (!target || isUndefined(key)) {
                    const prev = initial;
                    initial = value;
                    if (!Object.is(prev, value))
                        entry.emit();
                }
                else if (!options.diffOnWrite) {
                    write(value);
                    entry.emit();
                }
                else {
                    const prev = read();
                    write(value);
                    const next = read();
                    if (!Object.is(prev, next))
                        entry.emit();
                }
            },
            update(updater) {
                entry.set(updater(read()));
            },
            sub(fn) {
                subs.add(fn);
                return () => subs.delete(fn);
            },
            emit() {
                for (const fn of Array.from(subs))
                    queueMicrotask(fn);
            }
        };
        if (target && !isUndefined(key))
            this.getReactivityData(target, key).signal = entry;
        return entry;
    }
    getReactivityData(target, key) {
        const data = this.data(target).propertyKeyMap;
        if (!data.has(key))
            data.set(key, {});
        return data.get(key);
    }
    getSignal(target, key) {
        return this.getReactivityData(target, key).signal;
    }
    setSignal(target, key, next) {
        const entry = this.getSignal(target, key);
        if (entry)
            entry.set(next);
        else
            Reflect.set(target, key, next, target);
    }
    getEffect(target, key) {
        return this.getReactivityData(target, key).effect;
    }
    setEffect(target, key, effect, makeEffect) {
        const entry = this.getReactivityData(target, key);
        entry.effect = effect;
        if (makeEffect)
            entry.makeEffect = makeEffect;
    }
    markDirty(target, key) {
        this.getSignal(target, key)?.emit();
    }
    markDirtyPath(target, keys) {
        const changed = this.serializePath(keys);
        // An empty changed path means the root was replaced, which overlaps every bound path
        const overlaps = (boundPath) => changed === ""
            || boundPath === changed
            || boundPath.startsWith(changed + "|")
            || changed.startsWith(boundPath + "|");
        const data = this.data(target);
        for (const [boundPath, propertyKey] of data.pathMap)
            if (overlaps(boundPath))
                this.markDirty(target, propertyKey);
        for (const [boundPath, entry] of data.pathSignals)
            if (overlaps(boundPath))
                entry.emit();
    }
    /**
     * @description Make the running effect depend on a key path of `target`'s data, so it re-runs whenever
     * {@link markDirtyPath} reports a change overlapping that path. This is how something reading another
     * object's data (an element reading its model's) hears about changes it did not make itself.
     * @param {object} target - The object owning the data, typically a model.
     * @param {KeyType[]} keys - The key path being read.
     */
    trackPath(target, keys) {
        if (!this.activeEffect || !target)
            return;
        const path = this.serializePath(keys);
        const pathSignals = this.data(target).pathSignals;
        let entry = pathSignals.get(path);
        if (!entry) {
            entry = this.createSignalEntry(undefined);
            pathSignals.set(path, entry);
        }
        this.track(entry);
    }
    bindPath(target, propertyKey, keys) {
        this.data(target).pathMap.set(this.serializePath(keys), propertyKey);
    }
    getKeyFromPath(target, keys) {
        return this.data(target).pathMap.get(this.serializePath(keys));
    }
    serializePath(keys) {
        return keys.map(k => typeof k === "symbol" ? `@@${k.description ?? ""}` : String(k)).join("|");
    }
    schedule(effect) {
        if (effect.scheduled)
            return;
        effect.scheduled = true;
        queueMicrotask(() => {
            effect.scheduled = false;
            effect.run();
        });
    }
}

/**
 * @internal
 * @class SignalUtils
 * @description Creates the signals behind `@signal`, `@dataSignal`, `@nestedModelSignal`, and
 * `@isolatedModelSignal`, and installs the accessors that route property reads and writes through them.
 */
class SignalUtils {
    utils;
    constructor(utils) {
        this.utils = utils;
    }
    createBoxFromEntry(entry) {
        return new Proxy({
            ...entry,
            toJSON: () => entry.get(),
            valueOf: () => entry.get(),
            [Symbol.toPrimitive]: (hint) => {
                const value = entry.get();
                if (hint === "string")
                    return String(value);
                if (typeof value === "number")
                    return value;
                if (value != null && typeof value.valueOf === "function")
                    return value.valueOf();
                return value;
            },
            get value() {
                return entry.get();
            },
            set value(value) {
                entry.set(value);
            }
        }, {
            get(target, key, receiver) {
                return Reflect.get(target, key, receiver);
            },
            set(target, key, value, receiver) {
                if (key === "value") {
                    target.value = value;
                    return true;
                }
                return Reflect.set(target, key, value, receiver);
            }
        });
    }
    signalDecorator(value, context, baseGetter, baseSetter, callSetterOnInitialize = false) {
        const { kind, name, static: isStatic, private: isPrivate } = context;
        if (isPrivate)
            throw new Error("@signal does not support private class elements.");
        const key = name;
        const backingKey = Symbol(`[[signal:${String(key)}]]`);
        const shadowKey = Symbol(`[[signal:${String(key)}:shadow]]`);
        const utils = this.utils;
        /**
         * Where the decorated accessor was written, which is not always where its initializer runs: the
         * initializer runs for instances of subclasses too, and those name their own prototype. Looked up
         * once, on the first instance built — after that the descriptor has been replaced by the wrapper,
         * and {@link getDeclaringPrototype} has nothing left to recognise it by.
         */
        let declaredOn;
        context.addInitializer(function () {
            const prototype = isStatic ? this : this.constructor.prototype;
            let customGetter;
            let customSetter;
            const read = function () {
                if (!this[shadowKey]) {
                    if (baseGetter) {
                        const value = baseGetter.call(this);
                        //The base pair answers first, and only gives way when it has nothing to say. That is
                        //what lets a default carried by whatever is installed closer to the declaration —
                        //`@dataSignal @auto({defaultValue})` — still be reached: the model holds nothing
                        //until something is written, and the default is the answer until then.
                        if (!isUndefined(value) || !customGetter)
                            return value;
                    }
                    if (customGetter)
                        return customGetter.call(this);
                }
                return this[backingKey];
            };
            const write = function (v) {
                if (!customSetter && !baseSetter) {
                    this[backingKey] = v;
                    this[shadowKey] = true;
                    return;
                }
                //Whatever is installed closer to the declaration writes first, and what it made of the value
                //is what carries on to the base pair. `@dataSignal @auto({preprocessValue})` is the case
                //that needs it: the preprocessing lives in the installed setter, while the model is where
                //reads come from — so handing the model the raw value would leave it holding exactly what
                //the preprocessor had just turned down, with the processed one stranded where nothing looks.
                if (customSetter) {
                    customSetter.call(this, v);
                    //Only worth asking what it made of the value when there is a base pair to carry it on
                    //to — otherwise the installed pair is where the value already lives, and reading it
                    //back would be an extra call to a getter that may well be counting them.
                    if (baseSetter && customGetter)
                        v = customGetter.call(this);
                }
                if (baseSetter)
                    baseSetter.call(this, v);
                if (!customGetter && !baseGetter) {
                    this[backingKey] = v;
                    this[shadowKey] = true;
                }
            };
            const ensureEntry = (self, diffOnWrite = true) => {
                let entry = utils.getSignal(self, key);
                if (entry)
                    return entry;
                if (kind === "field" && !customGetter && !baseGetter)
                    self[backingKey] = self[key];
                entry = utils.createSignalEntry(undefined, self, key, () => read.call(self), (v) => write.call(self, v), { diffOnWrite });
                if (kind === "field")
                    delete self[key];
                return entry;
            };
            //A field a superclass already made a signal, declared again further down. By the time this runs the
            //redeclaration has defined a plain value over the superclass's accessor, and the signal is already
            //there — so carry on with that one rather than building a second: hand it the new initial value
            //and put the accessor back. Building another would find the first and keep it, leaving the new
            //accessor reading a slot nothing ever writes.
            if (kind === "field") {
                const inherited = utils.getSignal(this, key);
                const own = Object.getOwnPropertyDescriptor(this, key);
                if (inherited && own && "value" in own) {
                    delete this[key];
                    Object.defineProperty(this, key, {
                        configurable: true,
                        enumerable: own.enumerable ?? true,
                        get: () => inherited.get(),
                        set: (v) => inherited.set(v),
                    });
                    inherited.set(own.value);
                    return;
                }
            }
            if (kind === "field" || kind === "accessor") {
                const descriptor = getFirstDescriptorInChain(this, key);
                const acc = value;
                //Read and write through whatever is already installed at this key, falling back to the
                //member's own accessor pair when nothing is. A decorator applied closer to the declaration
                //— `@signal @auto(...) accessor x` — has already redefined the property, and it is its
                //getter and setter that carry the default value and the preprocessing. Going straight to
                //the raw pair would step over them and strand the value in a slot nothing else reads.
                if (descriptor?.get || descriptor?.set) {
                    customGetter = descriptor.get;
                    customSetter = descriptor.set;
                }
                else {
                    if (acc?.get)
                        customGetter = acc.get;
                    if (acc?.set)
                        customSetter = acc.set;
                }
                const entry = ensureEntry(this, !customGetter && !baseGetter);
                Object.defineProperty(this, key, {
                    configurable: descriptor?.configurable ?? true,
                    enumerable: descriptor?.enumerable ?? true,
                    get: () => {
                        utils.track(entry);
                        return read.call(this);
                    },
                    set: (v) => entry.set(v),
                });
            }
            else if (kind === "getter" || kind === "setter") {
                if (!declaredOn)
                    declaredOn = getDeclaringPrototype(isStatic ? this : Object.getPrototypeOf(this), key, value) ?? prototype;
                const installed = utils.constructorData(declaredOn).installed;
                if (installed.get(key))
                    return;
                installed.set(key, true);
                const descriptor = getFirstDescriptorInChain(declaredOn, key) ?? {};
                if (typeof descriptor.get === "function")
                    customGetter = descriptor.get;
                if (typeof descriptor.set === "function")
                    customSetter = descriptor.set;
                Object.defineProperty(declaredOn, key, {
                    configurable: descriptor?.configurable ?? true,
                    enumerable: !!descriptor?.enumerable,
                    get: function () {
                        const e = ensureEntry(this, !customGetter && !baseGetter);
                        utils.track(e);
                        return read.call(this);
                    },
                    set: function (v) {
                        const e = ensureEntry(this, !customGetter && !baseGetter);
                        e.set(v);
                    },
                });
            }
            if (callSetterOnInitialize) {
                const current = baseGetter?.call(this) ?? customGetter?.call(this);
                if (isUndefined(current))
                    ensureEntry(this, !customGetter && !baseGetter).set(undefined);
            }
        });
    }
}

/**
 * @internal
 * @class EffectUtils
 * @description Builds and runs {@link Effect} objects for the `@effect` decorator. Handles dependency
 * collection, cleanup between runs, and teardown.
 */
class EffectUtils {
    utils;
    constructor(utils) {
        this.utils = utils;
    }
    makeEffect(callback) {
        const utils = this.utils;
        return {
            callback,
            dependencies: new Set(),
            cleanups: [],
            scheduled: false,
            disposed: false,
            run() {
                //A run queued before the effect was disposed — by the same write that led to the disposal —
                //still reaches here. It is skipped, so a disposed effect never writes again.
                if (this.disposed)
                    return;
                for (const c of this.cleanups)
                    c();
                this.cleanups = [];
                this.dependencies = new Set();
                //Puts back whatever was running before, so an effect run from inside another one (by creating a
                //component, say) leaves the outer one still recording what it reads.
                const previous = utils.activeEffect;
                utils.activeEffect = this;
                try {
                    this.callback();
                }
                finally {
                    utils.activeEffect = previous;
                }
                //Disposed by its own callback: following its signals again would bring it back.
                if (this.disposed)
                    return;
                for (const dep of this.dependencies) {
                    const unsub = dep.sub(() => utils.schedule(this));
                    this.cleanups.push(unsub);
                }
            },
            dispose() {
                this.disposed = true;
                for (const c of this.cleanups)
                    c();
                this.cleanups = [];
                this.dependencies.clear();
            }
        };
    }
}

/**
 * @internal
 * @description The reactivity state, shared with the signal decorators defined in other files.
 */
const utils$a = new ReactivityUtils();
/**
 * @internal
 * @description What the signal decorators are made with, including those defined in other files.
 */
const signalUtils = new SignalUtils(utils$a);
const effectUtils = new EffectUtils(utils$a);
function signal(...args) {
    // Decorator
    if (args.length === 2 && args[1] && typeof args[1] === "object"
        && "kind" in args[1] && "name" in args[1] && "static" in args[1] && "private" in args[1]) {
        return signalUtils.signalDecorator(args[0], args[1]);
    }
    // Getter + setter: signal(get, set, target?, ...keys)
    if (typeof args[0] === "function" && typeof args[1] === "function") {
        const [get, set, target, ...keys] = args;
        const key = keys.length === 1 ? keys[0] : keys.length > 1 ? utils$a.serializePath(keys) : undefined;
        return signalUtils.createBoxFromEntry(utils$a.createSignalEntry(undefined, target, key, get, set));
    }
    // From value: signal(initial?, target?, ...keys)
    const [initial, target, ...keys] = args;
    const key = keys.length === 1 ? keys[0] : keys.length > 1 ? utils$a.serializePath(keys) : undefined;
    return signalUtils.createBoxFromEntry(utils$a.createSignalEntry(initial, target, key));
}
/**
 * @decorator
 * @function dataSignal
 * @group Decorators
 * @category Signal
 *
 * @description Stage-3 decorator that turns a field into a reactive property stored in a model's data,
 * rather than on the instance. Use it for state that must be persisted or synced: on a model over Y.js data,
 * the value lives in the Y.js structure. Use `@signal` instead for state that should stay in memory.
 *
 * Where the value lives depends on what declares it:
 * - **On a {@link GradumModel}**: in that model's own data.
 * - **On anything else** (a {@link GradumElement}, view, operator, interactor...): in the data of the model
 * attached to that component. If there is none yet, a plain {@link GradumModel} is created and attached; a
 * model attached explicitly later on replaces it.
 *
 * Either way, effects reading the property re-run whenever that key path of the model's data changes,
 * whoever changed it.
 *
 * Pass `{type}` for a value whose store keeps it in another form, through a mapping added with
 * {@link ModelStore.addMapping}: the field then reads back that type, not the stored form.
 * @param {...(KeyType | DataSignalOptions)[]} keys - The key path into the model's data, optionally followed by
 * `{type}`. Defaults to the decorated member name if omitted.
 *
 * @example
 * ```ts
 * class TodoModel extends GradumModel {
 *   @dataSignal() title = "";
 *   @dataSignal("meta", "author") author = "";
 *   @dataSignal({type: Point}) start = new Point();
 * }
 *
 * //No model needed: one is created and attached on first use.
 * class Circle extends GradumElement {
 *   @dataSignal() radius = 50;
 * }
 * ```
 * On a model, is equivalent to:
 * ```ts
 * class TodoModel extends GradumModel {
 *   @signal get title() { return this.get("title"); }
 *   set title(value) { this.set(value, "title"); }
 *
 *   @signal get author() { return this.get("meta", "author"); }
 *   set author(value) { this.set(value, "meta", "author"); }
 * }
 * ```
 */
function dataSignal(...keysAndOptions) {
    const last = keysAndOptions[keysAndOptions.length - 1];
    const options = last !== null && typeof last === "object" ? last : {};
    const keys = (last === options ? keysAndOptions.slice(0, -1) : keysAndOptions);
    const type = options.type;
    return function (value, context) {
        const resolvedKeys = keys.length > 0 ? keys : [String(context.name)];
        context.addInitializer(function () {
            //A model is notified of its own changes through the path bound here. Anything else reads its
            //model's data, and hears about changes through `trackPath` on that model instead (see below).
            if (this instanceof GradumModel)
                utils$a.bindPath(this, context.name, resolvedKeys);
            //Created up front rather than on first read, so data passed to `create()` has a model to land in.
            else
                resolveDataModel(this);
        });
        let defaultValue = undefined;
        let hasDefault = false;
        const decorated = signalUtils.signalDecorator(value, context, function () {
            const model = resolveDataModel(this);
            if (!model)
                return undefined;
            if (model !== this)
                utils$a.trackPath(model, resolvedKeys);
            const raw = model.get(...resolvedKeys);
            const v = type ? model.storeAt(...resolvedKeys).decode(raw, type) : raw;
            if (v !== undefined)
                return v;
            if (hasDefault) {
                model.set(defaultValue, ...resolvedKeys);
                return defaultValue;
            }
            return undefined;
        }, function (v) {
            resolveDataModel(this)?.set(v, ...resolvedKeys);
        });
        if (context.kind === "field") {
            return function (initialFieldValue) {
                if (initialFieldValue !== undefined) {
                    defaultValue = initialFieldValue;
                    hasDefault = true;
                }
                return decorated?.call(this, initialFieldValue);
            };
        }
        return decorated;
    };
}
/**
 * @internal
 * @function resolveDataModel
 * @description The model a {@link dataSignal} declared on `target` reads and writes: `target` itself if it is
 * a model, otherwise the model attached to its component, which is created and attached when there is none.
 * The component is `target` itself for an element, and `target.element` for a view, operator, or other piece.
 * @param {any} target - The instance declaring the signal.
 * @returns {GradumModel} The model, or `undefined` if there is nothing to attach one to.
 */
function resolveDataModel(target) {
    if (!target)
        return undefined;
    if (target instanceof GradumModel)
        return target;
    if (target.model instanceof GradumModel)
        return target.model;
    //Elements hold their model through `gradum(element).model`, whose setter also links it to the view and
    //operators. A piece without an element (a free-standing view, say) just keeps the model on itself.
    const owner = target instanceof Node ? target : target.element instanceof Node ? target.element : undefined;
    if (owner && owner.model instanceof GradumModel)
        return target.model ?? owner.model;
    const model = new GradumModel({ data: {} });
    if (owner)
        owner.model = model;
    if (!(target.model instanceof GradumModel))
        target.model = model;
    return target.model;
}
/**
 * @internal
 * @description Whether a value is a {@link GradumModel} (checked by shape, as the model module imports this one).
 */
function isModel(value) {
    return !!value && typeof value === "object" && typeof value.setNested === "function"
        && typeof value.nest === "function";
}
/**
 * @decorator
 * @function nestedModelSignal
 * @group Decorators
 * @category Signal
 *
 * @description Stage-3 decorator that exposes a nested collection as a {@link GradumModel} rather than as
 * raw data. Reading the property gives back the nested model, so you can attach a {@link GradumObserver}
 * to it; assigning data replaces the data it wraps. Assigning a {@link GradumModel} instance instead makes
 * that instance the nested model (see {@link GradumModel.setNested}), so a model shared with other elements
 * can live inside this one. Use it when you need to observe a collection or share a model — reach for
 * `@dataSignal` when the raw value is enough.
 * @param {...string[]} keys - The key path navigating to the nested model.
 *
 * @example
 * ```ts
 * class AppModel extends GradumModel {
 *   @nestedModelSignal("users", "42") user = undefined;
 * }
 * ```
 * Is equivalent to:
 * ```ts
 * class AppModel extends GradumModel {
 *   @signal get user() { return this.getNested("users", "42"); }
 *   set user(value) { this.getNested("users", "42").data = value; }
 * }
 * ```
 */
function nestedModelSignal(...keys) {
    return function (value, context) {
        const resolvedKeys = keys.length > 0 ? keys : [String(context.name)];
        context.addInitializer(function () {
            utils$a.bindPath(this, context.name, resolvedKeys);
        });
        return signalUtils.signalDecorator(value, context, function () {
            return this.nest?.(...resolvedKeys);
        }, function (value) {
            //Assigning a model makes it the nested model itself; assigning anything else sets its data.
            if (isModel(value))
                this.setNested?.(value, ...resolvedKeys);
            else
                this.set?.(value, ...resolvedKeys);
        });
    };
}
/**
 * @decorator
 * @function isolatedModelSignal
 * @group Decorators
 * @category Signal
 *
 * @description Decorator that binds a reactive signal to a nested {@link GradumModel} at the given key path,
 * where the nested model's data is **not** stored inside the parent model's data container.
 *
 * Use this when the nested model holds data that lives outside the parent's data tree — for example,
 * a Y.js type that is already part of a Y.js document at a different location. Unlike
 * {@link nestedModelSignal}, this decorator does **not** write to the parent model's data when
 * the value is set, so it will not attempt to insert a foreign Y.js type into the parent's Y.js
 * structure (which would throw, since a Y.js type can only belong to one place in a document).
 *
 * - Getter returns the nested model instance via `this.nest(...keys)`.
 * - Setter assigns directly to `nestedModel.data = value`, leaving the parent's data untouched.
 * - Assigning a {@link GradumModel} instance makes that instance the nested model, isolated (see
 *   {@link GradumModel.setNested}), so a model shared with other elements can live inside this one.
 *
 * **Limitation:** when the field is given data rather than a model instance, `@dataSignal("myField", "subKey")`
 * will **not** work for it, because `GradumModel.get()` reads through the parent's data container. Access
 * sub-keys through the nested model instead: `(this.myField as MyNestedModel).subKey`. A provided model
 * instance has no such limitation: `get()` reads through it.
 * @param {...string[]} keys - The key path identifying the nested model slot. Defaults to the
 * decorated property name if omitted.
 *
 * @example
 * ```ts
 * class CardModel extends GradumModel {
 *   // Foreign YMap managed elsewhere in the Y.js document — must not be written into this
 *   // model's data tree.
 *   @isolatedModelSignal() cardData: CardDataModel;
 * }
 * ```
 * Is equivalent to:
 * ```ts
 * class CardModel extends GradumModel {
 *   @signal get cardData() { return this.nest("cardData"); }
 *   set cardData(value) { this.nest("cardData").data = value; }
 * }
 * ```
 */
function isolatedModelSignal(...keys) {
    return function (value, context) {
        const resolvedKeys = keys.length > 0 ? keys : [String(context.name)];
        context.addInitializer(function () {
            utils$a.bindPath(this, context.name, resolvedKeys);
        });
        return signalUtils.signalDecorator(value, context, function () {
            return this.nest?.(...resolvedKeys);
        }, function (value) {
            if (isModel(value))
                return this.setNested?.(value, ...resolvedKeys, { isolated: true });
            const model = this.nest?.(...resolvedKeys);
            if (model)
                model.data = value;
        });
    };
}
function effect(...args) {
    const value = args[0];
    const context = args[1];
    if (context && typeof context === "object" && "kind" in context
        && "name" in context && "static" in context && "private" in context) {
        const { kind, name, static: isStatic } = context;
        const key = String(name);
        if (kind !== "method" && kind !== "getter" && !(kind === "field" && typeof value === "function"))
            throw new Error("@effect can only decorate zero-arg instance methods or getters.");
        if (isStatic)
            throw new Error("@effect does not support static methods/getters.");
        context.addInitializer?.(function () {
            const self = this;
            const fn = function () {
                value?.call(this);
            };
            //The factory is kept alongside the effect: this runs once, as the instance is built, but a
            //detached piece disposes its effects and an attached one has to get them back.
            const make = () => effectUtils.makeEffect(() => fn.call(self));
            utils$a.setEffect(self, key, make(), make);
        });
    }
    else if (typeof value === "function") {
        const eff = effectUtils.makeEffect(value);
        eff.run();
        return () => eff.dispose();
    }
}
/**
 * @function trackSignal
 * @group Decorators
 * @category Signal
 *
 * @description Register a signal as a dependency of the effect currently running, without reading through
 * it. Use it when a value is fetched by some other route — a lookup, a data walk — but should still make the
 * surrounding `@effect` re-run when that signal changes. Outside an effect it does nothing.
 * @param {SignalEntry} entry - The signal to depend on.
 */
function trackSignal(entry) {
    if (!entry)
        return;
    utils$a.track(entry);
}
/**
 * @function getSignal
 * @group Decorators
 * @category Signal
 *
 * @template Type - The type of the value held by the signal.
 * @description Retrieve the signal backing a reactive property, to read or subscribe to it without
 * going through the property itself.
 * @param {object} target - The object the signal is bound to.
 * @param {PropertyKey} key - The key of the signal inside `target`.
 * @returns {SignalEntry<Type>} The signal, or `undefined` if `key` is not reactive on `target`.
 */
function getSignal(target, key) {
    return utils$a.getSignal(target, key);
}
/**
 * @function setSignal
 * @group Decorators
 * @category Signal
 *
 * @template Type - The type of the value held by the signal.
 * @description Write to a reactive property through its signal, notifying subscribers and effects.
 * @param {object} target - The target to which the signal is bound.
 * @param {PropertyKey} key - The key of the signal inside `target`.
 * @param {Type} value - The new value of the signal.
 */
function setSignal(target, key, value) {
    return utils$a.setSignal(target, key, value);
}
function markDirty(target, ...keys) {
    const computedKey = keys.length > 1
        ? utils$a.getKeyFromPath(target, keys)
        : keys[0];
    return utils$a.markDirty(target, computedKey ?? keys[0]);
}
/**
 * @function markDirtyPath
 * @group Decorators
 * @category Signal
 *
 * @description Marks as dirty every signal whose bound key path (registered via {@link dataSignal} or
 * {@link nestedModelSignal}) overlaps the given changed key path, and fires their attached effects.
 * A bound path overlaps the changed path when either is a prefix of (or equal to) the other:
 * replacing a parent value invalidates signals bound deeper inside it, and changing a nested value
 * invalidates signals bound to any of its ancestors. An empty `keys` array marks every bound path dirty,
 * as it represents a change at the root.
 * @param {object} target - The target to which the signals are bound.
 * @param {KeyType[]} keys - The key path of the data that changed.
 */
function markDirtyPath(target, keys) {
    utils$a.markDirtyPath(target, keys);
}
function initializeEffects(target, key) {
    const start = (entry) => {
        //Rebuilt where one was disposed, so a piece taken off an element and put back on starts following
        //its signals again rather than quietly never running.
        if (!entry.effect && entry.makeEffect)
            entry.effect = entry.makeEffect();
        entry.effect?.run();
    };
    if (key !== undefined)
        start(utils$a.getReactivityData(target, key));
    else
        for (const [, entry] of utils$a.data(target).propertyKeyMap)
            start(entry);
}
/**
 * @function getEffectDisposer
 * @group Decorators
 * @category Effect
 *
 * @description The function that stops an `@effect` declared on a class, for one instance: the counterpart of what
 * the standalone {@link effect} returns. Calling it is the same as {@link disposeEffect} with that key, and
 * {@link initializeEffects} with that key starts the effect again.
 * @param {object} target - The instance the effect is bound to.
 * @param {PropertyKey} key - The name of the `@effect` method, getter or field.
 * @returns {() => void} A function that disposes of the effect.
 *
 * @example
 * ```ts
 * class Clock {
 *   @signal time = 0;
 *   @effect protected render() { console.log(this.time); }
 * }
 *
 * const stop = getEffectDisposer(clock, "render");
 * stop(); // render no longer follows time
 * ```
 */
function getEffectDisposer(target, key) {
    return () => disposeEffect(target, key);
}
function disposeEffect(target, key) {
    const dispose = (data) => {
        data.effect?.dispose();
        data.effect = undefined;
    };
    if (key !== undefined)
        dispose(utils$a.getReactivityData(target, key));
    else
        for (const [, entry] of utils$a.data(target).propertyKeyMap)
            dispose(entry);
}
/**
 * @function untrack
 * @group Decorators
 * @category Effect
 *
 * @template T - The type returned by the callback.
 * @description Read signals without subscribing to them. Signals read inside the callback are not recorded
 * as dependencies of the surrounding `@effect`, so changing them later will not re-run it. Use it when an
 * effect needs a value to compute with but should not fire when that value changes — reading a current
 * index or a configuration flag, say, while only tracking the data being rendered.
 * @param {() => T} fn - The callback to run outside the tracking context.
 * @returns {T} Whatever the callback returns.
 *
 * @example
 * ```ts
 * @effect private render() {
 *    // re-runs when `items` changes, but not when `verbose` does
 *    this.draw(this.model.items, untrack(() => this.model.verbose));
 * }
 * ```
 */
function untrack(fn) {
    const prev = utils$a.activeEffect;
    utils$a.activeEffect = null;
    try {
        return fn();
    }
    finally {
        utils$a.activeEffect = prev;
    }
}

/**
 * @internal
 * @class GradumNestedMapNode
 * @description One level of a {@link GradumNestedMap}. Holds either child nodes or leaf values.
 */
class GradumNestedMapNode extends Map {
}
/**
 * @class GradumNestedMap
 * @group Components
 * @category Data Structures
 *
 * @template ValueType - The type of stored values.
 * @template KeyType - The type of keys at each level of the path. Defaults to `string | symbol | number`.
 * @description A map of arbitrary nesting depth, addressed by a `...keys` path rather than a single key.
 * Entries can also be reached by a flat key that collapses a whole path into one value, so a nested
 * structure can be indexed as if it were flat.
 */
class GradumNestedMap {
    /**
     * @protected
     * @readonly
     * @description The root of the nested structure holding this map's entries.
     */
    nestedMap = new GradumNestedMapNode();
    /*
     *
     * GET
     *
     */
    /**
     * @function get
     * @description Retrieve the value at the given key path.
     * @param {...KeyType[]} keys - Ordered path from outermost to innermost key.
     * @returns {ValueType | undefined} The stored value, or `undefined` if not found.
     */
    get(...keys) {
        let node = this.nestedMap;
        for (const key of keys) {
            if (!(node instanceof GradumNestedMapNode))
                return;
            node = node.get(key);
        }
        return node;
    }
    /**
     * @function getFlat
     * @description Retrieve the value at the given flat key.
     * @param {number | string} flatKey - A flat key produced by {@link flattenKey}.
     * @param {number} [depth] - Optional depth of the entry for numerical flat keys.
     * @returns {ValueType | undefined} The stored value, or `undefined` if not found.
     */
    getFlat(flatKey, depth) {
        const keys = this.scopeKey(flatKey, depth);
        if (keys?.length)
            return this.get(...keys);
    }
    /**
     * @function getKey
     * @description Find the key path of the first occurrence of the given value.
     * @param {ValueType} value - The value to locate.
     * @returns {KeyType[] | undefined} The key path, or `undefined` if not found.
     */
    getKey(value) {
        return this.findPaths(this.nestedMap, value, false)[0];
    }
    /**
     * @function getKeys
     * @description Find the key paths of all occurrences of the given value.
     * @param {ValueType} value - The value to locate.
     * @returns {KeyType[][]} Array of key paths.
     */
    getKeys(value) {
        return this.findPaths(this.nestedMap, value);
    }
    /**
     * @function getFlatKey
     * @description Return the flat key of the first occurrence of the given value.
     * @param {ValueType} value - The value to query.
     * @returns {string | number | undefined} The flat key, or `undefined` if not found.
     */
    getFlatKey(value) {
        const path = this.findPaths(this.nestedMap, value, false)[0];
        if (!path)
            return undefined;
        return this.flattenKey(...path);
    }
    /*
     *
     * SET
     *
     */
    /**
     * @function set
     * @description Store a value at the given key path. Intermediate nodes are created automatically.
     * @param {ValueType} value - The value to store.
     * @param {...KeyType[]} keys - Ordered path from outermost to innermost key.
     */
    set(value, ...keys) {
        if (!keys.length)
            return;
        let node = this.nestedMap;
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            if (!node.has(key) || !(node.get(key) instanceof GradumNestedMapNode))
                node.set(key, new GradumNestedMapNode());
            node = node.get(key);
        }
        node.set(keys[keys.length - 1], value);
    }
    /**
     * @function setFlat
     * @description Store a value at the given flat key.
     * @param {ValueType} value - The value to store.
     * @param {number | string} flatKey - A flat key produced by {@link flattenKey}.
     * @param {number} [depth] - Optional depth of the entry for numerical flat keys.
     */
    setFlat(value, flatKey, depth) {
        const keys = this.scopeKey(flatKey, depth);
        if (keys?.length)
            this.set(value, ...keys);
    }
    /*
     *
     * HAS
     *
     */
    /**
     * @function has
     * @description Check whether an entry exists at the given key path.
     * @param {...KeyType[]} keys - Ordered path from outermost to innermost key.
     * @returns {boolean}
     */
    has(...keys) {
        if (!keys.length)
            return false;
        const parent = this.get(...keys.slice(0, -1));
        if (!(parent instanceof GradumNestedMapNode))
            return false;
        return parent.has(keys[keys.length - 1]);
    }
    /**
     * @function hasFlat
     * @description Check whether an entry exists at the given flat key.
     * @param {number | string} flatKey - A flat key produced by {@link flattenKey}.
     * @param {number} [depth] - Optional depth of the entry for numerical flat keys.
     * @returns {boolean}
     */
    hasFlat(flatKey, depth) {
        const keys = this.scopeKey(flatKey, depth);
        return keys?.length ? this.has(...keys) : false;
    }
    /**
     * @function hasValue
     * @description Check whether the given value exists anywhere in the map.
     * @param {ValueType} value - The value to look for.
     * @returns {boolean}
     */
    hasValue(value) {
        return !!this.getKey(value);
    }
    /*
     *
     * REMOVE
     *
     */
    /**
     * @function remove
     * @description Remove the entry at the given key path.
     * @param {...KeyType[]} keys - Ordered path from outermost to innermost key.
     */
    remove(...keys) {
        if (!keys.length)
            return;
        const parent = this.get(...keys.slice(0, -1));
        if (parent instanceof GradumNestedMapNode)
            parent.delete(keys[keys.length - 1]);
    }
    /**
     * @function removeValue
     * @description Remove the first occurrence of the given value.
     * @param {ValueType} value - The value to remove.
     */
    removeValue(value) {
        const path = this.findPaths(this.nestedMap, value, false)[0];
        if (path)
            this.remove(...path);
    }
    /**
     * @function removeValues
     * @description Remove all occurrences of the given value.
     * @param {ValueType} value - The value to remove.
     */
    removeValues(value) {
        this.findPaths(this.nestedMap, value).forEach(path => this.remove(...path));
    }
    /*
     *
     * ENTRIES
     *
     */
    /**
     * @function getEntriesAt
     * @description Return all leaf `[key, value]` pairs under the given path, sorted alphabetically by key.
     * Pass no keys to get all leaf entries in the map.
     * @param {...KeyType[]} keys - Path to the subtree root.
     * @returns {[KeyType, ValueType][]}
     */
    getEntriesAt(...keys) {
        return this.getPathsAt(...keys).map(path => [path[path.length - 1], this.get(...path)]);
    }
    /**
     * @description All leaf `[key, value]` pairs in the nested map, sorted alphabetically by key.
     */
    get entries() {
        return this.getEntriesAt();
    }
    /*
     *
     * KEYS
     *
     */
    /**
     * @function getKeysAt
     * @description Return all leaf keys under the given path, sorted alphabetically.
     * Pass no keys to get all leaf keys in the map.
     * @param {...KeyType[]} keys - Path to the parent node.
     * @returns {KeyType[]}
     */
    getKeysAt(...keys) {
        return this.getEntriesAt(...keys).map(e => e[0]);
    }
    /**
     * @description All leaf keys in the nested map, sorted alphabetically.
     */
    get keys() {
        return this.getKeysAt();
    }
    /*
     *
     * VALUES
     *
     */
    /**
     * @function getValuesAt
     * @description Return all leaf values under the given path, sorted alphabetically by key.
     * Pass no keys to get all leaf values in the map.
     * @param {...KeyType[]} keys - Path to the parent node.
     * @returns {ValueType[]}
     */
    getValuesAt(...keys) {
        return this.getEntriesAt(...keys).map(e => e[1]);
    }
    /**
     * @description All leaf values in the nested map, sorted alphabetically by key.
     */
    get values() {
        return this.getValuesAt();
    }
    /*
     *
     * PATHS
     *
     */
    /**
     * @function getPathsAt
     * @description Return all leaf key paths under the given path.
     * Pass no keys to get all leaf paths in the map.
     * @param {...KeyType[]} keys - Path to the subtree root.
     * @returns {KeyType[][]}
     */
    getPathsAt(...keys) {
        return this.findPaths(this.get(...keys));
    }
    /**
     * @description All leaf key paths in the map.
     */
    get paths() {
        return this.getPathsAt();
    }
    /*
     *
     * SIZE
     *
     */
    /**
     * @function getSizeAt
     * @description Return the number of leaf entries under the given path.
     * Pass no keys to get the number of all leaf entries.
     * @param {...KeyType[]} keys - Path to the root.
     * @returns {number}
     */
    getSizeAt(...keys) {
        return this.getPathsAt(...keys).length;
    }
    /**
     * @description Number of all leaf entries in the nested map.
     */
    get size() {
        return this.getSizeAt();
    }
    /*
     *
     * SCOPE AND FLAT UTILS
     *
     */
    /**
     * @function flattenKey
     * @description Serialize a key path into a single flat key.
     * - Fully numeric paths produce a numeric global leaf index.
     * - All other paths produce a `"k0|k1|k2|..."` string.
     * @param {...KeyType[]} keys - The key path to serialize.
     * @returns {string | number | undefined} The flat key, or `undefined` if the path is invalid.
     */
    flattenKey(...keys) {
        if (!keys.length)
            return;
        const compatible = keys.map(k => this.getFlatCompatibleKey(k));
        if (compatible.some(k => k === undefined))
            return;
        if (compatible.every(k => typeof k === "number")) {
            let index = 0;
            const allLeafPaths = this.findPaths(this.nestedMap).filter(p => p.length === keys.length);
            for (const path of allLeafPaths) {
                if (path.every((k, i) => k === keys[i]))
                    return index;
                index++;
            }
        }
        return compatible.map(k => k.toString()).join("|");
    }
    /**
     * @function scopeKey
     * @description Convert a flat key back into a key path. Reverses {@link flattenKey}.
     * - A string `"k0|k1|k2"` becomes `[k0, k1, k2]`.
     * - A numeric global leaf index becomes the corresponding numeric path.
     * @param {number | string} flatKey - The flat key to convert.
     * @param {number} [depth] - Optional depth of the entry for numerical flat keys.
     * @returns {KeyType[] | undefined} The key path, or `undefined` if conversion fails.
     */
    scopeKey(flatKey, depth) {
        if (typeof flatKey === "string") {
            const parts = flatKey.split("|");
            return parts.length >= 1 ? parts : undefined;
        }
        if (typeof flatKey === "number") {
            const allLeafPaths = depth !== undefined
                ? this.findPaths(this.nestedMap).filter(p => p.length === depth)
                : this.findPaths(this.nestedMap);
            if (flatKey < 0)
                return allLeafPaths[0];
            if (flatKey >= allLeafPaths.length)
                return allLeafPaths[allLeafPaths.length - 1];
            return allLeafPaths[flatKey];
        }
        return undefined;
    }
    /**
     * @function clear
     * @description Remove all entries from the map.
     */
    clear() {
        this.nestedMap.clear();
    }
    /*
     *
     * PROTECTED
     *
     */
    findPaths(node, target, allPaths = true, prefix = []) {
        if (!node || !(node instanceof GradumNestedMapNode))
            return [];
        const results = [];
        const entries = Array.from(node.entries())
            .sort((a, b) => alphabeticalSorting(a[0], b[0]));
        for (const [key, value] of entries) {
            const path = [...prefix, key];
            if (value instanceof GradumNestedMapNode) {
                const nested = this.findPaths(value, target, allPaths, path);
                if (!allPaths && target !== undefined && nested.length)
                    return nested;
                else
                    results.push(...nested);
            }
            else {
                if (allPaths && target === undefined)
                    results.push(path);
                else if (value === target) {
                    results.push(path);
                    if (!allPaths)
                        return results;
                }
            }
        }
        return results;
    }
    getFlatCompatibleKey(key) {
        if (typeof key === "number" || typeof key === "string")
            return key;
        const s = stringify(key);
        return s !== undefined ? s : undefined;
    }
}

/**
 * @class GradumObserver
 * @group MVC
 * @category Model
 *
 * @extends GradumNestedMap
 * @template DataType - The type of data handled by the observer.
 * @template {object} ComponentType - The instance type created/managed by the observer.
 * @template {KeyType} DataKeyType - The key type used at each level of the path.
 * @description Generic observer that keeps a set of component instances organized by key path.
 * Useful to maintain UI components or other per-entry objects synchronized with a data source
 * ({@link GradumModel}).
 *
 */
class GradumObserver extends GradumNestedMap {
    _isInitialized = false;
    prevData = new GradumNestedMap();
    replaceOnUpdate;
    /**
     * @readonly
     * @description Delegate called when a change is reported at a key path for which no component instance exists yet.
     * Handlers may return a newly-created component instance, which will be stored and passed to subsequent
     * `onUpdated` calls.
     */
    onAdded = new Delegate();
    /**
     * @readonly
     * @description Delegate called when a change is reported at a key path that already has an associated instance.
     */
    onUpdated = new Delegate();
    /**
     * @readonly
     * @description Delegate called when a key path is reported as deleted.
     */
    onDeleted = new Delegate();
    /**
     * @readonly
     * @description Delegate fired once when the observer is initialized. Useful for initial population.
     */
    onInitialize = new Delegate();
    /**
     * @readonly
     * @description Delegate fired when the observer is destroyed.
     */
    onDestroy = new Delegate();
    /**
     * @constructor
     * @description Create a GradumObserver.
     * By default, `onUpdated` updates the data of the mapped instance if it exposes a {@link GradumModel} model,
     * or `data` / `dataId` fields. `onDeleted` removes the instance from the map and the DOM.
     * @param {GradumObserverProperties<DataType, ComponentType, KeyType>} [properties] - Initialization
     * options and lifecycle callbacks.
     */
    constructor(properties = {}) {
        super();
        if (properties.onAdded)
            this.onAdded.add((data, self, ...keys) => properties.onAdded(data, self, ...keys));
        this.onUpdated.add((data, instance, self, ...keys) => {
            if (properties.onUpdated)
                properties.onUpdated(data, instance, self, ...keys);
            else {
                if (typeof instance !== "object")
                    return;
                if ("data" in instance)
                    instance.data = data;
                if ("dataId" in instance)
                    instance.dataId = keys[keys.length - 1].toString();
            }
        });
        this.onDeleted.add((data, instance, self, ...keys) => {
            if (properties.onDeleted)
                properties.onDeleted(data, instance, self, ...keys);
            else
                this.removeValue(instance);
        });
        if (properties.replaceOnUpdate)
            this.replaceOnUpdate = properties.replaceOnUpdate;
        if (properties.onInitialize)
            this.onInitialize.add((self) => properties.onInitialize(self));
        if (properties.onDestroy)
            this.onDestroy.add((self) => properties.onDestroy(self));
        if (properties.initialize)
            this.initialize();
    }
    /**
     * @function remove
     * @description Remove the instance at the given key path from the map and call `instance.remove()` if available.
     * @param {...KeyType[]} keys - Ordered path to the instance.
     */
    remove(...keys) {
        const instance = this.get(...keys);
        super.remove(...keys);
        if (!instance)
            return;
        if (instance && typeof instance === "object"
            && "remove" in instance && typeof instance.remove == "function")
            instance?.remove();
    }
    /**
     * @function detach
     * @description Remove the instance at the given key path from the map without calling `instance.remove()`,
     * detaching it from the observer.
     * @param {...KeyType[]} keys - Ordered path to the instance.
     */
    detach(...keys) {
        super.remove(...keys);
    }
    /**
     * @internal
     * @function relocate
     * @description Move instances to new key paths, with the last value each was given, as when the entries of a
     * list move after an insertion or a removal. All are taken out before any is put back, so paths can swap.
     * @param {[KeyType[], KeyType[]][]} moves - Each instance's current path and its new one.
     */
    relocate(moves) {
        const taken = moves.map(([from, to]) => {
            const entry = { to, instance: this.get(...from), value: this.prevData.get(...from), seen: this.prevData.has(...from) };
            super.remove(...from);
            this.prevData.remove(...from);
            return entry;
        });
        for (const { to, instance, value, seen } of taken) {
            if (instance !== undefined)
                this.set(instance, ...to);
            if (seen)
                this.prevData.set(value, ...to);
        }
    }
    /**
     * @readonly
     * @description Whether the observer has been initialized (i.e. {@link initialize} has been called).
     */
    get isInitialized() {
        return this._isInitialized;
    }
    /**
     * @function initialize
     * @description Initialization method that fires `onInitialize`. No-op if already initialized.
     */
    initialize() {
        if (this.isInitialized)
            return;
        this.onInitialize.fire(this);
        this._isInitialized = true;
    }
    /**
     * @function clear
     * @description Remove all managed instances, reset the observer to an uninitialized state, and optionally
     * call `instance.remove()` on each instance.
     * @param {boolean} [removeFromDom=true] - Whether to call `instance.remove()` on each managed instance.
     */
    clear(removeFromDom = true) {
        if (removeFromDom)
            this.values.forEach(instance => {
                if (typeof instance === "object" && "remove" in instance && typeof instance.remove == "function")
                    instance.remove();
            });
        super.clear();
        this.prevData.clear();
        this._isInitialized = false;
    }
    /**
     * @function destroy
     * @description Remove all managed instances, reset the observer to an uninitialized state, optionally
     * call `instance.remove()` on each instance, and fire `onDestroy`.
     * @param {boolean} [removeFromDom=true] - Whether to call `instance.remove()` on each managed instance.
     */
    destroy(removeFromDom = true) {
        this.clear(removeFromDom);
        this.onDestroy.fire(this);
    }
    /**
     * @function keyChanged
     * @description Notify the observer of a change at the given key path.
     * Fires `onDeleted` if `deleted` is `true` and an instance exists, `onAdded` if no instance exists yet
     * (storing the returned instance if any), and `onUpdated` otherwise.
     * @param {KeyType[]} keys - The key path that changed.
     * @param {DataType} value - The new value at that path.
     * @param {boolean} [deleted=false] - Whether the entry was deleted.
     */
    keyChanged(keys, value, deleted = false) {
        let instance = this.get(...keys);
        if (!instance && deleted)
            return;
        if (instance && deleted) {
            // What was removed is the last value this instance was given. The value passed can already be the
            // entry that moved into the removed one's place.
            const seen = this.prevData.has(...keys);
            const prev = this.prevData.get(...keys);
            this.prevData.remove(...keys);
            this.onDeleted.fire(seen ? prev : value, instance, this, ...keys);
            return;
        }
        if (instance && this.replaceOnUpdate) {
            const prev = this.prevData.get(...keys);
            if (this.replaceOnUpdate(prev, value, instance, this, ...keys)) {
                // Semantically a different item at this key — destroy old, create new.
                this.prevData.remove(...keys);
                this.onDeleted.fire(prev, instance, this, ...keys);
                // Force-detach if the onDeleted handler didn't remove the instance.
                if (this.get(...keys) === instance)
                    this.detach(...keys);
                instance = undefined;
            }
        }
        if (!instance) {
            instance = this.onAdded.fire(value, this, ...keys);
            if (!instance)
                return;
            this.set(instance, ...keys);
        }
        this.prevData.set(value, ...keys);
        this.onUpdated.fire(value, instance, this, ...keys);
    }
}

/**
 * @enum {RegistryCategory}
 * @group Decorators
 * @category Registry
 *
 * @description The bucket a class is filed under in the Gradum Kit registry, and the value
 * {@link getRegisteredByCategories} groups by. {@link define} infers it by walking the class'
 * inheritance chain; within each family below the categories are listed most to least specific, and
 * the first match wins, so a class extending {@link GradumElement} is filed as `GradumElement` rather
 * than the `HTMLElement` it also inherits from.
 * @property {RegistryCategory.GradumProxiedElement} GradumProxiedElement - Gradum elements, most specific first.
 * @property {RegistryCategory.GradumElement} GradumElement - Gradum element extending `HTMLElement`.
 * @property {RegistryCategory.GradumBaseElement} GradumBaseElement - Shared element foundation.
 * @property {RegistryCategory.GradumHeadlessElement} GradumHeadlessElement - Element without a DOM node.
 * @property {RegistryCategory.SVGElement} SVGElement - Native DOM elements, most specific first.
 * @property {RegistryCategory.MathMLElement} MathMLElement - Native MathML element.
 * @property {RegistryCategory.HTMLElement} HTMLElement - Native HTML element.
 * @property {RegistryCategory.Element} Element - Any other native element.
 * @property {RegistryCategory.Node} Node - Any other DOM node.
 * @property {RegistryCategory.GradumOperator} GradumOperator - MVC pieces.
 * @property {RegistryCategory.GradumHandler} GradumHandler - Model-only helper.
 * @property {RegistryCategory.GradumInteractor} GradumInteractor - Tool-event listener holder.
 * @property {RegistryCategory.GradumTool} GradumTool - Tool behavior holder.
 * @property {RegistryCategory.GradumConstrainer} GradumConstrainer - Constraint solver.
 * @property {RegistryCategory.GradumView} GradumView - View.
 * @property {RegistryCategory.GradumEmitter} GradumEmitter - Emitter.
 * @property {RegistryCategory.GradumModel} GradumModel - Model.
 * @property {RegistryCategory.Other} Other - Classes matching no recognized base type.
 */
exports.RegistryCategory = void 0;
(function (RegistryCategory) {
    RegistryCategory["GradumElement"] = "GradumElement";
    RegistryCategory["GradumBaseElement"] = "GradumBaseElement";
    RegistryCategory["GradumHeadlessElement"] = "GradumHeadlessElement";
    RegistryCategory["GradumProxiedElement"] = "GradumProxiedElement";
    RegistryCategory["HTMLElement"] = "HTMLElement";
    RegistryCategory["SVGElement"] = "SVGElement";
    RegistryCategory["MathMLElement"] = "MathMLElement";
    RegistryCategory["Element"] = "Element";
    RegistryCategory["Node"] = "Node";
    RegistryCategory["GradumModel"] = "GradumModel";
    RegistryCategory["GradumView"] = "GradumView";
    RegistryCategory["GradumEmitter"] = "GradumEmitter";
    RegistryCategory["GradumOperator"] = "GradumOperator";
    RegistryCategory["GradumHandler"] = "GradumHandler";
    RegistryCategory["GradumInteractor"] = "GradumInteractor";
    RegistryCategory["GradumTool"] = "GradumTool";
    RegistryCategory["GradumConstrainer"] = "GradumConstrainer";
    RegistryCategory["Other"] = "Other";
})(exports.RegistryCategory || (exports.RegistryCategory = {}));

/**
 * @internal
 * @class DefineDecoratorUtils
 * @description Backing store for {@link define}. Holds the class registry that the lookup functions
 * ({@link findRegistered}, {@link getRegisteredEntry}, ...) read from, and tracks which prototypes have
 * already had their custom-element hooks installed.
 */
class DefineDecoratorUtils {
    registry = new Map();
    categoryMap = new WeakMap();
    prototypeMap = new WeakMap();
    dataMap = new WeakMap();
    // -------------------------------------------------------------------------
    // Category registration
    // -------------------------------------------------------------------------
    /**
     * @description Registers a constructor's associated registry category. Called by each
     * Gradum Kit base class after its definition to avoid circular import dependencies.
     */
    setCategory(constructor, category) {
        this.categoryMap.set(constructor.prototype, category);
    }
    inferCategory(constructor) {
        let proto = constructor.prototype;
        while (proto && proto !== Object.prototype) {
            const category = this.categoryMap.get(proto);
            if (category)
                return category;
            proto = Object.getPrototypeOf(proto);
        }
        const p = constructor.prototype;
        if (p instanceof SVGElement)
            return exports.RegistryCategory.SVGElement;
        if (typeof MathMLElement !== "undefined" && p instanceof MathMLElement)
            return exports.RegistryCategory.MathMLElement;
        if (p instanceof HTMLElement)
            return exports.RegistryCategory.HTMLElement;
        if (p instanceof Element)
            return exports.RegistryCategory.Element;
        if (p instanceof Node)
            return exports.RegistryCategory.Node;
        return exports.RegistryCategory.Other;
    }
    // -------------------------------------------------------------------------
    // Registry
    // -------------------------------------------------------------------------
    register(constructor, name, tag, category) {
        const resolvedCategory = category ?? this.inferCategory(constructor);
        const entry = { constructor, category: resolvedCategory, name, tag };
        if (!this.registry.has(resolvedCategory))
            this.registry.set(resolvedCategory, new Map());
        this.registry.get(resolvedCategory)?.set(name, entry);
    }
    // -------------------------------------------------------------------------
    // Define utils
    // -------------------------------------------------------------------------
    data(element) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element)
            return {};
        if (!this.dataMap.has(element))
            this.dataMap.set(element, {});
        return this.dataMap.get(element);
    }
    prototype(prototype) {
        if (!prototype)
            return {};
        if (!this.prototypeMap.has(prototype))
            this.prototypeMap.set(prototype, {});
        return this.prototypeMap.get(prototype);
    }
    fieldSetInPrototype(prototype, field) {
        while (prototype && prototype !== HTMLElement.prototype) {
            if (this.prototype(prototype)[field])
                return true;
            prototype = Object.getPrototypeOf(prototype);
        }
        return false;
    }
    skipAttributeChangedCallback(prototype) {
        return this.fieldSetInPrototype(prototype, "setupAttributeChangedCallback");
    }
    skipConnectedCallback(prototype) {
        return this.fieldSetInPrototype(prototype, "setupConnectedCallback");
    }
    getNamesOfPrototypeChain(prototype) {
        const result = [];
        while (prototype && prototype !== HTMLElement.prototype) {
            const name = this.prototype(prototype).name;
            if (name)
                result.push(name);
            prototype = Object.getPrototypeOf(prototype);
        }
        return result;
    }
}

/**
 * @function camelToKebabCase
 * @group Utilities
 * @category String
 *
 * @description Convert a camelCase string to kebab-case, the form HTML attributes and CSS properties use.
 * @param {string} [str] - The string to convert.
 * @returns {string} The kebab-case string, or `undefined` if the input was empty or missing.
 */
function camelToKebabCase(str) {
    if (!str || str.length == 0)
        return;
    return str.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}
/**
 * @function kebabToCamelCase
 * @group Utilities
 * @category String
 *
 * @description Convert a kebab-case string to camelCase, the form JavaScript properties use.
 * @param {string} [str] - The string to convert.
 * @returns {string} The camelCase string, or `undefined` if the input was empty or missing.
 */
function kebabToCamelCase(str) {
    if (!str || str.length == 0)
        return;
    return str.replace(/-([a-z])/g, g => g[1].toUpperCase());
}
/**
 * @function camelToSentenceCase
 * @group Utilities
 * @category String
 *
 * @description Convert a camelCase string to Sentence case, to show a name to the user: `"addCircle"` gives
 * `"Add circle"`.
 * @param {string} [str] - The string to convert.
 * @returns {string} The Sentence case string, or `undefined` if the input was empty or missing.
 */
function camelToSentenceCase(str) {
    if (!str || str.length == 0)
        return;
    const words = str.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();
    return words[0].toUpperCase() + words.slice(1);
}

const utils$9 = new DefineDecoratorUtils();
function define(...args) {
    if (typeof args[0] === "function") {
        let [Base, elementName, className, options] = args;
        if (!className)
            className = Base?.name;
        if (!elementName)
            elementName = camelToKebabCase(className);
        return applyDefine(Base, className, elementName, options);
    }
    let [className, elementName, options] = args;
    return function (Base, context) {
        if (!className)
            className = context.name ?? Base?.constructor.name;
        if (!elementName)
            elementName = camelToKebabCase(className);
        return applyDefine(Base, className, elementName, options);
    };
}
/**
 * @internal
 * @function getOriginalCallback
 * @description Get the lifecycle callback a hook installed on the given prototype stands in for: the one the
 * prototype declares, or else the one it inherits. Looked up from the prototype rather than from the instance,
 * whose class may override the callback and reach the hook through `super`. Call before installing the hook.
 * @param {object} prototype - The prototype about to receive the hook.
 * @param {string} key - The name of the callback.
 * @returns {() => Function} A function returning the callback, or `undefined` if there is none.
 */
function getOriginalCallback(prototype, key) {
    const declared = Object.getOwnPropertyDescriptor(prototype, key)?.value;
    return () => declared ?? Object.getPrototypeOf(prototype)?.[key];
}
/**
 * @internal
 * @function applyDefine
 * @template {new (...args: any[]) => HTMLElement} T - The class being defined.
 * @description The shared body behind {@link define} in both its decorator and imperative forms. Registers
 * the class and, when it is an element, registers the custom element and installs its hooks.
 * @param {T} Base - The class to define.
 * @param {string} [className] - The name to register under. Defaults to the class' own name.
 * @param {string} [elementName] - The custom element tag. Defaults to the kebab-cased class name.
 * @param {DefineOptions} [options] - Options controlling the attribute bridge.
 * @returns {T} The class, so callers can return it straight from a decorator.
 */
function applyDefine(Base, className, elementName, options = { injectAttributeBridge: true }) {
    const prototype = Base.prototype;
    utils$9.register(Base, className, prototype instanceof Element ? elementName : undefined);
    if (!(prototype instanceof Element))
        return Base;
    if (elementName)
        utils$9.prototype(prototype).name = elementName;
    Object.defineProperty(Base, "tagName", {
        configurable: true,
        enumerable: false,
        writable: false,
        value: elementName
    });
    if (typeof Base["create"] === "function" && !utils$9.prototype(Base.prototype).wrappedCreate) {
        utils$9.prototype(Base.prototype).wrappedCreate = true;
        const originalCreate = Base["create"];
        Object.defineProperty(Base, "create", {
            configurable: true,
            enumerable: false,
            writable: true,
            value: function (properties = {}) {
                gradum(properties).applyDefaults({ tag: elementName, ...(this.defaultProperties ?? {}) });
                return originalCreate.call(this, properties);
            }
        });
    }
    Object.defineProperty(Base, "observedAttributes", {
        configurable: true,
        enumerable: false,
        get: function () {
            const combined = new Set();
            let constructor = this;
            while (constructor && constructor !== Function.prototype) {
                const set = constructor[Symbol.metadata]?.observedAttributes;
                if (set)
                    for (const entry of set)
                        combined.add(entry);
                constructor = Object.getPrototypeOf(constructor);
            }
            return Array.from(combined);
        },
    });
    if (options.injectAttributeBridge !== false && !utils$9.skipAttributeChangedCallback(prototype)) {
        utils$9.prototype(prototype).setupAttributeChangedCallback = true;
        const original = getOriginalCallback(prototype, "attributeChangedCallback");
        const wrapper = function (name, oldValue, newValue) {
            original()?.call(this, name, oldValue, newValue);
            if (newValue === oldValue)
                return;
            if (utils$9.data(this).attributeBridgePass)
                return;
            const property = kebabToCamelCase(name);
            if (!(property in this))
                return;
            try {
                utils$9.data(this).attributeBridgePass = true;
                this[property] = newValue === null ? undefined : parse(newValue);
            }
            finally {
                utils$9.data(this).attributeBridgePass = false;
            }
        };
        Object.defineProperty(prototype, "attributeChangedCallback", {
            configurable: true,
            enumerable: false,
            writable: true,
            value: wrapper
        });
    }
    if (!utils$9.skipConnectedCallback(prototype)) {
        utils$9.prototype(prototype).setupConnectedCallback = true;
        const original = getOriginalCallback(prototype, "connectedCallback");
        const wrapper = function () {
            original()?.call(this);
            if (!(this instanceof HTMLElement))
                return;
            for (const attribute of this.constructor.observedAttributes ?? []) {
                const value = this[kebabToCamelCase(attribute)];
                if (value === undefined)
                    continue;
                const stringValue = stringify(value);
                if (this.getAttribute(attribute) !== stringValue)
                    this.setAttribute(attribute, stringValue);
            }
            utils$9.getNamesOfPrototypeChain(Object.getPrototypeOf(this)).forEach(name => this.classList?.add(name));
        };
        Object.defineProperty(prototype, "connectedCallback", {
            configurable: true,
            enumerable: false,
            writable: true,
            value: wrapper,
        });
    }
    if (elementName && !customElements.get(elementName))
        customElements.define(elementName, Base);
    return Base;
}
/**
 * @function findRegistered
 * @group Decorators
 * @category Registry
 *
 * @description Finds a registered entry by name, optionally scoped to a specific category.
 * If no category is provided, searches across all categories and returns the first match.
 * @param {string} name - The registered name to search for.
 * @param {RegistryCategory} [category] - The category to scope the search to. Searches all categories if omitted.
 * @returns {RegistryEntry} The matching registry entry, or `undefined` if not found.
 */
function findRegistered(name, category) {
    if (category)
        return utils$9.registry.get(category)?.get(name);
    for (const map of utils$9.registry.values()) {
        const entry = map.get(name);
        if (entry)
            return entry;
    }
    return undefined;
}
/**
 * @function getRegisteredByCategories
 * @group Decorators
 * @category Registry
 *
 * @description Returns all registered entries across one or more specified categories.
 * @param {...RegistryCategory[]} categories - The categories to retrieve entries from.
 * @returns {RegistryEntry[]} An array of all registry entries in the specified categories.
 */
function getRegisteredByCategories(...categories) {
    return categories.flatMap(category => Array.from(utils$9.registry.get(category)?.values() ?? []));
}
/**
 * @function getAllRegistered
 * @group Decorators
 * @category Registry
 *
 * @description Returns all registered entries across every category in the registry.
 * @returns {RegistryEntry[]} An array of all registry entries.
 */
function getAllRegistered() {
    return Array.from(utils$9.registry.values()).flatMap(map => Array.from(map.values()));
}
/**
 * @function getRegisteredMvc
 * @group Decorators
 * @category Registry
 *
 * @description Returns all registered entries belonging to MVC-related categories:
 * `GradumOperator`, `GradumEmitter`, `GradumHandler`, `GradumInteractor`, `GradumModel`,
 * `GradumConstrainer`, `GradumTool`, and `GradumView`.
 * @returns {RegistryEntry[]} An array of all MVC registry entries.
 */
function getRegisteredMvc() {
    return getRegisteredByCategories(exports.RegistryCategory.GradumOperator, exports.RegistryCategory.GradumEmitter, exports.RegistryCategory.GradumHandler, exports.RegistryCategory.GradumInteractor, exports.RegistryCategory.GradumModel, exports.RegistryCategory.GradumConstrainer, exports.RegistryCategory.GradumTool, exports.RegistryCategory.GradumView);
}
/**
 * @function getRegisteredElements
 * @group Decorators
 * @category Registry
 *
 * @description Returns all registered entries belonging to element-related categories:
 * `GradumElement`, `GradumProxiedElement`, `Element`, `HTMLElement`, `SVGElement`, and `MathMLElement`.
 * @returns {RegistryEntry[]} An array of all element registry entries.
 */
function getRegisteredElements() {
    return getRegisteredByCategories(exports.RegistryCategory.GradumElement, exports.RegistryCategory.GradumProxiedElement, exports.RegistryCategory.Element, exports.RegistryCategory.HTMLElement, exports.RegistryCategory.SVGElement, exports.RegistryCategory.MathMLElement);
}
/**
 * @function addRegistryCategory
 * @group Decorators
 * @category Registry
 *
 * @description Associates a class constructor with a {@link RegistryCategory} in the Gradum Kit registry's
 * category inference map. When {@link define} is called on a subclass, it walks the prototype chain and
 * uses this map to determine the appropriate category without requiring direct imports of the base classes
 * (which would cause circular dependencies).
 *
 * This should be called once per base class, after its definition, by the Gradum Kit internals.
 * User-defined subclasses do not need to call this — category inference propagates automatically
 * through the prototype chain.
 * @param {new (...args: any[]) => object} type - The base class constructor to associate with a category.
 * @param {RegistryCategory} [category] - The category to associate with the class. Defaults to the
 * class name if omitted, which is useful when the class name matches a {@link RegistryCategory} value.
 *
 * @example
 * ```ts
 * // At the bottom of gradumModel.ts, after class definition:
 * addRegistryCategory(GradumModel, RegistryCategory.GradumModel);
 *
 * // Later, when a subclass is defined:
 * class MyModel extends GradumModel { ... }
 * define(MyModel, "MyModel"); // infers RegistryCategory.GradumModel automatically
 * ```
 */
function addRegistryCategory(type, category) {
    utils$9.setCategory(type, category ?? type.name);
}
/**
 * @function getRegisteredEntry
 * @group Decorators
 * @category Registry
 *
 * @description Returns the registry entry for a given class instance, looked up by its constructor.
 * Walks the instance's prototype chain until it finds a registered constructor, so subclasses that
 * were not themselves passed to {@link define} will still resolve to their nearest registered ancestor.
 * @param {object} instance - The class instance to look up.
 * @returns {RegistryEntry | undefined} The matching registry entry (containing `name`, `category`,
 * `constructor`, and optionally `tag`), or `undefined` if no registered class is found in the chain.
 */
function getRegisteredEntry(instance) {
    if (!instance)
        return undefined;
    let proto = Object.getPrototypeOf(instance);
    while (proto && proto !== Object.prototype) {
        const constructor = proto.constructor;
        for (const map of utils$9.registry.values()) {
            for (const entry of map.values()) {
                if (entry.constructor === constructor)
                    return entry;
            }
        }
        proto = Object.getPrototypeOf(proto);
    }
    return undefined;
}

/**
 * @class ModelStore
 * @group MVC
 * @category Store
 *
 * @description Where a {@link GradumModel}'s data lives, and how it is read, written and watched. A model
 * doesn't choose its store by its class: it asks the registry for the highest-priority store that
 * {@link ModelStore.claims} its data. So the same model works over plain objects or over Y.js types, and
 * moving a component between the two changes its data, not its code.
 *
 * A store holds no data of its own: every method takes the container it acts on. One instance serves every
 * model that resolves to it.
 *
 * To support another kind of data, extend this class, then register it with {@link GradumModel.register}.
 *
 * @example
 * ```ts
 * class LoggedStore extends PlainStore {
 *   public set(data: any, value: any, key: KeyType, origin?: unknown) {
 *     console.log("set", key, value);
 *     super.set(data, value, key, origin);
 *   }
 * }
 *
 * GradumModel.register(LoggedStore);   // outranks PlainStore everywhere
 * ```
 */
class ModelStore {
    static classMappings;
    instanceMappings = [];
    /**
     * @static
     * @description Whether this store can hold the given data. Asked before an instance is chosen, so it
     * looks at the data only.
     * @param {unknown} data - The data a model was given.
     * @returns {boolean} `true` if the store handles it.
     */
    static claims(data) {
        return false;
    }
    /**
     * @readonly
     * @description Whether this store reports changes to its data, wherever they come from. When it does,
     * several models over the same data stay consistent with each other, and changes made outside any model
     * (directly on the data, or from another client) reach them. When it doesn't, only changes made through a
     * model are announced, and only by that model.
     */
    notifies = false;
    /**
     * @description Whether a model can move from one data container to another in place, keeping its nested
     * models and signals, rather than starting over.
     * @param {any} oldData - The data being replaced.
     * @param {any} newData - The new data.
     * @returns {boolean} `false` by default.
     */
    canSwap(oldData, newData) {
        return false;
    }
    /*
     *
     * Observing
     *
     */
    /**
     * @description Start reporting the changes made to some data and everything inside it. Stores that
     * don't {@link ModelStore.notifies | notify} report nothing.
     * @param {any} data - The data to watch.
     * @param {StoreChangeCallback} callback - Called with each change, its path from `data`, and its origin.
     * @returns {() => void} A function that stops reporting.
     */
    observe(data, callback) {
        return () => { };
    }
    /*
     *
     * Mappings
     *
     */
    /**
     * @static
     * @description Store a type in a converted form in the data of every instance of this store class, and
     * of the classes extending it. See {@link ModelStore.addMapping}.
     * @param {StoreMapping} mapping - The type and its conversions.
     */
    static addMapping(mapping) {
        if (!Object.prototype.hasOwnProperty.call(this, "classMappings") || !this.classMappings)
            this.classMappings = [];
        this.classMappings.push(mapping);
    }
    /**
     * @description Store a type in a converted form, in the data of this store only. Values are encoded as
     * they are written. They are decoded where a field says what type it holds, as
     * `@dataSignal({type: Point})` does, since the stored form alone doesn't say.
     * @param {StoreMapping} mapping - The type and its conversions.
     * @returns {this} Itself, allowing for method chaining.
     *
     * @example
     * ```ts
     * YStore.addMapping({
     *   type: Point,
     *   encode: (point: Point) => ({x: point.x, y: point.y}),
     *   decode: (raw) => new Point(raw.x, raw.y)
     * });
     *
     * class LineModel extends GradumModel {
     *   @dataSignal({type: Point}) public start: Point;
     * }
     * ```
     */
    addMapping(mapping) {
        this.instanceMappings.push(mapping);
        return this;
    }
    /**
     * @description Convert a value into the form this store keeps it in.
     * @param {any} value - The value to store.
     * @param {Function} [type] - The type the value is declared as. Otherwise, it is matched by `instanceof`.
     * @returns {any} The encoded value, or the value itself when no mapping applies.
     */
    encode(value, type) {
        if (value === null || typeof value !== "object")
            return value;
        const mapping = this.findMapping(mapping => type ? mapping.type === type : value instanceof mapping.type);
        return mapping && value instanceof mapping.type ? mapping.encode(value) : value;
    }
    /**
     * @description Convert a stored value back into the type it was declared as.
     * @param {any} raw - The stored value.
     * @param {Function} [type] - The type to convert it into.
     * @returns {any} The decoded value, or the stored value when it needs no conversion.
     */
    decode(raw, type) {
        if (raw === null || raw === undefined || !type || raw instanceof type)
            return raw;
        const mapping = this.findMapping(mapping => mapping.type === type);
        return mapping ? mapping.decode(raw) : raw;
    }
    findMapping(test) {
        const found = this.instanceMappings.find(test);
        if (found)
            return found;
        for (let type = this.constructor; type && type !== Function.prototype; type = Object.getPrototypeOf(type)) {
            if (!Object.prototype.hasOwnProperty.call(type, "classMappings"))
                continue;
            const mapping = type.classMappings?.find(test);
            if (mapping)
                return mapping;
        }
        return undefined;
    }
}

/**
 * @class PlainStore
 * @group MVC
 * @category Store
 *
 * @extends ModelStore
 * @description The default {@link ModelStore}: data held in memory, as plain objects, arrays and `Map`s. It
 * claims those, with the lowest priority, and is also used for any data no store claims.
 *
 * It doesn't {@link ModelStore.notifies | notify}: a change is announced by the model it was made through.
 * Several models over the same object don't hear each other's changes, so share the model instead.
 */
class PlainStore extends ModelStore {
    static claims(data) {
        if (data === null || typeof data !== "object" || Array.isArray(data) || data instanceof Map)
            return true;
        const prototype = Object.getPrototypeOf(data);
        return prototype === Object.prototype || prototype === null;
    }
    get(data, key) {
        if (data instanceof Map)
            return data.get(key);
        return data?.[key];
    }
    set(data, value, key) {
        if (data instanceof Map)
            data.set(key, value);
        else
            data[key] = value;
    }
    insert(data, value, index) {
        if (typeof index !== "number" || index > data.length)
            index = data.length;
        else if (index < 0)
            index = 0;
        data.splice(index, 0, value);
        return index;
    }
    has(data, key) {
        if (data instanceof Map)
            return data.has(key);
        return data?.[key] !== undefined;
    }
    delete(data, key) {
        if (data instanceof Map)
            data.delete(key);
        else if (Array.isArray(data))
            data.splice(key, 1);
        else
            delete data[key];
    }
    keys(data) {
        if (!data || typeof data !== "object")
            return [];
        if (Array.isArray(data))
            return Array.from({ length: data.length }, (_, i) => i);
        if (data instanceof Map)
            return Array.from(data.keys());
        return [...Object.keys(data), ...Object.getOwnPropertySymbols(data)];
    }
    isList(data) {
        return Array.isArray(data);
    }
    createContainer(isList = false) {
        return isList ? [] : {};
    }
    /**
     * @description Two arrays, two `Map`s or two plain objects can be swapped in place.
     * @inheritDoc
     */
    canSwap(oldData, newData) {
        if (!oldData || !newData || typeof oldData !== "object" || typeof newData !== "object")
            return false;
        if (Array.isArray(oldData) || Array.isArray(newData))
            return Array.isArray(oldData) && Array.isArray(newData);
        if (oldData instanceof Map || newData instanceof Map)
            return oldData instanceof Map && newData instanceof Map;
        return Object.getPrototypeOf(oldData) === Object.prototype && Object.getPrototypeOf(newData) === Object.prototype;
    }
}

//Where a transaction records, for each type the store wrote to, who wrote it.
const writersKey = Symbol("writers");
//Recorded for a type written by more than one writer in the same transaction.
const severalWriters = Symbol("severalWriters");
/**
 * @class YStore
 * @group MVC
 * @category Store
 *
 * @extends ModelStore
 * @description The {@link ModelStore} for Y.js data: `YMap`s and `YArray`s, which are synchronized or
 * persisted through their document. It claims any Y.js type, so a model given one uses it with no other
 * setup.
 *
 * It {@link ModelStore.notifies | notifies}: local edits, remote edits and direct Y.js calls all reach every
 * model over the data. Several models can wrap the same `YMap` and stay consistent.
 *
 * Values must be ones Y.js can store. Register a mapping for the others with {@link ModelStore.addMapping}.
 */
class YStore extends ModelStore {
    notifies = true;
    static claims(data) {
        return data instanceof yjs.AbstractType;
    }
    get(data, key) {
        if (data instanceof yjs.Map)
            return data.get(String(key));
        if (data instanceof yjs.Array)
            return data.get(trim(Number(key), data.length));
        return undefined;
    }
    set(data, value, key, origin) {
        if (data instanceof yjs.Map)
            this.transact(data, () => data.set(String(key), value), origin);
        else if (data instanceof yjs.Array) {
            const index = trim(Number(key), data.length + 1);
            if (index < data.length)
                this.transact(data, () => data.delete(index, 1), origin);
            this.transact(data, () => data.insert(index, [value]), origin);
        }
    }
    insert(data, value, index, origin) {
        if (!(data instanceof yjs.Array))
            return undefined;
        if (typeof index !== "number" || index > data.length)
            index = data.length;
        else if (index < 0)
            index = 0;
        this.transact(data, () => data.insert(index, [value]), origin);
        return index;
    }
    has(data, key) {
        if (data instanceof yjs.Map)
            return data.has(String(key));
        if (data instanceof yjs.Array)
            return typeof key === "number" && key >= 0 && key < data.length;
        return false;
    }
    delete(data, key, origin) {
        if (data instanceof yjs.Map)
            this.transact(data, () => data.delete(String(key)), origin);
        else if (data instanceof yjs.Array && typeof key === "number" && key >= 0 && key < data.length)
            this.transact(data, () => data.delete(key, 1), origin);
    }
    keys(data) {
        if (data instanceof yjs.Map)
            return Array.from(data.keys());
        if (data instanceof yjs.Array)
            return Array.from({ length: data.length }, (_, i) => i);
        return [];
    }
    isList(data) {
        return data instanceof yjs.Array;
    }
    createContainer(isList = false) {
        return isList ? new yjs.Array() : new yjs.Map();
    }
    /**
     * @description Reports every change made inside `data`, from its document's transactions. The origin is
     * the model that wrote the change, if any, even inside a transaction opened by someone else.
     * @inheritDoc
     */
    observe(data, callback) {
        if (!(data instanceof yjs.AbstractType))
            return () => { };
        const handler = (events, transaction) => {
            const writers = transaction?.meta?.get(writersKey);
            for (const event of events) {
                const writer = writers?.get(event.target);
                const origin = writer === undefined ? transaction?.origin : writer === severalWriters ? undefined : writer;
                callback(this.pathTo(event.target, data), this.changesOf(event), origin ?? undefined);
            }
        };
        data.observeDeep(handler);
        //Y.js can drop the handlers of a type it deleted, and complains when asked to remove one it no longer has.
        return () => {
            if (data._dEH?.l?.includes(handler))
                data.unobserveDeep(handler);
        };
    }
    /**
     * @protected
     * @description Run a write in a transaction of the data's document, tagged with its origin. Types not in a
     * document yet are written directly.
     *
     * The writer is also recorded against the type in the transaction, because a write made inside a transaction
     * someone else opened carries that transaction's origin, not the writer's. The changes it reports are then
     * still recognised as the writer's own. *Note: a type also changed directly through Y.js in the same
     * transaction as a model writes to it is reported as that model's change.*
     * @param {YAbstractType} data - The type being written.
     * @param {() => void} write - The write.
     * @param {unknown} origin - Who is writing.
     */
    transact(data, write, origin) {
        if (!data.doc)
            return write();
        data.doc.transact(transaction => {
            let writers = transaction.meta.get(writersKey);
            if (!writers)
                transaction.meta.set(writersKey, writers = new Map());
            writers.set(data, writers.has(data) && writers.get(data) !== origin ? severalWriters : origin);
            write();
        }, origin);
    }
    /**
     * @protected
     * @description The path from a type to one inside it.
     *
     * *Note: `event.path` isn't used, as it is wrong in all but one handler when several deep observers hear
     * the same event.*
     * @param {any} target - The inner type.
     * @param {any} root - The outer type.
     * @returns {KeyType[]} The keys and indices leading from `root` to `target`.
     */
    pathTo(target, root) {
        const path = [];
        for (let child = target; child && child !== root && child._item; child = child._item.parent) {
            const item = child._item;
            if (item.parentSub !== null)
                path.unshift(item.parentSub);
            else {
                let index = 0;
                for (let sibling = item.parent._start; sibling && sibling !== item; sibling = sibling.right)
                    if (!sibling.deleted && sibling.countable)
                        index += sibling.length;
                path.unshift(index);
            }
        }
        return path;
    }
    changesOf(event) {
        const changes = [];
        if (event instanceof yjs.YMapEvent) {
            event.keysChanged.forEach(key => {
                const change = event.changes.keys.get(key);
                if (change)
                    changes.push({ type: change.action === "delete" ? "delete" : "set", key });
            });
        }
        else if (event instanceof yjs.YArrayEvent) {
            let index = 0;
            for (const delta of event.delta) {
                if (delta.retain !== undefined)
                    index += delta.retain;
                else if (delta.insert) {
                    const count = Array.isArray(delta.insert) ? delta.insert.length : 1;
                    changes.push({ type: "insert", index, count });
                    index += count;
                }
                else if (delta.delete)
                    changes.push({ type: "remove", index, count: delta.delete });
            }
        }
        return changes;
    }
}

/**
 * @internal
 * @class StoreRegistry
 * @description A list of registered {@link ModelStore}s, each with the one instance built for it, that picks
 * the store to use for some data. There is one global registry, and each model can have its own.
 */
class StoreRegistry {
    records = [];
    /**
     * @description Whether nothing is registered.
     */
    get isEmpty() {
        return this.records.length === 0;
    }
    /**
     * @description Build an instance of a store class and register it.
     * @param {StoreClass} type - The store class.
     * @param {StoreRegistrationOptions} [options] - Its priority.
     * @returns {ModelStore} The instance built for the registration.
     */
    register(type, options = {}) {
        const highest = this.records.reduce((max, record) => Math.max(max, record.priority), -Infinity);
        const priority = options.priority ?? (highest === -Infinity ? 0 : highest + 10);
        const store = new type();
        this.records.push({ type, store, priority });
        return store;
    }
    /**
     * @description Remove every registration of a store class.
     * @param {StoreClass} type - The store class.
     * @returns {boolean} Whether anything was removed.
     */
    unregister(type) {
        const before = this.records.length;
        for (let i = this.records.length - 1; i >= 0; i--)
            if (this.records[i].type === type)
                this.records.splice(i, 1);
        return this.records.length !== before;
    }
    /**
     * @description Change the priority of every registration of a store class.
     * @param {StoreClass} type - The store class.
     * @param {number} priority - The new priority.
     * @returns {boolean} Whether the class was registered.
     */
    setPriority(type, priority) {
        let found = false;
        for (const record of this.records)
            if (record.type === type) {
                record.priority = priority;
                found = true;
            }
        return found;
    }
    /**
     * @description The registered instance of a store class, if it is registered.
     * @param {StoreClass} type - The store class.
     * @returns {ModelStore} The instance, or `undefined`.
     */
    instanceOf(type) {
        return this.records.find(record => record.type === type)?.store;
    }
    /**
     * @description The highest-priority store that claims some data. Between equal priorities, the latest
     * registration wins.
     * @param {unknown} data - The data.
     * @returns {ModelStore} The store, or `undefined` if none claims the data.
     */
    resolve(data) {
        let best;
        for (const record of this.records) {
            if (best && record.priority < best.priority)
                continue;
            if (record.type.claims(data))
                best = record;
        }
        return best?.store;
    }
}
/**
 * @internal
 * @description The registry every model falls back on, holding the kit's {@link PlainStore} and
 * {@link YStore}.
 */
const globalStores = new StoreRegistry();
/**
 * @internal
 * @description The store used for data no registered store claims: the registered {@link PlainStore}.
 */
const fallbackStore = globalStores.register(PlainStore, { priority: 0 });
globalStores.register(YStore);
const unregisteredStores = new WeakMap();
/**
 * @internal
 * @function storeInstance
 * @description The instance to use for a store class named explicitly: the registered one if there is one,
 * otherwise one built for it and kept, so every model naming that class shares it.
 * @param {StoreClass | ModelStore} store - The class, or an instance to use as it is.
 * @returns {ModelStore} The instance.
 */
function storeInstance(store) {
    if (!store || store instanceof ModelStore)
        return store;
    const registered = globalStores.instanceOf(store);
    if (registered)
        return registered;
    if (!unregisteredStores.has(store))
        unregisteredStores.set(store, new store());
    return unregisteredStores.get(store);
}

/**
 * @internal
 * @description Passed to a nested model's constructor: the model it is nested in, and at which key.
 */
const nestedIn = Symbol("nestedIn");
/**
 * @class GradumModel
 * @group MVC
 * @category Model
 *
 * @template DataType - The type of the data held in the model.
 * @template {KeyType} DataKeyType - The type of the data's keys.
 * @template {KeyType} IdType - The type of the data's ID.
 * @template ComponentType - The type of instances managed by attached observers.
 * @template DataEntryType - The type of data associated with each observer instance.
 *
 * @description Wrapper around some data that exposes a consistent API for reads and writes, signals, and
 * {@link GradumObserver}s.
 *
 * Where the data lives is decided by its {@link ModelStore}, picked from the data itself: plain objects,
 * arrays and `Map`s use {@link PlainStore}, Y.js types use {@link YStore}, and other stores can be
 * registered with {@link GradumModel.register}. The same model class works over any of them, so moving a
 * component from local to synchronized data changes the data it is given, not its code.
 *
 * @example
 * ```ts
 * class LineModel extends GradumModel {
 *   @dataSignal() public thickness: number = 1;
 * }
 *
 * LineModel.create({data: {thickness: 2}});            // in memory
 * LineModel.create({data: doc.getMap("line")});        // synchronized through Y.js
 * ```
 */
let GradumModel = (() => {
    let _enabledCallbacks_decorators;
    let _enabledCallbacks_initializers = [];
    let _enabledCallbacks_extraInitializers = [];
    let _bubbleChanges_decorators;
    let _bubbleChanges_initializers = [];
    let _bubbleChanges_extraInitializers = [];
    return class GradumModel {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(this, null, _enabledCallbacks_decorators, { kind: "accessor", name: "enabledCallbacks", static: false, private: false, access: { has: obj => "enabledCallbacks" in obj, get: obj => obj.enabledCallbacks, set: (obj, value) => { obj.enabledCallbacks = value; } }, metadata: _metadata }, _enabledCallbacks_initializers, _enabledCallbacks_extraInitializers);
            __esDecorate(this, null, _bubbleChanges_decorators, { kind: "accessor", name: "bubbleChanges", static: false, private: false, access: { has: obj => "bubbleChanges" in obj, get: obj => obj.bubbleChanges, set: (obj, value) => { obj.bubbleChanges = value; } }, metadata: _metadata }, _bubbleChanges_initializers, _bubbleChanges_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        /**
         * @description Symbol used in {@link nestAll}, {@link makeSignals}, and {@link generateObserver}
         * to target all entries at a certain level inside the data.
         */
        static ALL = Symbol("ALL");
        /**
         * @function from
         * @static
         * @template {object} DataType - The type of the data to wrap.
         * @template {KeyType} IdType - The type of the data's ID.
         * @description Wrap plain data in a proxy that reads and writes through a model, so the data can be used
         * directly while still producing signals. Reach the underlying model through the proxy's `$model` key.
         * Assigning an unknown key creates a signal for it.
         * @param {DataType} [data={}] - The data to wrap.
         * @param {IdType} [id] - The ID to give the backing model.
         * @returns {GradumModelProxy<DataType, IdType>} The proxied data.
         */
        static from(data = {}, id) {
            const model = GradumModel.create({ data, id, initialize: true, makeSignals: true });
            return new Proxy(data, {
                get(target, key) {
                    if (key === "$model")
                        return model;
                    return model.get(key);
                },
                set(target, key, value) {
                    if (!model.has(key))
                        model.makeSignal(key);
                    model.set(value, key);
                    return true;
                }
            });
        }
        /**
         * @function create
         * @static
         * @description Instantiate a model, then optionally initialize it and make its signals. The return type
         * follows the class it is called on, so `NoteModel.create(...)` yields a `NoteModel`.
         *
         * *Note: the callee is read through `this["prototype"]` rather than `InstanceType<this>`. The latter
         * instantiates this class' generics with their constraints (`object`, `KeyType`, `unknown`) instead of
         * their `any` defaults, which breaks inference at every call site.*
         * @template {{prototype: GradumModel}} This - The class `create` was called on.
         * @param {GradumModelProperties} [properties={}] - Optional initialization properties.
         * @returns {GradumModel} The created model, typed as the class this was called on.
         */
        static create(properties = {}) {
            const model = new this(properties);
            if (properties.initialize)
                model.initialize();
            if (properties.makeSignals)
                model.makeSignals(GradumModel.ALL);
            return model;
        }
        /*
         *
         * Stores
         *
         */
        /**
         * @static
         * @description Register a {@link ModelStore} for every model. Its one instance is built here and shared by
         * every model it is picked for. A model uses the highest-priority store that claims its data, so a store
         * registered without a priority outranks those registered before it.
         *
         * Models pick their store as they are given data, so register stores before creating the models that
         * should use them.
         * @param {StoreClass} store - The store class.
         * @param {StoreRegistrationOptions} [options] - Its priority. Defaults to ten more than the highest so far.
         * @returns {ModelStore} The instance built for the registration.
         *
         * @example
         * ```ts
         * GradumModel.register(VersionedYStore);                  // outranks YStore from now on
         * GradumModel.register(DraftStore, {priority: 5});        // between PlainStore (0) and YStore (10)
         * ```
         */
        static register(store, options) {
            return globalStores.register(store, options);
        }
        /**
         * @static
         * @description Remove a store registered with {@link GradumModel.register}. Models already using it keep
         * it until they are given other data.
         * @param {StoreClass} store - The store class.
         * @returns {boolean} Whether it was registered.
         */
        static unregister(store) {
            return globalStores.unregister(store);
        }
        /**
         * @static
         * @description Change the priority of a store registered with {@link GradumModel.register}.
         * @param {StoreClass} store - The store class.
         * @param {number} priority - The new priority.
         * @returns {boolean} Whether it was registered.
         */
        static setPriority(store, priority) {
            return globalStores.setPriority(store, priority);
        }
        /**
         * @static
         * @description The registered instance of a store class, to configure it, e.g. with
         * {@link ModelStore.addMapping}.
         * @param {StoreClass} store - The store class.
         * @returns {ModelStore} The instance, or `undefined` if the class isn't registered.
         */
        static getStore(store) {
            return globalStores.instanceOf(store);
        }
        pinnedStore;
        localStores;
        resolvedStore;
        /**
         * @private
         * @description The model this one was nested in by {@link GradumModel.nest}, and the key it sits at. Its
         * stores registered with {@link GradumModel.register} apply here too.
         */
        nestParent;
        /**
         * @private
         * @description The models this one is nested in with its data inside theirs, with the key it sits at.
         */
        dataParents = new Map();
        subscription;
        /**
         * @private
         * @description For data whose store doesn't report changes, the subscriptions to the containers directly
         * inside it whose store does, such as a `YArray` in a plain array.
         */
        entrySubscriptions = new Map();
        /**
         * @description The {@link ModelStore} holding this model's data. It is picked from the data, among the
         * stores registered on this model, then on the models it is nested in, then globally. Assign a store
         * class or instance to use it whatever the data, and `undefined` to pick again.
         */
        get store() {
            if (!this.resolvedStore)
                this.resolvedStore = this.resolveStore(this.data, true);
            return this.resolvedStore;
        }
        set store(store) {
            this.pinnedStore = storeInstance(store);
            this.storesChanged();
        }
        /**
         * @description Register a {@link ModelStore} for this model and the models nested in it only. These are
         * asked before the global ones, so this model can use a store nothing else uses. The model picks its store
         * again right away, and moves its data's subscriptions to it.
         * @param {StoreClass} store - The store class.
         * @param {StoreRegistrationOptions} [options] - Its priority among this model's own stores.
         * @returns {ModelStore} The instance built for the registration.
         *
         * @example
         * ```ts
         * this.model.register(DraftStore);     // from now on, this model's data goes through DraftStore
         * this.model.unregister(DraftStore);   // and back
         * ```
         */
        register(store, options) {
            this.localStores ??= new StoreRegistry();
            const instance = this.localStores.register(store, options);
            this.storesChanged();
            return instance;
        }
        /**
         * @description Remove a store registered with {@link GradumModel.register} on this model. The model picks
         * its store again right away.
         * @param {StoreClass} store - The store class.
         * @returns {boolean} Whether it was registered on this model.
         */
        unregister(store) {
            const removed = !!this.localStores?.unregister(store);
            if (removed)
                this.storesChanged();
            return removed;
        }
        /**
         * @description Change the priority of a store registered with {@link GradumModel.register} on this model.
         * @param {StoreClass} store - The store class.
         * @param {number} priority - The new priority.
         * @returns {boolean} Whether it was registered on this model.
         */
        setPriority(store, priority) {
            const changed = !!this.localStores?.setPriority(store, priority);
            if (changed)
                this.storesChanged();
            return changed;
        }
        /**
         * @description The {@link ModelStore} holding the container at a key path, which can differ from this
         * model's own when Y.js data sits inside plain data, or the other way around.
         * @param {...KeyType[]} keys - The path of an entry. Its container is the one looked at.
         * @returns {ModelStore} The store of the container holding the entry.
         */
        storeAt(...keys) {
            return this.storeFor(keys.length > 1 ? this.get(...keys.slice(0, -1)) : this.data);
        }
        /**
         * @protected
         * @description The store to use for a container met while walking this model's data.
         * @param {any} data - The container.
         * @returns {ModelStore} This model's store if the container is its data or the store claims it, otherwise
         * the store picked for that container.
         */
        storeFor(data) {
            const store = this.store;
            if (data === this.data || store.constructor.claims(data))
                return store;
            return this.resolveStore(data, false);
        }
        resolveStore(data, usePinned) {
            if (usePinned && this.pinnedStore)
                return this.pinnedStore;
            for (let model = this; model; model = model.nestParent?.model) {
                const store = model.localStores?.resolve(data);
                if (store)
                    return store;
            }
            return globalStores.resolve(data) ?? fallbackStore;
        }
        /**
         * @private
         * @description Pick the store again, here and in the nested models that inherit this one's registrations,
         * then move the subscriptions accordingly.
         */
        storesChanged() {
            const forget = (model) => {
                model.resolvedStore = undefined;
                model.nestedModels.forEach(child => {
                    if (child.nestParent?.model === model)
                        forget(child);
                });
            };
            forget(this);
            this.refreshSubscriptions();
        }
        /*
         *
         * Subscriptions
         *
         */
        /**
         * @private
         * @description Whether changes to this model's data reach it through its store: because it subscribes
         * itself, or because a model it is nested in covers its data and passes them on.
         */
        hearsStore() {
            return !!this.subscription || !!this.coveringParent();
        }
        /**
         * @private
         * @description The model that hears about this model's data on its behalf: one it is nested in, using the
         * same store, holding this model's data in its own, and hearing about its own data.
         * @returns {GradumModel} That model, or `undefined` if this model is the top of its storage region.
         */
        coveringParent() {
            if (!this.data || typeof this.data !== "object")
                return undefined;
            for (const [parent, key] of this.dataParents) {
                //A model being nested isn't in its parent's map yet.
                const holder = parent.nestedModels.get(key);
                if ((holder && holder !== this) || parent.store !== this.store || !parent.data)
                    continue;
                if (parent.store.get(parent.data, key) === this.data && parent.hearsStore())
                    return parent;
            }
            return undefined;
        }
        /**
         * @private
         * @description Subscribe to this model's data if it is the top of its storage region, and stop otherwise.
         * Within a region, only the top subscribes, and passes each change on to the nested model at its path.
         * Then does the same for the nested models.
         */
        refreshSubscriptions() {
            const store = this.store;
            const top = this.isInitialized && !!this.data && store.notifies && !this.coveringParent();
            const current = this.subscription;
            if (current && (!top || current.data !== this.data || current.store !== store)) {
                current.stop();
                this.subscription = undefined;
            }
            if (top && !this.subscription)
                this.subscription = {
                    data: this.data, store,
                    stop: store.observe(this.data, (path, changes, origin) => this.storeChanged(path, changes, origin))
                };
            this.refreshEntrySubscriptions();
            this.nestedModels.forEach(child => child.refreshSubscriptions());
        }
        /**
         * @private
         * @description When this model's data doesn't report its changes, subscribe to the containers directly inside
         * it that do, and stop for those no longer there. Without it, a `YArray` held in a plain array would only be
         * heard when changed through this model, never through Y.js, another client, or another model wrapping it.
         *
         * A change is reported under the container's key at the time it arrives, so it is right even after the
         * entries around it moved. A nested model over the container subscribes for itself, and gets it instead.
         */
        refreshEntrySubscriptions() {
            const data = this.data;
            const store = this.store;
            const listens = this.isInitialized && !!data && typeof data === "object" && !store.notifies;
            const present = new Set();
            if (listens)
                for (const key of store.keys(data)) {
                    const entry = store.get(data, key);
                    if (!entry || typeof entry !== "object")
                        continue;
                    const entryStore = this.storeFor(entry);
                    if (entryStore === store || !entryStore.notifies)
                        continue;
                    present.add(entry);
                    if (this.entrySubscriptions.has(entry))
                        continue;
                    this.entrySubscriptions.set(entry, entryStore.observe(entry, (path, changes, origin) => {
                        const entryKey = store.keys(this.data ?? {}).find(key => store.get(this.data, key) === entry);
                        if (entryKey !== undefined)
                            this.storeChanged([entryKey, ...path], changes, origin);
                    }));
                }
            this.entrySubscriptions.forEach((stop, entry) => {
                if (present.has(entry))
                    return;
                stop();
                this.entrySubscriptions.delete(entry);
            });
        }
        /**
         * @private
         * @description Pass a change reported by the store on to the model it concerns: the deepest nested model
         * whose data holds it, or this one. A change the model made itself was already announced, and its entries
         * already moved, so it is skipped.
         * @param {KeyType[]} path - The changed container's path from this model's data.
         * @param {StoreChange[]} changes - What changed in it.
         * @param {unknown} origin - The model that made the change, if any.
         */
        storeChanged(path, changes, origin) {
            let target = this;
            let rest = path;
            while (rest.length > 0) {
                const child = target.nestedModels.get(rest[0]);
                if (!child)
                    break;
                if (child.coveringParent() !== target) {
                    //It hears about its data by itself, or through another model.
                    if (child.hearsStore())
                        return;
                    break;
                }
                target = child;
                rest = rest.slice(1);
            }
            const own = origin !== undefined && origin === target;
            for (const change of changes) {
                if (change.type === "set" || change.type === "delete") {
                    if (!own)
                        target.keyChanged([...rest, change.key], undefined, change.type === "delete");
                    continue;
                }
                //The model moved the entries itself when it made the change.
                if (own)
                    continue;
                const { index, count } = change;
                if (change.type === "insert") {
                    target.shiftIndices(rest, index, count);
                    for (let i = 0; i < count; i++)
                        target.keyChanged([...rest, index + i]);
                }
                else {
                    //Unlinked first: told of the removal, a nested model would otherwise follow whatever entry now
                    //sits at its index.
                    if (rest.length === 0)
                        for (let i = 0; i < count; i++) {
                            if (target.nestedModels.has((index + i)))
                                target.removeNested((index + i));
                        }
                    for (let i = 0; i < count; i++)
                        target.keyChanged([...rest, index + i], undefined, true);
                    target.shiftIndices(rest, index + count, -count);
                }
            }
        }
        /**
         * @description The default constructor used to create nested {@link GradumModel} instances.
         */
        modelConstructor = GradumModel;
        /**
         * @description The default constructor used to create {@link GradumObserver} instances via {@link generateObserver}.
         */
        observerConstructor = GradumObserver;
        /**
         * @description Map of MVC handlers bound to this model.
         */
        handlers = new Map();
        #enabledCallbacks_accessor_storage = __runInitializers(this, _enabledCallbacks_initializers, void 0);
        /**
         * @description Whether change callbacks and observer notifications are enabled.
         */
        get enabledCallbacks() { return this.#enabledCallbacks_accessor_storage; }
        set enabledCallbacks(value) { this.#enabledCallbacks_accessor_storage = value; }
        #bubbleChanges_accessor_storage = (__runInitializers(this, _enabledCallbacks_extraInitializers), __runInitializers(this, _bubbleChanges_initializers, void 0));
        /**
         * @description Whether changes made in nested models are also announced by this model, under the full path
         * from this model: changing `x` in the model nested at `a` is announced as `a`, `x`. Observers of this model
         * that reach into a nested model's data hear its changes either way.
         */
        get bubbleChanges() { return this.#bubbleChanges_accessor_storage; }
        set bubbleChanges(value) { this.#bubbleChanges_accessor_storage = value; }
        /**
         * @description Delegate fired whenever a value changes at a key path. Receives the new value followed
         * by the key path as spread arguments.
         */
        onKeyChanged = (__runInitializers(this, _bubbleChanges_extraInitializers), new Delegate());
        /**
         * @description Delegate fired when this model is pointed at different data. Receives the previous data
         * followed by the new data. Use it to set up watchers that depend on `this.data`.
         */
        onDataChanged = new Delegate();
        /**
         * @description Hook invoked by {@link GradumModel.fireCallback}. Assign it to route named callbacks from
         * the model out to whatever owns it.
         */
        fireCallbackHook;
        /**
         * @protected
         * @description Whether {@link GradumModel.initialize} has already run on this model.
         */
        isInitialized = false;
        /**
         * @private
         * @description The elements this model is attached to, in the order they attached.
         */
        attachments = new Set();
        /**
         * @description The elements this model is currently attached to. A model can back several elements at
         * once (two views of the same data); each of them reads and writes the same data.
         * @returns {object[]} A copy of the list, safe to iterate while detaching.
         */
        get attachedElements() {
            return Array.from(this.attachments);
        }
        /**
         * @internal
         * @function trackAttachment
         * @description Record that this model was attached to or detached from an element. Called by the MVC
         * wiring when `gradum(element).model` changes; use {@link GradumModel.detach} or that setter instead.
         * @param {object} element - The element.
         * @param {boolean} [attached=true] - Whether it was attached (`true`) or detached (`false`).
         */
        trackAttachment(element, attached = true) {
            if (!element)
                return;
            if (attached)
                this.attachments.add(element);
            else
                this.attachments.delete(element);
        }
        /**
         * @function detach
         * @description Detach this model from some of the elements it is attached to, or from all of them. Each
         * element is left without a model: its view, operators and interactors are torn down (their DOM, listeners,
         * effects and observers) until a model is attached to it again, which rebuilds them. The model and its data
         * are untouched, and every other element keeps using it.
         * @param {...object[]} elements - The elements to detach from. Omit to detach from all of them.
         * @returns {this} Itself, for chaining.
         *
         * @example
         * ```ts
         * const shared = SquareModel.create({data});
         * const a = Square.create({model: shared}), b = Square.create({model: shared});
         *
         * shared.detach(a);   // a has no model now, b still shows and edits the data
         * shared.detach();    // detached from every element
         * ```
         */
        detach(...elements) {
            const targets = elements.length > 0 ? elements : this.attachedElements;
            for (const element of targets) {
                if (!this.attachments.has(element))
                    continue;
                const selector = gradum(element);
                if (selector.model === this)
                    selector.model = undefined;
                else
                    this.attachments.delete(element);
            }
            return this;
        }
        signals = new Map();
        /**
         * @protected
         * @readonly
         * @description Every observer attached to this model, with the key path each one watches.
         */
        changeObservers = new Set();
        /**
         * @protected
         * @readonly
         * @description Child models created for nested keys, one per key that has been nested.
         */
        nestedModels = new Map();
        /**
         * @protected
         * @readonly
         * @description The nested models that were provided through {@link GradumModel.setNested} rather than
         * created by this model, with whether each is isolated. This model links to them but never clears them,
         * since other models or elements may be using them.
         */
        providedNestedModels = new Map();
        /**
         * @private
         * @readonly
         * @description For each nested model, the function that removes the listeners linking it to this model.
         */
        nestedLinks = new Map();
        /**
         * @description The path this model is currently changing through a nested model, if any. It announces that
         * change itself, so the nested model's own announcement of it is not relayed.
         */
        drivenPath;
        /**
         * @description The models this one is nested in, as functions relaying its changes to them.
         */
        parentRelays = new Set();
        /**
         * @protected
         * @description Listeners relaying changes from nested models up to this one.
         */
        nestedListeners = new Set();
        /**
         * @description The ID of the data held by this model.
         */
        id;
        _data;
        /**
         * @description The data held by this model. Setting it clears the current state and re-initializes the model.
         */
        get data() {
            return this._data;
        }
        set data(data) {
            const oldData = this._data;
            if (areEqual(oldData, data))
                return;
            if (this.diffCheck(oldData, data))
                this.diffAction(oldData, data);
            else {
                this.clear(false);
                this._data = data;
                this.resolvedStore = undefined;
                if (data)
                    this.initialize();
            }
            this.refreshSubscriptions();
            markDirtyPath(this, []);
            this.onDataChanged.fire(oldData, data);
        }
        /**
         * @constructor
         * @description Create a new GradumModel.
         * @param {GradumModelProperties} [properties] - Optional initialization properties.
         */
        constructor(properties = {}) {
            this.id = properties.id;
            this._data = properties.data ?? {};
            if (properties.store)
                this.pinnedStore = storeInstance(properties.store);
            const parent = properties[nestedIn];
            if (parent) {
                this.nestParent = parent;
                this.dataParents.set(parent.model, parent.key);
            }
            if (typeof properties.enabledCallbacks === "boolean")
                this.enabledCallbacks = properties.enabledCallbacks;
            if (typeof properties.bubbleChanges === "boolean")
                this.bubbleChanges = properties.bubbleChanges;
            this.setup();
            this.onDataChanged.fire(undefined, this._data);
        }
        /**
         * @function setup
         * @description Called in the constructor. Use for setup that should happen at instantiation,
         * before `this.initialize()` is called.
         * @protected
         */
        setup() {
            initializeEffects(this);
        }
        get(...keys) {
            if (keys.length === 0)
                return this.data;
            let current = this.data;
            let nested = this;
            for (let i = 0; i < keys.length; i++) {
                if (!current || typeof current !== "object")
                    return undefined;
                const key = keys[i];
                if (nested && i === keys.length - 1)
                    trackSignal(nested?.signals.get(key));
                const child = nested?.nestedModels.get(key);
                //An isolated nested model's data isn't stored in its parent's data, so read it from the model.
                current = child && nested.providedNestedModels.get(key)?.isolated
                    ? child.data : this.storeFor(current).get(current, key);
                nested = child;
            }
            return current;
        }
        /**
         * @function getFlat
         * @description Retrieve the value at the given flat key.
         * @param {FlatKeyType} flatKey - A flat key produced by {@link flattenKey}.
         * @param {number} [depth] - Required when `flatKey` is a numeric index. The depth of the key path.
         * @returns {any} The stored value, or `undefined` if not found.
         */
        getFlat(flatKey, depth) {
            const keys = this.scopeKey(flatKey, depth);
            if (!keys?.length)
                return undefined;
            return this.get(...keys);
        }
        /**
         * @function getKey
         * @description Find the key path of the first occurrence of the given value, searching depth-first.
         * @param {any} value - The value to locate.
         * @returns {KeyType[]} The key path, or `undefined` if not found.
         */
        getKey(value) {
            const search = (data, path) => {
                if (!data || typeof data !== "object")
                    return undefined;
                const keys = data instanceof Map
                    ? Array.from(data.keys())
                    : [...Object.keys(data), ...Object.getOwnPropertySymbols(data)];
                for (const key of keys) {
                    const entry = this.read(data, key);
                    if (Object.is(entry, value))
                        return [...path, key];
                    const nested = search(entry, [...path, key]);
                    if (nested)
                        return nested;
                }
                return undefined;
            };
            return search(this.data, []);
        }
        /**
         * @function getFlatKey
         * @description Return the flat key of the first occurrence of the given value.
         * @param {any} value - The value to query.
         * @returns {FlatKeyType | undefined} The flat key, or `undefined` if not found.
         */
        getFlatKey(value) {
            const path = this.getKey(value);
            if (!path?.length)
                return undefined;
            return this.flattenKey(...path);
        }
        /**
         * @function getKeys
         * @description Find the key paths of all occurrences of the given value, searching depth-first.
         * @param {any} value - The value to locate.
         * @returns {KeyType[][]} Array of key paths.
         */
        getKeys(value) {
            const results = [];
            const search = (data, path) => {
                if (!data || typeof data !== "object")
                    return;
                const keys = data instanceof Map
                    ? Array.from(data.keys())
                    : [...Object.keys(data), ...Object.getOwnPropertySymbols(data)];
                for (const key of keys) {
                    const entry = this.read(data, key);
                    const currentPath = [...path, key];
                    if (Object.is(entry, value))
                        results.push(currentPath);
                    else
                        search(entry, currentPath);
                }
            };
            search(this.data, []);
            return results;
        }
        /**
         * @function getFlatKeys
         * @description Return the flat keys of all occurrences of the given value.
         * @param {any} value - The value to query.
         * @returns {FlatKeyType[]} Array of flat keys.
         */
        getFlatKeys(value) {
            return this.getKeys(value).map(path => this.flattenKey(...path)).filter(k => k !== undefined);
        }
        /*
         *
         * SET
         *
         */
        /**
         * @protected
         * @function internalSet
         * @description Write a value at a key, propagating the change to a nested model if one exists,
         * and firing {@link keyChanged} if the value actually changed.
         * @param {GradumModel} model - The owning model (used for nested model lookup and change notification),
         * or `undefined` if operating on a non-root container.
         * @param {any} data - The container to write to.
         * @param {KeyType} key - The key to write.
         * @param {any} value - The value to set.
         */
        internalSet(model, data, value, key) {
            if (isUndefined(key)) {
                if (!model || areEqual(model.data, value))
                    return false;
                model.data = value;
                return true;
            }
            //A provided nested model owns its data: write through it, and its link updates this model's data.
            if (model?.providedNestedModels.has(key)) {
                const nested = model.getNested(key);
                const previous = nested.data;
                model.drive([key], () => nested.data = value);
                return nested.data !== previous;
            }
            if (model) {
                const nested = model.getNested(key);
                if (nested)
                    model.drive([key], () => nested.data = value);
            }
            if (!data || typeof data !== "object")
                return false;
            const store = this.storeFor(data);
            const stored = store.encode(value);
            const prev = store.get(data, key);
            if (prev === stored || Object.is(prev, stored))
                return false;
            store.set(data, stored, key, this);
            return true;
        }
        set(value, ...keys) {
            if (keys.length > 0)
                this.createEntryInParent(false);
            let bool;
            if (keys.length < 2)
                bool = this.internalSet(this, this.data, value, keys[0]);
            else {
                const nested = this.getNested(keys[0]);
                if (nested)
                    bool = this.drive(keys, () => nested.set(value, ...keys.slice(1)));
                else
                    bool = this.internalSet(undefined, this.get(keys[0], ...keys.slice(1, -1)), value, keys[keys.length - 1]);
            }
            if (bool)
                this.keyChanged(keys, value);
            return bool;
        }
        /**
         * @function setFlat
         * @description Set a value at the given flat key.
         * @param {unknown} value - The value to set.
         * @param {FlatKeyType} flatKey - A flat key produced by {@link flattenKey}.
         * @param {number} [depth] - Required when `flatKey` is a numeric index. The depth of the key path.
         */
        setFlat(value, flatKey, depth) {
            const keys = this.scopeKey(flatKey, depth);
            if (keys?.length)
                return this.set(value, ...keys);
            return false;
        }
        /*
         *
         * ADD
         *
         */
        /**
         * @protected
         * @function internalAdd
         * @description Insert a value into a container: in a list, at the given index, moving the later entries;
         * elsewhere, as {@link GradumModel.set} would.
         * @param {GradumModel} model - The owning model for change notification, or `undefined` for non-root containers.
         * @param {any} data - The container to insert into.
         * @param {any} value - The value to insert.
         * @param {KeyType} key - The target index or key.
         * @returns {KeyType} The index or key where the value was stored.
         */
        internalAdd(model, data, value, key) {
            if (!data || typeof data !== "object")
                return;
            const store = this.storeFor(data);
            if (store.isList(data))
                return store.insert(data, store.encode(value), typeof key === "number" ? key : undefined, this);
            return this.internalSet(model, data, value, key) ? key : undefined;
        }
        add(value, ...keys) {
            this.createEntryInParent(keys.length < 2 && (isUndefined(keys[0]) || typeof keys[0] === "number"));
            let key;
            if (keys.length < 2)
                key = this.internalAdd(this, this.data, value, keys[0]);
            else {
                const nested = this.getNested(keys[0]);
                if (nested)
                    key = this.drive(keys, () => nested.add(value, ...keys.slice(1)));
                else
                    key = this.internalAdd(undefined, this.get(keys[0], ...keys.slice(1, -1)), value, keys[keys.length - 1]);
            }
            const lastKeyWasUndefined = isUndefined(keys[keys.length - 1]);
            const changePath = lastKeyWasUndefined ? [...keys.slice(0, -1), key] : keys;
            if (isUndefined(key))
                return key;
            //Move the observed instances along with the later entries of a list, now rather than when a store reports
            //it: a report can come later, at the end of a transaction, after this change has been announced.
            const basePath = changePath.slice(0, -1);
            const container = this.get(...basePath);
            if (this.storeFor(container).isList(container) && key < this.keysOf(container).length - 1)
                this.shiftIndices(basePath, key, 1);
            this.keyChanged(changePath);
            return key;
        }
        /**
         * @function push
         * @description Insert a value into the container at the given key path: appended to the end of an array,
         * or stored under a new random key in a map or object.
         * @param {unknown} value - The value to insert.
         * @param {...KeyType[]} keys - Key path to the container. Empty targets the model's own data.
         * @returns {KeyType} The index (arrays) or generated key (maps and objects) where the value was stored.
         *
         * @example
         * ```ts
         * model.push({text: "", checked: false}, "items");
         * ```
         */
        push(value, ...keys) {
            const container = keys.length ? this.get(...keys) : this.data;
            return this.add(value, ...keys, this.storeFor(container).isList(container) ? undefined : randomId());
        }
        /**
         * @function addFlat
         * @description Insert a value at the position described by the given flat key.
         * @param {unknown} value - The value to insert.
         * @param {FlatKeyType} flatKey - A flat key produced by {@link flattenKey}.
         * @param {number} [depth] - Required when `flatKey` is a numeric index. The depth of the key path.
         * @returns {KeyType} The index or key where the value was stored.
         */
        addFlat(value, flatKey, depth) {
            const keys = this.scopeKey(flatKey, depth);
            if (!keys?.length)
                throw new Error(`GradumModel.addFlat: could not resolve flat key "${String(flatKey)}" to a key path.`);
            return this.add(value, ...keys);
        }
        has(...keys) {
            const data = this.get(...keys.slice(0, -1));
            const key = keys[keys.length - 1];
            if (!data || key === undefined)
                return false;
            return this.storeFor(data).has(data, key);
        }
        /**
         * @function hasFlat
         * @description Check whether an entry exists at the given flat key.
         * @param {FlatKeyType} flatKey - A flat key produced by {@link flattenKey}.
         * @param {number} [depth] - Required when `flatKey` is a numeric index. The depth of the key path.
         * @returns {boolean} `true` if an entry exists at that flat key.
         */
        hasFlat(flatKey, depth) {
            const keys = this.scopeKey(flatKey, depth);
            if (!keys?.length)
                return false;
            return this.has(...keys);
        }
        /*
         *
         * DELETE
         *
         */
        /**
         * @protected
         * @function internalDelete
         * @description Remove a key from a container, clearing any associated nested model, and firing {@link keyChanged}.
         * No-op if the key does not exist.
         * @param {GradumModel} model - The owning model for nested model cleanup and change notification,
         * or `undefined` for non-root containers.
         * @param {any} data - The container to remove from.
         * @param {KeyType} key - The key to remove.
         */
        internalDelete(model, data, key) {
            //A provided nested model is only unlinked, never cleared: others may be using it.
            const provided = model?.providedNestedModels.get(key);
            if (provided) {
                model.removeNested(key);
                if (provided.isolated)
                    return;
            }
            if (!data || typeof data !== "object")
                return;
            const store = this.storeFor(data);
            if (!store.has(data, key))
                return;
            if (model) {
                const nested = model.getNested(key);
                if (nested) {
                    nested.clear();
                    model.nestedModels.delete(key);
                }
            }
            store.delete(data, key, this);
        }
        delete(...keys) {
            if (keys.length === 0)
                return;
            // keyChanged must fire before the entry is deleted, so that observer slots are vacated
            // before a store reporting its own changes shifts neighbouring entries into the slot.
            this.keyChanged(keys, undefined, true);
            if (keys.length === 1)
                this.internalDelete(this, this.data, keys[0]);
            else {
                const nested = this.getNested(keys[0]);
                if (nested)
                    this.drive(keys, () => nested.delete(...keys.slice(1)));
                else {
                    const parentData = this.get(keys[0], ...keys.slice(1, -1));
                    if (typeof parentData !== "object")
                        return;
                    this.internalDelete(undefined, parentData, keys[keys.length - 1]);
                }
            }
            //Move the observed instances along with the later entries of a list, now rather than when a store reports it.
            const basePath = keys.slice(0, -1);
            const index = keys[keys.length - 1];
            const container = this.get(...basePath);
            if (this.storeFor(container).isList(container) && typeof index === "number")
                this.shiftIndices(basePath, index + 1, -1);
        }
        /**
         * @protected
         * @function shiftIndices
         * @description Move the observer instances under `basePath` whose index is at or after `fromIndex` by
         * `offset`, so they stay aligned with their entries after an array insertion or removal.
         * @param {KeyType[]} basePath - Key path of the array.
         * @param {number} fromIndex - First index to move.
         * @param {number} offset - How far to move them: positive after an insertion, negative after a removal.
         */
        shiftIndices(basePath, fromIndex, offset) {
            if (basePath.length === 0)
                this.shiftNestedModels(fromIndex, offset);
            const depth = basePath.length;
            Array.from(this.changeObservers).forEach(entry => {
                const observer = entry.observer;
                const pathsToShift = observer.paths.filter(path => path.length > depth &&
                    basePath.every((k, i) => path[i] == k) &&
                    Number(path[depth]) >= fromIndex);
                const moves = pathsToShift.map(path => {
                    const newIndex = Number(path[depth]) + offset;
                    const instance = observer.get(...path);
                    if (typeof instance === "object" && "dataId" in instance)
                        instance.dataId = String(newIndex);
                    return [path, [...basePath, newIndex, ...path.slice(depth + 1)]];
                });
                observer.relocate(moves);
            });
            this.parentRelays.forEach(relay => relay.shiftIndices(basePath, fromIndex, offset));
        }
        /**
         * @private
         * @function shiftNestedModels
         * @description Move the nested models of this model's list entries along with the entries, so each keeps
         * following its own entry rather than whatever comes to sit at its old index. Models of removed entries
         * are unlinked.
         * @param {number} fromIndex - The first index that moved.
         * @param {number} offset - How far the entries moved: positive after an insertion, negative after a removal.
         */
        shiftNestedModels(fromIndex, offset) {
            const indices = Array.from(this.nestedModels.keys()).filter(key => typeof key === "number");
            if (offset < 0)
                indices.filter(index => index >= fromIndex + offset && index < fromIndex)
                    .forEach(index => this.removeNested(index));
            const moving = indices.filter(index => index >= fromIndex).sort((a, b) => offset > 0 ? b - a : a - b);
            for (const index of moving) {
                const child = this.nestedModels.get(index);
                const provided = this.providedNestedModels.get(index);
                this.removeNested(index);
                const newIndex = (index + offset);
                this.nestedModels.set(newIndex, child);
                if (provided)
                    this.providedNestedModels.set(newIndex, provided);
                this.linkNested(newIndex, child);
            }
        }
        /**
         * @function deleteFlat
         * @description Remove the entry at the given flat key.
         * @param {FlatKeyType} flatKey - A flat key produced by {@link flattenKey}.
         * @param {number} [depth] - Required when `flatKey` is a numeric index. The depth of the key path.
         */
        deleteFlat(flatKey, depth) {
            const keys = this.scopeKey(flatKey, depth);
            if (keys?.length)
                this.delete(...keys);
        }
        /*
         *
         * KEYS
         *
         */
        /**
         * @private
         * @description Before writing into a model created by {@link GradumModel.nest} for an entry that doesn't
         * exist yet, create that entry in the model it is nested in, as an empty container of the store holding
         * it, so the write lands in the data rather than in a detached default.
         * @param {boolean} isList - Whether the write needs a list rather than a map.
         */
        createEntryInParent(isList) {
            const parent = this.nestParent;
            if (!parent || parent.model.nestedModels.get(parent.key) !== this)
                return;
            const { model, key } = parent;
            model.createEntryInParent(false);
            if (!model.data || typeof model.data !== "object")
                return;
            const store = model.storeFor(model.data);
            if (store.get(model.data, key) !== undefined)
                return;
            const own = this.data;
            const reusable = own && typeof own === "object" && store.constructor.claims(own)
                && store.isList(own) === isList;
            store.set(model.data, reusable ? own : store.createContainer(isList), key, model);
            model.keyChanged([key]);
        }
        /**
         * @private
         * @description Read one entry of a container, through the store holding it.
         */
        read(data, key) {
            return this.storeFor(data).get(data, key);
        }
        /**
         * @private
         * @description The keys of a container, through the store holding it.
         */
        keysOf(data) {
            if (!data || typeof data !== "object")
                return [];
            return this.storeFor(data).keys(data);
        }
        /**
         * @readonly
         * @description All keys currently present in the model.
         */
        get keys() {
            return this.keysOf(this.data);
        }
        /**
         * @readonly
         * @description All values in the model, in the order of {@link GradumModel.keys}.
         */
        get values() {
            return this.keys.map(key => this.get(key));
        }
        /**
         * @readonly
         * @description Number of entries in the model.
         */
        get dataSize() {
            return this.keys.length;
        }
        /**
         * @function flatSize
         * @description Return the total number of entries reachable from this model at the given depth.
         * @param {number} depth - How many levels deep to count.
         * @returns {number} The number of entries at that depth, counting every branch.
         */
        flatSize(depth) {
            return GradumModel.flattenSize(this.data, depth);
        }
        /*
         *
         * DIFFING
         *
         */
        /**
         * @protected
         * @function diffCheck
         * @description Whether two data containers are similar enough to be swapped in place by
         * {@link GradumModel.diffAction} rather than triggering a full clear and re-initialize. Decided by the store,
         * when both are held by the same one: see {@link ModelStore.canSwap}.
         * @param {DataType} oldData - The data being replaced.
         * @param {DataType} newData - The data to adopt.
         * @returns {boolean} `true` if the swap can be done in place.
         */
        diffCheck(oldData, newData) {
            if (!oldData || !newData)
                return false;
            const store = this.store;
            return this.resolveStore(newData, true) === store && store.canSwap(oldData, newData);
        }
        /**
         * @protected
         * @function diffAction
         * @description Swap in new data while keeping existing nested models and signals alive, re-pointing each
         * child at its counterpart in the new data instead of tearing the tree down. Only called when
         * {@link GradumModel.diffCheck} accepts the pair.
         * @param {DataType} oldData - The data being replaced.
         * @param {DataType} newData - The data to adopt.
         */
        diffAction(oldData, newData) {
            this._data = newData;
            for (const [key, child] of this.nestedModels) {
                if (this.syncProvidedNested(key))
                    continue;
                const newVal = this.read(newData, key);
                if (child.data !== newVal)
                    this.drive([key], () => child.data = newVal);
            }
            const oldKeys = new Set(this.keysOf(oldData));
            const newKeys = new Set(this.keysOf(newData));
            for (const key of oldKeys) {
                // Deletions pass undefined by convention (nested-child onKeyChanged listeners
                // rely on it to clear their data). GradumObserver recovers the old value for
                // onDeleted from its own prevData tracking.
                if (!newKeys.has(key))
                    this.keyChanged([key], undefined, true);
                else {
                    const oldVal = this.read(oldData, key);
                    const newVal = this.read(newData, key);
                    if (!areEqual(oldVal, newVal))
                        this.keyChanged([key], newVal);
                }
            }
            for (const key of newKeys) {
                if (!oldKeys.has(key))
                    this.keyChanged([key], this.read(newData, key));
            }
        }
        /*
         *
         * Iteration
         *
         */
        /**
         * @description Iterate over `[key, value]` pairs.
         */
        *[(_enabledCallbacks_decorators = [auto({ defaultValue: true })], _bubbleChanges_decorators = [auto({ defaultValue: false })], Symbol.iterator)]() {
            for (const key of this.keys)
                yield [key, this.get(key)];
        }
        /**
         * @function entries
         * @description Return all `[key, value]` pairs in the model.
         * @returns {[KeyType, any][]} The pairs, in the order of {@link GradumModel.keys}.
         */
        entries() {
            return this.keys.map(key => [key, this.get(key)]);
        }
        /**
         * @function forEach
         * @description Execute a callback for each entry in the model.
         * @param {(value: any, key: KeyType, model: this) => void} callback - Called with the value, key, and model.
         * @param {any} [thisArg] - Value to use as `this` when calling the callback.
         */
        forEach(callback, thisArg) {
            for (const key of this.keys)
                callback.call(thisArg, this.get(key), key, this);
        }
        /*
         *
         * Utilities
         *
         */
        /**
         * @function initialize
         * @description Fire change notifications for all existing keys, marking the model as initialized.
         * No-op if already initialized or if data is empty.
         */
        initialize() {
            if (!this.data || this.isInitialized)
                return;
            this.isInitialized = true;
            for (const [key, child] of this.nestedModels) {
                if (this.syncProvidedNested(key))
                    continue;
                const newData = this.get(key);
                if (child.data !== newData)
                    this.drive([key], () => child.data = newData);
                else if (!child.isInitialized)
                    this.drive([key], () => child.initialize());
            }
            for (const key of this.keys)
                this.keyChanged([key]);
            for (const observer of this.changeObservers)
                observer.observer.initialize();
            this.refreshSubscriptions();
        }
        /**
         * @function clear
         * @description Reset the model, clearing nested models, observers, and signals.
         * @param {boolean} [clearData=true] - Whether to also clear the stored data.
         */
        clear(clearData = true) {
            if (clearData)
                this._data = undefined;
            this.nestedModels.forEach((nested, key) => {
                if (!this.providedNestedModels.has(key))
                    nested.clear(clearData);
            });
            if (clearData) {
                this.nestedLinks.forEach(unlink => unlink());
                this.nestedLinks.clear();
                this.nestedModels.clear();
                this.providedNestedModels.clear();
            }
            this.signals.clear();
            this.subscription?.stop();
            this.subscription = undefined;
            this.entrySubscriptions.forEach(stop => stop());
            this.entrySubscriptions.clear();
            if (clearData)
                this.nestedListeners.clear();
            if (clearData)
                this.changeObservers.forEach(e => this.changeObservers.delete(e));
            else
                this.changeObservers.forEach(e => e.observer.clear());
            this.isInitialized = false;
        }
        /**
         * @function toJSON
         * @description Convert the model's data into a JSON-serializable form.
         * Maps become plain objects. For non-object data types, the raw value is returned.
         * @returns {object | DataType} A plain copy of the data, safe to pass to `JSON.stringify`.
         */
        toJSON() {
            if (typeof this.data !== "object")
                return this.data;
            if (this.data instanceof Map)
                return Object.fromEntries(this.data);
            if (this.data && typeof this.data === "object") {
                const out = {};
                for (const k of this.keys)
                    out[k] = this.get(k);
                return out;
            }
            return {};
        }
        makeSignal(...keys) {
            return this.makeSignals(...keys)[0];
        }
        /**
         * @function makeSignals
         * @template Type - The type of the signals' values.
         * @description Return reactive {@link SignalBox} instances for multiple keys at the given path.
         * Pass {@link GradumModel.ALL} at any level of the path to expand all entries at that level.
         * @param {...KeyType[]} keys - Key path to the signal targets. Use `ALL` at any level to target all entries there.
         * @returns {SignalBox<Type>[]} One signal per key at that path, in the order the keys appear.
         */
        makeSignals(...keys) {
            if (keys.length === 0)
                keys = [GradumModel.ALL];
            const maker = (key, model) => {
                if (model.signals.has(key))
                    return model.signals.get(key);
                const sig = signal(() => model.get(key), (value) => model.set(value, key), this, key);
                model.signals.set(key, sig);
                return sig;
            };
            const pathKeys = keys.slice(0, -1);
            const signalKey = keys[keys.length - 1];
            const models = this.nestAll(...pathKeys);
            if (signalKey === GradumModel.ALL)
                return models.flatMap(model => model.keys.map(k => maker(k, model)));
            return models.map(model => maker(signalKey, model));
        }
        getSignal(...keys) {
            return this.getNested(...keys.slice(0, -1)).signals.get(keys[keys.length - 1]);
        }
        nestAll(...args) {
            const lastEntry = args[args.length - 1];
            const properties = lastEntry !== null && typeof lastEntry === "object" ? lastEntry : {};
            const keys = args.slice(0, lastEntry !== null && typeof lastEntry === "object" ? -1 : undefined);
            if (keys.length === 0)
                return [this];
            gradum(properties).applyDefaults({ bubbleChanges: this.bubbleChanges, enabledCallbacks: this.enabledCallbacks });
            return this.nestRecur(keys, properties);
        }
        nestRecur(keys, properties) {
            if (keys.length === 0)
                return [this];
            if (keys[0] === GradumModel.ALL) {
                this.nestedListeners.add({
                    listener: (selfKeys) => this.createNestedChild(this, selfKeys[0], properties).nestRecur(keys.slice(1), properties),
                    keys: keys.slice(1)
                });
                return this.keys.flatMap(key => this.createNestedChild(this, key, properties).nestRecur(keys.slice(1), properties));
            }
            else
                return this.createNestedChild(this, keys[0], properties).nestRecur(keys.slice(1), properties);
        }
        nest(...keysAndProperties) {
            return this.nestAll(...keysAndProperties)[0];
        }
        getNested(...keys) {
            if (keys.length === 0)
                return this;
            const nested = this.nestedModels.get(keys[0]);
            if (keys.length > 1 && nested instanceof GradumModel)
                return nested.getNested(...keys.slice(1));
            return nested;
        }
        /*
         *
         * Change observers
         *
         */
        /**
         * @function generateObserver
         * @description Create and attach a {@link GradumObserver} to this model.
         * If a key path is provided, the observer is attached to the nested model(s) at that path instead.
         * Pass {@link GradumModel.ALL} at any level of the path to process all entries at that level,
         * allowing a single observer to track multiple subtrees simultaneously.
         * @param {GradumObserverProperties<DataEntryType, ComponentType, KeyType>} [properties={}] - Observer options and lifecycle callbacks.
         * @param {...KeyType[]} keys - Optional key path to the nested model(s) to observe. Use `ALL` at
         * any level to process all entries there.
         * @returns {GradumObserver} The attached observer. Keep the reference to read its instances or destroy it later.
         */
        generateObserver(properties = {}, ...keys) {
            const initialize = (this.isInitialized && isUndefined(properties.initialize)) || properties.initialize === true;
            const observer = new (properties.customConstructor
                ?? this.observerConstructor
                ?? (GradumObserver))({
                ...properties,
                initialize: false,
                onDestroy: (self) => {
                    Array.from(this.changeObservers)
                        .filter(e => e.observer === self)
                        .forEach(e => this.changeObservers.delete(e));
                    properties.onDestroy?.(self);
                },
                onInitialize: (self) => {
                    this.initializeObserverOnPath(this.data, self, keys, []);
                    properties.onInitialize?.(self);
                }
            });
            this.changeObservers.add({ keys, observer });
            recordOwnedDisposable(observer);
            if (initialize)
                observer.initialize();
            return observer;
        }
        /**
         * @function generateDeepObserver
         * @description Like {@link generateObserver}, but fires for the registered depth **and all deeper levels**.
         * Whereas `generateObserver(..., GradumModel.ALL)` only notifies at depth-2, `generateDeepObserver(..., GradumModel.ALL)`
         * also notifies for depth-3, depth-4, etc. — passing the full key path to `onAdded`/`onUpdated`/`onDeleted`.
         * Use when you need to react to any nested change regardless of depth.
         * @param {GradumObserverProperties<DataEntryType, ComponentType, KeyType>} [properties={}] - Observer options and lifecycle callbacks.
         * @param {...KeyType[]} keys - Optional key path to the nested model(s) to observe.
         * @returns {GradumObserver} The attached observer. Keep the reference to read its instances or destroy it later.
         */
        generateDeepObserver(properties = {}, ...keys) {
            const initialize = (this.isInitialized && isUndefined(properties.initialize)) || properties.initialize === true;
            const observer = new (properties.customConstructor
                ?? this.observerConstructor
                ?? (GradumObserver))({
                ...properties,
                initialize: false,
                onDestroy: (self) => {
                    Array.from(this.changeObservers)
                        .filter(e => e.observer === self)
                        .forEach(e => this.changeObservers.delete(e));
                    properties.onDestroy?.(self);
                },
                onInitialize: (self) => {
                    this.initializeObserverOnPath(this.data, self, keys, [], true);
                    properties.onInitialize?.(self);
                }
            });
            this.changeObservers.add({ keys, observer, deep: true });
            recordOwnedDisposable(observer);
            if (initialize)
                observer.initialize();
            return observer;
        }
        /**
         * @protected
         * @function initializeObserverOnPath
         * @description Walk the data along an observer's key path and report every existing entry to it, so an
         * observer attached to already-populated data still sees what is there. Paths containing
         * {@link GradumModel.ALL} fan out across every entry at that level.
         * @param {any} data - The data to walk.
         * @param {GradumObserver} observer - The observer to notify.
         * @param {KeyType[]} keys - The remaining key path to walk.
         * @param {KeyType[]} prefixKeys - The path already walked, passed back to the observer.
         */
        initializeObserverOnPath(data, observer, keys, prefixKeys, deep = false) {
            if (keys.length === 0) {
                if (!this.isInitialized)
                    return;
                for (const key of this.keysOf(data)) {
                    const value = this.read(data, key);
                    observer.keyChanged([...prefixKeys, key], value);
                    if (deep && value !== null && typeof value === "object")
                        this.initializeObserverOnPath(value, observer, [], [...prefixKeys, key], deep);
                }
            }
            else if (keys[0] === GradumModel.ALL)
                for (const key of this.keysOf(data)) {
                    this.initializeObserverOnPath(this.read(data, key), observer, keys.slice(1), [...prefixKeys, key], deep);
                }
            else
                this.initializeObserverOnPath(this.read(data, keys[0]), observer, keys.slice(1), [...prefixKeys, keys[0]], deep);
        }
        /*
         *
         * Internal utilities
         *
         */
        /**
         * @protected
         * @function keyChanged
         * @description Called internally whenever an entry is added, updated, or deleted.
         * Emits signals, fires {@link onKeyChanged}, and notifies attached observers.
         * @param {KeyType[]} keys - The key path that changed.
         * @param {unknown} [value] - The new value. Defaults to the current value at the key.
         * @param {boolean} [deleted=false] - Whether the entry was removed.
         */
        keyChanged(keys, value = this.get(...keys), deleted = false) {
            const key = keys[0];
            if (key === undefined)
                return;
            this.signals.get(key)?.emit();
            markDirtyPath(this, keys);
            if (deleted && keys.length === 1)
                this.signals.delete(key);
            //An entry of data that doesn't report changes may have been put in or taken out. One taken out stays
            //subscribed until the next refresh, and its changes are ignored meanwhile, having no key any more.
            if (keys.length === 1 && !this.store.notifies)
                this.refreshEntrySubscriptions();
            if (!this.enabledCallbacks)
                return;
            if (!deleted && !this.nestedModels.has(key) && this.nestedListeners.size > 0)
                this.nestedListeners.forEach(({ listener }) => listener(keys, value));
            this.onKeyChanged.fire(value, ...keys);
            this.changeObservers.forEach(({ observer, keys: pattern, deep }) => this.matchObserverAndNotify(observer, keys, pattern, [], value, deleted, deep));
            this.parentRelays.forEach(relay => relay.keyChanged(keys, value, deleted));
        }
        /**
         * @private
         * @function notifyObservers
         * @description Tell the observers of this model, and of the models it is nested in, about a change made in a
         * nested model's data, without announcing it. An observer reaching into a nested model's data has to see its
         * changes whether or not this model bubbles them: they are changes to its own data.
         * @param {KeyType[]} keys - The key path that changed, from this model.
         * @param {unknown} value - The new value.
         * @param {boolean} deleted - Whether the entry was removed.
         */
        notifyObservers(keys, value, deleted) {
            if (!this.enabledCallbacks)
                return;
            this.changeObservers.forEach(({ observer, keys: pattern, deep }) => this.matchObserverAndNotify(observer, keys, pattern, [], value, deleted, deep));
            this.parentRelays.forEach(relay => relay.notifyObservers(keys, value, deleted));
        }
        /**
         * @private
         * @function drive
         * @template Type - What the work returns.
         * @description Change a nested model as part of a change this model announces itself.
         * @param {KeyType[]} path - The path this model announces. An undefined last key stands for any key.
         * @param {() => Type} work - The work changing the nested model.
         * @returns {Type} Whatever the work returned.
         */
        drive(path, work) {
            const previous = this.drivenPath;
            this.drivenPath = path;
            try {
                return work();
            }
            finally {
                this.drivenPath = previous;
            }
        }
        /**
         * @private
         * @function isDriving
         * @description Whether a path is part of the change this model is making through a nested model.
         * @param {KeyType[]} path - The path to test.
         * @param {KeyType[]} [driven] - The path being changed.
         * @returns {boolean} Whether the path is the one being changed, or lies below it.
         */
        isDriving(path, driven = this.drivenPath) {
            return !!driven && path.length >= driven.length
                && driven.every((key, i) => isUndefined(key) || path[i] === key);
        }
        matchObserverAndNotify(observer, incomingKeys, pattern, prefixKeys, value, deleted, deep = false) {
            if (!observer.isInitialized)
                return;
            if (pattern.length === 0) {
                if (incomingKeys.length === 0) {
                    if (!deleted && value !== null && typeof value === "object") {
                        for (const key of this.keysOf(value)) {
                            observer.keyChanged([...prefixKeys, key], this.read(value, key), deleted);
                        }
                    }
                    else if (deleted) {
                        for (const path of observer.getPathsAt(...prefixKeys)) {
                            observer.keyChanged([...prefixKeys, ...path], undefined, true);
                        }
                    }
                }
                else if (deep)
                    observer.keyChanged([...prefixKeys, ...incomingKeys], this.get(...prefixKeys, ...incomingKeys), deleted);
                else
                    observer.keyChanged([...prefixKeys, incomingKeys[0]], this.get(...prefixKeys, incomingKeys[0]), deleted && incomingKeys.length === 1);
                return;
            }
            if (incomingKeys.length === 0) {
                if (!deleted && value !== null && typeof value === "object") {
                    for (const key of this.keysOf(value))
                        this.matchObserverAndNotify(observer, [key], pattern, prefixKeys, this.read(value, key), deleted, deep);
                }
                return;
            }
            const [head, ...tail] = incomingKeys;
            const [patternHead, ...patternTail] = pattern;
            if (patternHead === GradumModel.ALL || patternHead === head)
                this.matchObserverAndNotify(observer, tail, patternTail, [...prefixKeys, head], value, deleted, deep);
        }
        static flattenSize(data, depth) {
            if (!data || depth <= 0)
                return 1;
            if (Array.isArray(data)) {
                let total = 0;
                for (const item of data)
                    total += this.flattenSize(item, depth - 1);
                return total;
            }
            if (typeof data === "object" && typeof data.length === "number" && typeof data.get === "function") {
                let total = 0;
                for (let i = 0; i < data.length; i++)
                    total += this.flattenSize(data.get(i), depth - 1);
                return total;
            }
            return 1;
        }
        /**
         * @function flattenKey
         * @description Serialize a key path into a single flat key.
         * - Fully numeric paths into array-backed data produce a numeric global leaf index.
         * - All other paths produce a `"k0|k1|k2|..."` string, with symbols encoded as `"@@description"`.
         * @param {...KeyType[]} keys - The key path to serialize.
         * @returns {FlatKeyType} The flat key: a number for a fully numeric path, otherwise a `"k0|k1"` string.
         */
        flattenKey(...keys) {
            const stringFLatKey = () => keys.map(k => typeof k === "symbol" ? `@@${k.description ?? ""}` : String(k)).join("|");
            if (keys.some(k => typeof k !== "number"))
                return stringFLatKey();
            let index = 0;
            let current = this.data;
            for (let i = 0; i < keys.length; i++) {
                if (!Array.isArray(current))
                    return stringFLatKey();
                const key = keys[i];
                for (let sibling = 0; sibling < key; sibling++) {
                    const siblingData = current[sibling];
                    index += GradumModel.flattenSize(siblingData, keys.length - i - 1);
                }
                current = current[key];
            }
            return index;
        }
        scopeKey(flatKey, depth) {
            if (typeof flatKey === "string") {
                return flatKey.split("|").map(k => {
                    if (k.startsWith("@@"))
                        return Symbol(k.slice(2));
                    const n = Number(k);
                    return isNaN(n) || k === "" ? k : n;
                });
            }
            if (depth == null)
                depth = 1;
            const keys = [];
            let remaining = flatKey;
            let current = this.data;
            for (let i = 0; i < depth; i++) {
                const isIndexable = Array.isArray(current)
                    || (typeof current === "object" && current !== null
                        && typeof current.length === "number" && typeof current.get === "function");
                if (!isIndexable)
                    break;
                const remainingDepth = depth - i - 1;
                const getItem = Array.isArray(current) ? (j) => current[j] : (j) => current.get(j);
                for (let j = 0; j < current.length; j++) {
                    const size = GradumModel.flattenSize(getItem(j), remainingDepth);
                    if (remaining < size) {
                        keys.push(j);
                        current = getItem(j);
                        break;
                    }
                    remaining -= size;
                }
            }
            return keys;
        }
        /*
         *
         * HANDLER
         *
         */
        /**
         * @function getHandler
         * @description Retrieves the attached MVC handler with the given key.
         * By default, unless manually defined in the handler, if the element's class name is MyElement
         * and the handler's class name is MyElementSomethingHandler, the key would be "something".
         * @param {string} key - The handler's key.
         * @returns {GradumHandler} The handler registered under that key, or `undefined` if there is none.
         */
        getHandler(key) {
            return this.handlers?.get(key);
        }
        /**
         * @function addHandler
         * @description Registers a GradumHandler for the given key.
         * @param {GradumHandler} handler - The handler instance to register.
         */
        addHandler(handler) {
            if (!handler.keyName)
                return;
            this.handlers?.set(handler.keyName, handler);
        }
        /**
         * @function setDataWithoutInitializing
         * @description Point the model at new data without running {@link GradumModel.initialize} on it, so
         * observers and signals are not re-created. Use it when the caller will initialize at a moment of its
         * own choosing; prefer assigning `data` otherwise.
         * @param {DataType} data - The data to adopt.
         */
        setDataWithoutInitializing(data) {
            this.clear(false);
            this._data = data;
            this.resolvedStore = undefined;
        }
        /**
         * @function fireCallback
         * @description Fire a named callback through {@link GradumModel.fireCallbackHook}. Does nothing if no
         * hook has been assigned.
         * @param {string} key - The name of the callback to fire.
         * @param {...any[]} values - Arguments forwarded to the hook.
         */
        fireCallback(key, ...values) {
            this.fireCallbackHook?.(key, ...values);
        }
        createNestedChild(model, key, properties) {
            if (model.nestedModels.has(key))
                return model.nestedModels.get(key);
            const child = this.modelConstructor.create({
                ...properties, data: model.get(key), initialize: this.isInitialized, [nestedIn]: { model, key }
            });
            model.nestedModels.set(key, child);
            model.linkNested(key, child);
            return child;
        }
        ;
        /**
         * @function setNested
         * @description Use a model you already have as the nested model at a key path, instead of one this model
         * creates. Reading the path (`nest(...)`, `getNested(...)`, a `@nestedModelSignal` field) then gives back
         * that same instance, so everything holding it (other models, elements, views) shares its signals and
         * hears its changes in real time.
         *
         * By default the provided model's data is also stored in this model's data at that key, and kept there
         * when the provided model's data is replaced. Pass `{isolated: true}` to leave this model's data alone,
         * e.g. when the data is a Y.js type that already lives elsewhere in the document (a Y.js type can only
         * have one parent). Either way, `get(...)` at that path reads through the provided model.
         *
         * This model never clears a provided model; removing the key or clearing this model only unlinks it.
         * Pass `undefined` to unlink the model at that key.
         * @param {GradumModel | undefined} model - The model to nest, or `undefined` to remove the current one.
         * @param {...[...KeyType[], GradumNestedModelOptions?]} keysAndOptions - The key path, optionally followed by
         * `{isolated}`.
         * @returns {this} This model, for chaining.
         *
         * @example
         * ```ts
         * const note = NoteModel.create({data: {title: "Groceries"}, initialize: true});
         * const editor = NoteEditorModel.create({data: {draft: ""}, initialize: true});
         * editor.setNested(note, "note");
         * editor.nest("note") === note;              // true
         * editor.set("Shopping", "note", "title");   // every element using `note` updates
         * ```
         */
        setNested(model, ...keysAndOptions) {
            const last = keysAndOptions[keysAndOptions.length - 1];
            const options = last && typeof last === "object" ? keysAndOptions.pop() : {};
            const keys = keysAndOptions;
            if (keys.length === 0)
                return this;
            const parent = keys.length > 1 ? this.nest(...keys.slice(0, -1)) : this;
            parent.provideNested(keys[keys.length - 1], model, !!options.isolated);
            return this;
        }
        /**
         * @function removeNested
         * @description Unlink the nested model at a key, whether this model created it or it was provided. A provided
         * model is left as it is; this model's data at that key is not changed. Reading the key again with
         * `nest(...)` creates a new nested model over that data.
         * @param {DataKeyType} key - The key of the nested model.
         * @returns {this} This model, for chaining.
         */
        removeNested(key) {
            this.nestedLinks.get(key)?.();
            this.nestedLinks.delete(key);
            this.nestedModels.delete(key);
            this.providedNestedModels.delete(key);
            return this;
        }
        /**
         * @protected
         * @function provideNested
         * @description Install a provided model as the nested model at one key of this model.
         * @param {DataKeyType} key - The key.
         * @param {GradumModel | undefined} model - The model, or `undefined` to remove the current one.
         * @param {boolean} isolated - Whether to leave this model's data untouched.
         */
        provideNested(key, model, isolated) {
            const current = this.providedNestedModels.get(key);
            if (this.nestedModels.get(key) === model && current?.isolated === isolated)
                return;
            this.removeNested(key);
            if (model) {
                this.nestedModels.set(key, model);
                this.providedNestedModels.set(key, { isolated });
                this.linkNested(key, model);
                this.syncProvidedNested(key);
            }
            this.keyChanged([key]);
        }
        /**
         * @private
         * @function syncProvidedNested
         * @description If the nested model at a key was provided and isn't isolated, make sure this model's data
         * at that key is the provided model's data.
         * @param {DataKeyType} key - The key.
         * @returns {boolean} Whether the key holds a provided model (which this model must not re-point).
         */
        syncProvidedNested(key) {
            const provided = this.providedNestedModels.get(key);
            if (!provided)
                return false;
            if (provided.isolated || !this.data || typeof this.data !== "object")
                return true;
            const data = this.nestedModels.get(key).data;
            const store = this.storeFor(this.data);
            if (store.get(this.data, key) !== data)
                store.set(this.data, data, key, this);
            return true;
        }
        /**
         * @private
         * @function linkNested
         * @description Connect a nested model to this one, and record how to disconnect it.
         *
         * A model this one created follows this model's data at the key. A provided model works the other way
         * around: it owns its data, and this model follows it, so replacing that data from anywhere is reflected
         * here. Changes inside either kind are relayed up, under this model's key, when {@link GradumModel.bubbleChanges}
         * is on.
         * @param {DataKeyType} key - The key.
         * @param {GradumModel} child - The nested model.
         */
        linkNested(key, child) {
            const unlinks = [];
            if (this.providedNestedModels.has(key)) {
                const followChild = () => {
                    this.syncProvidedNested(key);
                    if (!this.isDriving([key]))
                        this.keyChanged([key]);
                };
                child.onDataChanged.add(followChild);
                unlinks.push(() => child.onDataChanged.remove(followChild));
            }
            else {
                const followParent = (value, changedKey, ...deeperKeys) => {
                    //A change deeper down comes with the value that changed, not with this child's data.
                    if (changedKey !== key || deeperKeys.length > 0)
                        return;
                    if (child.data !== value)
                        this.drive([key], () => child.data = value);
                };
                this.onKeyChanged.add(followParent);
                unlinks.push(() => this.onKeyChanged.remove(followParent));
            }
            const relay = {
                keyChanged: (keys, value, deleted) => {
                    const path = [key, ...keys];
                    if (!this.enabledCallbacks || this.isDriving(path))
                        return;
                    if (this.bubbleChanges)
                        this.keyChanged(path, value, deleted);
                    else
                        this.notifyObservers(path, value, deleted);
                },
                notifyObservers: (keys, value, deleted) => {
                    const path = [key, ...keys];
                    if (!this.isDriving(path))
                        this.notifyObservers(path, value, deleted);
                },
                shiftIndices: (basePath, fromIndex, offset) => {
                    const path = [key, ...basePath];
                    //Observers keyed by position move with the entries, whether or not changes bubble. Skipped when
                    //this model is inserting into or removing from that list itself: it moves them itself.
                    if (!this.isDriving(path, this.drivenPath?.slice(0, -1)))
                        this.shiftIndices(path, fromIndex, offset);
                }
            };
            child.parentRelays.add(relay);
            unlinks.push(() => child.parentRelays.delete(relay));
            //Its data is inside this model's, so changes to it can reach it through this model's subscription.
            if (!this.providedNestedModels.get(key)?.isolated) {
                child.dataParents.set(this, key);
                unlinks.push(() => {
                    child.dataParents.delete(this);
                    child.refreshSubscriptions();
                });
            }
            this.nestedLinks.set(key, () => unlinks.forEach(unlink => unlink()));
            child.refreshSubscriptions();
        }
    };
})();
addRegistryCategory(GradumModel);
define(GradumModel);

/**
 * @class GradumEmitter
 * @group MVC
 * @category Emitter
 *
 * @template {GradumModel} ModelType - The element's MVC model type.
 * @template {KeyType} DataKeyType - The key type of the MVC's model.
 * @description The base MVC emitter class. Its role is basically an event bus. It allows the different parts of the
 * MVC structure to fire events or listen to some, with various methods.
 */
class GradumEmitter {
    /**
     * @description Map containing all custom callbacks.
     * @protected
     */
    callbacks = new Map();
    /**
     * @description Map containing all data callbacks.
     * @protected
     */
    dataCallbacks = new Map();
    /**
     * @description The attached MVC model.
     */
    model;
    /**
     * @description What each piece subscribed while the emitter was attributing to it, so
     * {@link GradumEmitter.removeFor} can take exactly those back. Weak, so a piece that is simply
     * dropped takes its entry with it.
     * @protected
     */
    owned = new WeakMap();
    /**
     * @description Whoever is being attributed to right now, if anyone.
     * @protected
     */
    owner;
    /**
     * @constructor
     * @description Create an emitter, optionally bound to a model so key-path events can be fired against it.
     * @param {ModelType} [model] - The model whose key changes this emitter relays.
     */
    constructor(model) {
        if (model)
            this.model = model;
    }
    /**
     * @function add
     * @description Register a callback for the given event name.
     * @param {string} event - The event name.
     * @param {(...args: any[]) => void} callback - The callback to invoke when the event fires.
     */
    add(event, callback) {
        if (!this.callbacks.has(event))
            this.callbacks.set(event, new Delegate());
        this.callbacks.get(event)?.add(callback);
        if (this.owner)
            this.record(this.owner).events.push([event, callback]);
    }
    /**
     * @function remove
     * @description Remove a specific callback from the given event, or all callbacks if omitted.
     * @param {string} event - The event name.
     * @param {(...args: any[]) => void} [callback] - The callback to remove. If omitted,
     * all callbacks for the event are removed.
     */
    remove(event, callback) {
        if (!callback)
            this.callbacks.delete(event);
        else
            this.callbacks.get(event)?.remove(callback);
    }
    /**
     * @function fire
     * @description Trigger all callbacks registered for the given event name.
     * @param {string} event - The event name.
     * @param {...any[]} args - Arguments passed to each callback.
     * @returns {any} What the callbacks returned — the last one to return anything wins — or `undefined`
     * when none did. Lets a caller learn the outcome of what it fired, rather than only that it fired.
     */
    fire(event, ...args) {
        return this.callbacks.get(event)?.fire(...args);
    }
    /**
     * @function addKey
     * @description Register a callback fired when the entry at the given key path changes in the model.
     * The callback receives the new value as its first argument, followed by the key path as spread arguments.
     * @param {(value: any, ...keys: DataKeyType[]) => void} callback - The callback to register.
     * @param {...DataKeyType[]} keys - Ordered path from outermost to innermost key.
     */
    addKey(callback, ...keys) {
        const flatKey = this.resolveFlatKey(keys);
        if (!this.dataCallbacks.has(flatKey))
            this.dataCallbacks.set(flatKey, new Delegate());
        this.dataCallbacks.get(flatKey)?.add(callback);
        if (this.owner)
            this.record(this.owner).keys.push([flatKey, callback]);
    }
    /**
     * @function removeKey
     * @description Remove a specific callback for the given key path, or all callbacks if omitted.
     * @param {(value: any, ...keys: DataKeyType[]) => void} [callback] - The callback to remove. If omitted,
     * all callbacks for this path are removed.
     * @param {...DataKeyType[]} keys - Ordered path from outermost to innermost key.
     */
    removeKey(callback, ...keys) {
        const flatKey = this.resolveFlatKey(keys);
        if (!callback)
            this.dataCallbacks.delete(flatKey);
        else
            this.dataCallbacks.get(flatKey)?.remove(callback);
    }
    /**
     * @function fireKey
     * @description Trigger all callbacks registered for the given key path.
     * Called automatically when the model fires a change notification at this path.
     * @param {any} value - The new value at the key path.
     * @param {...DataKeyType[]} keys - Ordered path from outermost to innermost key.
     */
    fireKey(value, ...keys) {
        const flatKey = this.resolveFlatKey(keys);
        this.dataCallbacks.get(flatKey)?.fire(value, ...keys);
    }
    /**
     * @function attributeTo
     * @description Run some work and remember that whatever it subscribes belongs to `owner`, so
     * {@link GradumEmitter.removeFor} can take it back later. What the MVC wiring runs a piece's setup
     * inside, so an operator writing `this.emitter.add(...)` in `setupChangedCallbacks` is on the record
     * without having to say whose it is.
     *
     * Nests safely: the previous owner is restored afterwards, whether the work returns or throws.
     * @template Type - What the work returns.
     * @param {object} owner - The piece to attribute to.
     * @param {() => Type} work - The work to run.
     * @returns {Type} Whatever the work returned.
     */
    attributeTo(owner, work) {
        const previous = this.owner;
        this.owner = owner;
        try {
            return work();
        }
        finally {
            this.owner = previous;
        }
    }
    /**
     * @function removeFor
     * @description Take back everything a piece subscribed through
     * {@link GradumEmitter.attributeTo}. What a piece being detached calls, so it stops hearing about
     * things — unbinding its listeners is not enough on its own, since this is the other way a piece
     * listens, and a detached piece is one whose model and view are about to be taken away.
     * @param {object} owner - The piece to forget.
     */
    removeFor(owner) {
        const record = this.owned.get(owner);
        if (!record)
            return;
        this.owned.delete(owner);
        for (const [event, callback] of record.events)
            this.callbacks.get(event)?.remove(callback);
        for (const [flatKey, callback] of record.keys)
            this.dataCallbacks.get(flatKey)?.remove(callback);
    }
    /**
     * @description The record kept for a piece, started if it has none yet.
     * @param {object} owner - The piece to look up.
     * @returns {object} Its record.
     * @protected
     */
    record(owner) {
        let entry = this.owned.get(owner);
        if (!entry) {
            entry = { events: [], keys: [] };
            this.owned.set(owner, entry);
        }
        return entry;
    }
    /**
     * @protected
     * @function resolveFlatKey
     * @description Convert a key path to a stable flat string key for internal storage lookup. Joins with `"|"`.
     * @param {DataKeyType[]} keys - The key path to flatten.
     * @returns {FlatKeyType} The flat key, suitable for use as a map key.
     */
    resolveFlatKey(keys) {
        return keys.map(k => typeof k === "symbol" ? `@@${k.description ?? ""}` : String(k)).join("|");
    }
}
addRegistryCategory(GradumEmitter);
define(GradumEmitter);

/**
 * @internal
 * @description Key under which a raw DOM node stores the {@link GradumProxiedElement} wrapping it, so MVC
 * pieces are constructed against the public wrapper rather than the underlying node.
 */
const proxyWrapperSymbol = Symbol("__proxyWrapper__");
/**
 * @internal
 * @class MvcFunctionsUtils
 * @description Shared helpers and per-element state behind the MVC functions on {@link GradumSelector}.
 */
class MvcFunctionsUtils {
    dataMap = new WeakMap;
    peek(element) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (element instanceof GradumModel)
            element = element.attachedElements[0];
        return element ? this.dataMap.get(element) : undefined;
    }
    data(element) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (element instanceof GradumModel)
            element = element.attachedElements[0];
        if (!element)
            return;
        let entry = this.dataMap.get(element);
        if (!entry) {
            entry = {
                emitter: new GradumEmitter(),
                operators: new Map(), constrainers: new Map(), interactors: new Map(), tools: new Map(),
                emitterCallback: (key, ...values) => entry.emitter?.fire(key, ...values),
                emitterKeyCallback: (value, ...keys) => entry.emitter?.fireKey(value, ...keys)
            };
            this.dataMap.set(element, entry);
        }
        return entry;
    }
    attachModel(element, model, attach = true) {
        if (!element || !model)
            return;
        model.trackAttachment(element, attach);
    }
    updateModel(element, model, attach = true) {
        if (!element || !model)
            return;
        const mvc = this.peek(element);
        if (!mvc)
            return;
        if (attach) {
            if (!model.onKeyChanged.has(mvc.emitterKeyCallback))
                model.onKeyChanged.add(mvc.emitterKeyCallback);
            model.fireCallbackHook = mvc.emitterCallback;
        }
        else {
            model.onKeyChanged.remove(mvc.emitterKeyCallback);
            //The hook holds one element's callback at a time. Detaching another element sharing the model must
            //not cut off the one it points to; detaching the one it points to hands it to a remaining element.
            if (model.fireCallbackHook === mvc.emitterCallback) {
                const remaining = model.attachedElements.find(other => other !== element);
                model.fireCallbackHook = remaining ? this.peek(remaining)?.emitterCallback : undefined;
            }
        }
    }
    updateView(element, view, attach = true) {
        if (!view || !element)
            return;
        const mvc = this.peek(element);
        if (!mvc)
            return;
        view.emitter = attach ? mvc.emitter : undefined;
        view.model = attach ? mvc.model : undefined;
    }
    updateEmitter(element, emitter, attach = true) {
        if (!emitter || !element)
            return;
        const mvc = this.peek(element);
        if (!mvc)
            return;
        emitter.model = attach ? mvc.model : undefined;
    }
    updateOperator(element, operator, attach = true) {
        if (!operator || !element)
            return;
        const mvc = this.peek(element);
        if (!mvc)
            return;
        operator.emitter = attach ? mvc.emitter : undefined;
        operator.model = attach ? mvc.model : undefined;
        operator.view = attach ? mvc.view : undefined;
    }
    updateHandler(element, handler, attach = true) {
        if (!element || !handler)
            return;
        const mvc = this.peek(element);
        if (!mvc)
            return;
        handler.model = attach ? mvc.model : undefined;
    }
    updateInteractor(element, interactor, attach = true) {
        if (!element || !interactor)
            return;
        const mvc = this.peek(element);
        if (!mvc)
            return;
        interactor.model = attach ? mvc.model : undefined;
        interactor.view = attach ? mvc.view : undefined;
        interactor.emitter = attach ? mvc.emitter : undefined;
    }
    updateTool(element, tool, attach = true) {
        if (!element || !tool)
            return;
        const mvc = this.peek(element);
        if (!mvc)
            return;
        tool.model = attach ? mvc.model : undefined;
        tool.view = attach ? mvc.view : undefined;
        tool.emitter = attach ? mvc.emitter : undefined;
    }
    updateConstrainer(element, constrainer, attach = true) {
        if (!element || !constrainer)
            return;
        const mvc = this.peek(element);
        if (!mvc)
            return;
        constrainer.model = attach ? mvc.model : undefined;
        constrainer.view = attach ? mvc.view : undefined;
        constrainer.emitter = attach ? mvc.emitter : undefined;
    }
    linkPieces(element) {
        if (!element)
            return;
        const mvc = this.peek(element);
        if (!mvc)
            return;
        this.updateModel(element, mvc.model);
        this.updateEmitter(element, mvc.emitter);
        this.updateView(element, mvc.view);
        mvc.operators.forEach(operator => this.updateOperator(element, operator));
        mvc.model?.handlers.forEach(handler => this.updateHandler(element, handler));
        mvc.interactors.forEach(interactor => this.updateInteractor(element, interactor));
        mvc.tools.forEach(tool => this.updateTool(element, tool));
        mvc.constrainers.forEach(constrainer => this.updateConstrainer(element, constrainer));
    }
    /**
     * @function unbindPieces
     * @description Tear down whatever on an initialized element is bound to its current view and model, ahead of
     * either one being replaced or removed: the view (or `view`, when given) and every operator and interactor are
     * detached — their DOM, listeners, emitter subscriptions, effects and observers — and the effects of the element,
     * its tools and its constrainers are disposed. {@link bindPieces} builds them again.
     * @param {object} element - The element.
     * @param {GradumView} [view] - The view to detach, when it is not (or no longer) the one on record.
     */
    unbindPieces(element, view = this.peek(element)?.view) {
        const mvc = this.peek(element);
        if (!mvc)
            return;
        view?.detach?.();
        mvc.operators.forEach(operator => operator.detach());
        mvc.interactors.forEach(interactor => interactor.detach());
        [element, ...mvc.tools.values(), ...mvc.constrainers.values()].forEach(piece => disposeEffect(piece));
    }
    /**
     * @protected
     * @description The pieces given to a plural setter, as a list of classes and instances, without building any:
     * each is built as it is added, so one that is not added is never built.
     * @param {MvcManyInstancesOrConstructors<Type>} data - One piece, or several.
     * @returns {(Type | (new (...args: any[]) => Type))[]} The pieces, falsy entries left out.
     */
    pieceList(data) {
        if (!data)
            return [];
        return (Array.isArray(data) ? data : [data]).filter(Boolean);
    }
    /**
     * @function bindPieces
     * @description Build again what {@link unbindPieces} tore down, against the element's current view and model:
     * the UI phases run across the view, operators and interactors one phase at a time (as when the element
     * initializes), then each of them initializes, and the effects of the element, its tools and its
     * constrainers start again so they read the new pieces.
     * @param {object} element - The element.
     */
    bindPieces(element) {
        const mvc = this.peek(element);
        if (!mvc)
            return;
        this.linkPieces(element);
        const uiPieces = [mvc.view, ...mvc.operators.values(), ...mvc.interactors.values()];
        uiPieces.forEach(piece => piece?.initializeUIElements?.());
        uiPieces.forEach(piece => piece?.initializeUILayout?.());
        uiPieces.forEach(piece => piece?.initialize?.());
        [element, ...mvc.tools.values(), ...mvc.constrainers.values()].forEach(piece => initializeEffects(piece));
    }
    removeInstance(element, kind, keyOrInstance) {
        if (!element)
            return;
        const map = kind === "handler" ? this.peek(element)?.model?.handlers : this.peek(element)?.[kind + "s"];
        if (!map)
            return;
        const key = typeof keyOrInstance === "string" ? keyOrInstance
            : Array.from(map.entries()).find(([, v]) => v === keyOrInstance)?.[0];
        if (!key)
            return;
        const instance = map.get(key);
        //Unlinking the model, view and emitter is not enough on its own: the piece's listeners would go on
        //firing, now against the references just taken away from it. It is let go of first, then unlinked.
        instance?.detach?.();
        const methodName = "update" + kind.charAt(0).toUpperCase() + kind.slice(1);
        this[methodName]?.(element, instance, false);
        map.delete(key);
    }
    generateInstance(data, element) {
        if (!data)
            return undefined;
        // If element is a raw DOM node backing a GradumProxiedElement, pass the wrapper instead so
        // that view/operator/etc. constructors receive the public class instance (e.g. FlowEntry)
        // rather than the internal <g> element.
        const effectiveElement = element?.[proxyWrapperSymbol] ?? element;
        if (typeof data === "function")
            return new data(effectiveElement ? { element: effectiveElement } : undefined);
        return data;
    }
    /**
     * @protected
     * @function extractClassEssenceName
     * @description Derive the key of an MVC piece from its class name: the name without its role suffix
     * ("Operator", "Tool"...), and without the name of the element's class (or of one of its ancestors) when it
     * starts with it — `MyElementSnapOperator` on `MyElement` gives `snap`. When nothing would be left between the
     * two, as with `StickyLineConstrainer` on `StickyLine`, the element's name is kept: `stickyLine`. Warns if the
     * class has no name to derive a key from.
     * @param {object} element - The element the piece is attached to.
     * @param {new (...args: any[]) => any} constructor - The class of the piece.
     * @param {string} type - The role suffix to strip (e.g., "Operator", "Handler", "Tool", "Constrainer").
     * @returns {string} The key, in camelCase.
     */
    extractClassEssenceName(element, constructor, type) {
        const camel = (name) => name.charAt(0).toLowerCase() + name.slice(1);
        const stripSuffix = (name) => name.endsWith(type) ? name.slice(0, -type.length) : name;
        //A leading underscore is added by some compilers to decorated classes, and is no part of the name.
        const className = constructor.name.replace(/^_+/, "");
        const target = element[proxyWrapperSymbol] ?? element;
        for (let prototype = Object.getPrototypeOf(target); prototype && prototype.constructor !== Object; prototype = Object.getPrototypeOf(prototype)) {
            const name = prototype.constructor.name.replaceAll("_", "");
            if (!name || !className.startsWith(name))
                continue;
            //Only a prefix that leaves something behind names the piece; otherwise an ancestor's might.
            const essence = stripSuffix(className.slice(name.length));
            if (essence)
                return camel(essence);
        }
        const key = camel(stripSuffix(className));
        if (!key)
            console.warn(`Gradum: a ${type.toLowerCase()} on ${target?.constructor?.name} has no class name `
                + `to derive its key from. Give it a keyName.`);
        return key;
    }
}

/**
 * @internal
 * @description The names of the MVC roles an element can hold, in the order they are attached. Used to
 * split MVC entries out of a properties object and to drive the generic add/get/remove paths.
 */
const MvcFields = ["metadata", "model", "view", "emitter", "operators", "handlers", "interactors", "tools", "constrainers"];
const utils$8 = new MvcFunctionsUtils();
//The pieces initialized as they were added to a plain element, which the element's initialization pass skips.
const initializedPieces = new WeakSet();
//The elements whose pieces are being applied by `setProperties`, which initializes them itself once it is done.
const pendingPasses = new WeakSet();
/**
 * @internal
 * @function withPendingPass
 * @description Run a callback that adds pieces to an element whose initialization pass comes right after: the
 * pieces wait for that pass instead of initializing as they are added.
 * @param {object} element - The element.
 * @param {() => void} callback - What adds the pieces.
 */
function withPendingPass(element, callback) {
    if (!element || pendingPasses.has(element))
        return callback();
    pendingPasses.add(element);
    try {
        callback();
    }
    finally {
        pendingPasses.delete(element);
    }
}
/**
 * @description Whether an element initializes its pieces itself: a Gradum element whose own `initialize()` is still
 * to come, or one being set up by `setProperties`. A plain element has no such pass, so its pieces are
 * initialized as they are added.
 */
function hasPassComing(element) {
    const host = element?.[proxyWrapperSymbol] ?? element;
    return pendingPasses.has(element) || typeof host?.initialize === "function";
}
/**
 * @internal
 * @function setupMvcFunctions
 * @description Install the MVC functions (`model`, `view`, `emitter`, and the add/get/remove methods for each
 * role) onto the {@link GradumSelector} prototype. Called once by
 * {@link gradumify}; the matching `exclude` option skips it.
 */
function setupMvcFunctions() {
    Object.defineProperty(GradumSelector.prototype, "mvc", {
        get() {
            const data = utils$8.peek(this.element);
            if (!data)
                return {};
            return {
                model: data.model,
                view: data.view,
                operators: Array.from(data.operators?.values() ?? []),
                handlers: Array.from(data.model?.handlers?.values() ?? []),
                interactors: Array.from(data.interactors?.values() ?? []),
                tools: Array.from(data.tools?.values() ?? []),
                constrainers: Array.from(data.constrainers?.values() ?? []),
            };
        }, configurable: true, enumerable: true,
    });
    // -------------------------------------------------------------------------
    // Singular pieces
    // -------------------------------------------------------------------------
    Object.defineProperty(GradumSelector.prototype, "model", {
        get() {
            return utils$8.peek(this.element)?.model;
        },
        set(value) {
            if (!this.element)
                return;
            const mvc = utils$8.data(this.element);
            const previous = mvc.model;
            const next = !value ? undefined
                : typeof value === "function" ? value.create() : value;
            if (previous === next)
                return;
            //Once initialized, the view and operators hold effects and observers bound to the previous model.
            //They are torn down first and, if there is a new model, built again against it.
            const live = !!mvc.initialized;
            if (live && !mvc.unbound)
                utils$8.unbindPieces(this.element);
            if (previous) {
                utils$8.updateModel(this.element, previous, false);
                utils$8.attachModel(this.element, previous, false);
            }
            mvc.model = next;
            if (next)
                utils$8.attachModel(this.element, next);
            utils$8.linkPieces(this.element);
            if (live && next) {
                next.initialize();
                utils$8.bindPieces(this.element);
            }
            //Left without a model, the element stays torn down until one is attached.
            if (live)
                mvc.unbound = !next;
        },
        configurable: true, enumerable: true,
    });
    Object.defineProperty(GradumSelector.prototype, "view", {
        get() {
            return utils$8.peek(this.element)?.view;
        },
        set(value) {
            if (!this.element)
                return;
            const mvc = utils$8.data(this.element);
            const previous = mvc.view;
            const next = value ? utils$8.generateInstance(value, this.element) : undefined;
            if (previous === next)
                return;
            //Operators and interactors may have put their UI inside the previous view's elements, or read them in
            //effects, so they are rebuilt along with the new view.
            const live = !!mvc.initialized;
            if (live && !mvc.unbound)
                utils$8.unbindPieces(this.element, previous);
            if (previous)
                utils$8.updateView(this.element, previous, false);
            mvc.view = next;
            utils$8.linkPieces(this.element);
            //An element whose model was detached stays torn down; attaching a model builds everything.
            if (live && !mvc.unbound)
                utils$8.bindPieces(this.element);
        },
        configurable: true, enumerable: true,
    });
    Object.defineProperty(GradumSelector.prototype, "emitter", {
        get() {
            return utils$8.peek(this.element)?.emitter;
        },
        set(value) {
            if (!this.element)
                return;
            utils$8.data(this.element).emitter = utils$8.generateInstance(value);
            utils$8.linkPieces(this.element);
        },
        configurable: true, enumerable: true,
    });
    // -------------------------------------------------------------------------
    // Data
    // -------------------------------------------------------------------------
    Object.defineProperty(GradumSelector.prototype, "data", {
        get() {
            return utils$8.peek(this.element)?.model?.data;
        },
        set(value) {
            if (!this.element)
                return;
            const mvc = utils$8.data(this.element);
            if (!mvc.model)
                return;
            mvc.model.data = value;
        },
        configurable: true, enumerable: true,
    });
    Object.defineProperty(GradumSelector.prototype, "metadata", {
        get() {
            if (!this.element)
                return undefined;
            const mvc = utils$8.data(this.element);
            if (!mvc)
                return undefined;
            //Created on first read, so metadata is usable on any element — with or without a model.
            mvc.metadata ??= GradumModel.create({ initialize: true });
            return mvc.metadata;
        },
        set(value) {
            if (!this.element)
                return;
            const mvc = utils$8.data(this.element);
            if (!mvc)
                return;
            if (value instanceof GradumModel)
                mvc.metadata = value;
            else
                mvc.metadata = GradumModel.create({ data: value ?? {}, initialize: true });
        },
        configurable: true, enumerable: true,
    });
    Object.defineProperty(GradumSelector.prototype, "dataId", {
        get() {
            return utils$8.peek(this.element)?.model?.id;
        },
        set(value) {
            if (!this.element)
                return;
            const mvc = utils$8.data(this.element);
            if (!mvc.model)
                return;
            mvc.model.id = value;
        },
        configurable: true, enumerable: true,
    });
    Object.defineProperty(GradumSelector.prototype, "dataIndex", {
        get() {
            return Number.parseInt(this.dataId);
        },
        set(value) {
            this.dataId = value;
        },
        configurable: true, enumerable: true,
    });
    Object.defineProperty(GradumSelector.prototype, "dataSize", {
        get() {
            return utils$8.peek(this.element)?.model?.dataSize;
        },
        configurable: true, enumerable: true,
    });
    // -------------------------------------------------------------------------
    // Collections
    // -------------------------------------------------------------------------
    Object.defineProperty(GradumSelector.prototype, "operators", {
        get() {
            return Array.from(utils$8.peek(this.element)?.operators.values() ?? []);
        },
        set(value) {
            if (!this.element)
                return;
            utils$8.pieceList(value).forEach(piece => this.addOperator(piece));
            utils$8.linkPieces(this.element);
        },
        configurable: true, enumerable: true,
    });
    Object.defineProperty(GradumSelector.prototype, "handlers", {
        get() {
            return Array.from(utils$8.peek(this.element)?.model?.handlers.values() ?? []);
        },
        set(value) {
            if (!this.element)
                return;
            utils$8.pieceList(value).forEach(piece => this.addHandler(piece));
        },
        configurable: true, enumerable: true,
    });
    Object.defineProperty(GradumSelector.prototype, "interactors", {
        get() {
            return Array.from(utils$8.peek(this.element)?.interactors.values() ?? []);
        },
        set(value) {
            if (!this.element)
                return;
            utils$8.pieceList(value).forEach(piece => this.addInteractor(piece));
            utils$8.linkPieces(this.element);
        },
        configurable: true, enumerable: true,
    });
    Object.defineProperty(GradumSelector.prototype, "tools", {
        get() {
            return Array.from(utils$8.peek(this.element)?.tools.values() ?? []);
        },
        set(value) {
            if (!this.element)
                return;
            utils$8.pieceList(value).forEach(piece => this.addTool(piece));
            utils$8.linkPieces(this.element);
        },
        configurable: true, enumerable: true,
    });
    Object.defineProperty(GradumSelector.prototype, "constrainers", {
        get() {
            return Array.from(utils$8.peek(this.element)?.constrainers.values() ?? []);
        },
        set(value) {
            if (!this.element)
                return;
            utils$8.pieceList(value).forEach(piece => this.addConstrainer(piece));
            utils$8.linkPieces(this.element);
        },
        configurable: true, enumerable: true,
    });
    // -------------------------------------------------------------------------
    // Main methods
    // -------------------------------------------------------------------------
    GradumSelector.prototype.setMvc = function (properties) {
        const mvc = utils$8.data(this.element);
        for (const [key, value] of Object.entries(gradum(properties).extract(MvcFields))) {
            try {
                this[key] = value;
            }
            catch { }
        }
        if (!mvc.emitter)
            mvc.emitter = new GradumEmitter();
        if (properties.data && mvc.model)
            mvc.model.setDataWithoutInitializing(properties.data);
        if (properties.initialize === undefined || properties.initialize)
            this.initializeMvc();
        return this;
    };
    GradumSelector.prototype.initializeMvc = function () {
        if (!this.element)
            return this;
        //Created if missing: an element without any piece yet still has to be known as initialized, or the
        //pieces added to it later would never initialize themselves.
        const mvc = utils$8.data(this.element);
        if (!mvc)
            return this;
        //Each UI phase runs across the view and every operator before the next starts, so an operator's
        //layout can use the elements the view (or another operator) created.
        //Pieces already initialized — added to a plain element, which initializes them on the spot — are skipped.
        const pending = (piece) => piece && !initializedPieces.has(piece);
        const uiPieces = [mvc.view, ...mvc.operators.values(), ...mvc.interactors.values(),
            ...mvc.tools.values(), ...mvc.constrainers.values()].filter(pending);
        uiPieces.forEach(piece => piece.initializeUIElements?.());
        uiPieces.forEach(piece => piece.initializeUILayout?.());
        uiPieces.forEach(piece => piece.initialize());
        //Before the model's own initialize, so that anything it does can rely on its handlers being live.
        mvc.model?.handlers.forEach(handler => {
            if (pending(handler))
                handler.initialize?.();
        });
        mvc.model?.initialize();
        mvc.initialized = true;
        return this;
    };
    GradumSelector.prototype.getMvcDifference = function (properties = {}) {
        const difference = {};
        const toConstructor = (x) => {
            if (!x)
                return;
            if (typeof x === "function")
                return x;
            if (typeof x === "object")
                return x.constructor;
        };
        const toConstructorList = (x) => {
            if (!x)
                return [];
            const arr = Array.isArray(x) ? x : [x];
            return arr.map(toConstructor).filter(Boolean);
        };
        const processField = (field) => {
            if (!this[field])
                return;
            const current = toConstructor(this[field]);
            const external = toConstructor(properties[field]);
            if (current === external)
                return;
            difference[field] = current;
        };
        const processArray = (field) => {
            if (!this[field] || this[field].length === 0)
                return;
            const current = new Set(toConstructorList(this[field]));
            const external = new Set(toConstructorList(properties[field] ?? []));
            const result = [];
            for (const entry of current)
                if (!external.has(entry))
                    result.push(entry);
            if (result.length > 0)
                difference[field] = result;
        };
        processField("view");
        processField("model");
        processField("emitter");
        processArray("operators");
        processArray("handlers");
        processArray("interactors");
        processArray("tools");
        processArray("constrainers");
        return difference;
    };
    /**
     * @description Put a piece on an element, under the key it carries or derives from its class.
     * - The key is free: the piece is added (and initialized, if the element already is).
     * - The key holds this piece, or another instance of its class: it is left as it is, as what was asked for is
     * there already — unless `replace` is set, which puts the given instance in its place.
     * - The key holds a piece of a subclass of this one: it is left as it is, silently. That is a subclass replacing
     * an inherited piece by giving its own the same key.
     * - The key holds a piece of another class: it is left as it is, with a warning — unless `replace` is set,
     * which detaches it and puts the new piece in its place.
     * @returns {boolean} Whether the element now has the piece, or one of its class or a subclass, at that key.
     */
    function attachPiece(element, kind, piece, replace) {
        if (!element || !piece)
            return false;
        const data = utils$8.data(element);
        const mapOf = () => kind === "handler" ? data.model?.handlers : data[kind + "s"];
        if (!mapOf())
            return false;
        const suffix = kind.charAt(0).toUpperCase() + kind.slice(1);
        //A class already present is what was asked for, and so is a subclass of it under the key the class takes:
        //answer before building an instance only to drop it.
        if (!replace && typeof piece === "function") {
            const entries = Array.from(mapOf().entries());
            if (entries.some(([, entry]) => entry?.constructor === piece))
                return true;
            const key = entries.some(([, entry]) => entry instanceof piece)
                ? utils$8.extractClassEssenceName(element, piece, suffix) : undefined;
            if (key !== undefined && mapOf().get(key) instanceof piece)
                return true;
        }
        const instance = utils$8.generateInstance(piece, kind === "handler" ? undefined : element);
        if (!instance)
            return false;
        if (!instance.keyName)
            instance.keyName = utils$8.extractClassEssenceName(element, instance.constructor, suffix);
        const existing = mapOf().get(instance.keyName);
        if (existing === instance)
            return true;
        if (existing !== undefined) {
            if (replace)
                utils$8.removeInstance(element, kind, instance.keyName);
            //The same class, or a subclass replacing it by key: what was asked for is there.
            else if (existing instanceof instance.constructor)
                return true;
            else {
                console.warn(`Gradum: ${instance.constructor?.name} was not added — the ${kind} key "${instance.keyName}" `
                    + `on this element already belongs to ${existing.constructor?.name}. Give one of them a distinct `
                    + `keyName, or replace${suffix}() to swap them.`);
                return false;
            }
        }
        mapOf().set(instance.keyName, instance);
        utils$8["update" + suffix](element, instance);
        //A piece added to an element that has already initialized has missed the pass that would have initialized
        //it, and one added to a plain element has no pass coming at all: either way it does its own.
        if (data.initialized)
            instance.initialize?.();
        else if (!hasPassComing(element)) {
            instance.initialize?.();
            initializedPieces.add(instance);
        }
        return true;
    }
    // -------------------------------------------------------------------------
    // Manipulations
    // -------------------------------------------------------------------------
    GradumSelector.prototype.removeView = function () {
        if (this.element)
            this.view = undefined;
        return this;
    };
    GradumSelector.prototype.removeModel = function () {
        if (this.element)
            this.model = undefined;
        return this;
    };
    GradumSelector.prototype.findPiece = function (type) {
        const mvc = utils$8.peek(this.element);
        if (!mvc || typeof type !== "function")
            return undefined;
        const pieces = [mvc.view, ...mvc.operators.values(), ...mvc.interactors.values(), ...mvc.tools.values(),
            ...mvc.constrainers.values(), ...(mvc.model?.handlers.values() ?? [])];
        return pieces.find(piece => piece instanceof type);
    };
    GradumSelector.prototype.getOperator = function (key) {
        return utils$8.peek(this.element)?.operators.get(key);
    };
    GradumSelector.prototype.addOperator = function (piece) {
        return attachPiece(this.element, "operator", piece, false);
    };
    GradumSelector.prototype.replaceOperator = function (piece) {
        return attachPiece(this.element, "operator", piece, true);
    };
    GradumSelector.prototype.removeOperator = function (keyOrInstance) {
        if (!this.element)
            return this;
        utils$8.removeInstance(this.element, "operator", keyOrInstance);
        return this;
    };
    GradumSelector.prototype.getHandler = function (key) {
        return utils$8.peek(this.element)?.model?.handlers.get(key);
    };
    GradumSelector.prototype.addHandler = function (piece) {
        return attachPiece(this.element, "handler", piece, false);
    };
    GradumSelector.prototype.replaceHandler = function (piece) {
        return attachPiece(this.element, "handler", piece, true);
    };
    GradumSelector.prototype.removeHandler = function (keyOrInstance) {
        if (!this.element)
            return this;
        utils$8.removeInstance(this.element, "handler", keyOrInstance);
        return this;
    };
    GradumSelector.prototype.getInteractor = function (key) {
        return utils$8.peek(this.element)?.interactors.get(key);
    };
    GradumSelector.prototype.addInteractor = function (piece) {
        return attachPiece(this.element, "interactor", piece, false);
    };
    GradumSelector.prototype.replaceInteractor = function (piece) {
        return attachPiece(this.element, "interactor", piece, true);
    };
    GradumSelector.prototype.removeInteractor = function (keyOrInstance) {
        if (!this.element)
            return this;
        utils$8.removeInstance(this.element, "interactor", keyOrInstance);
        return this;
    };
    GradumSelector.prototype.getTool = function (key) {
        return utils$8.peek(this.element)?.tools.get(key);
    };
    GradumSelector.prototype.addTool = function (piece) {
        return attachPiece(this.element, "tool", piece, false);
    };
    GradumSelector.prototype.replaceTool = function (piece) {
        return attachPiece(this.element, "tool", piece, true);
    };
    GradumSelector.prototype.removeTool = function (keyOrInstance) {
        if (!this.element)
            return this;
        utils$8.removeInstance(this.element, "tool", keyOrInstance);
        return this;
    };
    GradumSelector.prototype.getConstrainer = function (key) {
        return utils$8.peek(this.element)?.constrainers.get(key);
    };
    GradumSelector.prototype.addConstrainer = function (piece) {
        return attachPiece(this.element, "constrainer", piece, false);
    };
    GradumSelector.prototype.replaceConstrainer = function (piece) {
        return attachPiece(this.element, "constrainer", piece, true);
    };
    GradumSelector.prototype.removeConstrainer = function (keyOrInstance) {
        if (!this.element)
            return this;
        utils$8.removeInstance(this.element, "constrainer", keyOrInstance);
        return this;
    };
}

/**
 * @internal
 * @class ListenerUtils
 * @description Stores the listener and behavior declarations gathered from `@listener` and `@behavior`,
 * keyed by prototype, so they can be attached once the instance exists — and, once they have been, what was
 * bound for each instance, so it can be unbound again.
 */
class ListenerUtils {
    constructorMap = new WeakMap();
    /**
     * @description What has actually been bound, per context. Held weakly, so recording an attachment never
     * keeps the interactor or element it belongs to alive.
     */
    attachedMap = new WeakMap();
    constructorData(prototype) {
        let obj = this.constructorMap.get(prototype);
        if (!obj) {
            obj = { listeners: new Map() };
            this.constructorMap.set(prototype, obj);
        }
        return obj;
    }
    addListener(prototype, listener) {
        if (!listener.methodName)
            return;
        const data = this.constructorData(prototype)?.listeners;
        if (!data || data.has(listener.methodName))
            return;
        data.set(listener.methodName, listener);
    }
    getAllListeners(instance) {
        let prototype = Object.getPrototypeOf(instance);
        const results = new Map();
        while (prototype && prototype !== Object.prototype) {
            const map = this.constructorData(prototype).listeners;
            if (map?.size)
                for (const [key, value] of map.entries()) {
                    if (!results.has(key))
                        results.set(key, value);
                }
            prototype = Object.getPrototypeOf(prototype);
        }
        return results;
    }
    /**
     * @function addAttachment
     * @description Note one binding against the context that owns it.
     * @param {object} context - The object the binding was made for.
     * @param {AttachedListener} attachment - What was bound, and where.
     */
    addAttachment(context, attachment) {
        let attached = this.attachedMap.get(context);
        if (!attached)
            this.attachedMap.set(context, attached = []);
        attached.push(attachment);
    }
    /**
     * @function hasAttachments
     * @description Whether anything has been bound for the given context — which is to say, whether it has
     * ever attached. What tells a re-attach that there is something to redo.
     * @param {object} context - The object to check.
     * @returns {boolean} Whether it holds any bindings.
     */
    hasAttachments(context) {
        return this.attachedMap.has(context);
    }
    /**
     * @function removeAttachments
     * @description Take back every binding noted for the given context, and nothing else.
     *
     * It removes the exact wrappers that were bound, which is what lets it be precise where a caller cannot:
     * the wrapper around a decorated method is built at attach time and kept nowhere a caller could reach, so
     * unbinding a single declaration by hand would otherwise mean clearing every listener of that type on the
     * target.
     * @param {object} context - The object whose bindings should be taken back.
     */
    removeAttachments(context) {
        const attached = this.attachedMap.get(context);
        if (!attached)
            return;
        this.attachedMap.delete(context);
        for (const entry of attached) {
            if (entry.kind === "behavior")
                gradum(context)
                    .removeToolBehavior(entry.type, entry.callback, entry.toolName, entry.manager);
            else
                gradum(entry.target).removeToolListener(entry.type, entry.toolName, entry.callback, entry.manager);
        }
    }
}

const utils$7 = new ListenerUtils();
/**
 * @decorator
 * @function listener
 * @group Decorators
 * @category Listeners
 *
 * @description Method decorator that registers the decorated method as an event listener, to be attached later
 * via {@link attachListenersAndBehaviors}. Usable on elements (`GradumElement`, `GradumHeadlessElement`,
 * `GradumProxiedElement`), views, operators, and interactors: each attaches what it declares when it
 * initializes.
 *
 * What the listener binds to, unless `properties.target` names it: the instance itself when it is a node, and
 * otherwise its `element`. A headless element is neither, so it has to name its target.
 * @param {Partial<Omit<ListenerProperties, "callback">>} [properties={}] - Listener configuration. Values
 * will be merged with the detected defaults. If `properties.type` is omitted, the name of the method will be used
 * to derive the event name from {@link DefaultEventName}.
 *
 * @example ```ts
 * class MyElement {
 *   @listener() click(e: Event) { ... }
 *   //Equivalent to: gradum(this).on(DefaultEventName.click, (e: Event) => { ... });
 * }
 * ```
 * @example ```ts
 * class MyHeadlessElement {
 *   @listener({target: document}) gradumClick(e: GradumEvent) { ... }
 *   //Nothing of its own to listen on, so it says where to listen.
 * }
 * ```
 */
function listener(properties = {}) {
    return function (value, context) {
        //TODO FIX
        GradumEventManager.instance;
        let type = properties.type;
        if (!type) {
            const kebab = camelToKebabCase(String(context.name));
            type = Object.values(DefaultEventName).includes("gradum-" + kebab) ? "gradum-" + kebab : kebab;
        }
        context.addInitializer(function () {
            utils$7.addListener(Object.getPrototypeOf(this), { ...properties, type, methodName: context.name, kind: "listener" });
        });
        return value;
    };
}
/**
 * @decorator
 * @function behavior
 * @group Decorators
 * @category Listeners
 *
 * @description Method decorator that registers the decorated method as a tool behavior, to be attached later
 * via {@link attachListenersAndBehaviors}.
 * @param {Partial<Omit<ListenerProperties, "callback">>} [properties={}] - Listener configuration. Values
 * will be merged with the detected defaults. If `properties.type` is omitted, the name of the method will be used
 * to derive the event name from {@link DefaultEventName}.
 *
 * @example ```ts
 * class MyElement {
 *   @behavior() click(e: Event) { ... }
 *   //Equivalent to: gradum(this).addToolBehavior(DefaultEventName.click, (e: Event) => { ... });
 * }
 * ```
 */
function behavior(properties = {}) {
    return function (value, context) {
        //TODO FIX
        GradumEventManager.instance;
        let type = properties.type;
        if (!type) {
            const kebab = camelToKebabCase(String(context.name));
            type = Object.values(DefaultEventName).includes("gradum-" + kebab) ? "gradum-" + kebab : kebab;
        }
        context.addInitializer(function () {
            utils$7.addListener(Object.getPrototypeOf(this), { ...properties, type, methodName: context.name, kind: "behavior" });
        });
        return value;
    };
}
/**
 * @decorator
 * @function attachListenersAndBehaviors
 * @group Decorators
 * @category Listeners
 *
 * @description Attach all previously-decorated listeners and behaviors recorded on the given `context`. It attempts to
 * resolve defaults from the latter, such as the `target`, `toolName`, `options`, and `manager`. This method is called
 * automatically when an element, view, or operator initializes, so declaring a listener is all that is needed.
 *
 * A declaration with no target to bind to is skipped: `@listener` on something that is neither a node nor holds
 * one does nothing until it names a `target`.
 *
 * Calling it again re-attaches from scratch: whatever it bound last time is taken back first, so a context whose
 * target has changed ends up bound once, to the new one.
 * @param {any} context - The object/instance/prototype to attach the listeners and behaviors defined for it.
 */
function attachListenersAndBehaviors(context) {
    if (!context || typeof context !== "object")
        return;
    detachListenersAndBehaviors(context);
    const listeners = utils$7.getAllListeners(context);
    if (!listeners || listeners.size === 0)
        return;
    const defaultTarget = context.target instanceof Node
        ? context.target : context instanceof Node
        ? context : context.element instanceof Node
        ? context.element : undefined;
    const defaultTool = typeof context.toolName === "string" ? context.toolName : undefined;
    const defaultOptions = typeof context.options === "object" ? context.options : undefined;
    const defaultManager = context.manager instanceof GradumEventManager ? context.manager : undefined;
    for (const [, listener] of listeners) {
        const method = context[listener.methodName];
        if (typeof method !== "function")
            continue;
        const target = listener.target ?? defaultTarget;
        const tool = listener.toolName ?? defaultTool;
        const manager = listener.manager ?? defaultManager;
        if (listener.kind === "behavior") {
            if (!tool)
                continue;
            const methodName = listener.methodName;
            const type = listener.type;
            //A behavior is registered once per tool name, event and method name. It runs the method of that name on
            //the tool object of the element the tool is used through, when that object declares it as a behavior for
            //the same event: each element carrying the tool keeps its own fields, and a subclass its own overrides.
            //Otherwise, it runs as registered, on the object that registered it.
            const callback = (e, el, options) => {
                const instance = options?.toolInstance;
                if (instance && instance !== context) {
                    const declared = utils$7.getAllListeners(instance).get(methodName);
                    if (declared?.kind === "behavior" && declared.type === type && typeof instance[methodName] === "function")
                        return instance[methodName].call(instance, e, el, options);
                }
                return method.call(context, e, el, options);
            };
            callback.sourceFunction = method;
            callback.methodName = methodName;
            //The object that registered it, which runs it while no element with a tool object of its own is used.
            callback.instance = context;
            gradum(context).addToolBehavior(listener.type, callback, tool, manager);
            utils$7.addAttachment(context, { kind: "behavior", type: listener.type, toolName: tool, callback, manager });
        }
        else if (listener.kind === "listener") {
            if (!(target instanceof Node))
                continue;
            const callback = (e, el) => method.call(context, e, el);
            gradum(target).onTool(listener.type, tool, callback, listener.options ?? defaultOptions, manager);
            utils$7.addAttachment(context, { kind: "listener", target, type: listener.type, toolName: tool, callback, manager });
        }
    }
}
/**
 * @function detachListenersAndBehaviors
 * @group Decorators
 * @category Listeners
 *
 * @description Take back every listener and behavior {@link attachListenersAndBehaviors} bound for the given
 * context, and nothing else. Called for you when an operator, interactor, tool, or constrainer is removed from
 * an element, so a piece that has been taken off stops responding to events.
 * @param {any} context - The object whose bindings should be taken back.
 */
function detachListenersAndBehaviors(context) {
    if (!context || typeof context !== "object")
        return;
    utils$7.removeAttachments(context);
}
/**
 * @function reattachListenersAndBehaviors
 * @group Decorators
 * @category Listeners
 *
 * @description Bind the context's listeners and behaviors again, but only if they were ever bound in the first
 * place. For anything that has to be re-bound when what it listens on changes, without that change reaching
 * forward and attaching listeners to something that has not initialized yet.
 * @param {any} context - The object to re-bind.
 * @returns {boolean} Whether anything was re-bound.
 */
function reattachListenersAndBehaviors(context) {
    if (!context || typeof context !== "object" || !utils$7.hasAttachments(context))
        return false;
    attachListenersAndBehaviors(context);
    return true;
}

/**
 * @internal
 * @function defineDefaultProperties
 * @template {new (...args: any[]) => any} Type - The class being set up.
 * @description Install the shared element behaviour on a class prototype — `destroy`, `initialize`,
 * `initialized`, `feedforward`, `clone`, and `defaultFeedforwardProperties`. This is what gives every
 * element class the same lifecycle without inheriting from a common base. Called once per element class
 * at definition time.
 * @param {Type} constructor - The class whose prototype receives the behaviour.
 */
function defineDefaultProperties(constructor) {
    const prototype = constructor.prototype;
    const initializedKey = Symbol("__initialized__");
    Object.defineProperty(prototype, "destroy", {
        value: function () { },
        configurable: true,
        enumerable: false,
    });
    Object.defineProperty(prototype, "initialized", {
        get: function () {
            return this[initializedKey] ?? false;
        },
        configurable: true,
        enumerable: false,
    });
    Object.defineProperty(prototype, "initialize", {
        value: function () {
            if (this[initializedKey])
                return;
            this[initializedKey] = true;
            //An element's own nodes and observers belong to it, not to whichever view or operator is setting
            //itself up while creating this element.
            runWithOwner(undefined, () => runWithDisposableOwner(undefined, () => {
                this.setupUIElements?.();
                this.setupUILayout?.();
                this.setupUIListeners?.();
                attachListenersAndBehaviors(this);
                this.setupFields?.();
                this.setupChangedCallbacks?.();
                gradum(this).initializeMvc();
                initializeEffects(this);
            }));
        },
        configurable: true,
        enumerable: false,
    });
    Object.defineProperty(prototype, "clone", {
        value: function (properties) { return gradum(this).clone(properties); },
        configurable: true,
        enumerable: false,
    });
    const ffKey = Symbol("__defaultFeedforwardProperties__");
    Object.defineProperty(prototype, "defaultFeedforwardProperties", {
        get() {
            if (!this[ffKey])
                this[ffKey] = {};
            return this[ffKey];
        },
        set(value) { this[ffKey] = value; },
        configurable: true,
        enumerable: true
    });
    Object.defineProperty(prototype, "feedforward", {
        value: function (properties) { return gradum(this).feedforward(properties); },
        configurable: true,
        enumerable: false,
    });
}

/**
 * @internal
 * @function defineMvcAccessors
 * @template {new (...args: any[]) => any} Type - The class being set up.
 * @description Install the MVC surface on a class prototype, so instances expose `view`, `model`,
 * `emitter`, `operators`, `handlers`, `interactors`, `tools`, `constrainers`, `data`, `dataId`,
 * `dataIndex`, `dataSize`, and the matching add/get/remove methods. Each one forwards to the element's
 * selector, which is where the state actually lives. Called once per element class at definition time.
 * @param {Type} constructor - The class whose prototype receives the accessors.
 */
function defineMvcAccessors(constructor) {
    const prototype = constructor.prototype;
    // Fields — proxy through gradum(this)
    [...MvcFields, "data", "dataId", "dataIndex"].forEach(fieldName => {
        Object.defineProperty(prototype, fieldName, {
            get() { return gradum(this)[fieldName]; },
            set(value) { gradum(this)[fieldName] = value; },
            configurable: true,
            enumerable: true,
        });
    });
    ["dataSize"].forEach(fieldName => {
        Object.defineProperty(prototype, fieldName, {
            get() { return gradum(this)[fieldName]; },
            configurable: true,
            enumerable: true,
        });
    });
}

/**
 * @internal
 * @function defineUIPrototype
 * @template {new (...args: any[]) => any} Type - The class being set up.
 * @description Install the UI surface on a class prototype — `shadowDOM`, `defaultClasses`, and
 * `unsetDefaultClasses` — backed by private symbols so the values do not collide with user fields.
 * Called once per element class at definition time.
 * @param {Type} constructor - The class whose prototype receives the accessors.
 */
function defineUIPrototype(constructor) {
    const prototype = constructor.prototype;
    const shadowDOMKey = Symbol("__shadow_dom__");
    const unsetDefaultClassesKey = Symbol("__unset_default_classes__");
    const defaultClassesKey = Symbol("__default_classes__");
    Object.defineProperty(prototype, "shadowDOM", {
        get: function () { return this[shadowDOMKey] ?? false; },
        set: function (value) {
            this[shadowDOMKey] = value;
            const el = this.element;
            if (value && !el.shadowRoot)
                try {
                    el.attachShadow({ mode: "open" });
                }
                catch { }
            if (el.shadowRoot) {
                const from = value ? el : el.shadowRoot;
                const to = value ? el.shadowRoot : el;
                while (from.childNodes.length > 0)
                    to.appendChild(from.childNodes[0]);
            }
        },
        enumerable: true,
        configurable: true,
    });
    Object.defineProperty(prototype, "unsetDefaultClasses", {
        get: function () { return this[unsetDefaultClassesKey] ?? false; },
        set: function (value) {
            this[unsetDefaultClassesKey] = value;
            gradum(this).toggleClass(this.defaultClasses, !value);
        },
        enumerable: true,
        configurable: true,
    });
    Object.defineProperty(prototype, "defaultClasses", {
        get: function () { return this[defaultClassesKey] ?? ""; },
        set: function (value) {
            if (!this.unsetDefaultClasses)
                gradum(this).toggleClass(this[defaultClassesKey], false);
            this[defaultClassesKey] = value;
            if (!this.unsetDefaultClasses)
                gradum(this).toggleClass(value, true);
        },
        enumerable: true,
        configurable: true,
    });
}

/**
 * @class GradumElement
 * @group MVC
 * @category Element Classes
 *
 * @extends HTMLElement
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Base GradumElement class, extending the base HTML element with a few useful tools and functions.
 * */
class GradumElement extends HTMLElement {
    /**
     * @description Default properties assigned to a new instance.
     */
    static defaultProperties = {
        defaultSelectedClasses: "selected"
    };
    // public static create<Type extends new (...args: any[]) => GradumElement>
    // (this: Type, properties: InstanceType<Type>["properties"] = {}): InstanceType<Type> {
    //     return (this as any).customCreate.call(this, properties);
    // }
    /**
     * @function create
     * @static
     * @description Instantiate this class with the given properties. Defaults declared by every class in the
     * inheritance chain are applied first, nearest ancestor last, so a subclass' `defaultProperties` win over
     * its parent's. The return type follows the class it is called on, and the MVC type parameters are read
     * back off the properties — passing `model: MyModel` types `.model` as `MyModel` without a cast.
     *
     * *Note: the callee is read through `this["prototype"]` rather than `InstanceType<this>`, because the
     * latter instantiates a generic class' parameters with their constraints instead of their defaults,
     * which is what forced casts at call sites.*
     * @template {{prototype: GradumElement}} This - The class `create` was called on.
     * @template {GradumView} ViewType - Inferred from `properties.view`.
     * @template {object} DataType - Inferred from `properties.data`.
     * @template {GradumModel} ModelType - Inferred from `properties.model`.
     * @template {GradumEmitter} EmitterType - Inferred from `properties.emitter`.
     * @param {GradumElementProperties} [properties] - Properties to set on the new instance.
     * @returns {GradumElement} The created instance, typed as the class this was called on.
     */
    static create(properties) {
        return this.customCreate(properties ?? {});
    }
    /**
     * @protected
     * @static
     * @function customCreate
     * @description The construction step behind {@link create}. Override it to change how instances of a class
     * are built — to route through a factory, or to wrap the instance — while keeping the default-merging that
     * `create` performs.
     * @param {object} properties - Properties to set on the new instance, defaults already merged in.
     * @returns {object} The created instance.
     */
    static customCreate(properties) {
        const prototypeChain = getPrototypeChain(this);
        for (const prototype of prototypeChain)
            gradum(properties).applyDefaults(prototype["defaultProperties"] ?? {});
        return element({ ...properties });
    }
    /**
     * @description Delegate fired when the element is attached to DOM.
     */
    onAttach = new Delegate();
    /**
     * @description Delegate fired when the element is detached from the DOM.
     */
    onDetach = new Delegate();
    /**
     * @description Delegate fired when the element is adopted by a new parent in the DOM.
     */
    onAdopt = new Delegate();
    /**
     * @function setupChangedCallbacks
     * @description Setup method intended to initialize change listeners and callbacks. Called on `initialize()`.
     * @protected
     */
    setupChangedCallbacks() {
    }
    /**
     * @function setupUIElements
     * @description Setup method intended to initialize all direct sub-elements attached to this element, and store
     * them in fields. Called on `initialize()`.
     * @protected
     */
    setupUIElements() {
    }
    /**
     * @function setupUILayout
     * @description Setup method to create the layout structure of the element by adding all created sub-elements to
     * this element's child tree. Called on `initialize()`.
     * @protected
     */
    setupUILayout() {
    }
    /**
     * @function setupUIListeners
     * @description Setup method to initialize and define all input/DOM event listeners of the element. Called on
     * `initialize()`.
     * @protected
     */
    setupUIListeners() {
    }
    /**
     * @function connectedCallback
     * @description function called when the element is attached to the DOM.
     */
    connectedCallback() {
        if (!this.initialized) {
            const prototypeChain = getPrototypeChain(this);
            const defaults = {};
            for (const proto of prototypeChain)
                gradum(defaults).applyDefaults(proto.constructor?.["defaultProperties"]);
            const toApply = {};
            for (const [key, value] of Object.entries(defaults))
                if (isUndefined(this[key]))
                    toApply[key] = value;
            gradum(this).setProperties(toApply);
            for (const attribute of this.constructor["observedAttributes"] ?? []) {
                if (!this.hasAttribute(attribute))
                    continue;
                const property = kebabToCamelCase(attribute);
                const current = this.getAttribute(attribute);
                this[property] = parse(current);
            }
        }
        this.onAttach.fire();
    }
    /**
     * @function disconnectedCallback
     * @description function called when the element is detached from the DOM.
     */
    disconnectedCallback() {
        this.onDetach.fire();
    }
    /**
     * @function adoptedCallback
     * @description function called when the element is adopted by a new parent in the DOM.
     */
    adoptedCallback() {
        this.onAdopt.fire();
    }
}
(() => {
    defineDefaultProperties(GradumElement);
    defineMvcAccessors(GradumElement);
    defineUIPrototype(GradumElement);
})();
addRegistryCategory(GradumElement);

/**
 * @class GradumBaseElement
 * @group MVC
 * @category Element Classes
 *
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description GradumHeadlessElement class, similar to GradumElement but without extending HTMLElement.
 */
class GradumBaseElement {
    /**
     * @description Default properties assigned to a new instance.
     */
    static defaultProperties = {};
    /**
     * @function create
     * @static
     * @description Instantiate this class with the given properties. Defaults declared by every class in the
     * inheritance chain are applied first, nearest ancestor last, so a subclass' `defaultProperties` win over
     * its parent's. The return type follows the class it is called on, so a subclass gets its own type back.
     * @param {PropertiesType} [properties] - Properties to set on the new instance.
     * @returns {InstanceType<Type>} The created instance.
     */
    static create(properties = {}) {
        return this.customCreate.call(this, properties);
    }
    /**
     * @protected
     * @static
     * @function customCreate
     * @description The construction step behind {@link create}. Override it to change how instances of a class
     * are built — to route through a factory, or to wrap the instance — while keeping the default-merging that
     * `create` performs.
     * @param {object} properties - Properties to set on the new instance, defaults already merged in.
     * @returns {object} The created instance.
     */
    static customCreate(properties) {
        const prototypeChain = getPrototypeChain(this);
        for (const prototype of prototypeChain)
            gradum(properties).applyDefaults(prototype["defaultProperties"] ?? {});
        const obj = new this();
        gradum(obj).setProperties(properties);
        return obj;
    }
}
(() => {
    defineDefaultProperties(GradumBaseElement);
})();
addRegistryCategory(GradumBaseElement);

const elementSymbol = Symbol("___element___");
/**
 * @class GradumProxiedElement
 * @group MVC
 * @category Element Classes
 *
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description GradumProxiedElement class, similar to GradumElement but containing an HTML element instead of being one.
 */
class GradumProxiedElement {
    /**
     * @description Default properties assigned to a new instance.
     */
    static defaultProperties = {
        defaultSelectedClasses: "selected"
    };
    /**
     * @function create
     * @static
     * @description Instantiate this class with the given properties. Defaults declared by every class in the
     * inheritance chain are applied first, nearest ancestor last, so a subclass' `defaultProperties` win over
     * its parent's. The return type follows the class it is called on, so a subclass gets its own type back.
     * @param {PropertiesType} [properties] - Properties to set on the new instance.
     * @returns {InstanceType<Type>} The created instance.
     */
    static create(properties) {
        const props = properties ?? {};
        const prototypeChain = getPrototypeChain(this);
        for (const prototype of prototypeChain)
            gradum(props).applyDefaults(prototype["defaultProperties"] ?? {});
        return this.customCreate.call(this, props);
    }
    /**
     * @protected
     * @static
     * @function customCreate
     * @description The construction step behind {@link create}. Override it to change how instances of a class
     * are built — to route through a factory, or to wrap the instance — while keeping the default-merging that
     * `create` performs.
     * @param {object} properties - Properties to set on the new instance, defaults already merged in.
     * @returns {object} The created instance.
     */
    static customCreate(properties) {
        const obj = new this();
        obj[elementSymbol] = blindElement({ tag: properties["tag"] });
        // gradum(obj) without raw unwraps to obj.element, which is the same key the model getter
        // resolves to later. Using raw=true here would key MVC data under obj instead, making
        // gradum(obj).model return undefined during initialize().
        // The back-reference lets extractClassEssenceName walk obj's prototype chain (FlowEntry,
        // etc.) instead of the raw SVGGElement chain, so handler/operator key derivation works.
        obj[elementSymbol][proxyWrapperSymbol] = obj;
        const shouldInitialize = properties["initialize"] !== false;
        gradum(obj).setProperties(Object.assign({}, properties, { initialize: false }));
        // Dispatch custom wrapper setters that setProperties couldn't reach.
        // gradum(obj) routes through obj.element (the raw DOM node), so properties that have no
        // meaning on the raw element (e.g. FlowEntry.flow) are silently dropped. We replay them
        // onto obj directly — but only when: (1) not an MVC field already handled by GradumSelector,
        // (2) the raw element has no descriptor for the key (setProperties already handled it), and
        // (3) obj's prototype chain has a real setter for the key.
        const rawEl = obj[elementSymbol];
        for (const [key, value] of Object.entries(properties)) {
            if (MvcFields.includes(key))
                continue;
            if (getFirstDescriptorInChain(rawEl, key))
                continue;
            const desc = getFirstDescriptorInChain(obj, key);
            if (desc?.set)
                obj[key] = value;
        }
        if (shouldInitialize && typeof obj["initialize"] === "function")
            obj["initialize"]();
        return obj;
    }
    /**
     * @description The HTML (or other) element wrapped inside this instance.
     */
    get element() {
        return this[elementSymbol];
    }
    /**
     * @function setupChangedCallbacks
     * @description Setup method intended to initialize change listeners and callbacks. Called on `initialize()`.
     * @protected
     */
    setupChangedCallbacks() {
    }
    /**
     * @function setupUIElements
     * @description Setup method intended to initialize all direct sub-elements attached to this element, and store
     * them in fields. Called on `initialize()`.
     * @protected
     */
    setupUIElements() {
    }
    /**
     * @function setupUILayout
     * @description Setup method to create the layout structure of the element by adding all created sub-elements to
     * this element's child tree. Called on `initialize()`.
     * @protected
     */
    setupUILayout() {
    }
    /**
     * @function setupUIListeners
     * @description Setup method to initialize and define all input/DOM event listeners of the element. Called on
     * `initialize()`.
     * @protected
     */
    setupUIListeners() {
    }
}
(() => {
    defineDefaultProperties(GradumProxiedElement);
    defineMvcAccessors(GradumProxiedElement);
    defineUIPrototype(GradumProxiedElement);
})();
addRegistryCategory(GradumProxiedElement);

/**
 * @class GradumHeadlessElement
 * @group MVC
 * @category Element Classes
 *
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel<DataType>} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description GradumHeadlessElement class, similar to GradumElement but without extending HTMLElement.
 */
class GradumHeadlessElement {
    /**
     * @description Default properties assigned to a new instance.
     */
    static defaultProperties = {};
    /**
     * @function create
     * @static
     * @description Instantiate this class with the given properties. Defaults declared by every class in the
     * inheritance chain are applied first, nearest ancestor last, so a subclass' `defaultProperties` win over
     * its parent's. The return type follows the class it is called on, so a subclass gets its own type back.
     * @param {PropertiesType} [properties] - Properties to set on the new instance.
     * @returns {InstanceType<Type>} The created instance.
     */
    static create(properties = {}) {
        return this.customCreate.call(this, properties);
    }
    /**
     * @protected
     * @static
     * @function customCreate
     * @description The construction step behind {@link create}. Override it to change how instances of a class
     * are built — to route through a factory, or to wrap the instance — while keeping the default-merging that
     * `create` performs.
     * @param {object} properties - Properties to set on the new instance, defaults already merged in.
     * @returns {object} The created instance.
     */
    static customCreate(properties) {
        const prototypeChain = getPrototypeChain(this);
        for (const prototype of prototypeChain)
            gradum(properties).applyDefaults(prototype["defaultProperties"] ?? {});
        const obj = new this();
        gradum(obj).setProperties(properties);
        return obj;
    }
    /**
     * @description Take the element out of its virtual parent (see {@link GradumSelector.virtualParent}). Override it
     * to release anything else the element holds, calling `super.remove()`.
     */
    remove() {
        gradum(this, true).remove();
    }
}
(() => {
    defineDefaultProperties(GradumHeadlessElement);
    defineMvcAccessors(GradumHeadlessElement);
})();
addRegistryCategory(GradumHeadlessElement);

/**
 * @class GradumMovable
 * @group Components
 * @category Wrappers
 *
 * @extends GradumElement
 * @description Positioning wrapper that places arbitrary content via pure CSS transforms.
 * Set {@link translation} (alias {@link position}) and {@link rotation} to move/rotate the
 * wrapper without touching the content's own fields — useful for previews (feedforwards),
 * ghosts, overlays, or any element that must be positioned independently of how its content
 * renders itself.
 *
 * @example
 * ```ts
 * const movable = GradumMovable.create({content: myElement});
 * movable.translation = new Point(120, 40);
 * movable.rotation = Math.PI / 6;
 * movable.translateBy(new Point(5, 0));
 * ```
 */
let GradumMovable = (() => {
    let _classSuper = GradumElement;
    let _instanceExtraInitializers = [];
    let _translation_decorators;
    let _translation_initializers = [];
    let _translation_extraInitializers = [];
    let _rotation_decorators;
    let _rotation_initializers = [];
    let _rotation_extraInitializers = [];
    let _centerAnchor_decorators;
    let _centerAnchor_initializers = [];
    let _centerAnchor_extraInitializers = [];
    let _set_content_decorators;
    let _updateTransform_decorators;
    return class GradumMovable extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _translation_decorators = [signal];
            _rotation_decorators = [signal];
            _centerAnchor_decorators = [signal];
            _set_content_decorators = [auto()];
            _updateTransform_decorators = [effect];
            __esDecorate(this, null, _set_content_decorators, { kind: "setter", name: "content", static: false, private: false, access: { has: obj => "content" in obj, set: (obj, value) => { obj.content = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _updateTransform_decorators, { kind: "method", name: "updateTransform", static: false, private: false, access: { has: obj => "updateTransform" in obj, get: obj => obj.updateTransform }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, null, _translation_decorators, { kind: "field", name: "translation", static: false, private: false, access: { has: obj => "translation" in obj, get: obj => obj.translation, set: (obj, value) => { obj.translation = value; } }, metadata: _metadata }, _translation_initializers, _translation_extraInitializers);
            __esDecorate(null, null, _rotation_decorators, { kind: "field", name: "rotation", static: false, private: false, access: { has: obj => "rotation" in obj, get: obj => obj.rotation, set: (obj, value) => { obj.rotation = value; } }, metadata: _metadata }, _rotation_initializers, _rotation_extraInitializers);
            __esDecorate(null, null, _centerAnchor_decorators, { kind: "field", name: "centerAnchor", static: false, private: false, access: { has: obj => "centerAnchor" in obj, get: obj => obj.centerAnchor, set: (obj, value) => { obj.centerAnchor = value; } }, metadata: _metadata }, _centerAnchor_initializers, _centerAnchor_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        /** @description The translation applied to the wrapper, in pixels. */
        translation = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _translation_initializers, new Point()));
        /** @description The rotation applied to the wrapper, in radians. */
        rotation = (__runInitializers(this, _translation_extraInitializers), __runInitializers(this, _rotation_initializers, 0));
        /** @description When true, the wrapper is offset by -50% so translation refers to its center. */
        centerAnchor = (__runInitializers(this, _rotation_extraInitializers), __runInitializers(this, _centerAnchor_initializers, false));
        /** @description The content element wrapped by this movable. Assigning it appends it as a child. */
        set content(value) {
            if (value)
                gradum(this).addChild(value);
        }
        setupUILayout() {
            super.setupUILayout();
            gradum(this).setStyles({ display: "inline-block", position: "absolute", left: "0", top: "0" });
        }
        updateTransform() {
            const offset = this.centerAnchor ? " - 50%" : "";
            // Instant so per-pointer-event positioning isn't deferred a frame behind by the
            // rAF-batched style queue.
            gradum(this).setStyle("transform", `translate3d(
            calc(${this.translation.x}px${offset}),
            calc(${this.translation.y}px${offset}),
            0) rotate(${this.rotation}rad)`, true);
        }
        /** @description Add the given delta to the current translation. */
        translateBy(delta) {
            this.translation = this.translation.add(delta);
        }
        /** @description Add the given angle (radians) to the current rotation. */
        rotateBy(angle) {
            this.rotation += angle;
        }
        /**
         * @description Alias of {@link translation}, so code that positions elements through a
         * `position` field (e.g. constrainer solvers) works on the wrapper as-is.
         */
        get position() {
            return this.translation;
        }
        set position(value) {
            if (!value)
                return;
            this.translation = value instanceof Point ? value : new Point(value);
        }
        constructor() {
            super(...arguments);
            __runInitializers(this, _centerAnchor_extraInitializers);
        }
    };
})();
define(GradumMovable, "gradum-movable");

const utils$6 = new ElementFunctionsUtils();
/**
 * @internal
 * @function setupElementFunctions
 * @description Install the element functions (`setProperties`, `clone`, `destroy`, `feedforward`, ...) onto the
 * {@link GradumSelector} prototype. Called once by
 * {@link gradumify}; the matching `exclude` option skips it.
 */
function setupElementFunctions() {
    /**
     * @template Tag - The HTML tag of the element.
     * @description Apply the given properties to the element. A `data-*` key is set as the attribute it
     * names — `{"data-cart": "cart-1"}` gives `data-cart="cart-1"`, readable back through `dataset.cart` —
     * and a `null` takes the attribute off. Anything else is assigned as a property, falling back to an
     * attribute when the element will not take it.
     * @param {GradumProperties<Tag>} [properties] - The properties object.
     * @param {boolean} [setOnlyBaseProperties=false] - If set to true, will only set the base gradum properties (classes,
     * text, style, id, children, parent, etc.) and ignore all other properties not explicitly defined in GradumProperties.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.setProperties = function _setProperties(properties = {}, setOnlyBaseProperties = false) {
        if (!this.element)
            return this;
        const props = { ...properties };
        const element = this.element instanceof Element ? this.element :
            this.element["element"] instanceof Element ? this.element["element"] : undefined;
        gradum(props, true).removeFields(["tag", "namespace"]);
        const { out, shadowDOM, initialize, parent, model, data, dataId } = gradum(props, true).extract(["out", "shadowDOM", "initialize", "parent", "model", "data", "dataId"]);
        let mvcUpdated = false;
        if (out) {
            if (typeof out == "string")
                this["__outName"] = out;
            else
                Object.assign(out, this);
        }
        if (!!shadowDOM) {
            if ("shadowDOM" in this.element)
                this["shadowDOM"] = shadowDOM;
            else if (element)
                element.attachShadow({ mode: "open" });
        }
        if (!element || (element && !setOnlyBaseProperties)) {
            if (model) {
                this.model = model;
                mvcUpdated = true;
            }
            //Into whichever model the element has, not only one passed alongside: an element using
            //`@dataSignal` without a model gets a default one as it is constructed, and `data` belongs there.
            if (data && this.model) {
                this.model.setDataWithoutInitializing(data);
                //Only assign when an id was actually supplied. Assigning unconditionally writes
                //`undefined` into the model's id, which on a model whose `id` is a @dataSignal lands
                //in the data itself and wipes the id that came in with `data`.
                if (!isUndefined(dataId))
                    this.model.id = dataId;
                mvcUpdated = true;
            }
            //Initialized together at the end, once the element's other properties are in place.
            const mvc = gradum(props, true).extract(MvcFields);
            withPendingPass(this.element, () => {
                for (const [key, value] of Object.entries(mvc)) {
                    try {
                        this[key] = value;
                        mvcUpdated = true;
                    }
                    catch {
                    }
                }
            });
        }
        if (element) {
            const elementProps = gradum(props, true).extract(["text", "style",
                "stylesheet", "id", "classes", "listeners", "onClick", "onDrag", "children"]);
            for (const [property, value] of Object.entries(elementProps)) {
                if (value === undefined)
                    continue;
                switch (property) {
                    case "text":
                        if (element instanceof HTMLElement)
                            element.innerText = value;
                        break;
                    case "style":
                        if (!(element instanceof HTMLElement || element instanceof SVGElement))
                            break;
                        gradum(element).setStyles(value, true);
                        break;
                    case "stylesheet":
                        stylesheet(value, gradum(element).closestRoot);
                        break;
                    case "id":
                        element.id = value;
                        break;
                    case "classes":
                        gradum(element).addClass(value);
                        break;
                    case "listeners":
                        Object.entries(value).forEach(([type, callback]) => gradum(element).on(type, callback));
                        break;
                    case "onClick":
                        gradum(element).on(DefaultEventName.click, value);
                        break;
                    case "onDrag":
                        gradum(element).on(DefaultEventName.drag, value);
                        break;
                    case "children":
                        gradum(element).addChild(value);
                        break;
                }
            }
            //A `data-*` key becomes the attribute it looks like. Without this it would fall through to the
            //assignment below and land as a property named `"data-x"` — nothing in the markup, nothing in
            //`dataset`, and no sign that it went anywhere.
            const dataProps = gradum(props, true).extract(Object.keys(props).filter(utils$6.isDataKey));
            for (const [attribute, value] of Object.entries(dataProps)) {
                try {
                    //`null` reads as taking the attribute off, which is how an attribute is unset anywhere
                    //else. `undefined` never arrives — extracting a property leaves undefined ones behind.
                    if (value === null)
                        element.removeAttribute(attribute);
                    else
                        element.setAttribute(attribute, stringify(value));
                }
                catch (e) {
                    console.error(e);
                }
            }
        }
        if (!element || !setOnlyBaseProperties) {
            for (const [property, value] of Object.entries(props)) {
                if (value === undefined)
                    continue;
                try {
                    this.element[property] = value;
                }
                catch {
                    if (element)
                        try {
                            element.setAttribute(property, stringify(value));
                        }
                        catch (e) {
                            console.error(e);
                        }
                }
            }
        }
        //A virtual object has no element to place: it is added to its parent as a virtual child.
        if (parent)
            gradum(element ?? this.element, true).addToParent(parent);
        if (initialize === undefined || initialize) {
            if ("initialize" in this.element && typeof this.element.initialize === "function") {
                //Adding a custom element to the document, just above, may already have initialized it.
                if (!this.element["initialized"])
                    this.element.initialize();
            }
            else if (mvcUpdated)
                this.initializeMvc();
        }
        return this;
    };
    GradumSelector.prototype.getFields = function _getFields() {
        if (!this.element)
            return {};
        const chain = getPrototypeChain(this.element);
        const seen = new Set();
        const result = {};
        const builtinPrototypes = new Set([
            GradumElement.prototype, GradumBaseElement.prototype, GradumProxiedElement.prototype,
            GradumHeadlessElement.prototype, Element.prototype, HTMLElement.prototype, Node.prototype,
            SVGElement.prototype, MathMLElement.prototype, EventTarget.prototype, Object.prototype
        ]);
        for (const proto of [this.element, ...chain].reverse()) {
            if (builtinPrototypes.has(proto)) {
                for (const key of Object.getOwnPropertyNames(proto))
                    seen.add(key);
                continue;
            }
            for (const key of Object.getOwnPropertyNames(proto)) {
                if (seen.has(key) || key.startsWith("_"))
                    continue;
                const desc = Object.getOwnPropertyDescriptor(proto, key);
                if (!desc || typeof desc.value === "function" || (desc.get && !desc.set))
                    continue;
                seen.add(key);
                result[key] = this.element[key];
            }
        }
        return result;
    };
    GradumSelector.prototype.clone = function _clone(options = {}) {
        const originElement = this.element instanceof Node ? this.element : undefined;
        if (!originElement)
            return;
        const exclude = new Set(options.exclude ?? []);
        const force = new Set(options.forceInclude ?? []);
        const deepClone = new Set(options.deepClone ?? []);
        const copyReference = new Set(options.copyReference ?? []);
        const shouldCopy = (key, value, prototype) => {
            if (force.has(key))
                return true;
            if (exclude.has(key) || key === "mvc" || key === "__proto__" || key === "prototype")
                return false;
            if (typeof value === "function" || value instanceof Delegate)
                return false;
            if (key === "model" || key === "view" || key === "emitter" || key === "operators"
                || key === "handlers" || key === "interactors" || key === "tools" || key === "constrainers")
                return false;
            const desc = Object.getOwnPropertyDescriptor(prototype, key);
            if (!desc)
                return false;
            if (desc.get && !desc.set)
                return false;
            if (desc.writable === false)
                return false;
            return true;
        };
        const copyField = (key, value) => {
            if (value === null || value === undefined || typeof value !== "object")
                return value;
            if (copyReference.has(key))
                return value;
            if (value instanceof Node) {
                if (deepClone.has(key) || options.deepCloneNodes) {
                    try {
                        return gradum(value).clone(options);
                    }
                    catch {
                        return undefined;
                    }
                }
                return options.copyNodes ? value : undefined;
            }
            if (options.deepCloneObjects || deepClone.has(key)) {
                try {
                    return structuredClone(value);
                }
                catch { /* fall through to reference */ }
            }
            return value;
        };
        const constructor = originElement.constructor;
        const prototypeChain = getPrototypeChain(originElement);
        const properties = {};
        if (originElement["model"] && originElement["data"] != null) {
            const rawData = originElement["data"];
            let clonedData = rawData;
            if (options.snapshotData || options.deepCloneObjects) {
                // Y.js types: deep-copy into a fresh detached Y.Doc. The clone's model machinery
                // (observers, nested models, views) then works unchanged on real Y types, and
                // nothing syncs since the doc has no provider. A plain-object (toJSON) snapshot
                // renders degraded previews — observers never populate from plain data.
                if (options.snapshotData && rawData instanceof yjs.AbstractType
                    && typeof rawData.clone === "function") {
                    try {
                        const yClone = rawData.clone();
                        // Y types must be inside a document before they can be read.
                        new yjs.Doc().getMap("__gradum_snapshot__").set("data", yClone);
                        clonedData = yClone;
                    }
                    catch { }
                }
                // Fallbacks: toJSON (plain detached object), then structuredClone. Only under
                // snapshotData — deepCloneObjects keeps its documented fallback to reference
                // sharing for non-structured-cloneable data.
                if (clonedData === rawData && options.snapshotData && typeof rawData.toJSON === "function")
                    try {
                        clonedData = rawData.toJSON();
                    }
                    catch { }
                if (clonedData === rawData)
                    try {
                        clonedData = structuredClone(rawData);
                    }
                    catch { }
            }
            properties.data = clonedData;
        }
        try {
            Object.assign(properties, gradum(originElement).getMvcDifference());
        }
        catch { }
        for (const key of exclude)
            if (!force.has(key))
                delete properties[key];
        let clone;
        if (typeof constructor.create === "function") {
            try {
                clone = constructor.create(properties);
            }
            catch { }
        }
        if (!clone) {
            if (originElement instanceof Element) {
                clone = gradum(document.createElement(originElement.tagName)).setProperties(properties).element;
            }
            else {
                try {
                    clone = originElement.cloneNode(false);
                }
                catch { }
            }
        }
        if (!clone)
            return;
        if (originElement instanceof Element && clone instanceof Element) {
            for (const attr of Array.from(originElement.attributes)) {
                if (exclude.has(attr.name))
                    continue;
                try {
                    clone.setAttribute(attr.name, attr.value);
                }
                catch { }
            }
        }
        const keys = new Map();
        const addKeys = (prototype) => {
            for (const property of Object.getOwnPropertyNames(prototype))
                if (!keys.has(property))
                    keys.set(property, prototype);
            for (const property of Object.getOwnPropertySymbols(prototype))
                if (!keys.has(property))
                    keys.set(property, prototype);
        };
        const mathMLProto = typeof MathMLElement !== "undefined" ? MathMLElement.prototype : null;
        addKeys(originElement);
        for (const prototype of prototypeChain) {
            if (equalToAny(prototype, GradumElement.prototype, GradumBaseElement.prototype, GradumProxiedElement.prototype, GradumHeadlessElement.prototype, Element.prototype, Node.prototype, HTMLElement.prototype, SVGElement.prototype, mathMLProto, EventTarget.prototype, Object.prototype))
                break;
            addKeys(prototype);
        }
        for (const [key, prototype] of keys.entries()) {
            const value = originElement[key];
            if (!shouldCopy(key, value, prototype))
                continue;
            const newValue = copyField(key, value);
            if (newValue !== undefined)
                try {
                    clone[key] = newValue;
                }
                catch { }
        }
        return clone;
    };
    /**
     * @description Destroys the node by removing it from the document and removing all its bound listeners.
     * Every descendant is destroyed first, so a component that keeps something of its own outside itself —
     * a popup parked in the shared popup container, say — takes it away too. Use this over `remove()`
     * wherever a subtree is being got rid of rather than moved.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.destroy = function _destroy() {
        //Descendants first, and while the subtree is still in the page: once the host is detached there is
        //nothing left to find them from.
        if (this.element instanceof Element)
            for (const descendant of Array.from(this.element.querySelectorAll("*"))) {
                gradum(descendant).removeAllListeners();
                const destroy = descendant.destroy;
                if (typeof destroy === "function")
                    try {
                        destroy.call(descendant);
                    }
                    catch (e) {
                        console.error(e);
                    }
            }
        this.removeAllListeners();
        this.remove();
        if (this.element && "destroy" in this.element && typeof this.element.destroy === "function")
            this.element.destroy();
        return this;
    };
    /**
     * @description Sets the value of an attribute on the underlying element.
     * @param {string} name The name of the attribute.
     * @param {string | number | boolean} [value] The value of the attribute. Can be left blank to represent a
     * true boolean.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.setAttribute = function _setAttribute(name, value) {
        if (this.element instanceof Element)
            this.element.setAttribute(name, value?.toString() || "true");
        return this;
    };
    /**
     * @description Removes an attribute from the underlying element.
     * @param {string} name The name of the attribute to remove.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.removeAttribute = function _removeAttribute(name) {
        if (this.element instanceof Element)
            this.element.removeAttribute(name);
        return this;
    };
    /**
     * @description Causes the element to lose focus.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.blur = function _blur() {
        if (this.element instanceof HTMLElement)
            this.element.blur();
        return this;
    };
    /**
     * @description Sets focus on the element.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.focus = function _focus() {
        if (this.element instanceof HTMLElement)
            this.element.focus();
        return this;
    };
    const FEEDFORWARD_STYLE_ID = "gradum-feedforward-styles";
    const wrapFeedforwardClone = (clone) => {
        // Stylesheet !important beats the inline styles the clone's view keeps writing
        // (its snapshot model still renders the original position). Injected once.
        // position: static keeps absolutely-positioned clones (cards, nodes) in the wrapper's
        // flow — otherwise they collapse the wrapper to 0x0 and break centerAnchor centering.
        if (!document.getElementById(FEEDFORWARD_STYLE_ID)) {
            const sheet = document.createElement("style");
            sheet.id = FEEDFORWARD_STYLE_ID;
            sheet.textContent = ".gradum-feedforward-wrapper > .gradum-feedforward-clone " +
                "{transform: none !important; position: static !important;}";
            document.head.appendChild(sheet);
        }
        if (clone instanceof Element)
            clone.classList.add("gradum-feedforward-clone");
        const wrapper = GradumMovable.create({ content: clone instanceof Element ? clone : undefined });
        wrapper.classList.add("gradum-feedforward-wrapper");
        Object.defineProperty(wrapper, "feedforwardClone", { value: clone, configurable: true });
        return wrapper;
    };
    GradumSelector.prototype.feedforward = function _feedforward(properties = {}) {
        if (properties.removeOnPointerRelease === undefined)
            properties.removeOnPointerRelease = true;
        if (!this.element)
            return;
        const type = properties?.type ?? "___DEFAULT___";
        const feedforwardElements = utils$6.data(this.element).feedforwardElements;
        if (!feedforwardElements)
            return;
        let saved = feedforwardElements.get(type);
        if (!saved) {
            // Feedforwards are visual previews — snapshot the data so MVC/synced elements
            // don't produce a live twin writing through the shared (e.g. Y.js) model.
            const cloneOptions = { snapshotData: true, ...properties?.cloneOptions };
            if (typeof this.element["clone"] === "function")
                saved = this.element["clone"](cloneOptions);
            else
                saved = this.clone(cloneOptions);
            // Positioning wrapper: callers move/rotate the preview through pure CSS
            // transforms on the wrapper, never through the clone's semantic fields.
            if (properties.wrap && saved)
                saved = wrapFeedforwardClone(saved);
            // Register cleanup once per clone, not once per feedforward() call.
            if (properties.removeOnPointerRelease && saved) {
                const savedClone = saved;
                gradum(document.body).on(DefaultEventName.clickEnd, () => {
                    if (typeof savedClone["remove"] === "function")
                        savedClone["remove"]();
                    if (feedforwardElements.get(type) === savedClone)
                        feedforwardElements.delete(type);
                }, { capture: true, once: true });
            }
        }
        // feedforward() is called in hot paths (per pointer event). Re-applying an unchanged
        // parent re-appends the whole subtree each call — custom-element disconnect/reconnect
        // churn and forced reflows. Strip parent when the element is already inside it.
        const stripUnchangedParent = (props) => {
            if (!props?.parent || !saved)
                return props;
            const parentNode = props.parent instanceof GradumSelector ? props.parent.element : props.parent;
            const current = saved instanceof Node ? saved.parentNode : gradum(saved, true).parent;
            if (current === parentNode)
                return { ...props, parent: undefined };
            return props;
        };
        gradum(saved).setProperties(stripUnchangedParent(this.defaultFeedforwardProperties ?? {}))
            .setProperties(stripUnchangedParent({
            ...properties,
            cloneOptions: undefined,
            type: undefined,
            removeOnPointerRelease: undefined,
            wrap: undefined
        }));
        feedforwardElements.set(type, saved);
        gradum(saved).metadata?.set(true, "feedforward");
        gradum(saved).metadata?.set(this.element, "feedforwardOrigin");
        return saved;
    };
    Object.defineProperty(GradumSelector.prototype, "isFeedforward", {
        get: function () {
            return this.metadata?.get("feedforward");
        },
        configurable: true,
        enumerable: true
    });
    Object.defineProperty(GradumSelector.prototype, "feedforwardOrigin", {
        get: function () {
            return this.metadata?.get("feedforwardOrigin");
        },
        configurable: true,
        enumerable: true
    });
    Object.defineProperty(GradumSelector.prototype, "defaultFeedforwardProperties", {
        get: function () {
            if ("defaultFeedforwardProperties" in this.element)
                return this.element.defaultFeedforwardProperties;
            return utils$6.data(this.element).defaultFeedforwardProperties;
        },
        set: function (value) {
            if ("defaultFeedforwardProperties" in this.element)
                this.element.defaultFeedforwardProperties = value;
            utils$6.data(this.element).defaultFeedforwardProperties = value;
        },
        configurable: true,
        enumerable: true
    });
}

/**
 * @enum {Propagation}
 * @group GradumSelector
 * @category Events
 *
 * @description Enum dictating the propagation of an event.
 * @property {Propagation.propagate} propagate - Continue normal propagation.
 * @property {Propagation.stopPropagation} stopPropagation - Stop propagation to parent targets.
 * @property {Propagation.stopImmediatePropagation} stopImmediatePropagation - Stop propagation and prevent any
 * additional listeners on the same target from executing.
 */
exports.Propagation = void 0;
(function (Propagation) {
    Propagation["propagate"] = "propagate";
    Propagation["stopPropagation"] = "stopPropagation";
    Propagation["stopImmediatePropagation"] = "stopImmediatePropagation";
})(exports.Propagation || (exports.Propagation = {}));
/**
 * @group GradumSelector
 * @category Events
 * @description Default set of basic input event types reached by {@link GradumSelector.preventDefaults}.
 * The pointer and wheel events are absent on purpose: the event manager already asks the same question
 * before cancelling those, so a listener for them here would only cancel what is cancelled already.
 */
const BasicInputEvents = [
    "mousedown", "mouseup", "mousemove", "click", "dblclick", "contextmenu",
    "dragstart", "selectstart",
    "touchstart", "touchmove", "touchend", "touchcancel"
];
/**
 * @group GradumSelector
 * @category Events
 * @description Event types that should usually be registered as **non-passive** when you intend to call
 *  * `preventDefault()` (e.g., scroll/touch/pointer interactions).
 */
const NonPassiveEvents = [
    "wheel", "touchstart", "touchmove", "touchend", "touchcancel", "pointerdown", "pointermove", "pointerup", "pointercancel"
];

/**
 * @enum {ClosestOrigin}
 * @group Event Handling
 * @category Event Modes
 *
 * @description Where {@link GradumEvent.closest} starts searching from when looking for a matching
 * ancestor.
 * @property {ClosestOrigin.target} target - Start from the event's target and walk up its ancestors.
 * @property {ClosestOrigin.position} position - Start from the elements under the event position, which
 * also reaches elements the target overlaps but does not descend from.
 */
exports.ClosestOrigin = void 0;
(function (ClosestOrigin) {
    ClosestOrigin["target"] = "target";
    ClosestOrigin["position"] = "position";
})(exports.ClosestOrigin || (exports.ClosestOrigin = {}));

/**
 * @internal
 */
function keyFromArgs(args) {
    if (!args || args.length === 0)
        return "__no_args__";
    return JSON.stringify(args.map((v) => {
        if (typeof v === "function")
            return `function:${v.name}`;
        if (v && typeof v === "object") {
            try {
                return JSON.stringify(Object.entries(v).sort());
            }
            catch {
                return "[[unserializable-object]]";
            }
        }
        return v === undefined ? "undefined" : v;
    }));
}
/**
 * @internal
 */
function cacheKeySymbolFor(name) {
    return Symbol(`__cache__${name}`);
}
/**
 * @internal
 */
function initInvalidation(instance, name, isGetterCache, cacheKey, timeouts, options, deleteFn) {
    // onEvent: attach to instance if it’s an EventTarget, else to document
    if (options.onEvent) {
        const target = typeof instance?.addEventListener === "function" ? instance : document;
        const names = Array.isArray(options.onEvent)
            ? options.onEvent
            : String(options.onEvent).split(/\s+/).filter(Boolean);
        for (const evt of names)
            $(target).on(evt, () => deleteFn());
    }
    // onFieldChange: wrap methods / define property setters to invalidate
    if (options.onFieldChange) {
        const list = Array.isArray(options.onFieldChange)
            ? options.onFieldChange
            : [options.onFieldChange];
        for (const fieldOrFn of list) {
            const fieldName = typeof fieldOrFn === "string" ? fieldOrFn : fieldOrFn.name;
            if (!fieldName)
                continue;
            const desc = getFirstDescriptorInChain(instance, fieldName);
            // If it's a method, wrap it (on the instance) to invalidate before/after
            const existing = instance[fieldName];
            if (typeof existing === "function") {
                const originalFn = existing;
                Object.defineProperty(instance, fieldName, {
                    configurable: true,
                    enumerable: desc?.enumerable ?? true,
                    writable: true,
                    value: function (...args) {
                        deleteFn(); // invalidate first
                        return originalFn.apply(this, args);
                    },
                });
            }
            else {
                // Data / accessor property — define an instance-level accessor that invalidates on set
                const getFallback = () => desc?.get ? desc.get.call(instance) : existing;
                const setFallback = (nv) => {
                    if (desc?.set)
                        desc.set.call(instance, nv);
                    else {
                        // define on instance to shadow proto
                        Object.defineProperty(instance, fieldName, {
                            configurable: true,
                            enumerable: true,
                            writable: true,
                            value: nv,
                        });
                    }
                };
                Object.defineProperty(instance, fieldName, {
                    configurable: true,
                    enumerable: desc?.enumerable ?? true,
                    get() {
                        return getFallback();
                    },
                    set(nv) {
                        deleteFn();
                        setFallback(nv);
                    },
                });
            }
        }
    }
    // onCallback (polling) — clears on a "destroy" event if the instance supports it
    if (options.onCallback) {
        const id = setInterval(() => {
            const res = options.onCallback.call(instance);
            if (res instanceof Promise) {
                res.then((v) => deleteFn(Boolean(v)));
            }
            else {
                deleteFn(Boolean(res));
            }
        }, options.onCallbackFrequency ?? 50);
        if (typeof instance?.addEventListener === "function") {
            instance.addEventListener("destroy", () => clearInterval(id), { once: true });
        }
    }
    // convenience time-based deletion helpers are scheduled where we write cache
}

/**
 * @decorator
 * @function cache
 * @group Decorators
 * @category Cache
 *
 * @description Stage-3 decorator that memorizes expensive reads.
 *
 * **What it does**
 * - **Method**: caches the return value **per unique arguments** (using a stable key from args).
 * - **Getter**: caches the value **once per instance** until invalidated.
 * - **Accessor**: wraps the `get` path like a cached getter; the `set` path invalidates cached value.
 * @param {CacheOptions} [options] - Optional caching configuration to define when to clear it (on event, after
 * timeout, on next frame, on callback, etc.).
 *
 * @example
 * ```ts
 * class IconRenderer {
 *   #value = 0;
 *
 *   // Accessor: cached read; any write invalidates immediately
 *   @cache({clearOnNextFrame: true}) accessor data = {
 *     get: () => this.#value,
 *     set: (v: number) => { this.#value = v; }
 *   };
 *
 *   // Caches per argument list (e.g., same path ⇒ same result until invalidation)
 *   @cache({timeout: 5_000}) async loadSvg(path: string): Promise<string> {
 *     // ...expensive IO
 *     return fetch(path).then(r => r.text());
 *   }
 * }
 * ```
 */
//TODO FIX THEN TEST ON ICON loadSvg
function cache$1(options = {}) {
    return function (value, context) {
        const { kind, name, static: isStatic } = context;
        const key = name;
        const cacheKey = cacheKeySymbolFor(key);
        const setupKey = Symbol(`__cache__setup__${key}`);
        const timeouts = [];
        const deleteCallback = function (hard = true) {
            if (!hard)
                return;
            const slot = this[cacheKey];
            if (!slot)
                return;
            if (slot instanceof Map)
                slot.clear();
            else
                delete this[cacheKey];
            for (const t of timeouts)
                clearTimeout(t);
            timeouts.length = 0;
        };
        // one-time per-instance setup
        const ensureSetup = function () {
            if (this[setupKey])
                return;
            this[setupKey] = true;
            initInvalidation(this, key, kind === "getter" || kind === "accessor", cacheKey, timeouts, options, deleteCallback.bind(this));
        };
        if (kind === "method") {
            const original = value;
            context.addInitializer(function () {
                if (!this[cacheKey])
                    this[cacheKey] = new Map();
            });
            return function (...args) {
                ensureSetup.call(this);
                const map = this[cacheKey] ?? (this[cacheKey] = new Map());
                const k = keyFromArgs(args);
                if (map.has(k))
                    return map.get(k);
                const result = original.apply(this, args);
                map.set(k, result);
                // timeouts/RAF per-entry:
                if (options.timeout) {
                    const tid = setTimeout(() => map.delete(k), options.timeout);
                    timeouts.push(tid);
                }
                if (options.clearOnNextFrame) {
                    const raf = (typeof requestAnimationFrame === "function"
                        ? requestAnimationFrame
                        : (fn) => setTimeout(fn, 0));
                    raf(() => deleteCallback.call(this));
                }
                return result;
            };
        }
        // ---- GETTER -----------------------------------------------------------
        if (kind === "getter") {
            const originalGet = value;
            return function () {
                ensureSetup.call(this);
                if (this[cacheKey] === undefined) {
                    this[cacheKey] = originalGet.call(this);
                    if (options.timeout) {
                        const tid = setTimeout(() => deleteCallback.call(this), options.timeout);
                        timeouts.push(tid);
                    }
                    if (options.clearOnNextFrame) {
                        const raf = (typeof requestAnimationFrame === "function"
                            ? requestAnimationFrame
                            : (fn) => setTimeout(fn, 0));
                        raf(() => deleteCallback.call(this));
                    }
                }
                return this[cacheKey];
            };
        }
        // ---- ACCESSOR (wrap read path; keep set untouched) --------------------
        if (kind === "accessor") {
            const orig = value;
            return {
                get() {
                    ensureSetup.call(this);
                    if (this[cacheKey] === undefined) {
                        const out = orig.get ? orig.get.call(this) : undefined;
                        this[cacheKey] = out;
                        if (options.timeout) {
                            const tid = setTimeout(() => deleteCallback.call(this), options.timeout);
                            timeouts.push(tid);
                        }
                        if (options.clearOnNextFrame) {
                            const raf = (typeof requestAnimationFrame === "function"
                                ? requestAnimationFrame
                                : (fn) => setTimeout(fn, 0));
                            raf(() => deleteCallback.call(this));
                        }
                    }
                    return this[cacheKey];
                },
                set(v) {
                    // when the underlying value changes, invalidate cache immediately
                    deleteCallback.call(this);
                    if (orig.set)
                        orig.set.call(this, v);
                },
                init(initial) {
                    // keep normal accessor init behavior
                    return initial;
                },
            };
        }
    };
}
/**
 * @function clearCache
 * @group Decorators
 * @category Cache
 *
 * @description Clear *all* cache entries created by `@cache` on an instance.
 * @param {any} instance - The instance for which the cache should be cleared.
 */
function clearCache(instance) {
    for (const sym of Object.getOwnPropertySymbols(instance)) {
        if (String(sym).startsWith("Symbol(__cache__")) {
            delete instance[sym];
        }
    }
}
/**
 * @function clearCacheEntry
 * @group Decorators
 * @category Cache
 *
 * @description Clear a specific cache entry for a given method, function, or getter.
 * @param {any} instance - The instance for which the cache should be cleared.
 * @param {string | Function} field - The name (or the function itself) of the field to clear.
 */
function clearCacheEntry(instance, field) {
    const name = typeof field === "function" ? field.name : field;
    const sym = Object.getOwnPropertySymbols(instance).find((s) => String(s) === `Symbol(__cache__${name})`);
    if (sym)
        delete instance[sym];
}

/**
 * @class GradumEvent
 * @group Event Handling
 * @category GradumEvents
 *
 * @extends Event
 * @description The base class for every event the {@link GradumEventManager} fires. On top of a native
 * [Event](https://developer.mozilla.org/en-US/docs/Web/API/Event) it carries the pointer position, the
 * click mode, the input device, the keys held at the time, and the tool the event is attributed to. It
 * also knows how to map screen coordinates into document space, so handlers running under a panned or
 * zoomed canvas can read {@link GradumEvent.scaledPosition} instead of doing the maths themselves.
 */
let GradumEvent = (() => {
    let _classSuper = Event;
    let _instanceExtraInitializers = [];
    let _closest_decorators;
    let _closestPiece_decorators;
    let _get_scaledPosition_decorators;
    return class GradumEvent extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _closest_decorators = [cache$1()];
            _closestPiece_decorators = [cache$1()];
            _get_scaledPosition_decorators = [cache$1()];
            __esDecorate(this, null, _closest_decorators, { kind: "method", name: "closest", static: false, private: false, access: { has: obj => "closest" in obj, get: obj => obj.closest }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _closestPiece_decorators, { kind: "method", name: "closestPiece", static: false, private: false, access: { has: obj => "closestPiece" in obj, get: obj => obj.closestPiece }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _get_scaledPosition_decorators, { kind: "getter", name: "scaledPosition", static: false, private: false, access: { has: obj => "scaledPosition" in obj, get: obj => obj.scaledPosition }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        /**
         * @description The event manager that fired this event.
         */
        eventManager = __runInitializers(this, _instanceExtraInitializers);
        /**
         * @description The name of the tool this event is attributed to, or `undefined` when no tool was
         * current. Resolve it to the tool itself with {@link GradumEvent.tool}.
         */
        toolName;
        /**
         * @description The name this event was dispatched under, such as `gradum-click`.
         */
        eventName;
        /**
         * @description The name of the input event behind this one. On an interact event, it names the event it
         * accompanies, such as `gradum-drag`. On any other event, it equals {@link GradumEvent.eventName}.
         */
        inputEventName;
        /**
         * @description The pointer button or input mode this event belongs to.
         */
        clickMode;
        /**
         * @description The device that produced this event.
         */
        inputDevice;
        /**
         * @description The keys held down when the event fired.
         */
        keys;
        /**
         * @description The screen position the event was fired from.
         */
        position;
        /**
         * @description Everything this event was dispatched over, innermost first: the composed path with any
         * objects reported by a {@link GradumSelector.hitResolver} spliced in ahead of the element that reported
         * them. Equal to `composedPath()` when nothing resolved. Move events carry the z-stack under the pointer
         * instead, which is what they are dispatched over.
         */
        dispatchPath = [];
        /**
         * @description The objects a {@link GradumSelector.hitResolver} reported at this event's position,
         * topmost first, or empty when the pointer only touched real elements.
         */
        hits = [];
        /**
         * @readonly
         * @description The most specific thing the event actually hit: the topmost object reported by a
         * {@link GradumSelector.hitResolver}, or {@link GradumEvent.target} when no resolver contributed. Use it
         * over `target` when the thing interacted with might have been painted inside an element rather than
         * being one — reading it costs nothing when nothing is.
         */
        get hitTarget() {
            return this.hits[0] ?? this.target;
        }
        /**
         * @description Whether {@link GradumEvent.scaledPosition} and its per-pointer equivalents actually
         * scale, or hand back the raw position. Assign a callback to decide per read — useful when a canvas
         * is only sometimes transformed. Defaults to `true`.
         */
        authorizeScaling;
        /**
         * @description How a screen position is mapped into document space. Assign it to make events aware of
         * a panned or zoomed canvas. Defaults to returning the position unchanged.
         */
        scalePosition;
        /**
         * @constructor
         * @description Create a Gradum event. Anything left out of `properties` falls back to the current
         * state of {@link GradumEventManager.instance}.
         * @param {GradumEventProperties} properties - The event's name, position, and input context.
         */
        constructor(properties) {
            super(properties.eventName, { bubbles: true, cancelable: true, ...properties.eventInitDict });
            this.eventManager = properties.eventManager ?? GradumEventManager.instance;
            this.authorizeScaling = properties.authorizeScaling ?? true;
            this.scalePosition = properties.scalePosition ?? ((position) => position);
            this.clickMode = properties.clickMode ?? GradumEventManager.instance.currentClick;
            this.inputDevice = properties.inputDevice ?? exports.InputDevice.unknown;
            //Copied, not referenced: the manager's list is one array it pushes to and splices from for the life
            //of the page, so an event holding it would report the keys held now rather than the keys held when
            //it fired — which anything reading it after the fact would get wrong.
            this.keys = [...(properties.keys ?? GradumEventManager.instance.currentKeys)];
            this.eventName = properties.eventName;
            this.inputEventName = properties.inputEventName ?? properties.eventName;
            this.position = properties.position;
            this.toolName = properties.toolName;
        }
        /**
         * @readonly
         * @description The tool associated with this event, or `null` if the event carries no tool name.
         */
        get tool() {
            if (!this.toolName || !(this.eventManager instanceof GradumEventManager))
                return null;
            return this.eventManager.getToolByName(this.toolName);
        }
        closest(type, strict = true, from = exports.ClosestOrigin.target) {
            const elements = this.closestOrigins(from);
            const strictElement = strict instanceof Element ? strict : null;
            const isStrict = strict === true || strictElement !== null;
            //Any other class may be a piece's. If no piece of it is found, the class is matched against the objects.
            const holder = typeof type === "function" ? this.findClosestPiece(type, strict, from)?.[0] : undefined;
            if (holder)
                return holder;
            const ctor = typeof type === "string" ? customElements.get(type) : type;
            for (let element of elements) {
                if (!ctor) {
                    // No registered custom element for the string — CSS selector fallback. Selectors cannot match
                    // an object that was never in the DOM, so hits are skipped and the element behind them wins.
                    if (!(element instanceof Element))
                        continue;
                    const match = element.closest(type);
                    if (match && (!isStrict || this.isPositionInsideElement(this.position, strictElement ?? match)))
                        return match;
                    continue;
                }
                // Climbs with `parent`, so a hit target reaches the element that drew it and carries on up.
                while (element && !((element instanceof ctor)
                    && (!isStrict || this.isPositionInsideElement(this.position, strictElement ?? element))))
                    element = gradum(element, true).parent;
                if (element)
                    return element;
            }
            return null;
        }
        /**
         * @function closestPiece
         * @template {GradumView | GradumOperator | GradumHandler} T - The kind of piece to look for.
         * @description Find the nearest piece of the given class — view, operator, interactor, tool, constrainer, or
         * handler. The same search as {@link closest} with a piece class, returning the piece rather than the element
         * holding it.
         * @param {new (...args: any[]) => T} type - The piece class to match.
         * @param {Element | boolean} [strict=true] - When `true`, the element holding the piece must also contain the
         * event position. Pass an `Element` to test against that element's bounds instead, or `false` to skip it.
         * @param {ClosestOrigin} [from=ClosestOrigin.target] - Where to start searching from.
         * @returns {T | null} The nearest matching piece, or `null` if there is none.
         */
        closestPiece(type, strict = true, from = exports.ClosestOrigin.target) {
            return this.findClosestPiece(type, strict, from)?.[1] ?? null;
        }
        /**
         * @private
         * @function findClosestPiece
         * @description The nearest object holding a piece of the given class, with that piece. Shared by
         * {@link closest} and {@link closestPiece}. Climbs with `parent`, so a hit target reaches the element that drew
         * it and carries on up.
         * @param {new (...args: any[]) => object} type - The piece class to match.
         * @param {Element | boolean} strict - Whether, or against what, to test the event position.
         * @param {ClosestOrigin} from - Where to start searching from.
         * @returns {[object, object] | undefined} The holder and its piece, or `undefined` if there is none.
         */
        findClosestPiece(type, strict = true, from = exports.ClosestOrigin.target) {
            if (typeof type !== "function" || type === Element || type.prototype instanceof Element)
                return undefined;
            const strictElement = strict instanceof Element ? strict : null;
            const isStrict = strict === true || strictElement !== null;
            for (let element of this.closestOrigins(from)) {
                for (; element; element = gradum(element, true).parent) {
                    const piece = gradum(element, true).findPiece(type);
                    if (piece && (!isStrict || this.isPositionInsideElement(this.position, strictElement ?? element)))
                        return [element, piece];
                }
            }
            return undefined;
        }
        /**
         * @private
         * @function closestOrigins
         * @description The objects a `closest` search starts from. Starts from hitTarget rather than target, so a match
         * painted inside an element is found before the element itself; falls back to target when nothing was hit.
         * @param {ClosestOrigin} from - Where to start searching from.
         * @returns {any[]} The starting objects, in order.
         */
        closestOrigins(from) {
            return from === exports.ClosestOrigin.target ? [this.hitTarget]
                : [...this.hits, ...(this.position ? document.elementsFromPoint(this.position.x, this.position.y) : [])];
        }
        /**
         * @private
         * @function isPositionInsideElement
         * @description Check whether a position falls within an element's bounding box.
         * @param {Point} position - The position to test.
         * @param {Element} element - The element whose bounds are tested against.
         * @returns {boolean} Whether the position is inside the element.
         */
        isPositionInsideElement(position, element) {
            //A hit target has no rect to test unless it chooses to expose one — and it does not need to: it only
            //exists here because a resolver reported it at this very position, so containment is already settled.
            if (typeof element?.getBoundingClientRect !== "function")
                return true;
            const rect = element.getBoundingClientRect();
            return position.x >= rect.left && position.x <= rect.right
                && position.y >= rect.top && position.y <= rect.bottom;
        }
        /**
         * @readonly
         * @description The element the event was fired on, or the document when there is no element target.
         */
        get target() {
            return super.target || document;
        }
        /**
         * @readonly
         * @description The event position in document space, obtained by running {@link GradumEvent.position}
         * through `scalePosition`. Falls back to the raw position when scaling is not authorized.
         */
        get scaledPosition() {
            if (!this.scalingAuthorized)
                return this.position;
            return this.scalePosition(this.position);
        }
        /**
         * @readonly
         * @description Whether scaled positions are computed for this event. Resolves `authorizeScaling`,
         * calling it first if it is a callback.
         */
        get scalingAuthorized() {
            return typeof this.authorizeScaling == "function" ? this.authorizeScaling() : this.authorizeScaling;
        }
        /**
         * @protected
         * @function scalePositionsMap
         * @description Map every point in a per-pointer map into document space. Used by
         * {@link GradumDragEvent} to expose scaled variants of its position maps.
         * @param {GradumMap<number, Point>} [positions] - Positions keyed by pointer id.
         * @returns {GradumMap<number, Point>} A new map with each position scaled. The input is unchanged.
         */
        scalePositionsMap(positions) {
            return positions.mapValues((key, position) => this.scalePosition(position));
        }
    };
})();

/**
 * @class ListenerSet
 * @group Components
 * @category Data Structures
 *
 * @template {Node} TargetType - The type of the event target.
 * @template {ListenerCallback<TargetType>} CallbackType - The type of the callback executed by this listener.
 * @description Collection of {@link Listener} instances indexed by event type.
 * Provides helpers to add/remove/query listeners and to remove listeners matching criteria.
 */
class ListenerSet {
    /**
     * @description Map from event type to a set of listeners registered for that type.
     */
    listeners = new Map();
    /**
     * @description Flattened array of all listeners in the set.
     * @readonly
     */
    get listenersArray() {
        const listeners = [];
        for (const set of this.listeners.values()) {
            for (const entry of set.values()) {
                listeners.push(entry);
            }
        }
        return listeners;
    }
    addListener(value) {
        if (typeof value === "object" && !(value instanceof Listener))
            value = new Listener(value);
        if (!value.type)
            return;
        if (!this.listeners.has(value.type))
            this.listeners.set(value.type, new Set());
        this.listeners.get(value.type).add(value);
    }
    removeListener(value) {
        if (!value)
            return;
        if (value instanceof Listener)
            this.listeners.get(value.type)?.delete(value);
        else {
            const listener = this.listenersArray.find(listener => listener.callback === value);
            if (!listener)
                return;
            this.listeners.get(listener.type)?.delete(listener);
        }
    }
    /**
     * @function removeMatchingListeners
     * @description Removes all listeners that match the provided properties (see {@link Listener.match}).
     * @param {MatchListenerProperties<TargetType, CallbackType>} [matchingProperties={}] - Properties to match.
     */
    removeMatchingListeners(matchingProperties = {}) {
        this.getListeners(matchingProperties).forEach((listener) => {
            // listener.target?.removeEventListener(listener.type, listener.bundledListener, listener.options);
            this.removeListener(listener);
        });
    }
    /**
     * @function getListeners
     * @description Returns all listeners matching the provided properties (see {@link Listener.match}).
     * @param {MatchListenerProperties<TargetType, CallbackType>} [matchingProperties={}] - Properties to match.
     * @returns {Listener[]} Matching listeners.
     */
    getListeners(matchingProperties = {}) {
        return this.listenersArray.filter(listener => listener.match(matchingProperties));
    }
    /**
     * @function getListenersByType
     * @description Returns the set of listeners registered for the given event type.
     * @param {string} type - Event type.
     * @returns {Set<Listener<TargetType, CallbackType>>} Set of listeners for that type.
     */
    getListenersByType(type) {
        if (!type || !this.listeners.has(type))
            return new Set();
        return this.listeners.get(type);
    }
}

/**
 * @function textToElement
 * @group Utilities
 * @category DOM
 *
 * @description Parse a string of HTML into a live element. Only the first top-level element of the string is
 * returned, so wrap multiple siblings in a container if you need all of them.
 * @param {string} text - The markup to parse.
 * @returns {Element} The parsed element, or `undefined` if the string held no element.
 */
function textToElement(text) {
    let wrapper = document.createElement("div");
    wrapper.innerHTML = text;
    return wrapper.children[0];
}
/**
 * @function createProxy
 * @group Utilities
 * @category DOM
 *
 * @template {object} SelfType - The type of the primary object.
 * @template {object} ProxiedType - The type of the fallback object.
 * @description Combine two objects into one, without copying anything. Reads and writes go to the first
 * object when it already has the property, and fall through to the second otherwise — so the first shadows
 * the second, and both stay live rather than being snapshotted.
 * @param {SelfType} self - The primary object, consulted first.
 * @param {ProxiedType} proxied - The fallback object, used for anything the primary lacks.
 * @returns {SelfType & ProxiedType} A proxy exposing both objects as one.
 */
function createProxy(self, proxied) {
    return new Proxy(self, {
        get(target, prop, receiver) {
            if (prop in target)
                return Reflect.get(target, prop, receiver);
            if (prop in proxied)
                return Reflect.get(proxied, prop, receiver);
            return undefined;
        },
        set(target, prop, value, receiver) {
            if (prop in target)
                return Reflect.set(target, prop, value, receiver);
            return Reflect.set(proxied, prop, value, receiver);
        }
    });
}
/**
 * @internal
 * @description The `<input>` types that are not text entry. Everything else an `<input>` can be — including
 * a type the browser does not recognise, which it reports as `"text"` — is somewhere you can type.
 */
const nonTextInputTypes = new Set(["button", "checkbox", "color", "file", "hidden", "image", "radio",
    "range", "reset", "submit"]);
/**
 * @function isTextEntry
 * @group Utilities
 * @category DOM
 *
 * @description Whether a node is somewhere the platform lets you type: a text `<input>`, a `<textarea>`, or
 * anything editable in place. The browser answers this itself, so no element has to say so.
 * @param {any} node - The node to test.
 * @returns {boolean} Whether it is text entry.
 */
function isTextEntry(node) {
    if (typeof HTMLElement === "undefined" || !(node instanceof HTMLElement))
        return false;
    if (node.isContentEditable)
        return true;
    if (node instanceof HTMLTextAreaElement)
        return true;
    return node instanceof HTMLInputElement && !nonTextInputTypes.has(node.type);
}

/**
 * @internal
 * @class EventFunctionsUtils
 * @description Shared helpers and per-element state behind the event functions on {@link GradumSelector}.
 */
class EventFunctionsUtils {
    //Keyed by object rather than by Node: a hit resolver can contribute targets that were never in the DOM,
    //and those take part in dispatch exactly like elements do.
    dataMap = new WeakMap;
    data(element) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element || !this.dataMap.has(element)) {
            const entry = {
                boundListeners: new ListenerSet(),
                preventDefaultListeners: {},
            };
            if (element)
                this.dataMap.set(element, entry);
        }
        return this.dataMap.get(element);
    }
    /**
     * @function peek
     * @description The listener state already held against an object, without creating it. Use it for reads
     * that must not allocate — walking a parent chain touches every ancestor.
     * @param {object} element - The object to look up.
     * @returns {ObjectListeners} The entry, or `undefined` when the object has none.
     */
    peek(element) {
        if (element instanceof GradumSelector)
            element = element.element;
        return element ? this.dataMap.get(element) : undefined;
    }
    getBoundListenersSet(element) {
        let set = this.data(element).boundListeners;
        if (!set) {
            set = new ListenerSet();
            this.data(element).boundListeners = set;
        }
        return set;
    }
    getBoundListeners(properties) {
        if (!properties.target)
            return [];
        if (!properties.manager)
            properties.manager = GradumEventManager.instance;
        return this.getBoundListenersSet(properties.target).getListeners({
            ...properties,
            optionsToSkip: ["checkConstrainers", "solveConstrainers"]
        });
    }
    getPreventDefaultListeners(element) {
        let map = this.data(element).preventDefaultListeners;
        if (!map) {
            map = {};
            this.data(element).preventDefaultListeners = map;
        }
        return map;
    }
    /**
     * @function shouldPreventDefaults
     * @description Whether the manager may cancel the browser's own handling of an interaction that started
     * on this node.
     *
     * Answered by the nearest thing up the tree with an opinion: an element that has been given
     * {@link GradumSelector.preventDefaults} decides for itself and everything inside it, and failing that
     * text entry decides for itself — cancelling the default of a press on a field is how the platform is
     * told not to move focus, place the caret, or extend a selection as the pointer drags. Nothing above
     * saying otherwise, the manager's own settings have the last word.
     * @param {any} target - What the interaction started on.
     * @param {string} [type] - The event type being decided, for a node that answers with a function.
     * @param {Event} [e] - The event being decided, likewise.
     * @returns {boolean} Whether the default may be cancelled.
     */
    shouldPreventDefaults(target, type, e) {
        let node = target;
        while (node) {
            const set = this.peek(node)?.preventDefaults;
            if (typeof set === "function")
                return !!set(type, e);
            if (set !== undefined)
                return set;
            if (isTextEntry(node))
                return false;
            //The same climb a dispatch makes, plus the hop a shadow root needs: its host is not its parent,
            //and without it a field inside a component would answer for nothing above itself.
            node = parentOf(node) ?? node.host;
        }
        return true;
    }
    /**
     * @function reachPreventDefaults
     * @description Bind a listener per event type so the node's {@link GradumSelector.preventDefaults}
     * decision reaches the events the event manager never sees — selecting, dragging, the context menu.
     * Replaces whatever the last call bound, and binds nothing when the decision is an outright no.
     * @param {GradumSelector} selector - The node to bind on.
     * @param {PreventDefaultOptions} options - Which events to reach, and what else to do with them.
     */
    reachPreventDefaults(selector, options) {
        const element = selector.element;
        if (!element)
            return;
        //Whatever the last setting bound is taken off first: the types may have changed, and a node told
        //not to prevent anything should be left with nothing bound at all.
        const listeners = this.getPreventDefaultListeners(element);
        for (const [type, listener] of Object.entries(listeners)) {
            selector.removeListener(type, listener);
            delete listeners[type];
        }
        if (this.peek(element)?.preventDefaults === false)
            return;
        const manager = options.manager ?? GradumEventManager.instance;
        const phase = options.phase ?? "capture";
        const stop = options.stop ?? false;
        const nonPassive = new Set(NonPassiveEvents);
        for (const type of new Set(options.types ?? BasicInputEvents)) {
            const handler = (event) => {
                //Resolved from what the event landed on rather than from the node this is bound to, so a
                //blanket setting high up no longer reaches into the fields inside it.
                if (!this.shouldPreventDefaults(event.target ?? element, type, event))
                    return false;
                event.preventDefault?.();
                if (stop === "immediate")
                    event.stopImmediatePropagation?.();
                else if (stop === "stop")
                    event.stopPropagation?.();
                return true;
            };
            listeners[type] = handler;
            const listenerOptions = {};
            if (phase === "capture")
                listenerOptions.capture = true;
            if (nonPassive.has(type))
                listenerOptions.passive = false;
            selector.on(type, handler, listenerOptions, manager);
        }
    }
    /**
     * @function bypassManager
     * @description Stand the manager down for an element, as far as that element asked for.
     *
     * What the predicate returns says what to *bypass*, which is what the name and the one consumer both
     * read it as — `true` stands the manager down, `false` leaves it alone. A lock is a veto over the
     * manager's own settings, so bypassing is locking the vetoed parts **off**, and not bypassing is no
     * lock at all rather than a lock of every part on: a lock also names its origin, which the manager
     * reads to decide whether a press landed outside what it locked.
     * @param {Node} element - The element asking.
     * @param {GradumEventManager} eventManager - The manager to stand down.
     * @param {boolean | GradumEventManagerStateProperties} bypassResults - What to bypass: `true` for all
     * of it, `false` for none, or a field per part.
     */
    bypassManager(element, eventManager, bypassResults) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element)
            return;
        const bypass = typeof bypassResults === "boolean"
            ? { enabled: bypassResults, preventDefaultWheel: bypassResults,
                preventDefaultMouse: bypassResults, preventDefaultTouch: bypassResults }
            : { enabled: bypassResults.enabled ?? false,
                preventDefaultWheel: bypassResults.preventDefaultWheel ?? false,
                preventDefaultMouse: bypassResults.preventDefaultMouse ?? false,
                preventDefaultTouch: bypassResults.preventDefaultTouch ?? false };
        if (!bypass.enabled && !bypass.preventDefaultWheel
            && !bypass.preventDefaultMouse && !bypass.preventDefaultTouch) {
            eventManager.unlock();
            return;
        }
        //Each part asked for is vetoed off; the rest are left for the manager's own settings to answer.
        eventManager.lock(element, {
            enabled: bypass.enabled ? false : undefined,
            preventDefaultWheel: bypass.preventDefaultWheel ? false : undefined,
            preventDefaultMouse: bypass.preventDefaultMouse ? false : undefined,
            preventDefaultTouch: bypass.preventDefaultTouch ? false : undefined,
        });
    }
    //TODO FIX IDK
    processPropagation(currentPropagation, storedPropagation = exports.Propagation.propagate, defaultPropagation = exports.Propagation.stopPropagation) {
        const orderedValues = [
            exports.Propagation.propagate,
            exports.Propagation.stopPropagation,
            exports.Propagation.stopImmediatePropagation
        ];
        if (!orderedValues.includes(currentPropagation))
            currentPropagation = defaultPropagation;
        return orderedValues.indexOf(currentPropagation) <= orderedValues.indexOf(storedPropagation)
            ? storedPropagation : currentPropagation;
    }
}

/**
 * @function closestPointOnSegment
 * @group Utilities
 * @category Geometry
 *
 * @description Find the point of a line segment nearest to a given point. The result is clamped to the
 * segment, so it never lands on the infinite line beyond the endpoints.
 * @param {Point} p - The point to measure from.
 * @param {Point} a - Start of the segment.
 * @param {Point} b - End of the segment.
 * @returns {Point} A new point on the segment; the arguments are left unchanged. A zero-length segment
 * returns `a` itself.
 */
function closestPointOnSegment(p, a, b) {
    const ab = b.sub(a);
    const ap = p.sub(a);
    const abLen2 = ab.x * ab.x + ab.y * ab.y;
    if (abLen2 <= 1e-12)
        return a;
    let t = (ap.x * ab.x + ap.y * ab.y) / abLen2;
    t = Math.max(0, Math.min(1, t));
    return new Point(a.x + ab.x * t, a.y + ab.y * t);
}
/**
 * @function intersectSegments
 * @group Utilities
 * @category Geometry
 *
 * @description Find where two line segments cross, if they do. Only a crossing within both segments counts;
 * an intersection that would fall beyond either one is not reported.
 * @param {Point} a - Start of the first segment.
 * @param {Point} b - End of the first segment.
 * @param {Point} c - Start of the second segment.
 * @param {Point} d - End of the second segment.
 * @returns {Point} A new point at the crossing, or `null` if the segments do not cross. Parallel segments
 * always return `null`, including collinear ones that overlap.
 */
function intersectSegments(a, b, c, d) {
    const r = b.sub(a);
    const s = d.sub(c);
    const rxs = r.x * s.y - r.y * s.x;
    if (Math.abs(rxs) < 1e-12)
        return null; // parallel (ignore collinear)
    const q_p = c.sub(a);
    const t = (q_p.x * s.y - q_p.y * s.x) / rxs;
    const u = (q_p.x * r.y - q_p.y * r.x) / rxs;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1)
        return new Point(a.x + t * r.x, a.y + t * r.y);
    return null;
}

/**
 * @function isPointInConvexPolygon
 * @group Utilities
 * @category Geometry
 *
 * @description Check whether a point lies inside a convex polygon, borders included.
 * *Note: the polygon must be convex; a concave one gives wrong answers.*
 * @param {Point} p - The point to test.
 * @param {Point[]} poly - The polygon's vertices, in order around its outline.
 * @returns {boolean} `true` if the point is inside or on the border.
 */
function isPointInConvexPolygon(p, poly) {
    let sign = 0;
    for (let i = 0; i < poly.length; i++) {
        const a = poly[i];
        const b = poly[(i + 1) % poly.length];
        const ab = b.sub(a);
        const ap = p.sub(a);
        const z = ab.x * ap.y - ab.y * ap.x;
        if (Math.abs(z) < 1e-12)
            continue;
        const s = z > 0 ? 1 : -1;
        if (sign === 0)
            sign = s;
        else if (sign !== s)
            return false;
    }
    return true;
}
/**
 * @function segmentIntersectsPolygon
 * @group Utilities
 * @category Geometry
 *
 * @description Find where a line segment first meets a polygon. A segment lying wholly inside the polygon
 * crosses no edge, so one of its endpoints is returned instead — meaning a non-null result means "touches",
 * not strictly "crosses an edge".
 * @param {Point} a - Start of the segment.
 * @param {Point} b - End of the segment.
 * @param {Point[]} poly - The polygon's vertices, in order around its outline.
 * @returns {Point | null} The meeting point, or `null` if the segment misses the polygon entirely.
 */
function segmentIntersectsPolygon(a, b, poly) {
    for (let i = 0; i < poly.length; i++) {
        const c = poly[i];
        const d = poly[(i + 1) % poly.length];
        const hit = intersectSegments(a, b, c, d);
        if (hit)
            return hit;
    }
    if (isPointInConvexPolygon(a, poly))
        return a;
    if (isPointInConvexPolygon(b, poly))
        return b;
    return null;
}
/**
 * @function projectPolygonOntoAxis
 * @group Utilities
 * @category Geometry
 *
 * @description Flatten a polygon onto an axis and return the span it covers there. This is the building block
 * of the separating-axis test in {@link hasSeparatingAxisForPolygons}.
 * @param {Point[]} points - The polygon's vertices.
 * @param {Point} axis - The axis to project onto. Need not be normalized.
 * @returns {[number, number]} The minimum and maximum positions along the axis.
 */
function projectPolygonOntoAxis(points, axis) {
    const len = Math.hypot(axis.x, axis.y) || 1;
    const ux = axis.x / len, uy = axis.y / len;
    let min = Infinity, max = -Infinity;
    for (const p of points) {
        const v = p.x * ux + p.y * uy;
        if (v < min)
            min = v;
        if (v > max)
            max = v;
    }
    return [min, max];
}
/**
 * @function hasSeparatingAxisForPolygons
 * @group Utilities
 * @category Geometry
 *
 * @description Check whether any edge of the first polygon yields an axis that separates the two, proving
 * they cannot overlap. This is one half of the test — it must be run both ways round, which is what
 * {@link polygonsIntersect} does.
 * @param {Point[]} polyA - The polygon whose edges supply the candidate axes.
 * @param {Point[]} polyB - The polygon to test against.
 * @returns {boolean} `true` if a separating axis exists, meaning the polygons are apart.
 */
function hasSeparatingAxisForPolygons(polyA, polyB) {
    for (let i = 0; i < polyA.length; i++) {
        const p1 = polyA[i];
        const p2 = polyA[(i + 1) % polyA.length];
        const edge = p2.sub(p1);
        const axis = new Point(-edge.y, edge.x);
        const [aMin, aMax] = projectPolygonOntoAxis(polyA, axis);
        const [bMin, bMax] = projectPolygonOntoAxis(polyB, axis);
        if (aMax < bMin || bMax < aMin)
            return true;
    }
    return false;
}
/**
 * @function polygonsIntersect
 * @group Utilities
 * @category Geometry
 *
 * @description Check whether two convex polygons overlap, using the separating-axis test in both directions.
 * *Note: both polygons must be convex.*
 * @param {Point[]} a - The first polygon's vertices.
 * @param {Point[]} b - The second polygon's vertices.
 * @returns {boolean} `true` if the polygons overlap.
 */
function polygonsIntersect(a, b) {
    return !hasSeparatingAxisForPolygons(a, b) && !hasSeparatingAxisForPolygons(b, a);
}

/**
 * @function aabbCorners
 * @group Utilities
 * @category Geometry
 *
 * @description List the four corners of an axis-aligned rectangle, in clockwise order starting top-left.
 * Use it to feed a `DOMRect` into the polygon helpers, which expect point lists.
 * @param {DOMRect} r - The rectangle to read.
 * @returns {[Point, Point, Point, Point]} The corners: top-left, top-right, bottom-right, bottom-left.
 */
function aabbCorners(r) {
    const x0 = r.x, y0 = r.y;
    const x1 = r.x + r.width, y1 = r.y + r.height;
    return [new Point(x0, y0), new Point(x1, y0), new Point(x1, y1), new Point(x0, y1)];
}
/**
 * @function closestPointOnAabb
 * @group Utilities
 * @category Geometry
 *
 * @description Find the point of an axis-aligned rectangle nearest to a given point. A point already inside
 * the rectangle is returned unchanged, so the result is the point itself rather than a point on the border —
 * use {@link closestPointOnEdge} when you always want a point on the outline.
 * @param {Point} p - The point to measure from.
 * @param {DOMRect} r - The rectangle to measure against.
 * @returns {Point} A new point; neither argument is modified.
 */
function closestPointOnAabb(p, r) {
    const x0 = r.x, y0 = r.y;
    const x1 = r.x + r.width, y1 = r.y + r.height;
    const x = Math.max(x0, Math.min(x1, p.x));
    const y = Math.max(y0, Math.min(y1, p.y));
    return new Point(x, y);
}

/**
 * @function css
 * @group Utilities
 * @category CSS
 *
 * @description Tagged template that joins a CSS template literal into one string. It exists mainly so editors
 * syntax-highlight and format the rules inside the literal; the interpolated values are inserted as-is.
 * @param {TemplateStringsArray} strings - The literal's static parts, supplied by the tagged template.
 * @param {...any[]} values - The interpolated values, supplied by the tagged template.
 * @returns {string} The assembled CSS.
 *
 * @example
 * ```ts
 * const styles = css`
 *    .my-class { color: ${color}; }
 * `;
 * ```
 */
function css(strings, ...values) {
    let str = "";
    strings.forEach((string, i) => {
        str += string + (values[i] || '');
    });
    return str;
}

/**
 * @class GradumRect
 * @group Components
 * @category Data Structures
 *
 * @extends DOMRect
 * @description A rectangle that can be rotated, unlike the axis-aligned
 * [DOMRect](https://developer.mozilla.org/en-US/docs/Web/API/DOMRect) it extends. Its geometry helpers
 * ({@link GradumRect.closestPoint}, {@link GradumRect.distanceTo}, {@link GradumRect.overlaps}) all
 * account for the rotation, and accept a point, a segment, or another rect.
 */
class GradumRect extends DOMRect {
    /**
     * @description The rectangle's rotation in radians, about its {@link GradumRect.anchor}.
     */
    angleRad = 0;
    /**
     * @description The point of the rectangle that `x` and `y` give the position of, and that it turns
     * about. Defaults to `Anchor.TopLeft`, which is what makes an unrotated rectangle read exactly like the
     * `DOMRect` it extends.
     *
     * Every other reading resolves through it — `left`, `top`, `right` and `bottom` included — so a
     * rectangle describes the same box whichever anchor it carries. Use
     * {@link GradumRect.withAnchor} to get an equivalent rectangle stated from a different one.
     */
    anchor;
    /**
     * @constructor
     * @description Create a rectangle. Give either `angleRad` or `angleDeg` to rotate it; omitting both
     * leaves it axis-aligned.
     * @param {GradumRectProperties} [properties={}] - The rectangle's position, size, rotation, and anchor.
     */
    constructor(properties = {}) {
        super(properties.x ?? 0, properties.y ?? 0, properties.width ?? 0, properties.height ?? 0);
        if (properties.angleRad !== undefined)
            this.angleRad = properties.angleRad;
        else if (properties.angleDeg !== undefined)
            this.angleDeg = properties.angleDeg;
        this.anchor = properties.anchor instanceof AnchorPoint
            ? properties.anchor : new AnchorPoint(properties.anchor ?? exports.Anchor.TopLeft);
    }
    /**
     * @function fromSegment
     * @static
     * @description Build a rectangle covering the segment between two points: centred on the segment,
     * as long as it, and rotated to match its direction.
     * @param {Point} a - The segment's start.
     * @param {Point} b - The segment's end.
     * @param {number} [thickness=1] - The rectangle's height, across the segment.
     * @param {GradumRectProperties} [properties={}] - Extra properties. The computed rotation wins over
     * any angle given here.
     * @returns {GradumRect} The rectangle covering the segment.
     */
    static fromSegment(a, b, thickness = 1, properties = {}) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const length = Math.hypot(dx, dy);
        const angleRad = Math.atan2(dy, dx);
        const mid = new Point((a.x + b.x) / 2, (a.y + b.y) / 2);
        //Anchored and turned about the segment's midpoint, which is what keeps it lying along the segment.
        const { anchor, ...rest } = properties;
        const rect = new GradumRect({
            x: mid.x, y: mid.y, width: length, height: thickness,
            anchor: exports.Anchor.Center, ...rest, angleRad
        });
        //Restated from the anchor asked for, rather than simply labelled with it — the midpoint is the
        //centre, and calling it the top-left would move the rectangle off the segment.
        return anchor === undefined ? rect : rect.withAnchor(anchor);
    }
    /**
     * @function fromDOMRect
     * @static
     * @description Build a rectangle from a plain `DOMRect`, such as one returned by
     * `getBoundingClientRect()`.
     * @param {DOMRect} rect - The rect to copy position and size from.
     * @param {GradumRectProperties} [properties={}] - Extra properties, such as a rotation to apply.
     * @returns {GradumRect} The converted rectangle.
     */
    static fromDOMRect(rect, properties = {}) {
        const { anchor, ...rest } = properties;
        //A `DOMRect`'s x and y are its top-left, so that is what the conversion starts from whatever anchor
        //is asked for — restating it afterwards keeps it over the same box.
        const converted = new GradumRect({
            x: rect.x, y: rect.y, width: rect.width, height: rect.height, ...rest, anchor: exports.Anchor.TopLeft
        });
        return anchor === undefined ? converted : converted.withAnchor(anchor);
    }
    /**
     * @function of
     * @static
     * @description Where an object is and which way it faces, whatever kind of object it is:
     * - what its `getBoundingClientRect()` returns, if that is a {@link GradumRect}, since it already carries
     *   its rotation;
     * - otherwise, a rectangle built from its `position`, `size` (or `width` and `height`), `rotation` and
     *   `anchor` (top-left by default). Read inside an `@effect`, these subscribe it when they are signals,
     *   which a plain `getBoundingClientRect()` doesn't;
     * - otherwise, its painted box, unrotated.
     * @param {any} object - The element or object to measure.
     * @returns {GradumRect} The rectangle, or `undefined` for something with no position or no area.
     *
     * @example
     * ```ts
     * GradumRect.of(square).overlaps(GradumRect.of(line));
     * ```
     */
    static of(object) {
        const declared = GradumRect.declaredOf(object);
        if (declared)
            return declared;
        const rect = typeof object?.getBoundingClientRect === "function" ? object.getBoundingClientRect() : undefined;
        if (!rect?.width || !rect.height)
            return undefined;
        return GradumRect.fromDOMRect(rect);
    }
    /**
     * @function declaredOf
     * @static
     * @description Where an object says it is, leaving its painted box out: the first two cases of
     * {@link GradumRect.of}. Its coordinates are those of the object's own `position`, which for an object in a
     * panned or zoomed container are the container's, not the screen's.
     * @param {any} object - The element or object to measure.
     * @returns {GradumRect} The rectangle, or `undefined` for an object that declares no position and size.
     */
    static declaredOf(object) {
        if (!object || typeof object !== "object")
            return undefined;
        const rect = typeof object.getBoundingClientRect === "function" ? object.getBoundingClientRect() : undefined;
        if (rect instanceof GradumRect)
            return rect;
        const size = Point.from(object.size) ?? Point.from({ x: object.width, y: object.height });
        const position = Point.from(object.position);
        if (!size?.x || !size.y || !position)
            return undefined;
        return new GradumRect({
            x: position.x,
            y: position.y,
            anchor: object.anchor ?? exports.Anchor.TopLeft,
            width: size.x,
            height: size.y,
            angleRad: typeof object.rotation === "number" ? object.rotation : 0
        });
    }
    /**
     * @function mapped
     * @description The same rectangle in other coordinates, given how a point converts into them, such as from
     * the screen into a zoomed canvas. Its anchor is kept. Exact for any pan, zoom and rotation.
     * @param {(point: Point) => Point} map - Converts a point into the new coordinates.
     * @returns {GradumRect} The rectangle in the new coordinates.
     *
     * @example
     * ```ts
     * const onScreen = rect.mapped(point => point.mul(zoom).add(pan));
     * ```
     */
    mapped(map) {
        const origin = this.origin, mappedOrigin = map(origin);
        const along = map(origin.add(this.xAxis)).sub(mappedOrigin);
        const across = map(origin.add(this.yAxis)).sub(mappedOrigin);
        return new GradumRect({
            x: mappedOrigin.x, y: mappedOrigin.y,
            width: this.width * along.length, height: this.height * across.length,
            angleRad: Math.atan2(along.y, along.x), anchor: this.anchor
        });
    }
    /**
     * @function render
     * @description Create a translucent red `div` matching this rectangle's position, size, and rotation.
     * Meant for debugging geometry — append the result to the document to see where the rect actually is.
     * @returns {HTMLElement} The generated element. It is not attached to the document.
     */
    render() {
        //Positioned by the untilted box around the centre and turned about that centre, which reproduces the
        //same quadrilateral whatever the anchor is — the anchor has already been accounted for in `center`.
        const corner = this.topLeft;
        return element({ tag: "div", style: css `position: absolute; 
                width: ${this.width}px; height: ${this.height}px; 
                top: ${corner.y}px; left: ${corner.x}px; background-color: red; pointer-events: none; opacity: 0.4;
                transform: rotate(${this.angleRad}rad)` });
    }
    /**
     * @description The rectangle's rotation in degrees. Reads and writes the same rotation as
     * {@link GradumRect.angleRad}, converted.
     */
    get angleDeg() {
        return (this.angleRad * 180) / Math.PI;
    }
    set angleDeg(value) {
        this.angleRad = (value * Math.PI) / 180;
    }
    /**
     * @readonly
     * @description The rectangle's centre point, wherever its anchor has put it. `x` and `y` give the
     * anchor's position and the rectangle turns about that anchor, so the centre swings around it as the
     * rotation changes — for the default top-left anchor and no rotation this is the familiar
     * `x + width / 2, y + height / 2`.
     */
    get center() {
        return this.origin.sub(this.anchor.offsetIn(this.size, this.angleRad));
    }
    /**
     * @readonly
     * @description Where the rectangle's anchor sits: its `x` and `y`, as a point.
     */
    get origin() {
        return new Point(this.x, this.y);
    }
    /**
     * @readonly
     * @description The rectangle's width and height, as a point.
     */
    get size() {
        return new Point(this.width, this.height);
    }
    /**
     * @function pointAt
     * @description Where one of the rectangle's anchors sits, in the same coordinates as `x` and `y`. Follows
     * the rotation, so it reports where that part of the rectangle actually is rather than where it would sit
     * unrotated.
     * @param {Anchor | Point | AnchorPoint} anchor - The anchor to locate.
     * @returns {Point} Its position.
     *
     * @example
     * ```ts
     * //A rect anchored at its centre still knows where its corner is.
     * const rect = new GradumRect({x: 400, y: 300, width: 100, height: 80, anchor: Anchor.Center});
     * rect.pointAt(Anchor.TopLeft); //(350, 260)
     * ```
     */
    pointAt(anchor) {
        const point = anchor instanceof AnchorPoint ? anchor : new AnchorPoint(anchor);
        return this.center.add(point.offsetIn(this.size, this.angleRad));
    }
    /**
     * @readonly
     * @description The unit vector along the rectangle's own x axis, pointing along its width once rotated.
     */
    get xAxis() {
        return new Point(Math.cos(this.angleRad), Math.sin(this.angleRad));
    }
    /**
     * @readonly
     * @description The unit vector along the rectangle's own y axis, pointing along its height once rotated.
     */
    get yAxis() {
        return new Point(-Math.sin(this.angleRad), Math.cos(this.angleRad));
    }
    /**
     * @readonly
     * @description Half the rectangle's width and height, as a point.
     */
    get half() {
        return new Point(this.width / 2, this.height / 2);
    }
    /**
     * @readonly
     * @description The corner to lay the rectangle out from: the top-left of the untilted box sitting at
     * {@link GradumRect.center}. Rotating that box about its own middle reproduces this rectangle, whatever
     * it is anchored to — which is what makes it the value a `translate(...) rotate(...)` transform, or a
     * canvas `drawImage`, wants.
     *
     * *Note: not the same as the rectangle's actual top-left corner once it is rotated. For that, ask for
     * {@link GradumRect.points}`[0]` or {@link GradumRect.pointAt}`(Anchor.TopLeft)`.*
     *
     * @example
     * ```ts
     * gradum(el).setStyle("transform", `translate(${rect.topLeft.x}px, ${rect.topLeft.y}px)
     *     rotate(${rect.angleRad}rad)`);
     * ```
     */
    get topLeft() {
        return this.center.sub(this.half);
    }
    /**
     * @readonly
     * @description The left edge of the rectangle's box. Resolved through the anchor, like everything else
     * about the rectangle, rather than read off `x` as `DOMRect` would — a rectangle anchored anywhere but
     * its top-left has an `x` that is not its left edge.
     *
     * *Note: the box here is the untilted one about {@link GradumRect.center}, the same one
     * {@link GradumRect.topLeft} gives the corner of. A rotated rectangle's four edges are not axis-aligned
     * and cannot be given as four numbers; ask for {@link GradumRect.points} for where they actually are.*
     */
    get left() {
        return this.center.x - this.width / 2;
    }
    /**
     * @readonly
     * @description The top edge of the rectangle's box, resolved through the anchor. See
     * {@link GradumRect.left}.
     */
    get top() {
        return this.center.y - this.height / 2;
    }
    /**
     * @readonly
     * @description The right edge of the rectangle's box, resolved through the anchor. See
     * {@link GradumRect.left}.
     */
    get right() {
        return this.left + this.width;
    }
    /**
     * @readonly
     * @description The bottom edge of the rectangle's box, resolved through the anchor. See
     * {@link GradumRect.left}.
     */
    get bottom() {
        return this.top + this.height;
    }
    /**
     * @function withAnchor
     * @description An equivalent rectangle — the same box, in the same place, turned the same way — stated
     * from a different anchor, so its `x` and `y` are that anchor's point.
     *
     * Which anchor a rectangle carries is not free: it turns about its anchor, so a thing rotated about its
     * own middle has to be stated centre-anchored or its box parts company with it. This is how a caller
     * that wants plain top-left numbers — to hand to something DOM-shaped, or to do arithmetic with — asks
     * for them, rather than redoing the offset by hand or having to know which anchor it was given.
     * @param {Anchor | Point | AnchorPoint} anchor - The anchor to state it from.
     * @returns {GradumRect} The equivalent rectangle.
     *
     * @example
     * ```ts
     * const box = node.getBoundingClientRect().withAnchor(Anchor.TopLeft);
     * //box.x and box.left now agree, whatever the node reported itself as.
     * ```
     */
    withAnchor(anchor) {
        const point = anchor instanceof AnchorPoint ? anchor : new AnchorPoint(anchor);
        const origin = this.pointAt(point);
        return new GradumRect({
            x: origin.x, y: origin.y, width: this.width, height: this.height,
            angleRad: this.angleRad, anchor: point
        });
    }
    /**
     * @function toJSON
     * @description The rectangle as a plain object, with every edge resolved through the anchor.
     * `DOMRect`'s own would report the edges from `x` and `y` alone, which is the one place the corrected
     * readings could still be stepped over.
     * @returns {object} The rectangle's position, size, edges, rotation and anchor.
     */
    toJSON() {
        return {
            x: this.x, y: this.y, width: this.width, height: this.height,
            top: this.top, right: this.right, bottom: this.bottom, left: this.left,
            angleRad: this.angleRad, anchor: this.anchor.value
        };
    }
    /**
     * @readonly
     * @description The rectangle's four corners in screen coordinates, clockwise from the top-left,
     * with the rotation applied.
     */
    get points() {
        const c = this.center;
        const ux = this.xAxis;
        const uy = this.yAxis;
        const half = this.half;
        const ex = new Point(ux.x * half.x, ux.y * half.x);
        const ey = new Point(uy.x * half.y, uy.y * half.y);
        return [c.sub(ex).sub(ey), c.add(ex).sub(ey), c.add(ex).add(ey), c.sub(ex).add(ey)];
    }
    closestPoint(...args) {
        // (1) Point -> Closest point ON THIS rect to that point
        if (args.length === 1 && args[0] instanceof Point) {
            const point = args[0];
            const c = this.center;
            const ux = this.xAxis;
            const uy = this.yAxis;
            const d = point.sub(c);
            const lx = d.x * ux.x + d.y * ux.y;
            const ly = d.x * uy.x + d.y * uy.y;
            const cx = trim(lx, this.width / 2, -this.width / 2);
            const cy = trim(ly, this.height / 2, -this.height / 2);
            return c.add(new Point(ux.x * cx, ux.y * cx)).add(new Point(uy.x * cy, uy.y * cy));
        }
        // (2) Segment AB -> Closest point ON THIS rect to segment AB
        if (args.length === 2 && args[0] instanceof Point && args[1] instanceof Point) {
            const a = args[0];
            const b = args[1];
            const thisPoly = this.points;
            // If segment intersects this rect, distance is 0.
            const hit = segmentIntersectsPolygon(a, b, thisPoly);
            if (hit)
                return hit;
            // Candidates on THIS rect:
            // - closest points to endpoints
            // - corners of this rect
            let best = this.closestPoint(a);
            let bestDist = Point.dist(best, a);
            const pb = this.closestPoint(b);
            const db = Point.dist(pb, b);
            if (db < bestDist) {
                bestDist = db;
                best = pb;
            }
            for (const corner of thisPoly) {
                const q = closestPointOnSegment(corner, a, b);
                const d = Point.dist(corner, q);
                if (d < bestDist) {
                    bestDist = d;
                    best = corner;
                }
            }
            return best;
        }
        // (3) Rect (AABB DOMRect or GradumRect)
        if (args.length === 1 && (args[0] instanceof DOMRect || args[0] instanceof GradumRect)) {
            const other = args[0];
            const thisPoly = this.points;
            const otherPoly = other instanceof GradumRect ? other.points : aabbCorners(other);
            // If intersects, any point with distance 0 is fine
            if (polygonsIntersect(thisPoly, otherPoly)) {
                const oc = other instanceof GradumRect ? other.center
                    : new Point(other.x + other.width / 2, other.y + other.height / 2);
                return this.closestPoint(oc);
            }
            // Otherwise pick the point ON THIS rect that minimizes distance to the other shape
            let best = thisPoly[0];
            let bestDist = Infinity;
            // distance from a point p to the other rect
            const distToOther = (p) => {
                const q = other instanceof GradumRect ? other.closestPoint(p) : closestPointOnAabb(p, other);
                return Point.dist(p, q);
            };
            // 1) corners of THIS rect
            for (const p of thisPoly) {
                const d = distToOther(p);
                if (d < bestDist) {
                    bestDist = d;
                    best = p;
                }
            }
            // 2) closest points on THIS rect to corners of OTHER rect
            for (const p of otherPoly) {
                const q = this.closestPoint(p); // ON THIS rect
                const d = distToOther(q);
                if (d < bestDist) {
                    bestDist = d;
                    best = q;
                }
            }
            return best;
        }
        return;
    }
    distanceTo(...args) {
        // Point
        if (args.length === 1 && args[0] instanceof Point) {
            const p = args[0];
            const q = this.closestPoint(p);
            return Point.dist(p, q);
        }
        // Segment AB
        if (args.length === 2 && args[0] instanceof Point && args[1] instanceof Point) {
            const a = args[0];
            const b = args[1];
            const pr = this.closestPoint(a, b);
            const ps = closestPointOnSegment(pr, a, b);
            return Point.dist(pr, ps);
        }
        // Rect
        if (args.length === 1 && (args[0] instanceof DOMRect || args[0] instanceof GradumRect)) {
            const other = args[0];
            const pr = this.closestPoint(other);
            const po = other instanceof GradumRect ? other.closestPoint(pr) : closestPointOnAabb(pr, other);
            return Point.dist(pr, po);
        }
        return NaN;
    }
    overlaps(...args) {
        // (1) Point
        if (args.length === 1 && args[0] instanceof Point) {
            const p = args[0];
            const q = this.closestPoint(p);
            return Point.dist(p, q) <= 1e-6;
        }
        // (2) Segment AB
        if (args.length === 2 && args[0] instanceof Point && args[1] instanceof Point) {
            const a = args[0];
            const b = args[1];
            return segmentIntersectsPolygon(a, b, this.points) !== null;
        }
        // (3) Rect (DOMRect or GradumRect)
        if (args.length === 1 && (args[0] instanceof GradumRect || args[0] instanceof DOMRect)) {
            const other = args[0];
            const polyA = this.points;
            const polyB = other instanceof GradumRect ? other.points : aabbCorners(other);
            return polygonsIntersect(polyA, polyB);
        }
        return false;
    }
}

const utils$5 = new EventFunctionsUtils();
/**
 * @internal
 * @function containsPoint
 * @description Whether a virtual object covers a screen position: its own `containsPoint` if it has one, otherwise
 * its {@link GradumRect} on the screen, rotation taken into account. Its declared geometry is in the scaled space,
 * so a zoomed canvas's objects are compared where they are drawn.
 */
function containsPoint(object, position) {
    if (typeof object?.containsPoint === "function")
        return !!object.containsPoint(position);
    const selector = gradum(object, true);
    const rect = typeof selector.getRect === "function" ? selector.getRect() : GradumRect.of(object);
    if (!rect)
        return false;
    const local = position.sub(rect.center).rotate(-(rect.angleRad ?? 0));
    return Math.abs(local.x) <= rect.width / 2 && Math.abs(local.y) <= rect.height / 2;
}
/**
 * @internal
 * @function virtualHitsAt
 * @description The virtual descendants of an object covering a screen position, topmost first: the last child
 * before the first, and a child's own children before the child. Feedforward copies are only shown, so they are
 * skipped.
 */
function virtualHitsAt(parent, position) {
    const hits = [];
    const children = virtualTree.childrenOf(parent);
    for (let index = children.length - 1; index >= 0; index--) {
        const child = children[index];
        if (gradum(child, true).isFeedforward)
            continue;
        hits.push(...virtualHitsAt(child, position));
        if (containsPoint(child, position))
            hits.push(child);
    }
    return hits;
}
/**
 * @internal
 * @function setupEventFunctions
 * @description Install the event functions (`on`, `onTool`, `executeAction`, `preventDefault`, ...) onto the
 * {@link GradumSelector} prototype. Called once by
 * {@link gradumify}; the matching `exclude` option skips it.
 */
function setupEventFunctions() {
    /**
     * @description Initializes a `boundListeners` set in the Node prototype, that will hold all the element's bound
     * listeners.
     */
    Object.defineProperty(GradumSelector.prototype, "boundListeners", {
        get: function () {
            return utils$5.getBoundListenersSet(this);
        },
        configurable: true,
        enumerable: true
    });
    /**
     * @description If you want the element to bypass the event manager and allow native events to seep through,
     * you can set this field to a predicate that defines when to bypass the manager.
     * @param {Event} e The event.
     */
    Object.defineProperty(GradumSelector.prototype, "bypassManagerOn", {
        get: function () {
            return utils$5.data(this)["bypassCallback"];
        },
        set: function (value) {
            utils$5.data(this)["bypassCallback"] = value;
        },
        configurable: true,
        enumerable: true
    });
    /**
     * @description Lets an element contribute dispatch targets the DOM cannot see, by reporting the objects
     * it is displaying at a given position. See {@link HitResolver}. An element with virtual children and no
     * resolver of its own reports those under the position.
     */
    Object.defineProperty(GradumSelector.prototype, "hitResolver", {
        get: function () {
            const resolver = utils$5.peek(this.element)?.hitResolver;
            if (resolver || !virtualTree.childrenOf(this.element).length)
                return resolver;
            return (position) => virtualHitsAt(this.element, position);
        },
        set: function (value) {
            utils$5.data(this).hitResolver = value;
        },
        configurable: true,
        enumerable: true
    });
    /**
     * @description Adds an event listener to the element.
     * @param {string} type - The type of the event.
     * @param {string} toolName - The name of the tool. Set to null or undefined to bind a listener not tied to a tool.
     * @param {ListenerCallback} listener - The function that receives a notification.
     * @param {ListenerOptions} [options] - An options object that specifies characteristics
     * about the event listener.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.onTool = function _onTool(type, toolName, listener, options, manager = GradumEventManager.instance) {
        if (this.hasToolListener(type, toolName, listener, manager))
            return this;
        manager.setupCustomDispatcher?.(type);
        utils$5.getBoundListenersSet(this).addListener({
            target: this,
            type,
            toolName,
            callback: listener,
            options,
            manager
        });
        return this;
    };
    /**
     * @description Adds an event listener to the element.
     * @param {string} type - The type of the event.
     * @param {ListenerCallback} listener - The function that receives a notification.
     * @param {ListenerOptions} [options] - An options object that specifies characteristics
     * about the event listener.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.on = function _on(type, listener, options, manager = GradumEventManager.instance) {
        return this.onTool(type, undefined, listener, options, manager);
    };
    /**
     * @description Execute the listeners bound on this element for the given `type` and `toolName`. Simulates
     * firing a `type` event on the element with `toolName` active.
     * @param {string} type - The type of the event.
     * @param {string} toolName - The name of the tool. Set to null or undefined to fire listeners not bound
     * to a tool.
     * @param {Event} event - The event to pass as parameter to the listeners.
     * @param {ListenerOptions} [options] - Options object that specifies characteristics about the event
     * listeners to fire.
     * @param {Node} [originalTarget] - The object the action was first performed on, when repeating it on this
     * element.
     * @param {GradumEventManager} [manager] - The associated event manager. Defaults to the first created
     * manager, or a new instantiated one if none already exist.
     * @returns {Propagation} Whether the caller should keep walking the event path, stop the current loop,
     * or stop both loops.
     */
    GradumSelector.prototype.executeAction = function _executeAction(type, toolName, event, options, originalTarget, manager = GradumEventManager.instance) {
        if (!type)
            return exports.Propagation.propagate;
        if (!options)
            options = {};
        gradum(options).applyDefaults({ checkConstrainers: true, solveConstrainers: true });
        const activeTool = toolName ?? manager.getCurrentToolName();
        //An interact event accompanies another input event. Checkers are told which, and solving is left to that
        //event, which follows right after: solving for both would apply its effects twice.
        const isInteraction = type === GradumInteractEventName.interact;
        const inputType = isInteraction && event instanceof GradumEvent ? event.inputEventName : type;
        const checkedConstrainersFor = new Set();
        const checkedObjectsToolMap = new Map();
        const firedListeners = new Set();
        let propagation = exports.Propagation.propagate;
        if (this.bypassManagerOn)
            utils$5.bypassManager(this, manager, this.bypassManagerOn(event));
        //Whether a node is inside a subtree that opted out of the given tool. Walks up from it, crossing shadow
        //boundaries, so ignoring a tool on a component also covers the inner nodes a click actually lands on.
        const isInsideIgnoring = (node, tool) => {
            while (node) {
                if (gradum(node).isToolIgnored(tool, type, manager))
                    return true;
                node = node.parentNode ?? node.host;
            }
            return false;
        };
        //The same, for where the event started. Memoized: it is asked about for each target of the action.
        const originIgnoresCache = new Map();
        const originIgnoresTool = (tool) => {
            if (!tool)
                return false;
            if (originIgnoresCache.has(tool))
                return originIgnoresCache.get(tool);
            const ignored = isInsideIgnoring((event?.target ?? undefined), tool);
            originIgnoresCache.set(tool, ignored);
            return ignored;
        };
        const checkConstrainers = (target, tool) => {
            if (!target)
                return;
            if (propagation === exports.Propagation.stopImmediatePropagation)
                return;
            if (!checkedConstrainersFor.has(target)) {
                checkedConstrainersFor.add(target);
                if (tool)
                    checkedObjectsToolMap.set(target, tool);
                if (options.checkConstrainers) {
                    const check = this.checkConstrainersForEvent({
                        event, manager,
                        toolName: tool,
                        eventType: inputType,
                        eventTarget: target,
                        eventOptions: options,
                    });
                    if (!check)
                        propagation = exports.Propagation.stopImmediatePropagation;
                }
            }
            //Climbs with parentOf rather than parentNode, so a target contributed by a hit resolver still
            //reaches the constrainers of the element that drew it.
            checkConstrainers(parentOf(target), tool);
        };
        const runListeners = (target, tool) => {
            if (tool && (gradum(target).isToolIgnored(tool, type, manager) || originIgnoresTool(tool)))
                return;
            const ts = target instanceof GradumSelector ? target : gradum(target);
            const boundSet = utils$5.getBoundListenersSet(target);
            //An explicit `capture: false` is the way up of a dispatch, whose way down already ran the capturing ones.
            const entries = options.capture !== false
                ? utils$5.getBoundListeners({ target, type, toolName: tool, options, manager })
                : utils$5.getBoundListeners({ target, type, toolName: tool, options: { ...options, capture: undefined }, manager })
                    .filter(entry => !entry.options?.capture);
            checkConstrainers(target, tool);
            if (entries.length === 0)
                return;
            if (propagation === exports.Propagation.stopImmediatePropagation)
                return;
            for (const entry of entries) {
                if (firedListeners.has(entry))
                    continue;
                try {
                    //A listener that returns nothing means "carry on", as a tool behavior already does and
                    //as a DOM listener does. Taking silence for `stopPropagation` made every handler that
                    //ended without a return halt the event without saying so.
                    propagation = utils$5.processPropagation(entry.executeOn(event, ts), propagation, exports.Propagation.propagate);
                }
                finally {
                    firedListeners.add(entry);
                    if (entry.options?.once)
                        boundSet.removeListener(entry);
                }
                if (propagation === exports.Propagation.stopImmediatePropagation)
                    return;
            }
        };
        const applyTool = (target, tool) => {
            if (options.capture || !tool)
                return;
            if (gradum(target).isToolIgnored(tool, type, manager) || originIgnoresTool(tool))
                return;
            checkConstrainers(target, tool);
            if (!this.hasToolBehavior(type, tool, manager))
                return;
            if (propagation === exports.Propagation.stopImmediatePropagation)
                return;
            propagation = gradum(target).applyTool(tool, type, event, originalTarget, manager);
        };
        const main = () => {
            //Which element carries the tool in play. A tool the user is holding was picked up on one
            //particular element, and the manager remembers which — so even there, "the resize tool" means a
            //specific one of the elements that are it. Unknown when a caller names a tool directly rather
            //than the user holding it, and then there is nothing to prefer over the one that registered.
            const currentTool = manager.getCurrentTool();
            const activeHost = activeTool && currentTool && manager.getToolName(currentTool) === activeTool
                ? currentTool : undefined;
            if (activeTool) {
                runListeners(this, activeTool);
                if (propagation !== exports.Propagation.propagate)
                    return;
            }
            if (activeHost)
                gradum(activeHost).engageTool(activeTool, this.element, manager);
            applyTool(this.element, activeTool);
            if (propagation !== exports.Propagation.propagate)
                return;
            const embeddedTarget = this.getEmbeddedToolTarget(manager);
            const objectTools = this.getToolNames(manager);
            if (embeddedTarget && objectTools.length > 0) {
                //This element is the one the interaction reached, so its tools are the ones being used —
                //said before any of them run, so what a tool is told on engagement is in place by the time
                //its behaviors read it. Only a change is announced, so the many events one gesture takes
                //do not each count as taking the tool up again. Same as above, for tools reached this way
                //rather than by being held.
                for (const toolName of objectTools)
                    this.engageTool(toolName, embeddedTarget, manager);
                //From there it travels like any event does: up from the target until something handles it, or
                //down to it when capturing.
                const tools = objectTools.filter(toolName => !isInsideIgnoring(embeddedTarget, toolName));
                const path = [];
                for (let node = embeddedTarget; node; node = parentOf(node))
                    path.push(node);
                if (options.capture)
                    path.reverse();
                for (const node of path) {
                    //The active tool reaches what is above this element on its own, so it is not applied there twice.
                    const nodeTools = tools.filter(toolName => toolName !== activeTool || node === embeddedTarget
                        || !(event instanceof GradumEvent && event.dispatchPath?.includes(node)));
                    for (const toolName of nodeTools) {
                        runListeners(node, toolName);
                        if (propagation === exports.Propagation.stopImmediatePropagation)
                            return;
                    }
                    if (propagation !== exports.Propagation.propagate)
                        return;
                    let applied = exports.Propagation.propagate;
                    for (const toolName of nodeTools) {
                        applyTool(node, toolName);
                        if (propagation === exports.Propagation.stopImmediatePropagation)
                            return;
                        applied = utils$5.processPropagation(propagation, applied, exports.Propagation.propagate);
                    }
                    propagation = applied;
                    if (propagation !== exports.Propagation.propagate)
                        return;
                }
            }
            runListeners(this, undefined);
        };
        main();
        if (options.solveConstrainers && !isInteraction)
            checkedConstrainersFor.forEach(entry => gradum(this).solveConstrainersForEvent({
                event,
                toolName: checkedObjectsToolMap.get(entry),
                eventType: type,
                eventTarget: entry,
                eventOptions: options,
                manager: manager
            }));
        return propagation;
    };
    /**
     * @description Checks if the given event listener is bound to the element (in its boundListeners list).
     * @param {string} type - The type of the event. Set to null or undefined to get all event types.
     * @param {(e: Event, el: this) => void} listener - The function that receives a notification.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {boolean} Whether the element has the given listener.
     */
    GradumSelector.prototype.hasListener = function _hasListener(type, listener, manager = GradumEventManager.instance) {
        return this.hasToolListener(type, undefined, listener, manager);
    };
    /**
     * @description Checks if the given event listener is bound to the element (in its boundListeners list).
     * @param {string} type - The type of the event. Set to null or undefined to get all event types.
     * @param {string} toolName - The name of the tool the listener is attached to. Set to null or undefined
     * to check for listeners not bound to a tool.
     * @param {(e: Event, el: this) => void} listener - The function that receives a notification.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {boolean} Whether the element has the given listener.
     */
    GradumSelector.prototype.hasToolListener = function _hasToolListener(type, toolName, listener, manager = GradumEventManager.instance) {
        return utils$5.getBoundListeners({ target: this, callback: listener, type, toolName, manager }).length > 0;
    };
    /**
     * @description Checks if the element has bound listeners of the given type (in its boundListeners list).
     * @param {string} type - The type of the event. Set to null or undefined to get all event types.
     * @param {string} toolName - The name of the tool to consider (if any). Set to null or undefined
     * to check for listeners not bound to a tool.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {boolean} Whether the element has the given listener.
     */
    GradumSelector.prototype.hasListenersByType = function _hasListenersByType(type, toolName, manager = GradumEventManager.instance) {
        return utils$5.getBoundListeners({ target: this, type, toolName, manager }).length > 0;
    };
    /**
     * @description Removes an event listener that is bound to the element (in its boundListeners list).
     * @param {string} type - The type of the event.
     * @param {(e: Event, el: this) => void} listener - The function that receives a notification.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.removeListener = function _removeListener(type, listener, manager = GradumEventManager.instance) {
        return this.removeToolListener(type, undefined, listener, manager);
    };
    /**
     * @description Removes an event listener that is bound to the element (in its boundListeners list).
     * @param {string} type - The type of the event.
     * @param {string} toolName - The name of the tool the listener is attached to. Set to null or undefined
     * to check for listeners not bound to a tool.
     * @param {(e: Event, el: this) => void} listener - The function that receives a notification.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.removeToolListener = function _removeToolListener(type, toolName, listener, manager = GradumEventManager.instance) {
        utils$5.getBoundListenersSet(this).removeMatchingListeners({ target: this, type, toolName, callback: listener, manager });
        return this;
    };
    /**
     * @description Removes all event listeners bound to the element (in its boundListeners list) assigned to the
     * specified type.
     * @param {string} type - The type of the event. Set to null or undefined to consider all types.
     * @param {string} toolName - The name of the tool associated (if any). Set to null or undefined
     * to check for listeners not bound to a tool.
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.removeListenersByType = function _removeListenersByType(type, toolName, manager = GradumEventManager.instance) {
        utils$5.getBoundListenersSet(this).removeMatchingListeners({ target: this, type, toolName, manager });
        return this;
    };
    /**
     * @description Removes all event listeners bound to the element (in its boundListeners list).
     * @param {GradumEventManager} manager - The associated event manager. Defaults to the first created manager,
     * or a new instantiated one if none already exist.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.removeAllListeners = function _removeListeners(manager = GradumEventManager.instance) {
        utils$5.getBoundListenersSet(this).removeMatchingListeners({ manager });
        return this;
    };
    GradumSelector.prototype.shouldPreventDefaults = function _shouldPreventDefaults(type, e) {
        return utils$5.shouldPreventDefaults(this.element, type, e);
    };
    Object.defineProperty(GradumSelector.prototype, "preventDefaults", {
        get() {
            return utils$5.peek(this.element)?.preventDefaults;
        },
        set(value) {
            if (!this.element)
                return;
            const options = typeof value === "object" && value !== null
                ? value : { on: value };
            //Cleared rather than stored as undefined, so the node goes back to having no opinion and the
            //nearest ancestor with one decides again.
            const decision = options.on ?? true;
            if (value === undefined || value === null)
                delete utils$5.data(this.element).preventDefaults;
            else
                utils$5.data(this.element).preventDefaults = typeof decision === "function" ? decision : !!decision;
            utils$5.reachPreventDefaults(this, options);
        },
        configurable: true, enumerable: true,
    });
}

/**
 * @internal
 * @class StyleFunctionsUtils
 * @description Shared helpers and per-element state behind the style functions on {@link GradumSelector}.
 */
class StyleFunctionsUtils {
    dataMap = new WeakMap;
    data(element) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element)
            return {};
        if (!this.dataMap.has(element))
            this.dataMap.set(element, {});
        return this.dataMap.get(element);
    }
    setStyle(selector, attribute, value, instant = false, apply = true) {
        if (instant) {
            //An older value still waiting for the next frame would otherwise replace this one.
            delete this.data(selector.element)["pendingStyles"]?.[attribute];
            selector.element.style[attribute] = value.toString();
            return;
        }
        let pendingStyles = this.data(selector.element)["pendingStyles"];
        if (!pendingStyles || typeof pendingStyles !== "object") {
            pendingStyles = {};
            this.data(selector.element)["pendingStyles"] = pendingStyles;
        }
        pendingStyles[attribute] = value;
        if (apply)
            this.applyStyles(selector);
        return;
    }
    /**
     * @description Apply the pending styles to the element.
     */
    applyStyles(selector) {
        const pendingStyles = this.data(selector.element)["pendingStyles"];
        if (!pendingStyles || typeof pendingStyles !== "object")
            return;
        requestAnimationFrame(() => {
            for (const property in pendingStyles) {
                if (property == "cssText")
                    selector.element.style.cssText += ";" + pendingStyles["cssText"];
                else
                    selector.element.style[property] = pendingStyles[property];
            }
            this.data(selector.element)["pendingStyles"] = {};
        });
    }
}

const utils$4 = new StyleFunctionsUtils();
const selectedKey = Symbol("__selected__");
const selectedClass = Symbol("__selectedClass__");
const defaultSelectedClassesKey = Symbol("__default_selected_classes__");
/**
 * @internal
 * @function setupStyleFunctions
 * @description Install the style functions (`setStyle`, `setStyles`, `selected`, `closestRoot`, ...) onto the
 * {@link GradumSelector} prototype. Called once by
 * {@link gradumify}; the matching `exclude` option skips it.
 */
function setupStyleFunctions() {
    /**
     * @description The closest root to the element in the document (the closest ShadowRoot, or the document's head).
     */
    Object.defineProperty(GradumSelector.prototype, "closestRoot", {
        get: function () {
            let node = this.element;
            while (node) {
                if (node instanceof Element && node.shadowRoot)
                    return node.shadowRoot;
                node = node.parentElement;
            }
            return document.head;
        },
        configurable: false,
        enumerable: true
    });
    Object.defineProperty(GradumSelector.prototype, "selected", {
        get() {
            return !!this[selectedKey];
        },
        set(value) {
            const element = this.element;
            if (!element)
                return;
            //Only a change is announced. Assigning what is already the case is ordinary — a select
            //deselecting an entry it is about to deselect again, say — and a listener should hear about it
            //once or not at all, not once per assignment.
            if (!!element[selectedKey] === !!value)
                return;
            if (element instanceof Element) {
                const prevClass = element[selectedClass];
                const nextClass = this["defaultSelectedClasses"] || "selected";
                element[selectedClass] = nextClass;
                if (prevClass && prevClass !== nextClass)
                    gradum(element).toggleClass(prevClass, false);
                gradum(element).toggleClass(nextClass, !!value);
            }
            element[selectedKey] = value;
            this.onSelected.fire(value);
        },
        enumerable: true,
        configurable: true,
    });
    Object.defineProperty(GradumSelector.prototype, "defaultSelectedClasses", {
        get: function () {
            return this[defaultSelectedClassesKey] ?? "";
        },
        set: function (value) {
            if (this.selected)
                gradum(this).toggleClass(this[defaultSelectedClassesKey], false);
            this[defaultSelectedClassesKey] = value;
            if (this.selected)
                gradum(this).toggleClass(value, true);
        },
        enumerable: true,
        configurable: true,
    });
    Object.defineProperty(GradumSelector.prototype, "onSelected", {
        get: function () {
            const data = utils$4.data(this);
            if (!data["onSelected"])
                data["onSelected"] = new Delegate();
            return data["onSelected"];
        },
        enumerable: true,
        configurable: true,
    });
    /**
     * @description Set a certain style attribute of the element to the provided value.
     * @param {keyof CSSStyleDeclaration} attribute - A string representing the style attribute to set.
     * @param {string | number} value - A string representing the value to set the attribute to.
     * @param {boolean} [instant=false] - If true, will set the fields directly. Otherwise, will set them on next
     * animation frame.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.setStyle = function _setStyle(attribute, value, instant = false) {
        if (!attribute || value == undefined)
            return this;
        if (!(this.element instanceof HTMLElement) && !(this.element instanceof SVGElement))
            return this;
        utils$4.setStyle(this, attribute, value, instant);
        return this;
    };
    /**
     * @description Set a certain style attribute of the element to the provided value.
     * @param {keyof CSSStyleDeclaration} attribute - A string representing the style attribute to set.
     * @param {string} value - A string representing the value to set the attribute to.
     * @param {string} [separator=", "] - The separator to use between the existing and new value.
     * @param {boolean} [instant=false] - If true, will set the fields directly. Otherwise, will set them on next
     * animation frame.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.appendStyle = function _appendStyle(attribute, value, separator = ", ", instant = false) {
        if (!attribute || value == undefined)
            return this;
        if (!(this.element instanceof HTMLElement) && !(this.element instanceof SVGElement))
            return this;
        const currentStyle = (this.element.style[attribute] || "");
        separator = currentStyle.length > 0 ? separator : "";
        utils$4.setStyle(this, attribute, currentStyle + separator + value, instant);
        return this;
    };
    /**
     * @description Parses and applies the given CSS to the element's inline styles.
     * @param {StylesType} styles - A CSS string of style attributes and their values, seperated by semicolons,
     * or an object of CSS properties. Use the css literal function for autocompletion.
     * @param {boolean} [instant=false] - If true, will set the fields directly. Otherwise, will set them on next
     * animation frame.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.setStyles = function _setStyles(styles, instant = false) {
        if (!styles || typeof styles == "number")
            return this;
        if (!(this.element instanceof HTMLElement) && !(this.element instanceof SVGElement))
            return this;
        let stylesObject = {};
        if (typeof styles === "object")
            stylesObject = styles;
        else if (typeof styles == "string") {
            styles.split(";").forEach(entry => {
                const [property, value] = entry.split(":").map(part => part.trim());
                if (!property || !value)
                    return;
                stylesObject[property] = value;
            });
        }
        Object.entries(stylesObject).forEach(([key, value]) => utils$4.setStyle(this, key, value, instant, false));
        if (!instant)
            utils$4.applyStyles(this);
        return this;
    };
}

/**
 * @internal
 * @function invertAffine
 * @description The inverse of a point conversion made of pans, zooms, rotations and skews, such as an event
 * manager's `scaleEventPosition`. It is read off where the conversion sends three points, so the conversion is
 * called three times, and the inverse follows it as it was at that moment.
 * @param {(point: Point) => Point} map - The conversion.
 * @returns {(point: Point) => Point} Its inverse, or `undefined` if it flattens the plane and has none.
 */
function invertAffine(map) {
    const origin = map(new Point(0, 0));
    const a = map(new Point(1, 0)).sub(origin), b = map(new Point(0, 1)).sub(origin);
    const determinant = a.x * b.y - a.y * b.x;
    if (!determinant)
        return undefined;
    return (point) => {
        const d = point.sub(origin);
        return new Point((d.x * b.y - d.y * b.x) / determinant, (a.x * d.y - a.y * d.x) / determinant);
    };
}

/** @internal @description The rectangle resolvers, by object. */
const resolvers = new WeakMap();
/**
 * @internal
 * @function scalingOf
 * @description How a manager converts a screen position into its scaled space, as its events do: not at all
 * when it has no `scaleEventPosition`, or doesn't authorize scaling.
 */
function scalingOf(manager) {
    const scale = manager?.scaleEventPosition;
    const authorized = manager?.authorizeEventScaling;
    const on = typeof authorized === "function" ? authorized() : authorized ?? true;
    return on && typeof scale === "function" ? scale : undefined;
}
/**
 * @internal
 * @function measure
 * @description An object's rectangle, as its resolver, its declared geometry or its painted box gives it.
 */
function measure(object, options) {
    const resolved = resolvers.get(object)?.(options);
    if (resolved)
        return resolved instanceof GradumRect ? { rect: resolved, space: exports.Space.scaled } : resolved;
    const source = options.source ?? "auto";
    if (source !== "painted") {
        const declared = GradumRect.declaredOf(object);
        if (declared)
            return { rect: declared, space: exports.Space.scaled };
        if (source === "declared")
            return undefined;
    }
    let painted = object?.getBoundingClientRect?.();
    //A GradumRect from it is declared geometry: an element's painted box is then the browser's own.
    if (painted instanceof GradumRect)
        painted = object instanceof Element ? Element.prototype.getBoundingClientRect.call(object) : undefined;
    if (!painted?.width || !painted.height)
        return undefined;
    return { rect: GradumRect.fromDOMRect(painted), space: exports.Space.screen };
}
/**
 * @internal
 * @function convert
 * @description A measured rectangle, in the space asked for.
 */
function convert(measured, space, manager) {
    const scale = scalingOf(manager);
    if (space === exports.Space.scaled)
        return measured.space === exports.Space.screen && scale ? measured.rect.mapped(scale) : measured.rect;
    const unscale = measured.space === exports.Space.scaled && scale ? invertAffine(scale) : undefined;
    const screen = unscale ? measured.rect.mapped(unscale) : measured.rect;
    if (space === exports.Space.screen || space === undefined)
        return screen;
    const frame = getRectOf(space, { space: exports.Space.screen, manager });
    if (!frame)
        return undefined;
    const corner = frame.pointAt(exports.Anchor.TopLeft), angle = frame.angleRad;
    return screen.mapped(point => point.sub(corner).rotate(-angle));
}
/**
 * @internal
 * @function getRectOf
 * @description {@link GradumSelector.getRect} for an object.
 */
function getRectOf(object, options = {}) {
    if (!object || typeof object !== "object")
        return undefined;
    const measured = measure(object, options);
    if (!measured)
        return undefined;
    return convert(measured, options.space ?? exports.Space.screen, options.manager ?? GradumEventManager.instance);
}
/**
 * @internal
 * @function setupGeometryFunctions
 * @description Install `getRect` and `rectResolver` onto the {@link GradumSelector} prototype. Called once by
 * {@link gradumify}; the matching `exclude` option skips it.
 */
function setupGeometryFunctions() {
    GradumSelector.prototype.getRect = function _getRect(options) {
        return getRectOf(this.element, options);
    };
    Object.defineProperty(GradumSelector.prototype, "rectResolver", {
        get: function () {
            return resolvers.get(this.element);
        },
        set: function (value) {
            if (!this.element)
                return;
            if (value)
                resolvers.set(this.element, value);
            else
                resolvers.delete(this.element);
        },
        configurable: true,
        enumerable: true
    });
}

/**
 * @internal
 * @class ToolFunctionsUtils
 * @description Shared helpers and per-element state behind the tool functions on {@link GradumSelector}.
 */
class ToolFunctionsUtils {
    elements = new WeakMap();
    tools = new WeakMap();
    warnedBehaviors = new Set();
    getOrCreate(map, key, factory) {
        let value = map.get(key);
        if (!value) {
            value = factory();
            map.set(key, value);
        }
        return value;
    }
    getElementData(element, manager) {
        if (element instanceof GradumSelector)
            element = element.element;
        const es = this.getOrCreate(this.elements, element, () => new WeakMap());
        return this.getOrCreate(es, manager, () => ({
            tools: new Set(),
            ignoreAllTools: false,
            ignoredTools: new Map(),
            activationDelegates: new Map(),
            deactivationDelegates: new Map(),
            engagementDelegates: new Map(),
            disengagementDelegates: new Map(),
            instances: new Map(),
            undo: new Map(),
        }));
    }
    getToolsData(manager, toolName) {
        const byTool = this.getOrCreate(this.tools, manager, () => new Map());
        return this.getOrCreate(byTool, toolName, () => ({
            behaviors: new ListenerSet()
        }));
    }
    getActivationDelegate(element, toolName, manager) {
        const map = this.getElementData(element, manager).activationDelegates;
        if (!map.get(toolName))
            map.set(toolName, new Delegate());
        return map.get(toolName);
    }
    getDeactivationDelegate(element, toolName, manager) {
        const map = this.getElementData(element, manager).deactivationDelegates;
        if (!map.get(toolName))
            map.set(toolName, new Delegate());
        return map.get(toolName);
    }
    getEngagementDelegate(element, toolName, manager) {
        const map = this.getElementData(element, manager).engagementDelegates;
        if (!map.get(toolName))
            map.set(toolName, new Delegate());
        return map.get(toolName);
    }
    getDisengagementDelegate(element, toolName, manager) {
        const map = this.getElementData(element, manager).disengagementDelegates;
        if (!map.get(toolName))
            map.set(toolName, new Delegate());
        return map.get(toolName);
    }
    /**
     * @function engageTool
     * @description Note which element a named tool is being used through, and tell the elements involved
     * when that changes. Nothing fires while the same element keeps being used, however many events it
     * takes — engagement is about which one, not about how often.
     * @param {Node} host - The element the tool is being used through.
     * @param {string} toolName - The name of the tool.
     * @param {Node} target - What that element's tool is acting on.
     * @param {GradumEventManager} manager - The associated event manager.
     */
    engageTool(host, toolName, target, manager) {
        if (host instanceof GradumSelector)
            host = host.element;
        const data = this.getToolsData(manager, toolName);
        const previousHost = data.engagedHost?.deref();
        if (previousHost === host)
            return;
        //The one being let go of is told what it was working on, not what the new one is about to.
        if (previousHost)
            this.getDisengagementDelegate(previousHost, toolName, manager)
                .fire(data.engagedTarget?.deref(), this.getToolInstance(toolName, manager, previousHost));
        data.engagedHost = host ? new WeakRef(host) : undefined;
        data.engagedTarget = target ? new WeakRef(target) : undefined;
        if (host)
            this.getEngagementDelegate(host, toolName, manager)
                .fire(target, this.getToolInstance(toolName, manager, host));
    }
    /**
     * @function getToolInstance
     * @description The tool object a named tool's behaviors run against, through a given element: that element's
     * own if it was given one, otherwise the first registered, which runs the behaviors when no element is.
     * @param {string} toolName - The name of the tool.
     * @param {GradumEventManager} manager - The associated event manager.
     * @param {Node} [host] - The element the tool is used through. Defaults to the engaged one.
     * @returns {object} The tool object, or `undefined` if nothing has registered a behavior for that name.
     */
    getToolInstance(toolName, manager, host = this.getEngagedTool(toolName, manager)) {
        const own = this.getOwnToolInstance(host, toolName, manager);
        if (own)
            return own;
        const behaviors = this.getToolsData(manager, toolName).behaviors?.getListeners({ toolName, manager });
        for (const behavior of behaviors ?? []) {
            const instance = behavior.callback?.instance;
            if (instance)
                return instance;
        }
        return undefined;
    }
    /**
     * @function getEngagedTool
     * @description The element a named tool is currently being used through.
     * @param {string} toolName - The name of the tool.
     * @param {GradumEventManager} manager - The associated event manager.
     * @returns {Node} The engaged element, or `undefined` if the tool has not been used yet.
     */
    getEngagedTool(toolName, manager) {
        return this.getToolsData(manager, toolName).engagedHost?.deref();
    }
    /**
     * @function getOwnToolInstance
     * @description The tool object an element was given for a named tool, if any.
     * @param {Node} [element] - The element carrying the tool.
     * @param {string} toolName - The name of the tool.
     * @param {GradumEventManager} manager - The associated event manager.
     * @returns {object} The element's tool object, or `undefined`.
     */
    getOwnToolInstance(element, toolName, manager) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element)
            return undefined;
        return this.elements.get(element)?.get(manager)?.instances.get(toolName);
    }
    setOwnToolInstance(element, toolName, instance, manager) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element)
            return;
        this.getElementData(element, manager).instances.set(toolName, instance);
    }
    saveTool(element, toolName, manager) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element)
            return;
        this.getElementData(element, manager).tools.add(toolName);
    }
    /**
     * @function onForget
     * @description Note how to take back something set up for a named tool, for {@link forgetTool} to do.
     * @param {Node} element - The element that is the tool.
     * @param {string} toolName - The name of the tool.
     * @param {GradumEventManager} manager - The associated event manager.
     * @param {() => void} undo - Takes it back.
     */
    onForget(element, toolName, manager, undo) {
        this.getOrCreate(this.getElementData(element, manager).undo, toolName, () => []).push(undo);
    }
    /**
     * @function forgetTool
     * @description Undo {@link saveTool} and everything noted with {@link onForget}. An element left without any
     * tool has no embedded target either.
     * @param {Node} element - The element that is the tool.
     * @param {string} toolName - The name of the tool.
     * @param {GradumEventManager} manager - The associated event manager.
     */
    forgetTool(element, toolName, manager) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element)
            return;
        const data = this.getElementData(element, manager);
        if (!data.tools.has(toolName))
            return;
        if (this.getEngagedTool(toolName, manager) === element)
            this.engageTool(undefined, toolName, undefined, manager);
        manager.removeTool(toolName, element);
        data.undo.get(toolName)?.forEach(undo => undo());
        data.undo.delete(toolName);
        data.instances.delete(toolName);
        data.tools.delete(toolName);
        if (!data.tools.size)
            data.embeddedTarget = undefined;
    }
    getToolNames(element, manager) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element)
            return [];
        return [...this.getElementData(element, manager).tools];
    }
    setEmbeddedToolTarget(element, target, manager) {
        if (target instanceof GradumSelector)
            target = target.element;
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element)
            return;
        this.getElementData(element, manager).embeddedTarget = target ?? undefined;
    }
    getEmbeddedToolTarget(element, manager) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element)
            return;
        return this.getElementData(element, manager).embeddedTarget;
    }
    addToolBehavior(toolName, type, callback, manager) {
        const behaviors = this.getToolsData(manager, toolName).behaviors;
        if (!behaviors)
            return;
        //A decorated behavior is one per method name: whichever element carrying the tool is used runs its own
        //method of that name. Anything else is told apart by its function.
        const identity = callback?.sourceFunction ?? callback;
        const methodName = callback?.methodName;
        for (const existing of behaviors.getListeners({ toolName, manager, type })) {
            const other = existing.callback;
            if (methodName !== undefined && other?.methodName === methodName) {
                if (other.sourceFunction !== identity)
                    this.warnSharedBehavior(toolName, type, methodName, other, callback);
                return;
            }
            if ((other?.sourceFunction ?? other) === identity)
                return;
        }
        behaviors.addListener({ callback, type, toolName, manager });
    }
    /**
     * @function warnSharedBehavior
     * @description Warn, once per tool, event and method name, that two classes define the same behavior for one
     * tool name, such as a subclass overriding it.
     * @param {string} toolName - The name of the tool.
     * @param {string} type - The event the behavior answers.
     * @param {string} methodName - The name of the behavior's method.
     * @param {any} registered - The behavior registered first.
     * @param {any} incoming - The other one.
     */
    warnSharedBehavior(toolName, type, methodName, registered, incoming) {
        const key = `${toolName}\u0000${type}\u0000${methodName}`;
        if (this.warnedBehaviors.has(key))
            return;
        this.warnedBehaviors.add(key);
        const name = (behavior) => behavior?.instance?.constructor?.name ?? "an anonymous class";
        console.warn(`Gradum: the tool "${toolName}" has more than one "${methodName}" behavior, from `
            + `${name(registered)} and ${name(incoming)}. Each element carrying the tool runs its own class's method, `
            + `or the one registered first if its class has no such behavior, which can cause unexpected behavior. Give the classes different `
            + `tool names, or their behaviors different method names.`);
    }
    getToolBehaviors(toolName, type, manager) {
        return this.getToolsData(manager, toolName).behaviors?.getListeners({ toolName, manager, type });
    }
    removeToolBehavior(toolName, type, callback, manager) {
        this.getToolsData(manager, toolName).behaviors?.removeMatchingListeners({ toolName, manager, type, callback });
    }
    removeToolBehaviors(toolName, type, manager) {
        this.getToolsData(manager, toolName).behaviors?.removeMatchingListeners({ toolName, manager, type });
    }
    clearToolBehaviors(manager) {
        this.getOrCreate(this.tools, manager, () => new Map()).clear();
    }
    ignoreTool(element, toolName, type, ignore, manager) {
        const ignoredTools = this.getElementData(element, manager).ignoredTools;
        if (!type) {
            if (ignore)
                ignoredTools.set(toolName, "all");
            else
                ignoredTools.delete(toolName);
        }
        else {
            const ignoredTool = ignoredTools.get(toolName);
            if (!ignore) {
                if (ignoredTool instanceof Set)
                    ignoredTool.delete(type);
                return;
            }
            if (!(ignoredTool instanceof Set))
                ignoredTools.set(toolName, new Set());
            ignoredTools.get(toolName).add(type);
        }
    }
    setVariationOf(toolName, originals, manager) {
        this.getToolsData(manager, toolName).variationOf = originals;
    }
    setCurryOf(toolName, original, manager) {
        this.getToolsData(manager, toolName).curryOf = original;
    }
    getCurryOf(toolName, manager) {
        return this.getToolsData(manager, toolName).curryOf;
    }
    isToolIgnored(element, toolName, type, manager) {
        const ignoredTools = this.getElementData(element, manager).ignoredTools;
        if (!ignoredTools.size)
            return false;
        return [toolName, ...(this.getToolsData(manager, toolName).variationOf ?? [])].some(name => {
            const ignoredTool = ignoredTools.get(name);
            if (!ignoredTool)
                return false;
            return ignoredTool === "all" || !type || ignoredTool.has(type);
        });
    }
    processPropagation(currentPropagation, storedPropagation = exports.Propagation.propagate, defaultPropagation = exports.Propagation.stopPropagation) {
        const orderedValues = [
            exports.Propagation.propagate,
            exports.Propagation.stopPropagation,
            exports.Propagation.stopImmediatePropagation
        ];
        if (!orderedValues.includes(currentPropagation))
            currentPropagation = defaultPropagation;
        return orderedValues.indexOf(currentPropagation) <= orderedValues.indexOf(storedPropagation)
            ? storedPropagation : currentPropagation;
    }
}

const utils$3 = new ToolFunctionsUtils();
/**
 * @internal
 * @function setupToolFunctions
 * @description Install the tool functions (`makeTool`, `applyTool`, `embedTool`, ...) onto the
 * {@link GradumSelector} prototype. Called once by {@link gradumify}; the matching `exclude` option skips it.
 */
function setupToolFunctions() {
    /*
     *
     * Basic tool manipulation
     *
     */
    GradumSelector.prototype.makeTool = function _makeTool(toolName, options) {
        if (!toolName)
            return this;
        if (!options)
            options = {};
        if (!options.manager)
            options.manager = GradumEventManager.instance;
        const manager = options.manager;
        const onForget = (undo) => utils$3.onForget(this, toolName, manager, undo);
        const addTo = (delegate, callback) => {
            delegate.add(callback);
            onForget(() => delegate.remove(callback));
        };
        manager.addTool(toolName, this.element, options.key);
        if (options.customActivation && typeof options.customActivation === "function") {
            options.customActivation(this, manager);
        }
        else {
            options.activationEvent ??= DefaultEventName.click;
            options.clickMode ??= exports.ClickMode.left;
            const activate = () => {
                //An embedded tool acts on its target directly, so using it doesn't make it the current tool.
                if (this.isEmbeddedTool(manager))
                    return exports.Propagation.propagate;
                manager.setTool(this.element, options.clickMode);
                return exports.Propagation.stopPropagation;
            };
            this.on(options.activationEvent, activate, undefined, manager);
            onForget(() => this.removeListener(options.activationEvent, activate, manager));
        }
        utils$3.saveTool(this, toolName, manager);
        if (options.instance)
            utils$3.setOwnToolInstance(this.element, toolName, options.instance, manager);
        if (options.variationOf)
            utils$3.setVariationOf(toolName, options.variationOf, manager);
        if (options.curryOf)
            utils$3.setCurryOf(toolName, options.curryOf, manager);
        const onActivate = utils$3.getActivationDelegate(this, toolName, manager);
        const onDeactivate = utils$3.getDeactivationDelegate(this, toolName, manager);
        if (options.activeClasses) {
            const target = options.activeClassesTarget ?? document.body;
            addTo(onActivate, () => gradum(target).addClass(options.activeClasses));
            addTo(onDeactivate, () => gradum(target).removeClass(options.activeClasses));
        }
        if (options.onActivate)
            addTo(onActivate, options.onActivate);
        if (options.onDeactivate)
            addTo(onDeactivate, options.onDeactivate);
        if (options.onEngage)
            addTo(utils$3.getEngagementDelegate(this, toolName, manager), options.onEngage);
        if (options.onDisengage)
            addTo(utils$3.getDisengagementDelegate(this, toolName, manager), options.onDisengage);
        return this;
    };
    GradumSelector.prototype.unmakeTool = function _unmakeTool(toolName = this.getToolName(), manager = GradumEventManager.instance) {
        if (toolName)
            utils$3.forgetTool(this, toolName, manager);
        return this;
    };
    GradumSelector.prototype.isTool = function _isTool(manager = GradumEventManager.instance) {
        return utils$3.getToolNames(this.element, manager).length > 0;
    };
    GradumSelector.prototype.getToolNames = function _getToolName(manager = GradumEventManager.instance) {
        return utils$3.getToolNames(this.element, manager);
    };
    GradumSelector.prototype.getToolName = function _getToolName(manager = GradumEventManager.instance) {
        const toolNames = utils$3.getToolNames(this.element, manager);
        if (toolNames.length > 0)
            return toolNames[0];
    };
    GradumSelector.prototype.toolIsCurryOf = function _toolIsCurryOf(curriedToolName, manager = GradumEventManager.instance) {
        const toolNames = utils$3.getToolNames(this.element, manager);
        const toolName = curriedToolName ?? toolNames[0];
        if (toolNames.includes(toolName))
            return utils$3.getCurryOf(toolName, manager);
    };
    /*
     *
     * Tool activation manipulation
     *
     */
    GradumSelector.prototype.onToolActivate = function _onActivate(toolName, manager = GradumEventManager.instance) {
        if (!toolName)
            toolName = this.getToolName(manager);
        return utils$3.getActivationDelegate(this, toolName, manager);
    };
    GradumSelector.prototype.onToolDeactivate = function _onDeactivate(toolName, manager = GradumEventManager.instance) {
        if (!toolName)
            toolName = this.getToolName(manager);
        return utils$3.getDeactivationDelegate(this, toolName, manager);
    };
    GradumSelector.prototype.engageTool = function _engageTool(toolName = this.getToolName(), target = this.getEmbeddedToolTarget(), manager = GradumEventManager.instance) {
        if (toolName)
            utils$3.engageTool(this.element, toolName, target, manager);
        return this;
    };
    GradumSelector.prototype.getToolInstance = function _getToolInstance(toolName = this.getToolName(), manager = GradumEventManager.instance) {
        return utils$3.getToolInstance(toolName, manager);
    };
    GradumSelector.prototype.onToolEngage = function _onEngage(toolName = this.getToolName(), manager = GradumEventManager.instance) {
        return utils$3.getEngagementDelegate(this, toolName, manager);
    };
    GradumSelector.prototype.onToolDisengage = function _onDisengage(toolName = this.getToolName(), manager = GradumEventManager.instance) {
        return utils$3.getDisengagementDelegate(this, toolName, manager);
    };
    GradumSelector.prototype.getEngagedTool = function _getEngagedTool(toolName = this.getToolName(), manager = GradumEventManager.instance) {
        return utils$3.getEngagedTool(toolName, manager);
    };
    /*
     *
     * Tool behavior manipulation
     *
     */
    GradumSelector.prototype.addToolBehavior = function _addToolBehavior(type, callback, toolName = this.getToolName(), manager = GradumEventManager.instance) {
        if (type && toolName) {
            manager.setupCustomDispatcher?.(type);
            utils$3.addToolBehavior(toolName, type, callback, manager);
        }
        return this;
    };
    GradumSelector.prototype.hasToolBehavior = function _hasToolBehavior(type, toolName = this.getToolName(), manager = GradumEventManager.instance) {
        if (!type || !toolName)
            return false;
        return utils$3.getToolBehaviors(toolName, type, manager).length > 0;
    };
    GradumSelector.prototype.removeToolBehavior = function _removeToolBehavior(type, callback, toolName = this.getToolName(), manager = GradumEventManager.instance) {
        if (type && toolName && callback)
            utils$3.removeToolBehavior(toolName, type, callback, manager);
        return this;
    };
    GradumSelector.prototype.removeToolBehaviors = function _removeToolBehaviors(type, toolName = this.getToolName(), manager = GradumEventManager.instance) {
        if (type && toolName)
            utils$3.removeToolBehaviors(toolName, type, manager);
        return this;
    };
    GradumSelector.prototype.clearToolBehaviors = function _clearToolBehaviors(manager = GradumEventManager.instance) {
        utils$3.clearToolBehaviors(manager);
        return this;
    };
    /*
     *
     * Embedded tool manipulation
     *
     */
    GradumSelector.prototype.embedTool = function _embedTool(target, manager = GradumEventManager.instance) {
        if (this.isTool(manager))
            utils$3.setEmbeddedToolTarget(this.element, target, manager);
        return this;
    };
    GradumSelector.prototype.isEmbeddedTool = function _isEmbeddedTool(manager = GradumEventManager.instance) {
        return !!utils$3.getEmbeddedToolTarget(this.element, manager);
    };
    GradumSelector.prototype.getEmbeddedToolTarget = function _getEmbeddedToolTarget(manager = GradumEventManager.instance) {
        return utils$3.getEmbeddedToolTarget(this.element, manager);
    };
    /*
     *
     * Apply tool
     *
     */
    GradumSelector.prototype.applyTool = function _applyTool(toolName, type, event, originalTarget = this.element, manager = GradumEventManager.instance) {
        let propagation = exports.Propagation.propagate;
        const behaviors = utils$3.getToolBehaviors(toolName, type, manager);
        const options = {};
        options.embeddedTarget = utils$3.getEmbeddedToolTarget(this.element, manager);
        options.isEmbedded = !!options.embeddedTarget;
        options.originalTarget = originalTarget;
        //Behaviors run on the tool object of the element the tool is used through, when it has one.
        const engaged = utils$3.getEngagedTool(toolName, manager);
        options.toolInstance = utils$3.getOwnToolInstance(engaged, toolName, manager);
        for (const behavior of behaviors) {
            propagation = utils$3.processPropagation(behavior.executeOn(event, this.element, options), propagation, exports.Propagation.propagate);
            if (propagation === exports.Propagation.stopImmediatePropagation)
                break;
        }
        return propagation;
    };
    GradumSelector.prototype.ignoreTool = function _ignoreTool(toolName, type, ignore = true, manager = GradumEventManager.instance) {
        utils$3.ignoreTool(this.element, toolName, type, ignore, manager);
        return this;
    };
    GradumSelector.prototype.ignoreAllTools = function _ignoreAllTools(ignore = true, manager = GradumEventManager.instance) {
        utils$3.getElementData(this.element, manager).ignoreAllTools = ignore;
        return this;
    };
    GradumSelector.prototype.isToolIgnored = function _isToolIgnored(toolName, type, manager = GradumEventManager.instance) {
        if (utils$3.getElementData(this.element, manager).ignoreAllTools)
            return true;
        return utils$3.isToolIgnored(this.element, toolName, type, manager);
    };
}

/**
 * @class GradumWeakSet
 * @group Components
 * @category Data Structures
 *
 * @template {object} Type - The type of the held objects.
 * @description A set that holds its members weakly, so membership never keeps an object alive. Unlike
 * a native [WeakSet](https://developer.mozilla.org/en-US/docs/Web/API/WeakSet), it is iterable and
 * reports its size — collected objects simply disappear from both. Useful for tracking DOM nodes
 * without leaking them once they are removed.
 */
class GradumWeakSet {
    _weakRefs;
    /**
     * @constructor
     * @description Create an empty set.
     */
    constructor() {
        this._weakRefs = new Set();
    }
    /**
     * @description Add an object to the set, if not already present. The set does not keep it alive.
     * @param {Type} obj - The object to add.
     * @returns {this} Itself, allowing for method chaining.
     */
    add(obj) {
        if (!this.has(obj))
            this._weakRefs.add(new WeakRef(obj));
        return this;
    }
    /**
     * @description Check whether an object is in the set.
     * @param {Type} obj - The object to look for, compared by identity.
     * @returns {boolean} Whether the object is present and has not been garbage-collected.
     */
    has(obj) {
        for (const weakRef of this._weakRefs) {
            if (weakRef.deref() === obj)
                return true;
        }
        return false;
    }
    /**
     * @description Remove an object from the set.
     * @param {Type} obj - The object to remove, compared by identity.
     * @returns {boolean} Whether a matching object was found and removed.
     */
    delete(obj) {
        for (const weakRef of this._weakRefs) {
            if (weakRef.deref() === obj) {
                this._weakRefs.delete(weakRef);
                return true;
            }
        }
        return false;
    }
    /**
     * @description Drop the bookkeeping left behind by objects that have been garbage-collected. Only
     * frees the set's own references — collected objects are already absent from iteration and
     * {@link size} without it.
     */
    cleanup() {
        for (const weakRef of this._weakRefs) {
            if (weakRef.deref() === undefined)
                this._weakRefs.delete(weakRef);
        }
    }
    /**
     * @description Snapshot the objects that are still alive.
     * @returns {Type[]} A new array of the live objects, in insertion order.
     */
    toArray() {
        const result = [];
        for (const weakRef of this._weakRefs) {
            const obj = weakRef.deref();
            if (obj !== undefined)
                result.push(obj);
            else
                this._weakRefs.delete(weakRef);
        }
        return result;
    }
    /**
     * @description The number of objects still alive. Counted on each read rather than stored, so it
     * costs a full pass over the set.
     * @readonly
     */
    get size() {
        return this.toArray().length;
    }
    /**
     * @description Remove every object from the set.
     */
    clear() {
        this._weakRefs.clear();
    }
    /**
     * @description Run a callback for each live object, in insertion order. Objects collected since
     * the last pass are skipped.
     * @param {(value: Type, set: this) => void} callback - Called once per live object.
     * @param {any} [thisArg] - Value to bind as `this` inside the callback.
     */
    forEach(callback, thisArg) {
        for (const weakRef of this._weakRefs) {
            const obj = weakRef.deref();
            if (obj !== undefined)
                callback.call(thisArg, obj, obj, this);
            else
                this._weakRefs.delete(weakRef);
        }
    }
    /**
     * @description Iterate the live objects in insertion order, skipping any that have been collected.
     */
    *[Symbol.iterator]() {
        for (const weakRef of this._weakRefs) {
            const obj = weakRef.deref();
            if (obj !== undefined)
                yield obj;
            else
                this._weakRefs.delete(weakRef);
        }
    }
}

/**
 * @class GradumQueue
 * @group Components
 * @category Data Structures
 *
 * @template Type - The type of the queued values.
 * @description A first-in, first-out queue. {@link push} adds to the back, {@link pop} takes from the
 * front, and {@link addOnTop} jumps the line. Popping does not shift the backing array, so draining a
 * long queue stays cheap.
 */
class GradumQueue {
    items = [];
    head = 0;
    /**
     * @description Add one or more values to the back of the queue.
     * @param {...Type[]} values - The values to enqueue, in order.
     * @returns {this} Itself, allowing for method chaining.
     */
    push(...values) {
        values.forEach(value => this.items.push(value));
        return this;
    }
    /**
     * @description Add one or more values to the front of the queue, so they are popped before
     * everything already queued.
     * @param {...Type[]} values - The values to enqueue, in order.
     * @returns {this} Itself, allowing for method chaining.
     */
    addOnTop(...values) {
        this.items = [...values, ...this.items];
        return this;
    }
    /**
     * @description Take the value at the front of the queue and remove it.
     * @returns {Type | undefined} The removed value, or `undefined` if the queue is empty.
     */
    pop() {
        if (this.head >= this.items.length)
            return undefined;
        const value = this.items[this.head];
        this.items[this.head] = undefined;
        this.head++;
        if (this.head > 1024 && this.head * 2 > this.items.length) {
            this.items = this.items.slice(this.head);
            this.head = 0;
        }
        return value;
    }
    /**
     * @description Read the value at the front of the queue without removing it.
     * @returns {Type} The next value to be popped, or `undefined` if the queue is empty.
     */
    peek() {
        return this.head < this.items.length ? this.items[this.head] : undefined;
    }
    /**
     * @description Check whether a value is queued.
     * @param {Type} value - The value to look for, compared by identity.
     * @returns {boolean} Whether the value is present.
     */
    has(value) {
        return this.items.includes(value);
    }
    /**
     * @description The number of values still waiting to be popped.
     * @readonly
     */
    get size() {
        return this.items.length - this.head;
    }
    /**
     * @description Whether the queue has nothing left to pop.
     * @readonly
     */
    get isEmpty() {
        return this.size === 0;
    }
    /**
     * @description Drop repeated values, keeping the earliest occurrence of each so queue order is
     * preserved. Mutates the queue.
     * @param {Type} [entry] - Restrict deduplication to this value, leaving every other duplicate in
     * place. Omit it to deduplicate the whole queue.
     * @returns {this} Itself, allowing for method chaining.
     */
    removeDuplicates(entry) {
        const uniques = new Set();
        const toDelete = [];
        for (let i = 0; i < this.items.length; i++) {
            if (entry && this.items[i] !== entry)
                continue;
            if (!uniques.has(this.items[i]))
                uniques.add(this.items[i]);
            else
                toDelete.push(i);
        }
        for (let i = toDelete.length - 1; i >= 0; i--)
            this.items.splice(i, 1);
        return this;
    }
    /**
     * @description Discard every queued value.
     * @returns {this} Itself, allowing for method chaining.
     */
    clear() {
        this.items = [];
        this.head = 0;
        return this;
    }
    /**
     * @description Snapshot the pending values.
     * @returns {Type[]} A new array of the values still waiting to be popped, front first. Already
     * popped values are excluded.
     */
    toArray() {
        const arr = [];
        for (let i = this.head; i < this.items.length; i += 1)
            arr.push(this.items[i]);
        return arr;
    }
    /**
     * @description Copy the queue.
     * @returns {GradumQueue<Type>} A new queue holding the same pending values in the same order. The
     * values themselves are shared, not copied.
     */
    clone() {
        const queue = new GradumQueue();
        for (let i = this.head; i < this.items.length; i += 1)
            queue.push(this.items[i]);
        return queue;
    }
    /**
     * @description Remove the first pending occurrence of a value, wherever it sits in the queue.
     * @param {Type} value - The value to remove, compared by identity.
     * @returns {boolean} Whether a matching value was found and removed.
     */
    remove(value) {
        for (let i = this.head; i < this.items.length; i += 1) {
            if (this.items[i] !== value)
                continue;
            this.items.splice(i, 1);
            return true;
        }
        return false;
    }
}

/**
 * @class GradumOperator
 * @group MVC
 * @category Operator
 *
 * @template {object} ElementType - The type of the main component.
 * @template {GradumView} ViewType - The element's MVC view type.
 * @template {GradumModel} ModelType - The element's MVC model type.
 * @template {GradumEmitter} EmitterType - The element's MVC emitter type.
 * @description The MVC base operator class. Its main job is to handle some part of (or all of) the logic of the
 * component. It has access to the element, the model to read and write data, the view to update the UI, and the
 * emitter to listen for changes in the model or any other internal events. It can only communicate with other
 * operators via the emitter (by firing or listening for changes on a certain key).
 *
 * An operator can bring its own UI, so a feature — its DOM and its logic — lives in one class that can be added
 * to any element. It has the same four setup phases as a view: `setupUIElements`, `setupUILayout`,
 * `setupUIListeners`, `setupChangedCallbacks`. When the element initializes, each phase runs across the view and
 * all operators before the next one starts, so an operator's layout can use what the view built.
 *
 * Every node it adds with `gradum(...).addChild` during `setupUIElements` and `setupUILayout` is its own, and is
 * removed from the DOM when it is {@link detach | detached}. Use {@link own} for nodes added later.
 *
 * @example
 * ```ts
 * class LockOperator extends GradumOperator {
 *     protected button: HTMLElement;
 *
 *     protected setupUIElements() {
 *         super.setupUIElements();
 *         this.button = button({text: "Lock"});
 *     }
 *
 *     protected setupUILayout() {
 *         super.setupUILayout();
 *         gradum(this).addChild(this.button); // added to the element; removed on detach
 *     }
 * }
 * ```
 */
class GradumOperator {
    /**
     * @description The key of the operator. Used to retrieve it in the main component. If not set, if the element's
     * class name is MyElement and the operator's class name is MyElementSomethingOperator, the key would
     * default to "something".
     */
    keyName;
    /**
     * @description The element it is bound to.
     */
    element;
    /**
     * @description The MVC view.
     */
    view;
    /**
     * @description The MVC model.
     */
    model;
    /**
     * @description The MVC emitter.
     */
    emitter;
    /**
     * @constructor
     * @description Create an operator bound to an element. The view, model, and emitter default to the
     * element's own, so an operator shares them rather than owning any state itself.
     * @param {GradumOperatorProperties} properties - The element to attach to, plus optional view, model, and
     * emitter overrides.
     */
    constructor(properties) {
        this.element = properties.element;
        if (properties.model)
            this.model = properties.model;
        if (properties.emitter)
            this.emitter = properties.emitter;
        if (properties.view)
            this.view = properties.view;
        this.setup();
    }
    /**
     * @function setup
     * @description Called in the constructor. Use for setup that should happen at instantiation,
     * before `this.initialize()` is called.
     * @protected
     */
    setup() { }
    /**
     * @description The nodes this operator added to the DOM, removed when it is detached.
     */
    ownedNodes = new Set();
    /**
     * @readonly
     * @description The observers this operator created while setting itself up, destroyed by {@link detach}.
     */
    ownedDisposables = new Set();
    /**
     * @description How many of the UI phases the element has run ahead of {@link initialize}: 0 (none),
     * 1 (elements) or 2 (elements and layout). The element runs them across all its pieces first, then calls
     * `initialize`, which skips what already ran and resets this.
     */
    uiStage = 0;
    /**
     * @function initializeUIElements
     * @description Run {@link setupUIElements}, once. Called by the element for every piece before any layout
     * runs; call {@link initialize} instead when initializing an operator yourself.
     */
    initializeUIElements() {
        if (this.uiStage >= 1)
            return;
        this.uiStage = 1;
        runWithOwner(this.ownedNodes, () => runWithDisposableOwner(this.ownedDisposables, () => this.setupUIElements()));
    }
    /**
     * @function initializeUILayout
     * @description Run {@link setupUILayout} (after {@link setupUIElements} if it hasn't run), once. Called by
     * the element for every piece after all their elements exist; call {@link initialize} instead when
     * initializing an operator yourself.
     */
    initializeUILayout() {
        this.initializeUIElements();
        if (this.uiStage >= 2)
            return;
        this.uiStage = 2;
        runWithOwner(this.ownedNodes, () => runWithDisposableOwner(this.ownedDisposables, () => this.setupUILayout()));
    }
    /**
     * @function initialize
     * @description Initializes the operator: runs whichever UI phases haven't run yet, then sets up its
     * listeners and change callbacks.
     */
    initialize() {
        this.initializeUILayout();
        const setup = () => runWithDisposableOwner(this.ownedDisposables, () => {
            this.setupUIListeners();
            this.setupChangedCallbacks();
        });
        //Run against the emitter on the record, so whatever this operator subscribes while setting itself
        //up is known to be its own and can be taken back when it is detached.
        if (this.emitter)
            this.emitter.attributeTo(this, setup);
        else
            setup();
        this.uiStage = 0;
    }
    /**
     * @function own
     * @description Mark a node as this operator's, so it is removed from the DOM when the operator is
     * detached. Nodes added with `gradum(...).addChild` during the UI phases are already owned; use this for
     * nodes added later, or with native DOM methods.
     * @template {Node} Type - The type of the node.
     * @param {Type} node - The node to own.
     * @returns {Type} The node, for chaining.
     */
    own(node) {
        if (node)
            this.ownedNodes.add(node);
        return node;
    }
    /**
     * @function detach
     * @description Undoes {@link initialize}: the operator stops hearing about anything. Every `@listener`
     * and `@behavior` it bound is taken back, everything it subscribed on the emitter while initializing is
     * dropped, and its `@effect` methods are disposed. Called for you when the operator is removed, before
     * its model, view and emitter are taken away — which is the point, since those are what its callbacks
     * would go on reading.
     *
     * The nodes it owns (see {@link own}) are removed from the DOM too.
     *
     * Initializing it again restores all of it, rebuilding its UI, so an operator may be removed and added back.
     *
     * *Note: a subscription made outside `initialize` — later, from a method of its own — is not on the
     * record, and is the operator's own to undo.*
     */
    detach() {
        detachListenersAndBehaviors(this);
        this.emitter?.removeFor(this);
        disposeEffect(this);
        this.ownedDisposables.forEach(disposable => disposable.destroy());
        this.ownedDisposables.clear();
        this.ownedNodes.forEach(removeOwnedNode);
        this.ownedNodes.clear();
    }
    /**
     * @function setupUIElements
     * @description Setup method for creating the operator's DOM elements. Don't attach them here: the
     * element's other pieces may not have built theirs yet. Use {@link setupUILayout} for that.
     * @protected
     */
    setupUIElements() {
    }
    /**
     * @function setupUILayout
     * @description Setup method for placing the operator's elements, e.g. with `gradum(this).addChild(...)`.
     * Runs after every piece's {@link setupUIElements}, so the view's elements exist.
     * @protected
     */
    setupUILayout() {
    }
    /**
     * @function setupUIListeners
     * @description Setup method for defining DOM and input event listeners.
     * @protected
     */
    setupUIListeners() {
        attachListenersAndBehaviors(this);
    }
    /**
     * @function setupChangedCallbacks
     * @description Setup method intended to initialize change listeners and callbacks.
     * @protected
     */
    setupChangedCallbacks() {
        initializeEffects(this);
    }
}
addRegistryCategory(GradumOperator);
define(GradumOperator);

/**
 * @class GradumConstrainer
 * @group MVC
 * @category Constrainer
 *
 * @extends GradumOperator
 * @template {object} ElementType - The type of the element.
 * @template {GradumView} ViewType - The element's view type, if any.
 * @template {GradumModel} ModelType - The element's model type, if any.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if any.
 * @description Keeps a set of objects satisfying a constraint. Attach one to an element and it watches a
 * list of objects, and whenever a trigger object is interacted with it runs the solvers declared with
 * `@solver` until the constraint holds again — capped by `maxPasses` so propagation cannot cycle forever.
 * Checkers (`@checker`) report whether the constraint already holds; mutators (`@mutator`) adjust values
 * as part of resolving.
 */
class GradumConstrainer extends GradumOperator {
    /**
     * @description The name of the constrainer.
     */
    constrainerName;
    /**
     * @description The property keys of the constrainer solvers defined in the instance.
     */
    solversMetadata = [];
    /**
     * @description The property keys of the constrainer checkers defined in the instance.
     */
    checkersMetadata = [];
    /**
     * @description The property keys of the constrainer mutators defined in the instance.
     */
    mutatorsMetadata = [];
    /**
     * @description The priority of the constrainer. Higher priority constrainers (lower number) should
     * be resolved first. Defaults to 10.
     */
    priority;
    /**
     * @description The list of objects constrained by the constrainer. To manipulate, check {@link GradumNodeList}.
     * Defaults to the children of the element the constrainer is attached to: see {@link createObjectList}, which
     * makes it as the constrainer initializes, unless one was assigned before.
     */
    objectList;
    /**
     * @description The list of objects that trigger the constrainer to resolve.
     * Interacting with any of these objects would typically lead to the solving of the given constrainer.
     * To manipulate, check {@link GradumNodeList}. Defaults to the objects in this.objectList: see
     * {@link createTriggerList}, which makes it as the constrainer initializes, unless one was assigned before.
     */
    triggerList;
    /**
     * @description The default queue template for the constrainer, used when starting a new resolving pass.
     * It defaults to the constrainer's object list.
     */
    defaultQueue;
    /**
     * @description The maximum number of passes allowed per object for this constrainer during resolving.
     * This helps prevent infinite cycles in constraint propagation. Defaults to 5.
     */
    maxPasses;
    /**
     * @description Whether the constrainer is active. Defaults to true.
     */
    get active() {
        return gradum(this).activeConstrainers.includes(this.constrainerName);
    }
    set active(value) {
        gradum(this).toggleConstrainer(this.constrainerName, value);
    }
    /**
     * @description Delegate fired whenever an object is added to or removed from the constrainer's object list.
     */
    get onObjectListChange() {
        return gradum(this).onConstrainerObjectListChange(this.constrainerName);
    }
    /**
     * @description The current queue to be processed by the constrainer while resolving.
     */
    get queue() {
        return gradum(this).getConstrainerQueue(this.constrainerName);
    }
    /**
     * @constructor
     * @description Create a constrainer bound to an element. Its object list comes from {@link createObjectList},
     * and its trigger list from {@link createTriggerList}, both made as it initializes.
     * @param {GradumConstrainerProperties} properties - The element to attach to, plus the constrainer name,
     * priority, active state, and activation callbacks.
     */
    constructor(properties) {
        super(properties);
        this.constrainerName = properties.constrainerName ?? this.constrainerName ?? undefined;
        if (properties.onActivate)
            this.onActivate = properties.onActivate;
        if (properties.onDeactivate)
            this.onDeactivate = properties.onDeactivate;
        if (properties.active !== undefined)
            this.active = properties.active;
        if (typeof properties.priority === "number")
            this.priority = properties.priority;
        this.setup();
    }
    /**
     * @function createObjectList
     * @protected
     * @description The objects the constrainer applies to, as it starts. Override it when they are not the
     * element's own children, such as when the element wraps them in a content layer, or keeps only its painted
     * ones. Called as the constrainer initializes, unless an {@link objectList} was assigned before: by then its
     * element's view and the subclass's fields are set up, so it can rely on them.
     * @returns {GradumNodeList} The element's children, virtual ones included, followed as they change.
     */
    createObjectList() {
        const element = this.element;
        const virtual = element && typeof element === "object" ? virtualTree.listOf(element) : undefined;
        return new GradumNodeList(virtual, element instanceof Element ? element.children : element instanceof Node ? element.childNodes : undefined);
    }
    /**
     * @function createTriggerList
     * @protected
     * @description The objects whose events start a solve, as the constrainer starts. Override it when others
     * should wake it, such as a line that moves what it holds. Called as the constrainer initializes, after
     * {@link createObjectList}, unless a {@link triggerList} was assigned before.
     * @returns {GradumNodeList} A list following {@link objectList}.
     */
    createTriggerList() {
        return new GradumNodeList(this.objectList);
    }
    /**
     * @function initialize
     * @override
     * @description Initialization function that calls {@link GradumSelector.makeConstrainer} on `this.element`, sets
     * it up, and attaches all the defined solvers.
     */
    initialize() {
        if (!this.objectList)
            this.objectList = this.createObjectList();
        if (!this.triggerList)
            this.triggerList = this.createTriggerList();
        super.initialize();
        if (!this.constrainerName)
            return;
        gradum(this).makeConstrainer(this.constrainerName, {
            onActivate: typeof this.onActivate === "function" ? this.onActivate.bind(this) : undefined,
            onDeactivate: typeof this.onDeactivate === "function" ? this.onDeactivate.bind(this) : undefined,
            attachedInstance: this
        });
        this.solversMetadata.forEach(metadata => {
            if (!metadata.name)
                return;
            gradum(this).addSolver({
                name: metadata.name,
                constrainer: this.constrainerName,
                priority: metadata.priority,
                callback: props => this[metadata.name]?.(props)
            });
        });
        this.checkersMetadata.forEach(metadata => {
            if (!metadata.name)
                return;
            gradum(this).addChecker({
                name: metadata.name,
                constrainer: this.constrainerName,
                priority: metadata.priority,
                callback: props => this[metadata.name]?.(props)
            });
        });
        this.mutatorsMetadata.forEach(metadata => {
            if (!metadata.name)
                return;
            gradum(this).addMutator({
                name: metadata.name,
                constrainer: this.constrainerName,
                priority: metadata.priority,
                callback: props => this[metadata.name]?.(props)
            });
        });
    }
    /**
     * @function detach
     * @override
     * @description Let go of everything the constrainer set up on its element. It is deactivated, which fires
     * `onDeactivate` if it was active, and its solvers, checkers and mutators no longer run. Adding the
     * constrainer again sets it up anew.
     */
    detach() {
        detachConstrainer(this);
        super.detach();
    }
    /**
     * @function getObjectPasses
     * @description Retrieve how many times the given object has been processed for the current resolving session
     * of the constrainer.
     * @param {object} object - The object to query.
     * @returns {number} Number of passes already performed on this object.
     */
    getObjectPasses(object) {
        return gradum(this).getObjectPassesForConstrainer(object, this.constrainerName);
    }
    /**
     * @function getObjectData
     * @description Retrieve custom per-object data for this constrainer. It is reset on every new
     * resolving session.
     * @param {object} object - The object to query.
     * @returns {Record<string, any>} The stored data object (or an empty object if none).
     */
    getObjectData(object) {
        return gradum(this).getObjectDataForConstrainer(object, this.constrainerName);
    }
    /**
     * @function setObjectData
     * @description Set custom per-object data for this constrainer. It is reset on every new resolving session.
     * @param {object} object - The object to update.
     * @param {Record<string, any>} [data] - The new data object to associate with this object.
     * @returns {this} Itself, allowing for method chaining.
     */
    setObjectData(object, data) {
        return gradum(this).setObjectDataForConstrainer(object, data, this.constrainerName);
    }
    /**
     * @function addChecker
     * @description Register a checker in the constrainer. Checkers dictate whether the event should continue
     * executing depending on the provided context (event, tool, target, etc.).
     * @param {ConstrainerAddCallbackProperties<ConstrainerChecker>} properties - Configuration object, including the
     * checker `callback` to be executed, the `name` of the checker to access it later, the name of the attached
     * `constrainer`, and the `priority` of the checker.
     * @returns {this} Itself, allowing for method chaining.
     */
    addChecker(properties) {
        gradum(this).addChecker({ ...properties, constrainer: this.constrainerName });
        return this;
    }
    /**
     * @function removeChecker
     * @description Remove a checker from this constrainer by its name.
     * @param {string} name - The checker name.
     * @returns {this} Itself, allowing for method chaining.
     */
    removeChecker(name) {
        gradum(this).removeChecker(name, this.constrainerName);
        return this;
    }
    /**
     * @function clearCheckers
     * @description Remove all checkers attached to this constrainer.
     * @returns {this} Itself, allowing for method chaining.
     */
    clearCheckers() {
        gradum(this).clearCheckers(this.constrainerName);
        return this;
    }
    /**
     * @function check
     * @description Evaluate all checkers for this constrainer and return whether the event should proceed or halt.
     * @param {ConstrainerCallbackProperties} [properties] - Context passed to each checker.
     * @returns {boolean} Whether the constrainer passes all checks.
     */
    check(properties) {
        return gradum(this).checkConstrainer({ ...properties, constrainer: this.constrainerName });
    }
    /**
     * @function addMutator
     * @description Register a mutator in the constrainer. Mutators compute or transform a value based on the context.
     * @param {ConstrainerAddCallbackProperties<ConstrainerMutator>} properties - Configuration object, including the
     * mutator `callback` to be executed, the `name` of the mutator to access it later, and the `priority` of the mutator.
     * @returns {this} Itself, allowing for method chaining.
     */
    addMutator(properties) {
        gradum(this).addMutator({ ...properties, constrainer: this.constrainerName });
        return this;
    }
    /**
     * @function removeMutator
     * @description Remove a mutator from this constrainer by its name.
     * @param {string} name - The mutator name.
     * @returns {this} Itself, allowing for method chaining.
     */
    removeMutator(name) {
        gradum(this).removeMutator(name, this.constrainerName);
        return this;
    }
    /**
     * @function clearMutators
     * @description Remove all mutators attached to this constrainer.
     * @returns {this} Itself, allowing for method chaining.
     */
    clearMutators() {
        gradum(this).clearMutators(this.constrainerName);
        return this;
    }
    /**
     * @function mutate
     * @template Type - The type of the value to mutate
     * @description Execute a mutator for this constrainer and return the resulting value.
     * @param {ConstrainerMutatorProperties<Type>} [properties] - Context object, including the
     * `mutation` to execute, and the input `value` to mutate.
     * @returns {Type} The mutated result.
     */
    mutate(properties) {
        return gradum(this).mutate({ ...properties, constrainer: this.constrainerName });
    }
    /**
     * @function addSolver
     * @description Register a solver in the constrainer. Solvers typically execute after an event is fired to
     * ensure the constrainer's constraints are maintained. They process all objects in the constrainer's queue,
     * one after the other.
     * @param {ConstrainerAddCallbackProperties<ConstrainerSolver>} properties - Configuration object, including the
     * solver `callback` to be executed, the `name` of the solver to access it later, and the `priority` of the solver.
     * @returns {this} Itself, allowing for method chaining.
     */
    addSolver(properties) {
        gradum(this).addSolver({ ...properties, constrainer: this.constrainerName });
        return this;
    }
    /**
     * @function removeSolver
     * @description Remove the given function from the constrainer's list of solvers.
     * @param {string} name - The solver's name.
     * @returns {this} Itself, allowing for method chaining.
     */
    removeSolver(name) {
        gradum(this).removeSolver(name, this.constrainerName);
        return this;
    }
    /**
     * @function clearSolvers
     * @description Remove all solvers attached to the constrainer.
     * @returns {this} Itself, allowing for method chaining.
     */
    clearSolvers() {
        gradum(this).clearSolvers(this.constrainerName);
        return this;
    }
    /**
     * @function solve
     * @description Solve the constrainer by executing all of its attached solvers. Each solver will be executed
     * on every object in the constrainer's queue, incrementing its number of passes in the process.
     * @param {ConstrainerCallbackProperties} [properties] - Options object to configure the context.
     * @returns {this} Itself, allowing for method chaining.
     */
    solve(properties = {}) {
        gradum(this).solveConstrainer({ ...properties, constrainer: this.constrainerName });
        return this;
    }
}
addRegistryCategory(GradumConstrainer);
define(GradumConstrainer);

/**
 * @internal
 * @class ConstrainerFunctionsUtils
 * @description Shared helpers and per-element state behind the constrainer functions on {@link GradumSelector}.
 */
class ConstrainerFunctionsUtils {
    objectsSet = new GradumWeakSet();
    dataMap = new WeakMap;
    data(element) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (!element)
            return {};
        if (!this.dataMap.has(element))
            this.dataMap.set(element, { constrainers: new Map() });
        return this.dataMap.get(element);
    }
    createConstrainer(element, constrainer) {
        if (element instanceof GradumSelector)
            element = element.element;
        const objectList = new GradumNodeList(element instanceof Element ? element.children
            : element instanceof Node ? element.childNodes
                : []);
        const data = {
            active: false,
            objectList: objectList,
            triggerList: new GradumNodeList(objectList),
            customData: new WeakMap(),
            objectsChangedDelegate: new Delegate(),
            priority: 10,
            maxPasses: 5,
            queue: new GradumQueue(),
            passes: new WeakMap(),
            onActivate: new Delegate(),
            onDeactivate: new Delegate(),
            checkers: new Map(),
            mutators: new Map(),
            solvers: new Map(),
            sortedSolvers: []
        };
        if (element) {
            this.objectsSet.add(element);
            this.data(element).constrainers.set(constrainer, data);
            this.ensureObjectListBridge(element, constrainer);
        }
        return data;
    }
    /**
     * @description Forward the effective object list's onChanged into objectsChangedDelegate, so the public
     * onObjectListChange API actually fires. The effective list may be the data's own objectList
     * or one shadowed by an attached GradumConstrainer instance, and either can be replaced later —
     * call this again after any change to rewire (the previous bridge is removed).
     */
    ensureObjectListBridge(element, constrainer) {
        const data = this.getConstrainerData(element, constrainer);
        if (!data)
            return;
        const list = this.getField(element, constrainer, "objectList");
        if (!(list instanceof GradumNodeList) || data.bridgedObjectList === list)
            return;
        if (data.bridgedObjectList && data.bridgeHandler)
            data.bridgedObjectList.onChanged.remove(data.bridgeHandler);
        data.bridgeHandler = (entry, state) => data.objectsChangedDelegate.fire(entry, state);
        data.bridgedObjectList = list;
        list.onChanged.add(data.bridgeHandler);
    }
    activate(element, constrainer, activate) {
        const data = this.getConstrainerData(element, constrainer);
        if (!data)
            return;
        const active = typeof activate === "boolean" ? activate : !data.active;
        if (data.active === active)
            return;
        data.active = active;
        (active ? data.onActivate : data.onDeactivate).fire();
    }
    /**
     * @description Remove a constrainer from the element for good, along with its solvers, checkers and
     * mutators. A solving session in progress ends after the callback being executed.
     */
    deleteConstrainer(element, constrainer) {
        const data = this.getConstrainerData(element, constrainer);
        if (!data)
            return;
        this.activate(element, constrainer, false);
        if (data.bridgedObjectList && data.bridgeHandler)
            data.bridgedObjectList.onChanged.remove(data.bridgeHandler);
        data.solvers.clear();
        data.sortedSolvers = [];
        data.checkers.clear();
        data.mutators.clear();
        data.queue = new GradumQueue();
        this.data(element).constrainers.delete(constrainer);
    }
    getConstrainerData(element, constrainer) {
        return this.data(element)?.constrainers?.get(constrainer);
    }
    getConstrainers(element) {
        return [...this.data(element)?.constrainers?.keys()];
    }
    getActiveConstrainers(element) {
        const data = this.data(element)?.constrainers;
        if (!data)
            return [];
        const entries = [];
        for (const [key, value] of data.entries()) {
            if (value.active)
                entries.push(key);
        }
        return entries;
    }
    getDefaultConstrainer(element, allowInactive = true) {
        const data = this.data(element).constrainers;
        if (!data)
            return;
        for (const [key, value] of data.entries()) {
            if (value.active)
                return key;
        }
        if (allowInactive)
            return data.keys()[0];
    }
    getCustomData(element, constrainer, object) {
        const constrainerData = this.getConstrainerData(element, constrainer);
        if (!constrainerData || !constrainerData.customData)
            return {};
        let customData = constrainerData.customData.get(object);
        if (!customData) {
            customData = {};
            constrainerData.customData.set(object, customData);
        }
        return customData;
    }
    getConstrainersTriggeredByObjects(...elements) {
        if (!elements || elements.length === 0)
            return [];
        const targets = elements.filter(el => el && typeof el === "object");
        const data = [];
        const checkTargets = (constrainerName, object) => {
            const hits = new Set();
            const list = this.getField(object, constrainerName, "triggerList") ?? new GradumNodeList();
            for (const el of targets)
                if (list.has(el))
                    hits.add(el);
            return Array.from(hits.values());
        };
        this.objectsSet.toArray().forEach(object => this.data(object).constrainers.forEach((constrainerData, name) => {
            if (!constrainerData.active)
                return;
            const hits = checkTargets(name, object);
            if (hits.length > 0)
                data.push({ name, data: constrainerData, host: object, targets: hits });
        }));
        data.sort((a, b) => this.getField(a.host, a.name, "priority") - this.getField(b.host, b.name, "priority"));
        return data;
    }
    getField(element, constrainer, field) {
        const data = this.getConstrainerData(element, constrainer);
        if (!data)
            return;
        if (data.attachedInstance && data.attachedInstance instanceof GradumConstrainer
            && data.attachedInstance[field] !== undefined)
            return data.attachedInstance[field];
        return data[field];
    }
    setField(element, constrainer, field, value) {
        const data = this.getConstrainerData(element, constrainer);
        if (!data)
            return;
        if (data.attachedInstance && data.attachedInstance instanceof GradumConstrainer)
            data.attachedInstance[field] = value;
        else
            data[field] = value;
        if (field === "objectList")
            this.ensureObjectListBridge(element, constrainer);
    }
    setupConstrainerCallbackProperties(element, properties) {
        if (element instanceof GradumSelector)
            element = element.element;
        gradum(properties).applyDefaults({
            constrainerHost: element,
            constrainer: element ? this.getDefaultConstrainer(element, false) : undefined,
            manager: GradumEventManager.instance,
            eventOptions: {},
            toolName: properties.event?.toolName,
            eventType: properties.event?.type,
            eventTarget: properties.event?.target
        });
    }
    solveConstrainerInternal(data, properties) {
        const constrainerData = data.data;
        constrainerData.passes = new WeakMap();
        constrainerData.customData = new WeakMap();
        constrainerData.queue = gradum(data.host).getDefaultConstrainerQueue(data.name);
        if (!constrainerData.queue)
            constrainerData.queue = new GradumQueue();
        if (!constrainerData.solvers)
            return;
        const objectList = this.getField(data.host, data.name, "objectList");
        const maxPasses = this.getField(data.host, data.name, "maxPasses") ?? constrainerData.maxPasses;
        let object = properties.eventTarget;
        if (properties.eventTarget)
            constrainerData.queue.remove(properties.eventTarget);
        else
            object = constrainerData.queue.pop();
        const onObjectAdded = (entry, state) => {
            if (state === "added")
                constrainerData.queue.push(entry);
        };
        if (objectList instanceof GradumNodeList)
            objectList.onChanged.add(onObjectAdded);
        while (object) {
            const passes = constrainerData.passes.get(object) ?? 0;
            if (passes < maxPasses) {
                constrainerData.passes.set(object, passes + 1);
                for (const solverName of constrainerData.sortedSolvers) {
                    const propagation = constrainerData.solvers.get(solverName)?.callback({ ...properties, target: object, constrainer: data.name });
                    if (propagation === exports.Propagation.stopImmediatePropagation || propagation === exports.Propagation.stopPropagation)
                        break;
                }
            }
            object = constrainerData.queue.pop();
        }
        if (objectList instanceof GradumNodeList)
            objectList.onChanged.remove(onObjectAdded);
    }
}

/**
 * @internal
 * @function binaryInsert
 * @template Type - The type of the array's entries.
 * @description Insert an item into an already-sorted array, keeping it sorted. Locates the slot by binary
 * search, so it stays cheap on large arrays. *Note: the array is mutated in place; nothing is returned as a
 * copy. The array must already be sorted by the same comparator, or the insertion point is meaningless.*
 * @param {Type[]} array - The sorted array to insert into. Mutated in place.
 * @param {Type} item - The item to insert.
 * @param {(a: Type, b: Type) => number} compare - Comparator returning a negative number, zero, or a positive
 * number, matching `Array.prototype.sort`.
 * @returns {number} The index the item was inserted at.
 */
function binaryInsert(array, item, compare) {
    let low = 0;
    let high = array.length;
    while (low < high) {
        const mid = (low + high) >>> 1;
        if (compare(array[mid], item) <= 0)
            low = mid + 1;
        else
            high = mid;
    }
    array.splice(low, 0, item);
    return low;
}

const utils$2 = new ConstrainerFunctionsUtils();
/**
 * @internal
 * @function detachConstrainer
 * @description Remove the constrainer the given instance set up on its element, so that nothing it declared
 * runs anymore. Does nothing if another instance has since taken over the name.
 * @param {GradumConstrainer} instance - The constrainer being detached.
 */
function detachConstrainer(instance) {
    const host = gradum(instance).element;
    if (utils$2.getConstrainerData(host, instance.constrainerName)?.attachedInstance !== instance)
        return;
    utils$2.deleteConstrainer(host, instance.constrainerName);
}
/**
 * @internal
 * @function setupConstrainerFunctions
 * @description Install the constrainer functions (`makeConstrainer`, `solveConstrainer`, `mutate`, ...) onto the
 * {@link GradumSelector} prototype. Called once by
 * {@link gradumify}; the matching `exclude` option skips it.
 */
function setupConstrainerFunctions() {
    GradumSelector.prototype.makeConstrainer = function _makeConstrainer(constrainer, options) {
        const isNew = !utils$2.getConstrainerData(this, constrainer);
        if (isNew)
            utils$2.createConstrainer(this, constrainer);
        if (options?.onActivate)
            this.onConstrainerActivate(constrainer).add(options.onActivate);
        if (options?.onDeactivate)
            this.onConstrainerDeactivate(constrainer).add(options.onDeactivate);
        if (options?.priority)
            utils$2.getConstrainerData(this, constrainer).priority = options.priority;
        if (options?.attachedInstance) {
            utils$2.getConstrainerData(this, constrainer).attachedInstance = options.attachedInstance;
            // The instance may shadow the data's objectList — rewire the onObjectListChange bridge.
            utils$2.ensureObjectListBridge(this, constrainer);
        }
        if (options?.active || options?.active === undefined) {
            //A new constrainer starts out active, rather than being turned on: only the latter is announced.
            if (isNew)
                utils$2.getConstrainerData(this, constrainer).active = true;
            else
                utils$2.activate(this, constrainer, true);
        }
        return this;
    };
    Object.defineProperty(GradumSelector.prototype, "constrainersNames", {
        get: function () {
            return utils$2.getConstrainers(this.element);
        },
        configurable: false,
        enumerable: true
    });
    //ACTIVATION
    Object.defineProperty(GradumSelector.prototype, "activeConstrainers", {
        get: function () {
            return utils$2.getActiveConstrainers(this.element);
        },
        configurable: false,
        enumerable: true
    });
    GradumSelector.prototype.activateConstrainer = function _activateConstrainers(...constrainers) {
        const targets = constrainers.length ? constrainers : [utils$2.getDefaultConstrainer(this)];
        targets.forEach(constrainer => {
            if (constrainer)
                utils$2.activate(this, constrainer, true);
        });
        return this;
    };
    GradumSelector.prototype.deactivateConstrainer = function _deactivateConstrainers(...constrainers) {
        const targets = constrainers.length ? constrainers : [utils$2.getDefaultConstrainer(this)];
        targets.forEach(constrainer => {
            if (constrainer)
                utils$2.activate(this, constrainer, false);
        });
        return this;
    };
    GradumSelector.prototype.toggleConstrainer = function _toggleConstrainers(constrainer = utils$2.getDefaultConstrainer(this), force) {
        if (constrainer)
            utils$2.activate(this, constrainer, force);
        return this;
    };
    GradumSelector.prototype.activateOnlyConstrainer = function _activateOnlyConstrainers(constrainer = utils$2.getDefaultConstrainer(this)) {
        if (constrainer)
            utils$2.getConstrainers(this).forEach(enf => utils$2.activate(this, enf, constrainer === enf));
        return this;
    };
    GradumSelector.prototype.activateAllConstrainers = function _activateAllConstrainers() {
        utils$2.getConstrainers(this).forEach(constrainer => utils$2.activate(this, constrainer, true));
        return this;
    };
    GradumSelector.prototype.deactivateAllConstrainers = function _deactivateAllConstrainers() {
        utils$2.getConstrainers(this).forEach(constrainer => utils$2.activate(this, constrainer, false));
        return this;
    };
    GradumSelector.prototype.onConstrainerActivate = function _onConstrainerActivate(constrainer = utils$2.getDefaultConstrainer(this)) {
        return utils$2.getConstrainerData(this, constrainer)?.onActivate ?? new Delegate();
    };
    GradumSelector.prototype.onConstrainerDeactivate = function _onConstrainerDeactivate(constrainer = utils$2.getDefaultConstrainer(this)) {
        return utils$2.getConstrainerData(this, constrainer)?.onDeactivate ?? new Delegate();
    };
    //PRIORITY
    GradumSelector.prototype.getConstrainerPriority = function _getConstrainerPriority(constrainer = utils$2.getDefaultConstrainer(this)) {
        return utils$2.getField(this, constrainer, "priority") ?? 0;
    };
    GradumSelector.prototype.setConstrainerPriority = function _setConstrainerPriority(priority, constrainer = utils$2.getDefaultConstrainer(this)) {
        if (typeof priority === "number")
            utils$2.setField(this, constrainer, "priority", priority);
        return this;
    };
    //OBJECT LIST
    GradumSelector.prototype.getConstrainerObjectList = function _getConstrainerObjectList(constrainer = utils$2.getDefaultConstrainer(this)) {
        utils$2.ensureObjectListBridge(this, constrainer);
        return utils$2.getField(this, constrainer, "objectList") ?? new GradumNodeList();
    };
    GradumSelector.prototype.onConstrainerObjectListChange = function _onConstrainerObjectListChange(constrainer = utils$2.getDefaultConstrainer(this)) {
        utils$2.ensureObjectListBridge(this, constrainer);
        return utils$2.getConstrainerData(this, constrainer)?.objectsChangedDelegate ?? new Delegate();
    };
    //TRIGGER LIST
    GradumSelector.prototype.getConstrainerTriggerList = function _getConstrainerTriggerList(constrainer = utils$2.getDefaultConstrainer(this)) {
        return utils$2.getField(this, constrainer, "triggerList") ?? new GradumNodeList();
    };
    //QUEUE
    GradumSelector.prototype.getConstrainerQueue = function _getConstrainerQueue(constrainer = utils$2.getDefaultConstrainer(this)) {
        return utils$2.getConstrainerData(this, constrainer)?.queue;
    };
    GradumSelector.prototype.getDefaultConstrainerQueue = function _getDefaultConstrainerQueue(constrainer = utils$2.getDefaultConstrainer(this)) {
        const queue = utils$2.getField(this, constrainer, "defaultQueue");
        if (queue instanceof GradumQueue)
            return queue.clone();
        else if (queue instanceof Array || queue instanceof Set)
            return new GradumQueue().push(...queue);
        return new GradumQueue().push(...this.getConstrainerObjectList(constrainer));
    };
    GradumSelector.prototype.setDefaultConstrainerQueue = function _setDefaultConstrainerQueue(queue, constrainer = utils$2.getDefaultConstrainer(this)) {
        if (!queue || typeof queue !== "object")
            return this;
        if (Array.isArray(queue))
            queue = new GradumQueue().push(...queue);
        if (queue instanceof GradumQueue)
            utils$2.setField(this, constrainer, "defaultQueue", queue.clone());
        return this;
    };
    //PASSES
    GradumSelector.prototype.getObjectPassesForConstrainer = function _getObjectPassesForConstrainer(object, constrainer = utils$2.getDefaultConstrainer(this)) {
        if (!object)
            return 0;
        const map = utils$2.getConstrainerData(this, constrainer)?.passes;
        if (!map || !(map instanceof WeakMap))
            return 0;
        return map.get(object) ?? 0;
    };
    GradumSelector.prototype.getMaxPassesForConstrainer = function _getMaxPassesForConstrainer(constrainer = utils$2.getDefaultConstrainer(this)) {
        return utils$2.getField(this, constrainer, "maxPasses");
    };
    GradumSelector.prototype.setMaxPassesForConstrainer = function _setMaxPassesForConstrainer(passes, constrainer = utils$2.getDefaultConstrainer(this)) {
        utils$2.setField(this, constrainer, "maxPasses", passes);
        return this;
    };
    //CUSTOM DATA
    GradumSelector.prototype.getObjectDataForConstrainer = function _getObjectDataForConstrainer(object, constrainer = utils$2.getDefaultConstrainer(this)) {
        return utils$2.getCustomData(this.element, constrainer, object);
    };
    GradumSelector.prototype.setObjectDataForConstrainer = function _setObjectDataForConstrainer(object, data, constrainer = utils$2.getDefaultConstrainer(this)) {
        if (!data || typeof data !== "object")
            data = {};
        utils$2.getConstrainerData(this.element, constrainer)?.customData.set(object, data);
        return this;
    };
    //CHECKER
    GradumSelector.prototype.addChecker = function _addChecker(properties) {
        if (!properties || !properties.name || !properties.callback)
            return this;
        const constrainer = properties.constrainer || utils$2.getDefaultConstrainer(this);
        utils$2.getConstrainerData(this, constrainer)?.checkers?.set(properties.name, properties.callback);
        return this;
    };
    GradumSelector.prototype.removeChecker = function _removeChecker(name, constrainer = utils$2.getDefaultConstrainer(this)) {
        utils$2.getConstrainerData(this, constrainer)?.checkers?.delete(name);
        return this;
    };
    GradumSelector.prototype.clearCheckers = function _clearCheckers(constrainer = utils$2.getDefaultConstrainer(this)) {
        utils$2.getConstrainerData(this, constrainer)?.checkers?.clear();
        return this;
    };
    GradumSelector.prototype.checkConstrainer = function _checkConstrainer(properties) {
        if (!properties)
            properties = {};
        utils$2.setupConstrainerCallbackProperties(this, properties);
        if (!properties.constrainer)
            return true;
        const constrainer = properties.constrainer || utils$2.getDefaultConstrainer(this);
        for (const checker of utils$2.getConstrainerData(this, constrainer)?.checkers.values() ?? []) {
            if (!checker(properties))
                return false;
        }
        return true;
    };
    GradumSelector.prototype.checkConstrainersForEvent = function _checkConstrainersForEvent(properties) {
        if (!properties || !properties.event)
            return true;
        utils$2.setupConstrainerCallbackProperties(null, properties);
        if (!properties.eventTarget || typeof properties.eventTarget !== "object") {
            properties.eventTarget = this.element;
            if (!properties.eventTarget || typeof properties.eventTarget !== "object")
                return true;
        }
        const constrainersData = utils$2.getConstrainersTriggeredByObjects(properties.eventTarget);
        for (const constrainerData of constrainersData) {
            for (const checker of constrainerData.data.checkers.values()) {
                if (!checker({ ...properties, constrainer: constrainerData.name }))
                    return false;
            }
        }
        return true;
    };
    //MUTATOR
    GradumSelector.prototype.addMutator = function _addMutator(properties) {
        if (!properties || !properties.name || !properties.callback)
            return this;
        const constrainer = properties.constrainer || utils$2.getDefaultConstrainer(this);
        utils$2.getConstrainerData(this, constrainer)?.mutators?.set(properties.name, properties.callback);
        return this;
    };
    GradumSelector.prototype.removeMutator = function _removeMutator(name, constrainer = utils$2.getDefaultConstrainer(this)) {
        utils$2.getConstrainerData(this, constrainer)?.mutators?.delete(name);
        return this;
    };
    GradumSelector.prototype.clearMutators = function _clearMutators(constrainer = utils$2.getDefaultConstrainer(this)) {
        utils$2.getConstrainerData(this, constrainer)?.mutators?.clear();
        return this;
    };
    GradumSelector.prototype.mutate = function _mutate(properties) {
        if (!properties || !properties.mutation)
            return;
        utils$2.setupConstrainerCallbackProperties(this, properties);
        if (!properties.constrainer)
            return this;
        const mutation = utils$2.getConstrainerData(this, properties.constrainer)?.mutators?.get(properties.mutation);
        if (mutation)
            return mutation(properties);
    };
    //SOLVERS
    GradumSelector.prototype.addSolver = function _addSolver(properties) {
        if (!properties || !properties.callback)
            return this;
        if (!properties.name)
            properties.name = randomString(8);
        const constrainer = properties.constrainer ?? utils$2.getDefaultConstrainer(this);
        const data = utils$2.getConstrainerData(this, constrainer);
        if (!data)
            return this;
        const name = properties.name;
        delete properties.name;
        delete properties.constrainer;
        if (!properties.priority)
            properties.priority = 10;
        data.solvers?.set(name, properties);
        binaryInsert(data.sortedSolvers, name, (name1, name2) => data.solvers.get(name1).priority - data.solvers.get(name2).priority);
        return this;
    };
    GradumSelector.prototype.removeSolver = function _removeSolver(name, constrainer = utils$2.getDefaultConstrainer(this)) {
        const data = utils$2.getConstrainerData(this, constrainer);
        if (!data)
            return this;
        data.solvers?.delete(name);
        const index = data.sortedSolvers?.indexOf(name);
        if (index !== undefined && index >= 0)
            data.sortedSolvers.splice(index, 1);
        return this;
    };
    GradumSelector.prototype.clearSolvers = function _clearSolvers(constrainer = utils$2.getDefaultConstrainer(this)) {
        const data = utils$2.getConstrainerData(this, constrainer);
        if (!data)
            return this;
        data.solvers?.clear();
        data.sortedSolvers = [];
        return this;
    };
    GradumSelector.prototype.solveConstrainer = function _solveConstrainer(properties = {}) {
        if (!properties)
            properties = {};
        utils$2.setupConstrainerCallbackProperties(this, properties);
        if (!properties.constrainer)
            return this;
        const data = utils$2.getConstrainerData(this, properties.constrainer);
        if (!data)
            return this;
        utils$2.solveConstrainerInternal({ data, host: this.element, name: properties.constrainer }, properties);
        return this;
    };
    GradumSelector.prototype.solveConstrainersForEvent = function _solveConstrainersForEvent(properties) {
        if (!properties || !properties.event)
            return this;
        utils$2.setupConstrainerCallbackProperties(null, properties);
        if (!properties.eventTarget || typeof properties.eventTarget !== "object") {
            properties.eventTarget = this.element;
            if (!properties.eventTarget || typeof properties.eventTarget !== "object")
                return this;
        }
        const constrainersData = utils$2.getConstrainersTriggeredByObjects(properties.eventTarget);
        for (const constrainerData of constrainersData)
            utils$2.solveConstrainerInternal(constrainerData, properties);
        return this;
    };
}

const onceRegistry = new WeakMap();
/**
 * @function callOnce
 * @group Decorators
 * @category Augmentation
 *
 * @template {(...args: any[]) => any} Type - The type of the wrapped function.
 * @description Wrap a function so its body runs only on the first call. Later calls skip the body and
 * return the first call's result.
 * @param {Type} fn - The function to wrap.
 * @returns {Type} A function with the same signature as `fn`, whose body runs at most once.
 *
 * @example
 * ```ts
 * const init = callOnce(function () { ... });
 * const out = init();
 * ```
 */
function callOnce(fn) {
    if (onceRegistry.has(fn))
        return onceRegistry.get(fn);
    let called = false;
    let result;
    let promise;
    const wrapper = function (...args) {
        if (called)
            return result;
        if (promise)
            return promise;
        try {
            const out = fn.apply(this, args);
            if (out instanceof Promise) {
                promise = out.then((val) => {
                    result = val;
                    called = true;
                    promise = null;
                    return val;
                }).catch((err) => {
                    promise = null;
                    throw err;
                });
                return promise;
            }
            else {
                result = out;
                called = true;
                return out;
            }
        }
        catch (err) {
            throw err;
        }
    };
    onceRegistry.set(fn, wrapper);
    return wrapper;
}
/**
 * @decorator
 * @function callOncePerInstance
 * @group Decorators
 * @category Augmentation
 *
 * @description Stage-3 method decorator. It ensures a method in a class is called only once per instance.
 * Subsequent calls will be canceled and log a warning. Works for instance or static methods.
 *
 * @example
 * ```ts
 *   class A {
 *     @callOnce init() { ... }
 *   }
 * ```
 */
function callOncePerInstance(value, context) {
    if (context.kind !== "method")
        throw new Error(`@callOnce can only be used on methods (got: ${context.kind}).`);
    const name = String(context.name);
    const flag = Symbol(`__callOnce__${name}`);
    return function (...args) {
        if (this[flag]) {
            console.warn(`Function ${name} has already been called once on this instance and will not be called again.`);
            return;
        }
        this[flag] = true;
        return value.apply(this, args);
    };
}

/**
 * @class StatefulReifect
 * @group Components
 * @category Reifects
 *
 * @template {string | number | symbol} State - The type of the reifier's states.
 * @template {object} ClassType - The object type this reifier will be applied to.
 * @description A class to manage and apply dynamic state-based properties, styles, classes, and transitions to a
 * set of objects.
 */
let StatefulReifect = (() => {
    let _instanceExtraInitializers = [];
    let _get_states_decorators;
    let _set_propertiesEnabled_decorators;
    let _set_classesEnabled_decorators;
    let _set_stylesEnabled_decorators;
    let _set_replacedWithEnabled_decorators;
    let _set_enabled_decorators;
    let _set_properties_decorators;
    let _set_styles_decorators;
    let _set_classes_decorators;
    let _set_replaceWith_decorators;
    return class StatefulReifect {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _get_states_decorators = [auto({ preprocessValue: function (value) { return this.normalizeStates(value); } })];
            _set_propertiesEnabled_decorators = [auto({ defaultValue: true })];
            _set_classesEnabled_decorators = [auto({ defaultValue: true })];
            _set_stylesEnabled_decorators = [auto({ defaultValue: true })];
            _set_replacedWithEnabled_decorators = [auto({ defaultValue: true })];
            _set_enabled_decorators = [auto({ defaultValue: true })];
            _set_properties_decorators = [auto({ setIfUndefined: true, preprocessValue: function (value) { return this.normalizePropertyConfig(this.properties, value); } })];
            _set_styles_decorators = [auto({ setIfUndefined: true, preprocessValue: function (value) { return this.normalizePropertyConfig(this.styles, value); } })];
            _set_classes_decorators = [auto({ setIfUndefined: true, preprocessValue: function (value) { return this.normalizePropertyConfig(this.classes, value); } })];
            _set_replaceWith_decorators = [auto({ setIfUndefined: true, preprocessValue: function (value) { return this.normalizePropertyConfig(this.replaceWith, value); } })];
            __esDecorate(this, null, _get_states_decorators, { kind: "getter", name: "states", static: false, private: false, access: { has: obj => "states" in obj, get: obj => obj.states }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_propertiesEnabled_decorators, { kind: "setter", name: "propertiesEnabled", static: false, private: false, access: { has: obj => "propertiesEnabled" in obj, set: (obj, value) => { obj.propertiesEnabled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_classesEnabled_decorators, { kind: "setter", name: "classesEnabled", static: false, private: false, access: { has: obj => "classesEnabled" in obj, set: (obj, value) => { obj.classesEnabled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_stylesEnabled_decorators, { kind: "setter", name: "stylesEnabled", static: false, private: false, access: { has: obj => "stylesEnabled" in obj, set: (obj, value) => { obj.stylesEnabled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_replacedWithEnabled_decorators, { kind: "setter", name: "replacedWithEnabled", static: false, private: false, access: { has: obj => "replacedWithEnabled" in obj, set: (obj, value) => { obj.replacedWithEnabled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_enabled_decorators, { kind: "setter", name: "enabled", static: false, private: false, access: { has: obj => "enabled" in obj, set: (obj, value) => { obj.enabled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_properties_decorators, { kind: "setter", name: "properties", static: false, private: false, access: { has: obj => "properties" in obj, set: (obj, value) => { obj.properties = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_styles_decorators, { kind: "setter", name: "styles", static: false, private: false, access: { has: obj => "styles" in obj, set: (obj, value) => { obj.styles = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_classes_decorators, { kind: "setter", name: "classes", static: false, private: false, access: { has: obj => "classes" in obj, set: (obj, value) => { obj.classes = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_replaceWith_decorators, { kind: "setter", name: "replaceWith", static: false, private: false, access: { has: obj => "replaceWith" in obj, set: (obj, value) => { obj.replaceWith = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        /**
         * @static
         * @readonly
         * @protected
         * @description The categories of value a reifect can apply to an object.
         */
        static fields = ["properties", "classes", "styles", "replaceWith"];
        /**
         * @static
         * @readonly
         * @protected
         * @description Property names the reifect handles itself. Anything else given in its configuration is
         * treated as a property to set on the attached objects.
         */
        static knownFields = new Set(["states", "attachedObjects", "initialState", ...this.fields]);
        /**
         * @static
         * @readonly
         * @protected
         * @description Style properties that several reifects may contribute to at once, and so are recombined
         * rather than overwritten when more than one reifect is attached to the same object.
         */
        static chainableStyleFields = new Set(["transition", "transitionDelay",
            "transitionTimingFunction", "transitionDuration", "transform"]);
        /**
         * @protected
         * @readonly
         * @description Matches a CSS duration, capturing the number and its unit, so durations given as strings
         * can be read back as seconds.
         */
        timeRegex = (__runInitializers(this, _instanceExtraInitializers), /^(\d+(?:\.\d+)?)(ms|s)?$/i);
        /**
         * @protected
         * @readonly
         * @description Per-object state, keyed weakly so attaching a reifect does not keep an object alive.
         */
        attachedObjectsData = new WeakMap();
        /**
         * @protected
         * @readonly
         * @description Every object this reifect is attached to, in attachment order. Objects dropped elsewhere
         * disappear from the list on their own.
         */
        attachedObjects = new GradumNodeList();
        /**
         * @description All possible states.
         */
        get states() { return; }
        set states(states) { }
        set propertiesEnabled(value) { this.refreshProperties(); }
        set classesEnabled(value) { this.refreshClasses(); }
        set stylesEnabled(value) { this.refreshStyles(); }
        set replacedWithEnabled(value) { this.refreshReplaceWith(); }
        set enabled(value) { this.refreshAll(); }
        /**
         * @description The properties to be assigned to the objects. It could take:
         * - A record of `{key: value}` pairs.
         * - A record of `{state: {key: value} pairs or an interpolation function that would return a record of
         * {key: value} pairs}`.
         * - An interpolation function that would return a record of `{key: value}` pairs based on the state value.
         * The interpolation function would take as arguments:
         * - `state: State`: the state being applied to the object(s). Only passed to the callback function if it is
         * defined for the whole field (and not for a specific state).
         * - `index: number`: the index of the object in the applied list.
         * - `total: number`: the total number of objects in the applied list.
         * - `object: ClassType`: the object itself.
         */
        set properties(value) { }
        get properties() { return; }
        /**
         * @description The styles to be assigned to the objects (only if they are eligible elements). It could take:
         * - A record of `{CSS property: value}` pairs.
         * - A record of `{state: {CSS property: value} pairs or an interpolation function that would return a record of
         * {key: value} pairs}`.
         * - An interpolation function that would return a record of `{key: value}` pairs based on the state value.
         * The interpolation function would take as arguments:
         * - `state: State`: the state being applied to the object(s). Only passed to the callback function if it is
         * defined for the whole field (and not for a specific state).
         * - `index: number`: the index of the object in the applied list.
         * - `total: number`: the total number of objects in the applied list.
         * - `object: ClassType`: the object itself.
         */
        set styles(value) { }
        get styles() { return; }
        /**
         * @description The classes to be assigned to the objects (only if they are eligible elements). It could take:
         * - A string of space-separated classes.
         * - An array of classes.
         * - A record of `{state: space-separated class string, array of classes, or an interpolation function that would
         * return any of the latter}`.
         * - An interpolation function that would return a string of space-separated classes or an array of classes based
         * on the state value.
         * The interpolation function would take as arguments:
         * - `state: State`: the state being applied to the object(s). Only passed to the callback function if it is
         * defined for the whole field (and not for a specific state).
         * - `index: number`: the index of the object in the applied list.
         * - `total: number`: the total number of objects in the applied list.
         * - `object: ClassType`: the object itself.
         */
        set classes(value) { }
        get classes() { return; }
        /**
         * @description The object that should replace (in the DOM as well if eligible) the attached objects. It could take:
         * - The object to be replaced with.
         * - A record of `{state: object to be replaced with, or an interpolation function that would return an object
         * to be replaced with}`.
         * - An interpolation function that would return the object to be replaced with based on the state value.
         * The interpolation function would take as arguments:
         * - `state: State`: the state being applied to the object(s). Only passed to the callback function if it is
         * defined for the whole field (and not for a specific state).
         * - `index: number`: the index of the object in the applied list.
         * - `total: number`: the total number of objects in the applied list.
         * - `object: ClassType`: the object itself.
         */
        set replaceWith(value) { }
        get replaceWith() { return; }
        /**
         * @description Creates an instance of StatefulReifier.
         * @param {StatefulReifectProperties<State, ClassType>} properties - The configuration properties.
         */
        constructor(properties) {
            if (properties.states)
                this.states = properties.states;
            const unknownEntries = [];
            Object.entries(properties).forEach(([key, value]) => {
                if (key === "attachedObjects" || key === "states" || key === "initialState")
                    return;
                if (StatefulReifect.knownFields.has(key))
                    this[key] = value;
                else
                    unknownEntries.push([key, value]);
            });
            if (unknownEntries.length > 0)
                this.properties = Object.fromEntries(unknownEntries);
            if (properties.attachedObjects)
                this.attach(...properties.attachedObjects);
            if (properties.initialState !== undefined)
                this.apply(properties.initialState);
        }
        attach(...args) {
            const lastArg = args[args.length - 1];
            const secondLastArg = args[args.length - 2];
            const trailingIndex = typeof lastArg === "number" ? lastArg : undefined;
            const onSwitchArg = trailingIndex !== undefined ? secondLastArg : lastArg;
            const trailingOnSwitch = typeof onSwitchArg === "function" ? onSwitchArg : undefined;
            const objects = args.slice(0, args.length
                - (trailingIndex !== undefined ? 1 : 0)
                - (trailingOnSwitch !== undefined ? 1 : 0));
            objects.forEach((object, i) => {
                const index = trailingIndex !== undefined ? trailingIndex + i : undefined;
                this.attachObject(object, trailingOnSwitch, index);
            });
            return this;
        }
        detach(...objects) {
            objects.forEach(object => this.detachObject(object));
            return this;
        }
        /**
         * @function attachObject
         * @description Function used to generate a data entry for the given object, and add it to the attached list at
         * the provided index (if any).
         * @param {ClassType} object - The object to attach
         * @param {number} [index] - Optional index to specify the position at which to insert the object in the reifier's
         * attached list.
         * @param {ReifectOnSwitchCallback<State, ClassType>} [onSwitch] - Optional
         * callback fired when the reifier is applied to the object. The callback takes as parameters:
         * - `state: State`: The state being applied to the object.
         * - `index: number`: the index of the object in the applied list.
         * - `total: number`: the total number of objects in the applied list.
         * - `object: ClassType`: the object itself.
         * @returns {ReifectObjectData<State, ClassType>} - The created data entry.
         * @protected
         */
        attachObject(object, onSwitch, index) {
            let data = this.getData(object);
            if (data) {
                if (onSwitch)
                    data.onSwitch = onSwitch;
                if (index !== undefined) {
                    data.index = index;
                    this.attachedObjects.move(object, index);
                }
                return data;
            }
            index = trim(index, this.attachedObjects.size, 0, this.attachedObjects.size);
            this.attachedObjects.addAt(index, object);
            data = this.generateNewData(object, onSwitch, index);
            this.attachedObjectsData.set(object, data);
            gradum(object).attachReifect(this);
            data.lastState = this.stateOf(object);
            this.applyAll(object);
            return data;
        }
        /**
         * @function detachObject
         * @protected
         * @description Stop tracking an object, so the reifect no longer applies to it. Does nothing if the
         * object was never attached.
         * @param {ClassType} object - The object to detach.
         */
        detachObject(object) {
            if (!object || !this.attachedObjects.has(object))
                return;
            const data = this.getData(object);
            if (data) {
                data.disposeEffect?.();
                data.disposeEffect = undefined;
            }
            this.attachedObjectsData.delete(object);
            this.attachedObjects.remove(object);
            gradum(object).detachReifect(this);
        }
        /**
         * @function getData
         * @description Retrieve the data entry of a given object.
         * @param {ClassType} object - The object to find the data of.
         * @returns {ReifectObjectData<State, ClassType>} - The corresponding data, or `null` if was not found.
         */
        getData(object) {
            if (!object)
                return;
            return this.attachedObjectsData.get(object);
        }
        /**
         * @function getObject
         * @description Retrieves the object attached to the given data entry.
         * @param {ReifectObjectData<State, ClassType>} data - The data entry to get the corresponding object of.
         * @returns {ClassType} The corresponding object, or `null` if was garbage collected.
         */
        getObject(data) {
            if (!data)
                return;
            return data.object.deref();
        }
        /*
         *
         * *********************************
         *
         * States stuff
         *
         * *********************************
         *
         */
        /**
         * @function stateOf
         * @description Determine the current state of the reifect on the provided object.
         * @param {ClassType} object - The object to determine the state for.
         * @returns {State | undefined} - The current state of the reifect or undefined if not determinable.
         */
        stateOf(object) {
            if (!object)
                return;
            const data = this.getData(object);
            if (!data)
                return;
            if (data.lastState)
                return data.lastState;
            if (!(object instanceof HTMLElement))
                return this.states[0];
            if (!data.resolvedValues)
                this.processRawProperties(object);
            for (const state of this.states) {
                if (!data.resolvedValues?.styles?.[state])
                    continue;
                let matches = true;
                for (const [property, value] of Object.entries(data.resolvedValues.styles[state])) {
                    if (object.style[property] != value) {
                        matches = false;
                        break;
                    }
                }
                if (!matches)
                    continue;
                data.lastState = state;
                return state;
            }
            return this.states[0];
        }
        /**
         * @function parseState
         * @description Parses a boolean into the corresponding state value.
         * @param {State | boolean} value - The value to parse.
         * @returns {State} The parsed value, or `null` if the boolean could not be parsed.
         * @protected
         */
        parseState(value) {
            if (typeof value != "boolean")
                return this.states.includes(value) ? value : this.states[0];
            else
                for (const str of value ? ["true", "on", "in", "enabled", "shown"]
                    : ["false", "off", "out", "disabled", "hidden"]) {
                    if (this.states.includes(str))
                        return str;
                }
            return this.states[0];
        }
        /*
         *
         * *********************************
         *
         * Enabled stuff
         *
         * *********************************
         *
         */
        /**
         * @function getObjectEnabledState
         * @description Returns the `enabled` value corresponding to the provided object for this reifier.
         * @param {ClassType} object - The object to get the state of.
         * @returns {ReifectEnabledObject} - The corresponding enabled state.
         */
        getObjectEnabledState(object) {
            return this.getData(object)?.enabled;
        }
        /*
         *
         * *********************************
         *
         * Usage methods
         *
         * *********************************
         *
         */
        initialize(state, objects, options) {
            if (!this.enabled)
                return this;
            state = this.parseState(state);
            options = this.initializeOptions(options, objects);
            this.getEnabledObjects(objects, options).forEach(object => {
                const data = this.getData(object);
                if (!data)
                    return;
                if (options.recomputeProperties || !data.resolvedValues)
                    this.processRawProperties(object, options.propertiesOverride);
                data.lastState = state;
                this.applyAll(object, options?.applyStylesInstantly);
                if (data.onSwitch)
                    data.onSwitch(state, data.index, data.total, this.getObject(data));
            });
            return this;
        }
        apply(state, objects, options) {
            if (!this.enabled)
                return this;
            state = this.parseState(state);
            options = this.initializeOptions(options, objects);
            this.getEnabledObjects(objects, options).forEach(object => {
                const data = this.getData(object);
                if (!data)
                    return;
                if (options.recomputeProperties || !data.resolvedValues)
                    this.processRawProperties(object, options.propertiesOverride);
                data.lastState = state;
                this.applyAll(object, options?.applyStylesInstantly);
                if (data.onSwitch)
                    data.onSwitch(state, data.index, data.total, this.getObject(data));
            });
            return this;
        }
        toggle(objects, options) {
            if (!this.enabled)
                return this;
            if (!objects)
                objects = [];
            else if (objects instanceof HTMLCollection)
                objects = [...objects];
            else if (!Array.isArray(objects))
                objects = [objects];
            const referenceObject = objects[0] ?? this.attachedObjects.array[0];
            const previousState = this.getData(referenceObject)?.lastState;
            const nextStateIndex = mod(!previousState ? 0 : this.states.indexOf(previousState) + 1, this.states.length);
            return this.apply(this.states[nextStateIndex], objects, options);
        }
        //TODO FIXXXX
        /**
         * @function unapply
         * @description Remove everything this reifect applied, returning the objects to how they were before.
         * @param {ClassType | ClassType[]} [objects] - The objects to clear. Defaults to every attached object.
         * @param {ReifectAppliedOptions} [options] - Options controlling reach and recomputation.
         * @returns {this} Itself, allowing for method chaining.
         */
        unapply(objects, options) {
            if (!this.enabled)
                return this;
            options = this.initializeOptions(options, objects);
            this.getEnabledObjects(objects, options).forEach(object => {
                const data = this.getData(object);
                if (!data || !data.resolvedValues)
                    return;
                this.unapplyAll(object, options?.applyStylesInstantly);
                // if (data.onSwitch) data.onSwitch(undefined, data.index, data.total, this.getObject(data));
            });
            return this;
        }
        /**
         * @function reloadFor
         * @description Generates the transition CSS string for the provided transition with the correct interpolation
         * information.
         * @param {ClassType} object - The element to apply the string to.
         * @returns {this} Itself for method chaining.
         */
        reloadFor(object) {
            if (!this.enabled)
                return this;
            const data = this.getData(object);
            if (!data || !data.enabled || !data.enabled.global)
                return this;
            this.applyAll(object);
            return this;
        }
        getEnabledObjects(objects, options) {
            if (!this.enabled) {
                console.warn("The reifier object you are trying to access is disabled.");
                return [];
            }
            if (!objects)
                objects = [];
            else if (objects instanceof HTMLCollection)
                objects = [...objects];
            else if (!Array.isArray(objects))
                objects = [objects];
            options = this.initializeOptions(options, objects);
            if (options.attachObjects)
                objects.forEach(element => this.attach(element));
            if (options.executeForAll) {
                objects = [];
                this.attachedObjects.forEach(entry => objects.push(entry));
            }
            const enabledObjectsData = [];
            objects.forEach((object) => {
                const data = this.getData(object) || this.generateNewData(object);
                if (!this.filterEnabledObjects(data))
                    return;
                if (options.recomputeIndices || data.index == undefined)
                    data.index = enabledObjectsData.length;
                enabledObjectsData.push(data);
            });
            enabledObjectsData.forEach(data => {
                if (options.recomputeIndices || data.total == undefined)
                    data.total = enabledObjectsData.length;
            });
            return objects;
        }
        /*
         *
         * *********************************
         *
         * Property setting stuff
         *
         * *********************************
         *
         */
        applyAll(object, applyStylesInstantly = false) {
            this.applyReplaceWith(object);
            this.applyStyles(object, undefined, applyStylesInstantly);
            this.applyProperties(object);
            this.applyClasses(object);
        }
        unapplyAll(object, applyStylesInstantly = false) {
            this.unapplyReplaceWith(object);
            this.unapplyStyles(object, applyStylesInstantly);
            this.unapplyProperties(object);
            this.unapplyClasses(object);
        }
        refreshAll() {
            this.refreshReplaceWith();
            this.refreshProperties();
            this.refreshStyles();
            this.refreshClasses();
        }
        applyProperties(object, state) {
            this.applyField(object, "properties", (object, data, state) => {
                const properties = data.resolvedValues?.properties?.[state];
                if (!properties)
                    return;
                for (const [field, value] of Object.entries(properties)) {
                    if (!field || value === undefined)
                        continue;
                    try {
                        if (areSimilar(object[field], value))
                            continue;
                        object[field] = value;
                    }
                    catch (e) {
                        console.error(`Unable to set property ${field} to ${value}: ${e.message}`);
                    }
                }
            }, state);
        }
        unapplyProperties(object) {
            this.applyField(object, "properties", (object, data, state) => {
                const properties = data.resolvedValues?.properties?.[state];
                if (!properties)
                    return;
                for (const field of Object.keys(properties)) {
                    if (!field)
                        continue;
                    try {
                        object[field] = undefined;
                    }
                    catch (e) {
                        console.error(`Unable to unset property ${field}: ${e.message}`);
                    }
                }
            });
        }
        refreshProperties() {
            if (!this.enabled || !this.propertiesEnabled)
                return;
            this.attachedObjects.forEach(object => this.applyProperties(object));
        }
        applyReplaceWith(object, state) {
            this.applyField(object, "replaceWith", (object, data, state) => {
                const newObject = data.resolvedValues?.replaceWith?.[state];
                if (!newObject)
                    return;
                try {
                    if (object instanceof Node && newObject instanceof Node)
                        object.parentNode?.replaceChild(newObject, object);
                    data.object = new WeakRef(newObject);
                }
                catch (e) {
                    console.error(`Unable to replace object: ${e.message}`);
                }
            }, state);
        }
        unapplyReplaceWith(object) {
            return;
        }
        refreshReplaceWith() {
            if (!this.enabled || !this.replacedWithEnabled)
                return;
            this.attachedObjects.forEach(object => this.applyReplaceWith(object));
        }
        applyClasses(object, state) {
            this.applyField(object, "classes", (object, data, state) => {
                if (!(object instanceof Element) || !data.resolvedValues?.classes)
                    return;
                for (const [key, value] of Object.entries(data.resolvedValues.classes)) {
                    gradum(object).toggleClass(value, state === key);
                }
            }, state);
        }
        unapplyClasses(object) {
            this.applyField(object, "classes", (object, data, state) => {
                if (!(object instanceof Element) || !data.resolvedValues?.classes)
                    return;
                for (const value of Object.values(data.resolvedValues.classes)) {
                    gradum(object).toggleClass(value, false);
                }
            });
        }
        refreshClasses() {
            if (!this.enabled || !this.classesEnabled)
                return;
            this.attachedObjects.forEach(object => this.applyClasses(object));
        }
        applyStyles(object, state, applyStylesInstantly = false) {
            this.applyField(object, "styles", (object, data, state) => {
                if (!(object instanceof Element) || !data.resolvedValues?.styles)
                    return;
                const styles = data.resolvedValues.styles[state];
                if (!styles)
                    return;
                const normal = {};
                let hasChainable = false;
                for (const [key, value] of Object.entries(styles)) {
                    if (StatefulReifect.chainableStyleFields.has(key))
                        hasChainable = true;
                    else
                        normal[key] = value;
                }
                if (Object.keys(normal).length > 0)
                    gradum(object).setStyles(normal, applyStylesInstantly);
                if (hasChainable)
                    gradum(object).reloadReifectsChainableStyles();
            }, state);
        }
        unapplyStyles(object, applyStylesInstantly = false) {
            this.applyField(object, "styles", (object, data, state) => {
                if (!(object instanceof Element) || !data.resolvedValues?.styles)
                    return;
                let hasChainable = false;
                for (const state of this.states) {
                    const styles = data.resolvedValues.styles?.[state];
                    if (!styles)
                        return;
                    for (const key of Object.keys(styles)) {
                        if (StatefulReifect.chainableStyleFields.has(key))
                            hasChainable = true;
                        else
                            gradum(object).setStyle(key, "", applyStylesInstantly);
                    }
                }
                data.resolvedValues.styles = {};
                if (hasChainable)
                    gradum(object).reloadReifectsChainableStyles();
            });
        }
        refreshStyles() {
            if (!this.enabled || !this.stylesEnabled)
                return;
            this.attachedObjects.forEach(object => this.applyStyles(object));
        }
        getChainableStyles(object) {
            if (!this.enabled || !this.stylesEnabled)
                return {};
            const data = this.getData(object);
            if (!data?.resolvedValues?.styles || !data.lastState || !data.enabled.global || !data.enabled.styles)
                return {};
            const styles = data.resolvedValues.styles[data.lastState];
            if (!styles)
                return {};
            const result = {};
            for (const [key, value] of Object.entries(styles)) {
                if (StatefulReifect.chainableStyleFields.has(key) && value != null)
                    result[key] = value.toString().trim();
            }
            return result;
        }
        applyField(object, field, callback, state) {
            if (!object || !field)
                return;
            if (!this.enabled || !this[field + "Enabled"])
                return;
            const data = this.getData(object);
            if (!data.enabled || !data.enabled.global || !data.enabled[field])
                return;
            if (!state)
                state = data.lastState;
            if (!data.resolvedValues)
                return;
            callback(object, data, state);
        }
        parseStylesValue(styles) {
            if (!styles || typeof styles === "number")
                return {};
            if (typeof styles === "object")
                return styles;
            const result = {};
            styles.split(";").forEach(entry => {
                const colonIndex = entry.indexOf(":");
                if (colonIndex === -1)
                    return;
                const property = entry.slice(0, colonIndex).trim();
                const value = entry.slice(colonIndex + 1).trim();
                if (property && value)
                    result[property] = value;
            });
            return result;
        }
        //General methods (to be overridden for custom functionalities)
        /**
         * @function filterEnabledObjects
         * @protected
         * @description Decide whether an object should be acted on, warning when one is skipped because the
         * reifect was disabled for it. Override to change which objects a reifect reaches.
         * @param {ReifectObjectData} data - The object's tracked state.
         * @returns {boolean} Whether the reifect applies to this object.
         */
        filterEnabledObjects(data) {
            if (!data.enabled || !data.enabled.global) {
                console.warn("The reified properties instance you are trying to set on an object is " +
                    "disabled for this particular object.");
                return false;
            }
            return true;
        }
        //Utilities
        /**
         * @function processRawProperties
         * @protected
         * @description Resolve an object's per-state values from the reifect's configuration and cache them, so
         * interpolated values are computed once instead of on every state switch. The resolution runs inside an
         * effect, so the cache refreshes by itself when a value it read changes.
         * @param {ClassType} object - The object to resolve values for.
         * @param {StatefulReifectCoreProperties} [override] - Values to resolve instead of the reifect's own.
         */
        processRawProperties(object, override) {
            if (!object)
                return;
            const data = this.getData(object);
            data.disposeEffect?.();
            let firstRun = true;
            data.disposeEffect = effect(() => {
                if (!data.resolvedValues)
                    data.resolvedValues = {};
                if (isNull(override))
                    return;
                const index = data.index ?? 0;
                const total = data.total ?? 1;
                for (const field of StatefulReifect.fields) {
                    const rawValue = this.normalizePropertyConfig(this[field], override?.[field]);
                    if (!data.resolvedValues[field])
                        data.resolvedValues[field] = {};
                    for (const state of this.states) {
                        const resolved = rawValue[state]?.(index, total, object);
                        data.resolvedValues[field][state] = field === "styles"
                            ? this.parseStylesValue(resolved)
                            : resolved;
                    }
                }
                if (!firstRun && data.lastState !== undefined)
                    this.applyAll(object, false);
                firstRun = false;
            });
        }
        generateNewData(object, onSwitch, index) {
            return {
                object: new WeakRef(object),
                enabled: { global: true, properties: true, classes: true, styles: true, replaceWith: true },
                lastState: this.stateOf(object),
                onSwitch: onSwitch,
                index: index,
            };
        }
        initializeOptions(options, objects) {
            if (!objects)
                objects = [];
            else if (objects instanceof HTMLCollection)
                objects = [...objects];
            else if (!Array.isArray(objects))
                objects = [objects];
            options = options || {};
            options.attachObjects = options.attachObjects ?? true;
            options.executeForAll = options.executeForAll ?? (objects.length === 0);
            options.recomputeIndices = options.recomputeIndices ?? (objects.length !== 0);
            options.recomputeProperties = options.recomputeProperties ?? (objects.length !== 0);
            return options;
        }
        /**
         * @description Clone the reifect to create a new copy with the same properties but no attached objects.
         * @returns {StatefulReifect<State, ClassType>} - The new reifect.
         */
        clone() {
            return new StatefulReifect({
                states: this.states,
                properties: this.properties,
                classes: this.classes,
                styles: this.styles,
                replaceWith: this.replaceWith,
            });
        }
        normalizeStates(states) {
            if (Array.isArray(states))
                return states;
            const values = Object.values(states);
            const isNumericEnum = values.some(v => typeof v === "number");
            return (isNumericEnum ? values.filter(v => typeof v === "number") : values);
        }
        normalizePropertyConfig(currentConfig, newConfig) {
            const out = currentConfig ? { ...currentConfig } : {};
            if (isUndefined(newConfig) || !this.states?.length)
                return out;
            const isObject = typeof newConfig === "object" && newConfig !== null && !Array.isArray(newConfig);
            const keys = isObject ? Reflect.ownKeys(newConfig) : [];
            const isStateRecord = isObject && keys.length > 0 &&
                keys.every(key => this.states.includes(key));
            if (isObject && keys.length === 0)
                return out;
            if (typeof newConfig === "function")
                this.states.forEach(state => {
                    out[state] = (index, total, object) => newConfig(state, index, total, object);
                });
            else if (isStateRecord)
                this.states.forEach(state => {
                    const entry = newConfig[state];
                    if (!isUndefined(entry))
                        out[state] = typeof entry === "function"
                            ? entry
                            : () => entry;
                });
            else {
                const entries = Object.entries(newConfig);
                const hasPerPropertyInterpolators = entries.some(([, v]) => typeof v === "function");
                if (hasPerPropertyInterpolators) {
                    this.states.forEach(state => {
                        out[state] = (index, total, object) => {
                            const result = {};
                            for (const [key, val] of entries)
                                result[key] = typeof val === "function"
                                    ? val(index, total, object)
                                    : val;
                            return result;
                        };
                    });
                }
                else {
                    const value = () => newConfig;
                    this.states.forEach(state => out[state] = value);
                }
            }
            return out;
        }
    };
})();

/**
 * @internal
 * @class ReifectFunctionsUtils
 * @description Shared helpers and per-element state behind the reifect functions on {@link GradumSelector}.
 */
class ReifectFunctionsUtils {
    dataMap = new WeakMap;
    data(element) {
        if (element instanceof GradumSelector)
            element = element.element;
        if (this.dataMap.has(element))
            return this.dataMap.get(element);
        const newMap = {
            reifects: new GradumWeakSet(),
            enabled: {},
            onTransitionStart: new Delegate(),
            onTransitionEnd: new Delegate(),
        };
        if (element)
            this.dataMap.set(element, newMap);
        return newMap;
    }
    attachReifect(element, reifect) {
        const data = this.data(element).reifects;
        if (!data.has(reifect))
            data.add(reifect);
    }
    detachReifect(element, reifect) {
        const data = this.data(element).reifects;
        if (data.has(reifect))
            data.delete(reifect);
    }
}

//@ts-nocheck
/**
 * @class Reifect
 * @group Components
 * @category Reifects
 *
 * @template {object} ClassType - The object type this reifier will be applied to.
 * @description A class to manage and apply dynamic properties, styles, classes, and transitions to a
 * set of objects.
 */
class Reifect extends StatefulReifect {
    /**
     * @description Creates an instance of StatefulReifier.
     * @param {StatelessReifectProperties<ClassType>} properties - The configuration properties.
     */
    constructor(properties) {
        properties.states = ["default"];
        super(properties);
    }
    /**
     * @description The properties to be assigned to the objects. It could take:
     * - A record of `{key: value}` pairs.
     * - An interpolation function that would return a record of `{key: value}` pairs.
     * The interpolation function would take as arguments:
     * - `index: number`: the index of the object in the applied list.
     * - `total: number`: the total number of objects in the applied list.
     * - `object: ClassType`: the object itself.
     */
    get properties() {
        return super.properties?.["default"];
    }
    set properties(value) {
        super.properties = value;
    }
    /**
     * @description The styles to be assigned to the objects (only if they are eligible elements). It could take:
     * - A record of `{CSS property: value}` pairs.
     * - An interpolation function that would return a record of `{key: value}` pairs.
     * The interpolation function would take as arguments:
     * - `index: number`: the index of the object in the applied list.
     * - `total: number`: the total number of objects in the applied list.
     * - `object: ClassType`: the object itself.
     */
    get styles() {
        return super.styles?.["default"];
    }
    set styles(value) {
        super.styles = value;
    }
    /**
     * @description The classes to be assigned to the objects (only if they are eligible elements). It could take:
     * - A string of space-separated classes.
     * - An array of classes.
     * - An interpolation function that would return a string of space-separated classes or an array of classes.
     * The interpolation function would take as arguments:
     * - `index: number`: the index of the object in the applied list.
     * - `total: number`: the total number of objects in the applied list.
     * - `object: ClassType`: the object itself.
     */
    get classes() {
        return super.classes?.["default"];
    }
    set classes(value) {
        super.classes = value;
    }
    /**
     * @description The object that should replace (in the DOM as well if eligible) the attached objects. It could take:
     * - The object to be replaced with.
     * - An interpolation function that would return the object to be replaced with.
     * The interpolation function would take as arguments:
     * - `index: number`: the index of the object in the applied list.
     * - `total: number`: the total number of objects in the applied list.
     * - `object: ClassType`: the object itself.
     */
    get replaceWith() {
        return super.replaceWith?.["default"];
    }
    set replaceWith(value) {
        super.replaceWith = value;
    }
    initialize(objects, options) {
        super.initialize("default", objects, options);
    }
    apply(objects, options) {
        super.apply("default", objects, options);
    }
    normalizePropertyConfig(currentConfig, newConfig) {
        if (typeof newConfig === "function" && newConfig.length <= 3) {
            const wrapped = (_state, index, total, object) => newConfig(index, total, object);
            return super.normalizePropertyConfig(currentConfig, wrapped);
        }
        return super.normalizePropertyConfig(currentConfig, newConfig);
    }
}

const utils$1 = new ReifectFunctionsUtils();
const showTransition = new StatefulReifect({
    states: [exports.Shown.visible, exports.Shown.hidden],
    styles: (state) => `visibility: ${state}`
});
function makeDisplayTransition(display = "") {
    return new StatefulReifect({
        states: [exports.Shown.visible, exports.Shown.hidden],
        //As an object: written as a string, an empty value would be dropped rather than clear the display.
        styles: (state) => ({ display: state === exports.Shown.visible ? display : "none" })
    });
}
const displayTransition = makeDisplayTransition();
/**
 * @internal
 * @function setupReifectFunctions
 * @description Install the reifect functions (`show`, `applyReifect`, `attachReifect`, ...) onto the
 * {@link GradumSelector} prototype. Called once by {@link gradumify}; the matching `exclude` option skips it.
 */
function setupReifectFunctions() {
    /**
     * @description Adds a readonly "reifects" property to Node prototype.
     */
    Object.defineProperty(GradumSelector.prototype, "reifects", {
        get: function () {
            if (!this.element)
                return new Set();
            return new Set(utils$1.data(this.element).reifects?.toArray());
        },
        configurable: false,
        enumerable: true
    });
    /**
     * @description Adds a configurable "showTransition" property to Node prototype. Defaults to a global
     * transition assigned to all nodes.
     */
    Object.defineProperty(GradumSelector.prototype, "showTransition", {
        get: function () {
            if (!this.element)
                return;
            const data = utils$1.data(this.element);
            if (!data.showTransition)
                data.showTransition = showTransition;
            return data.showTransition;
        },
        set: function (value) {
            if (!this.element)
                return;
            utils$1.data(this.element).showTransition = value;
        },
        configurable: true,
        enumerable: true
    });
    Object.defineProperty(GradumSelector.prototype, "displayTransition", {
        get: function () {
            return displayTransition;
        },
        configurable: true,
        enumerable: true
    });
    GradumSelector.prototype.makeDisplayTransition = function _makeDisplayTransition(display = "") {
        return makeDisplayTransition(display);
    };
    /**
     * @description Boolean indicating whether the node is shown or not, based on its showTransition.
     */
    Object.defineProperty(GradumSelector.prototype, "isShown", {
        get: function () {
            if (!this.element)
                return;
            const state = this.showTransition.stateOf(this.element);
            if (state == exports.Shown.visible)
                return true;
            else if (state == exports.Shown.hidden)
                return false;
            return this.element.style.display != "none"
                && this.element.style.visibility != "hidden"
                && this.element.style.opacity != "0";
        },
        configurable: false,
        enumerable: true
    });
    /**
     * @description Show or hide the element (based on CSS) by transitioning in/out of the element's showTransition.
     * @param {boolean} b - Whether to show the element or not
     * @param {ReifectAppliedOptions<Shown>} [options={executeForAll: false}] - The options to pass to the reifect
     * execution.
     * @returns {this} Itself, allowing for method chaining.
     */
    GradumSelector.prototype.show = function _show(b, options = {}) {
        if (!this.element)
            return this;
        if (!options.executeForAll)
            options.executeForAll = false;
        this.showTransition.apply(b ? exports.Shown.visible : exports.Shown.hidden, this.element, options);
        return this;
    };
    GradumSelector.prototype.attachReifect = function _attachReifect(...reifects) {
        if (!this.element || typeof this.element !== "object")
            return this;
        reifects.forEach(entry => {
            if (this.reifects.has(entry))
                return;
            utils$1.attachReifect(this.element, entry);
            entry.attach(this.element);
        });
        return this;
    };
    GradumSelector.prototype.detachReifect = function _detachReifect(...reifects) {
        if (!this.element || typeof this.element !== "object")
            return this;
        reifects.forEach(entry => {
            if (!this.reifects.has(entry))
                return;
            utils$1.detachReifect(this.element, entry);
            entry.detach(this.element);
        });
        return this;
    };
    GradumSelector.prototype.initializeReifect = function _initializeReifect(reifect, state, options) {
        if (!this.element)
            return this;
        if (reifect instanceof Reifect)
            reifect.initialize(this.element, options);
        else
            reifect.initialize(this.element, state, options);
        return this;
    };
    GradumSelector.prototype.applyReifect = function _applyReifect(reifect, state, options) {
        if (!this.element)
            return this;
        if (reifect instanceof Reifect)
            reifect.apply(this.element, options);
        else
            reifect.apply(this.element, state, options);
        return this;
    };
    GradumSelector.prototype.toggleReifect = function _toggleReifect(reifect, options) {
        if (!this.element)
            return this;
        if (reifect instanceof Reifect)
            return this;
        else
            reifect.toggle(this.element, options);
        return this;
    };
    GradumSelector.prototype.reloadReifects = function _reloadReifects() {
        if (!this.element)
            return this;
        this.reifects.forEach(reifect => reifect.reloadFor(this.element));
        return this;
    };
    GradumSelector.prototype.reloadReifectsChainableStyles = function _reloadChainableStyles(applyInstantly = true) {
        if (!this.element)
            return this;
        const contributions = {};
        this.reifects.forEach((reifect) => {
            const chainable = reifect.getChainableStyles(this.element);
            for (const [key, value] of Object.entries(chainable)) {
                if (!value)
                    continue;
                if (!contributions[key])
                    contributions[key] = [];
                contributions[key].push(value);
            }
        });
        for (const [key, values] of Object.entries(contributions)) {
            const separator = key === "transform" ? " " : ", ";
            gradum(this.element).setStyle(key, values.join(separator), applyInstantly);
        }
        return this;
    };
    GradumSelector.prototype.reifectEnabledState = function _reifectEnabledState(reifect) {
        if (!this.element)
            return {};
        if (reifect)
            return reifect.getObjectEnabledState(this.element);
        return utils$1.data(this.element).enabled;
    };
    GradumSelector.prototype.enableReifect = function _enableReifect(value, reifect) {
        if (!this.element)
            return this;
        const enabled = reifect ? reifect.getData(this.element)?.enabled
            : utils$1.data(this.element).enabled;
        if (!enabled)
            return this;
        if (typeof value === "boolean")
            enabled.global = value;
        else if (typeof value === "object")
            Object.entries(value)
                .forEach(([key, value]) => enabled[key] = value);
        return this;
    };
}

const cache = new WeakMap();
function gradum(tagOrElement, raw = false) {
    gradumify();
    let el;
    if (!tagOrElement)
        tagOrElement = "div";
    if (typeof tagOrElement === "string")
        el = element({ tag: tagOrElement });
    else if (typeof tagOrElement === "object") {
        if (tagOrElement instanceof GradumSelector)
            return tagOrElement;
        if (raw || tagOrElement instanceof Node)
            el = tagOrElement;
        else if (tagOrElement["element"] && typeof tagOrElement["element"] === "object") {
            el = tagOrElement["element"];
        }
        else
            el = tagOrElement;
    }
    const cached = cache.get(el);
    if (cached)
        return cached;
    const gradumSelector = new GradumSelector();
    gradumSelector.element = el;
    cache.set(el, gradumSelector);
    return gradumSelector;
}
function gr(tagOrElement, raw = false) {
    return gradum(tagOrElement, raw);
}
function g(tagOrElement, raw = false) {
    return gradum(tagOrElement, raw);
}
function $(tagOrElement, raw = false) {
    return gradum(tagOrElement, raw);
}
/**
 * @function gradumify
 * @group GradumSelector
 * @category Core
 *
 * @description Install every selector function onto the {@link GradumSelector} prototype. Runs once — later
 * calls are no-ops — and is invoked automatically the first time {@link gradum} is called, so you rarely
 * need it directly. Call it yourself only to opt a family of functions out before anything else runs.
 * @param {GradumifyOptions} [options={}] - Which function families to skip.
 *
 * @example
 * ```ts
 * // Install everything except the tool and constrainer functions.
 * gradumify({excludeToolFunctions: true, excludeConstrainerFunctions: true});
 * ```
 */
const gradumify = callOnce(function (options = {}) {
    if (!options.excludeHierarchyFunctions)
        setupHierarchyFunctions();
    if (!options.excludeMvcFunctions)
        setupMvcFunctions();
    if (!options.excludeMiscFunctions)
        setupMiscFunctions();
    if (!options.excludeClassFunctions)
        setupClassFunctions();
    if (!options.excludeElementFunctions)
        setupElementFunctions();
    if (!options.excludeEventFunctions)
        setupEventFunctions();
    if (!options.excludeStyleFunctions)
        setupStyleFunctions();
    if (!options.excludeGeometryFunctions)
        setupGeometryFunctions();
    if (!options.excludeToolFunctions)
        setupToolFunctions();
    if (!options.excludeConstrainerFunctions)
        setupConstrainerFunctions();
    if (!options.excludeReifectFunctions)
        setupReifectFunctions();
});

/**
 * @internal
 */
function inferKey(name, type, context) {
    return name ?? (String(context.name).endsWith(type)
        ? String(context.name).slice(0, -type.length)
        : String(context.name));
}
/**
 * @internal
 */
function generateField(context, type, name) {
    const cacheKey = Symbol(`__${type.toLowerCase()}_${String(context.name)}`);
    const keyName = inferKey(name, type, context);
    context.addInitializer(function () {
        Object.defineProperty(this, context.name, {
            configurable: true,
            enumerable: false,
            get: function () {
                if (this[cacheKey])
                    return this[cacheKey];
                let value;
                let functionName;
                switch (type) {
                    case "Operator":
                        functionName = "getOperator";
                        break;
                    case "Handler":
                        functionName = "getHandler";
                        break;
                    case "Interactor":
                        functionName = "getInteractor";
                        break;
                    case "Tool":
                        functionName = "getTool";
                        break;
                    case "Constrainer":
                        functionName = "getConstrainer";
                        break;
                }
                if (!functionName)
                    return;
                value = gradum(this)[functionName]?.(keyName);
                if (!value)
                    throw new Error(`${type} "${keyName}" not found on ${this?.constructor?.name}.`);
                this[cacheKey] = value;
                return value;
            },
            set: function (value) { this[cacheKey] = value; }
        });
    });
}
/**
 * @decorator
 * @function operator
 * @group Decorators
 * @category MVC
 *
 * @description Stage-3 field decorator for MVC structure. It reduces code by turning the decorated field into a
 * fetched operator.
 * @param {string} [name] - The key name of the operator in the MVC instance (if any). By default, it is inferred
 * from the name of the field. If the field is named `somethingOperator`, the key name will be `something`.
 *
 * @example
 * ```ts
 * @operator() protected textOperator: GradumOperator;
 * ```
 * Is equivalent to:
 * ```ts
 * protected get textOperator(): GradumOperator {
 *    if (this.mvc instanceof Mvc) return this.mvc.getOperator("text");
 *    if (typeof this.getOperator === "function") return this.getOperator("text");
 * }
 * ```
 */
function operator(name) {
    return function (_unused, context) {
        generateField(context, "Operator", name);
    };
}
/**
 * @decorator
 * @function handler
 * @group Decorators
 * @category MVC
 *
 * @description Stage-3 field decorator for MVC structure. It reduces code by turning the decorated field into a
 * fetched handler.
 * @param {string} [name] - The key name of the handler in the MVC instance (if any). By default, it is inferred
 * from the name of the field. If the field is named `somethingHandler`, the key name will be `something`.
 *
 * @example
 * ```ts
 * @handler() protected textHandler: GradumHandler;
 * ```
 * Is equivalent to:
 * ```ts
 * protected get textHandler(): GradumHandler {
 *    if (this.mvc instanceof Mvc) return this.mvc.getHandler("text");
 *    if (typeof this.getHandler === "function") return this.getHandler("text");
 * }
 * ```
 */
function handler(name) {
    return function (_unused, context) {
        generateField(context, "Handler", name);
    };
}
/**
 * @decorator
 * @function interactor
 * @group Decorators
 * @category MVC
 *
 * @description Stage-3 field decorator for MVC structure. It reduces code by turning the decorated field into a
 * fetched interactor.
 * @param {string} [name] - The key name of the interactor in the MVC instance (if any). By default, it is inferred
 * from the name of the field. If the field is named `somethingInteractor`, the key name will be `something`.
 *
 * @example
 * ```ts
 * @interactor() protected textInteractor: GradumInteractor;
 * ```
 * Is equivalent to:
 * ```ts
 * protected get textInteractor(): GradumInteractor {
 *    if (this.mvc instanceof Mvc) return this.mvc.getInteractor("text");
 *    if (typeof this.getInteractor === "function") return this.getInteractor("text");
 * }
 * ```
 */
function interactor(name) {
    return function (_unused, context) {
        generateField(context, "Interactor", name);
    };
}
/**
 * @decorator
 * @function tool
 * @group Decorators
 * @category MVC
 *
 * @description Stage-3 field decorator for MVC structure. It reduces code by turning the decorated field into a
 * fetched tool.
 * @param {string} [name] - The key name of the tool in the MVC instance (if any). By default, it is inferred
 * from the name of the field. If the field is named `somethingTool`, the key name will be `something`.
 *
 * @example
 * ```ts
 * @tool() protected textTool: GradumTool;
 * ```
 * Is equivalent to:
 * ```ts
 * protected get textTool(): GradumTool {
 *    if (this.mvc instanceof Mvc) return this.mvc.getTool("text");
 *    if (typeof this.getTool === "function") return this.getTool("text");
 * }
 * ```
 */
function tool(name) {
    return function (_unused, context) {
        generateField(context, "Tool", name);
    };
}
/**
 * @decorator
 * @function constrainer
 * @group Decorators
 * @category MVC
 *
 * @description Stage-3 field decorator for MVC structure. It reduces code by turning the decorated field into a
 * fetched constrainer.
 * @param {string} [name] - The key name of the constrainer in the MVC instance (if any). By default, it is inferred
 * from the name of the field. If the field is named `somethingConstrainer`, the key name will be `something`.
 *
 * @example
 * ```ts
 * @tool() protected textConstrainer: GradumConstrainer;
 * ```
 * Is equivalent to:
 * ```ts
 * protected get textConstrainer(): GradumConstrainer {
 *    if (this.mvc instanceof Mvc) return this.mvc.getConstrainer("text");
 *    if (typeof this.getConstrainer === "function") return this.getConstrainer("text");
 * }
 * ```
 */
function constrainer(name) {
    return function (_unused, context) {
        generateField(context, "Constrainer", name);
    };
}

/**
 * @class GradumMap
 * @group Components
 * @category Data Structures
 *
 * @extends Map
 * @template KeyType - The type of the keys.
 * @template ValueType - The type of the stored values.
 * @description A [Map](https://developer.mozilla.org/en-US/docs/Web/API/Map) that hands out copies
 * instead of references, so callers cannot mutate stored values by accident. It also adds array
 * accessors and the usual `map`/`filter`/`merge` helpers, which return new maps rather than mutating
 * this one. Set {@link enforceImmutability} to `false` to get plain reference semantics back.
 */
class GradumMap extends Map {
    /**
     * @description Whether values are copied on the way in and out. While `true` (the default), stored
     * objects are cloned, so mutating a value you read back does not affect the map. Set it to `false`
     * to store and return the original references.
     */
    enforceImmutability = true;
    /**
     * @description Store a value at the given key. The value is copied first unless
     * {@link enforceImmutability} is `false`.
     * @param {KeyType} key - The key to store under.
     * @param {ValueType} value - The value to store.
     * @returns {this} Itself, allowing for method chaining.
     */
    set(key, value) {
        return super.set(key, this.enforceImmutability ? this.copy(value) : value);
    }
    /**
     * @description Read the value at the given key.
     * @param {KeyType} key - The key to read.
     * @returns {ValueType} A copy of the stored value, or the value itself when
     * {@link enforceImmutability} is `false`. `undefined` if the key is not set.
     */
    get(key) {
        const result = super.get(key);
        return this.enforceImmutability ? this.copy(result) : result;
    }
    /**
     * @description The first value in insertion order, or `null` when the map is empty. Copied unless
     * {@link enforceImmutability} is `false`.
     * @readonly
     */
    get first() {
        if (this.size == 0)
            return null;
        const result = this.values().next().value;
        return this.enforceImmutability ? this.copy(result) : result;
    }
    /**
     * @description The last value in insertion order, or `null` when the map is empty. Copied unless
     * {@link enforceImmutability} is `false`.
     * @readonly
     */
    get last() {
        if (this.size == 0)
            return null;
        const result = this.valuesArray()[this.size - 1];
        return this.enforceImmutability ? this.copy(result) : result;
    }
    /**
     * @description All keys as an array, in insertion order.
     * @returns {KeyType[]} A new array of the map's keys.
     */
    keysArray() {
        return Array.from(this.keys());
    }
    /**
     * @description All values as an array, in insertion order.
     * @returns {ValueType[]} A new array of the map's values. The values themselves are not copied.
     */
    valuesArray() {
        return Array.from(this.values());
    }
    copy(value) {
        if (value && typeof value == "object") {
            if (value instanceof Array)
                return value.map(item => this.copy(item));
            if (value.constructor && value.constructor != Object) {
                if (typeof value.clone == "function")
                    return value.clone();
                if (typeof value.copy == "function")
                    return value.copy();
            }
            return { ...value };
        }
        return value;
    }
    /**
     * @template C - The type of the new keys.
     * @description Derive a new map with the same values under recomputed keys.
     * @param {(key: KeyType, value: ValueType) => C} callback - Returns the new key for each entry.
     * @returns {GradumMap<C, ValueType>} A new map. This map is left unchanged. Entries whose callback
     * returns the same key collapse into one.
     */
    mapKeys(callback) {
        const newMap = new GradumMap();
        for (let [key, value] of this) {
            newMap.set(callback(key, value), value);
        }
        return newMap;
    }
    /**
     * @template C - The type of the new values.
     * @description Derive a new map with the same keys and recomputed values.
     * @param {(key: KeyType, value: ValueType) => C} callback - Returns the new value for each entry.
     * @returns {GradumMap<KeyType, C>} A new map. This map is left unchanged.
     */
    mapValues(callback) {
        const newMap = new GradumMap();
        for (let [key, value] of this) {
            newMap.set(key, callback(key, value));
        }
        return newMap;
    }
    /**
     * @description Select the entries matching a predicate.
     * @param {(key: KeyType, value: ValueType) => boolean} callback - Returns `true` to keep an entry.
     * @returns {GradumMap<KeyType, ValueType>} A new map holding the kept entries. This map is left unchanged.
     */
    filter(callback) {
        const newMap = new GradumMap();
        for (let [key, value] of this) {
            if (callback(key, value))
                newMap.set(key, value);
        }
        return newMap;
    }
    /**
     * @description Copy every entry of another map into this one, overwriting on key collisions.
     * Unlike {@link mapKeys}, {@link mapValues}, and {@link filter}, this mutates the map it is called on.
     * @param {Map<KeyType, ValueType>} map - The map to read entries from. It is left unchanged.
     * @returns {this} Itself, allowing for method chaining.
     */
    merge(map) {
        for (let [key, value] of map) {
            this.set(key, value);
        }
        return this;
    }
}

/**
 * @internal
 * @class GradumEventManagerModel
 * @extends GradumModel
 * @description Holds a {@link GradumEventManager}'s live input state: which pointers are down and where
 * they started, the current click mode and action mode, the keys held, the registered tools and their
 * key bindings, and the thresholds separating a click from a drag or a long press. The manager's
 * operators read and update this as raw input arrives.
 */
let GradumEventManagerModel = (() => {
    let _classSuper = GradumModel;
    let _instanceExtraInitializers = [];
    let _utils_decorators;
    let _utils_initializers = [];
    let _utils_extraInitializers = [];
    let _currentAction_decorators;
    let _currentAction_initializers = [];
    let _currentAction_extraInitializers = [];
    let _currentClick_decorators;
    let _currentClick_initializers = [];
    let _currentClick_extraInitializers = [];
    let _wasRecentlyTrackpad_decorators;
    let _wasRecentlyTrackpad_initializers = [];
    let _wasRecentlyTrackpad_extraInitializers = [];
    let _moveThreshold_decorators;
    let _moveThreshold_initializers = [];
    let _moveThreshold_extraInitializers = [];
    let _longPressDuration_decorators;
    let _longPressDuration_initializers = [];
    let _longPressDuration_extraInitializers = [];
    let _authorizeEventScaling_decorators;
    let _authorizeEventScaling_initializers = [];
    let _authorizeEventScaling_extraInitializers = [];
    let _scaleEventPosition_decorators;
    let _scaleEventPosition_initializers = [];
    let _scaleEventPosition_extraInitializers = [];
    let _set_inputDevice_decorators;
    return class GradumEventManagerModel extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _utils_decorators = [handler()];
            _currentAction_decorators = [signal];
            _currentClick_decorators = [signal];
            _wasRecentlyTrackpad_decorators = [signal];
            _moveThreshold_decorators = [signal];
            _longPressDuration_decorators = [signal];
            _authorizeEventScaling_decorators = [signal];
            _scaleEventPosition_decorators = [signal];
            _set_inputDevice_decorators = [auto({
                    callBefore: function (value) {
                        if (value == exports.InputDevice.trackpad)
                            this.wasRecentlyTrackpad = true;
                    }
                })];
            __esDecorate(this, null, _set_inputDevice_decorators, { kind: "setter", name: "inputDevice", static: false, private: false, access: { has: obj => "inputDevice" in obj, set: (obj, value) => { obj.inputDevice = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, null, _utils_decorators, { kind: "field", name: "utils", static: false, private: false, access: { has: obj => "utils" in obj, get: obj => obj.utils, set: (obj, value) => { obj.utils = value; } }, metadata: _metadata }, _utils_initializers, _utils_extraInitializers);
            __esDecorate(null, null, _currentAction_decorators, { kind: "field", name: "currentAction", static: false, private: false, access: { has: obj => "currentAction" in obj, get: obj => obj.currentAction, set: (obj, value) => { obj.currentAction = value; } }, metadata: _metadata }, _currentAction_initializers, _currentAction_extraInitializers);
            __esDecorate(null, null, _currentClick_decorators, { kind: "field", name: "currentClick", static: false, private: false, access: { has: obj => "currentClick" in obj, get: obj => obj.currentClick, set: (obj, value) => { obj.currentClick = value; } }, metadata: _metadata }, _currentClick_initializers, _currentClick_extraInitializers);
            __esDecorate(null, null, _wasRecentlyTrackpad_decorators, { kind: "field", name: "wasRecentlyTrackpad", static: false, private: false, access: { has: obj => "wasRecentlyTrackpad" in obj, get: obj => obj.wasRecentlyTrackpad, set: (obj, value) => { obj.wasRecentlyTrackpad = value; } }, metadata: _metadata }, _wasRecentlyTrackpad_initializers, _wasRecentlyTrackpad_extraInitializers);
            __esDecorate(null, null, _moveThreshold_decorators, { kind: "field", name: "moveThreshold", static: false, private: false, access: { has: obj => "moveThreshold" in obj, get: obj => obj.moveThreshold, set: (obj, value) => { obj.moveThreshold = value; } }, metadata: _metadata }, _moveThreshold_initializers, _moveThreshold_extraInitializers);
            __esDecorate(null, null, _longPressDuration_decorators, { kind: "field", name: "longPressDuration", static: false, private: false, access: { has: obj => "longPressDuration" in obj, get: obj => obj.longPressDuration, set: (obj, value) => { obj.longPressDuration = value; } }, metadata: _metadata }, _longPressDuration_initializers, _longPressDuration_extraInitializers);
            __esDecorate(null, null, _authorizeEventScaling_decorators, { kind: "field", name: "authorizeEventScaling", static: false, private: false, access: { has: obj => "authorizeEventScaling" in obj, get: obj => obj.authorizeEventScaling, set: (obj, value) => { obj.authorizeEventScaling = value; } }, metadata: _metadata }, _authorizeEventScaling_initializers, _authorizeEventScaling_extraInitializers);
            __esDecorate(null, null, _scaleEventPosition_decorators, { kind: "field", name: "scaleEventPosition", static: false, private: false, access: { has: obj => "scaleEventPosition" in obj, get: obj => obj.scaleEventPosition, set: (obj, value) => { obj.scaleEventPosition = value; } }, metadata: _metadata }, _scaleEventPosition_initializers, _scaleEventPosition_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        utils = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _utils_initializers, void 0));
        state = (__runInitializers(this, _utils_extraInitializers), GradumModel.from({
            enabled: true,
            preventDefaultMouse: false,
            preventDefaultTouch: false,
            preventDefaultWheel: false
        }));
        lockState = GradumModel.from();
        //Delegate fired when the input device changes
        onInputDeviceChange = new Delegate();
        /**
         * @description Delegate fired when the tool bound to a click mode changes, receiving the old tool, the
         * new tool, and the mode it changed on.
         */
        onToolChange = new Delegate();
        //Input events states
        currentKeys = GradumModel.from([]);
        currentAction = __runInitializers(this, _currentAction_initializers, exports.ActionMode.none);
        currentClick = (__runInitializers(this, _currentAction_extraInitializers), __runInitializers(this, _currentClick_initializers, exports.ClickMode.none));
        wasRecentlyTrackpad = (__runInitializers(this, _currentClick_extraInitializers), __runInitializers(this, _wasRecentlyTrackpad_initializers, false));
        //Threshold differentiating a click from a drag
        moveThreshold = (__runInitializers(this, _wasRecentlyTrackpad_extraInitializers), __runInitializers(this, _moveThreshold_initializers, 10));
        //Duration to reach long press
        longPressDuration = (__runInitializers(this, _moveThreshold_extraInitializers), __runInitializers(this, _longPressDuration_initializers, 500));
        authorizeEventScaling = (__runInitializers(this, _longPressDuration_extraInitializers), __runInitializers(this, _authorizeEventScaling_initializers, void 0));
        scaleEventPosition = (__runInitializers(this, _authorizeEventScaling_extraInitializers), __runInitializers(this, _scaleEventPosition_initializers, void 0));
        activePointers = (__runInitializers(this, _scaleEventPosition_extraInitializers), new Set());
        //Saved values (Maps to account for different touch points and their IDs)
        origins = new GradumMap();
        previousPositions = new GradumMap();
        positions;
        lastTargetOrigin;
        /**
         * @description The objects a {@link GradumSelector.hitResolver} reported where the drag began. Resolved
         * alongside {@link lastTargetOrigin} and reused for the rest of the drag, so grabbing a shape on a canvas
         * keeps sending it the drag even once the pointer has moved off it — the same way pointer capture keeps a
         * drag with the element it started on.
         *
         * Kept per resolving element, since the node a drag starts on is not always the one that reported what
         * is under it: a resolver can sit on an ancestor, with ordinary elements of its own in between.
         */
        lastOriginHits;
        //Single timer instance --> easily cancel it and set it again
        timerMap = new GradumMap();
        //All created tools
        tools = new Map();
        //Tools mapped to keys
        mappedKeysToTool = new Map();
        //Tools currently held by the user (one - or none - per each click button/mode)
        currentTools = new Map();
        set inputDevice(value) {
            this.onInputDeviceChange.fire(value);
        }
    };
})();

/**
 * @class GradumKeyEvent
 * @group Event Handling
 * @category GradumEvents
 *
 * @extends GradumEvent
 * @description The event fired for `gradum-key-pressed` and `gradum-key-released`. Which of the two key
 * fields is set tells you which happened.
 */
class GradumKeyEvent extends GradumEvent {
    /**
     * @description The key that was pressed, or `undefined` on a release event.
     */
    keyPressed;
    /**
     * @description The key that was released, or `undefined` on a press event.
     */
    keyReleased;
    /**
     * @description Whether this press is the browser repeating a key that is being held, rather than a fresh
     * one. Mirrors [`KeyboardEvent.repeat`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/repeat).
     * Repeats are what a held key drives a continuous action with — scrubbing, nudging, stepping — so ignore
     * them when one press should mean one thing. Always `false` on a release.
     */
    repeat;
    /**
     * @constructor
     * @description Create a key event. Its position defaults to where the manager last saw the pointer, and
     * is `null` when it has not seen one.
     * @param {GradumKeyEventProperties} properties - The key involved and the input context.
     */
    constructor(properties) {
        const manager = properties.eventManager ?? GradumEventManager.instance;
        super({ ...properties, position: properties.position ?? manager?.model?.positions?.first ?? null });
        this.keyPressed = properties.keyPressed;
        this.keyReleased = properties.keyReleased;
        this.repeat = properties.repeat ?? false;
    }
}

/**
 * @internal
 * @class GradumEventManagerKeyOperator
 * @extends GradumOperator
 * @description Translates native keyboard input into {@link GradumKeyEvent}s. It keeps the manager's
 * list of currently-held keys up to date and activates any tool bound to the pressed key.
 *
 * The events are dispatched at the element under the pointer rather than at the document, so a keyboard
 * interactor binds to its own element the way a pointer one does, and a handler's `preventDefault()` is
 * carried back to the native key event so it actually stops the browser.
 */
class GradumEventManagerKeyOperator extends GradumOperator {
    keyName = "key";
    keyDown = (e) => this.keyDownFn(e);
    keyDownFn(e) {
        if (!this.element.enabled)
            return;
        //A held key repeats. The list of keys held has no use for the repeats — it would only fill up with
        //duplicates — but handlers do: a repeat is what a held key drives a continuous action with, so they
        //are fired all the same, and named as repeats so anything wanting one press to mean one thing can
        //say so.
        const repeat = this.model.currentKeys.includes(e.key);
        if (!repeat)
            this.model.currentKeys.push(e.key);
        const dispatched = this.emitter.fire("dispatchEvent", this.hoveredTarget(), GradumKeyEvent, { eventName: GradumKeyEventName.keyPressed, keyPressed: e.key, repeat });
        if (dispatched?.defaultPrevented)
            e.preventDefault();
    }
    keyUp = (e) => this.keyUpFn(e);
    keyUpFn(e) {
        if (!this.element.enabled)
            return;
        //Return if key not pressed
        if (!this.model.currentKeys.includes(e.key))
            return;
        //Remove key from currentKeys
        this.model.currentKeys.splice(this.model.currentKeys.indexOf(e.key), 1);
        const dispatched = this.emitter.fire("dispatchEvent", this.hoveredTarget(), GradumKeyEvent, { eventName: GradumKeyEventName.keyReleased, keyReleased: e.key });
        if (dispatched?.defaultPrevented)
            e.preventDefault();
    }
    /**
     * @protected
     * @function hoveredTarget
     * @description Where a key press happens, as far as the tree is concerned: the element under the pointer.
     *
     * A keyboard has no target of its own, so key events used to be fired at the document, which left every
     * keyboard listener on the page hearing every keystroke and working out for itself whether it was meant.
     * Firing at the hovered element lets one bind to its own element the way a pointer listener does. Nothing
     * bound to the document loses out: it is still on the path of an event fired on a descendant.
     * @returns {Node} The element under the pointer, or the document when there is none.
     */
    hoveredTarget() {
        const position = this.model.positions?.first;
        return (position && document.elementFromPoint?.(position.x, position.y)) || document;
    }
}

/**
 * @class GradumWheelEvent
 * @group Event Handling
 * @category GradumEvents
 *
 * @extends GradumEvent
 * @description The event fired for `gradum-scroll` and `gradum-pinch`. It carries where the wheel was
 * turned in {@link GradumEvent.position}, and how far in {@link GradumWheelEvent.delta}.
 */
class GradumWheelEvent extends GradumEvent {
    /**
     * @description How far the wheel or trackpad moved on each axis since the last event.
     */
    delta;
    /**
     * @constructor
     * @description Create a wheel event.
     * @param {GradumWheelEventProperties} properties - The scroll delta, the position, and the input context.
     */
    constructor(properties) {
        super(properties);
        this.delta = properties.delta;
    }
}

/**
 * @internal
 * @class GradumEventManagerWheelOperator
 * @extends GradumOperator
 * @description Translates native wheel input into {@link GradumWheelEvent}s, choosing between a scroll
 * and a pinch and inferring whether the input came from a mouse or a trackpad.
 */
class GradumEventManagerWheelOperator extends GradumOperator {
    keyName = "wheel";
    wheel = (e) => {
        if (!this.element.enabled)
            return;
        //Prevent default scroll behavior, unless what the pointer is over asked to be left alone — a scroll
        //container that must still scroll, say.
        if (this.element.preventDefaultWheel && gradum(e.target).shouldPreventDefaults(e.type, e))
            e.preventDefault();
        //Most likely trackpad
        if (Math.abs(e.deltaY) <= 40 || e.deltaX != 0)
            this.model.inputDevice = exports.InputDevice.trackpad;
        //Set input device to mouse if it wasn't trackpad recently
        if (!this.model.wasRecentlyTrackpad)
            this.model.inputDevice = exports.InputDevice.mouse;
        //Reset trackpad timer
        this.model.utils.clearTimer("recentlyTrackpadTimer");
        //Set timer to clear recently trackpad boolean after a delay
        this.model.utils.setTimer("recentlyTrackpadTimer", () => {
            if (this.model.inputDevice == exports.InputDevice.trackpad)
                this.model.wasRecentlyTrackpad = false;
        }, 800);
        //Get name of event according to input type
        //Pinching (for trackpad, Ctrl key is marked as pressed in the WheelEvent)
        const eventName = (this.model.inputDevice == exports.InputDevice.trackpad && e.ctrlKey)
            ? GradumEventName.pinch
            : GradumEventName.scroll;
        const position = new Point(e.clientX, e.clientY);
        const target = document.elementFromPoint?.(position.x, position.y) || document;
        const dispatched = this.emitter.fire("dispatchEvent", target, GradumWheelEvent, { delta: new Point(e.deltaX, e.deltaY), position, eventName: eventName });
        //The event a handler sees is synthesized, so preventing it stops nothing on its own — the page would
        //scroll or zoom regardless. The decision is carried back to the native event, which the browser acts on.
        if (dispatched?.defaultPrevented)
            e.preventDefault();
    };
}

/**
 * @class GradumDragEvent
 * @group Event Handling
 * @category GradumEvents
 *
 * @extends GradumEvent
 * @description The event fired for `gradum-drag`, `gradum-drag-start`, and `gradum-drag-end`. It tracks
 * every active pointer at once, so a multi-touch drag reports one entry per finger: each map below is
 * keyed by pointer id. Every position is available raw and scaled into document space, along with the
 * per-event deltas.
 */
let GradumDragEvent = (() => {
    let _classSuper = GradumEvent;
    let _instanceExtraInitializers = [];
    let _get_scaledOrigins_decorators;
    let _get_scaledPreviousPositions_decorators;
    let _get_scaledPositions_decorators;
    let _get_deltaPositions_decorators;
    let _get_deltaPosition_decorators;
    let _get_scaledDeltaPositions_decorators;
    let _get_scaledDeltaPosition_decorators;
    return class GradumDragEvent extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _get_scaledOrigins_decorators = [cache$1()];
            _get_scaledPreviousPositions_decorators = [cache$1()];
            _get_scaledPositions_decorators = [cache$1()];
            _get_deltaPositions_decorators = [cache$1()];
            _get_deltaPosition_decorators = [cache$1()];
            _get_scaledDeltaPositions_decorators = [cache$1()];
            _get_scaledDeltaPosition_decorators = [cache$1()];
            __esDecorate(this, null, _get_scaledOrigins_decorators, { kind: "getter", name: "scaledOrigins", static: false, private: false, access: { has: obj => "scaledOrigins" in obj, get: obj => obj.scaledOrigins }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _get_scaledPreviousPositions_decorators, { kind: "getter", name: "scaledPreviousPositions", static: false, private: false, access: { has: obj => "scaledPreviousPositions" in obj, get: obj => obj.scaledPreviousPositions }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _get_scaledPositions_decorators, { kind: "getter", name: "scaledPositions", static: false, private: false, access: { has: obj => "scaledPositions" in obj, get: obj => obj.scaledPositions }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _get_deltaPositions_decorators, { kind: "getter", name: "deltaPositions", static: false, private: false, access: { has: obj => "deltaPositions" in obj, get: obj => obj.deltaPositions }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _get_deltaPosition_decorators, { kind: "getter", name: "deltaPosition", static: false, private: false, access: { has: obj => "deltaPosition" in obj, get: obj => obj.deltaPosition }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _get_scaledDeltaPositions_decorators, { kind: "getter", name: "scaledDeltaPositions", static: false, private: false, access: { has: obj => "scaledDeltaPositions" in obj, get: obj => obj.scaledDeltaPositions }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _get_scaledDeltaPosition_decorators, { kind: "getter", name: "scaledDeltaPosition", static: false, private: false, access: { has: obj => "scaledDeltaPosition" in obj, get: obj => obj.scaledDeltaPosition }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        /**
         * @description Where each pointer started its drag, keyed by pointer id.
         */
        origins = __runInitializers(this, _instanceExtraInitializers);
        /**
         * @description Where each pointer was on the previous drag event, keyed by pointer id.
         */
        previousPositions;
        /**
         * @description Where each pointer is now, keyed by pointer id.
         */
        positions;
        /**
         * @constructor
         * @description Create a drag event. The event's single `position` is taken from the first entry of
         * `positions`.
         * @param {GradumDragEventProperties} properties - The per-pointer position maps and input context.
         */
        constructor(properties) {
            super({ ...properties, position: properties.positions.first });
            this.origins = properties.origins;
            this.previousPositions = properties.previousPositions;
            this.positions = properties.positions; //TODO MOVE TO DEFAULT EVENT
        }
        /**
         * @readonly
         * @description {@link GradumDragEvent.origins} in document space. Falls back to the raw origins when
         * scaling is not authorized.
         */
        get scaledOrigins() {
            if (!this.scalingAuthorized)
                return this.origins;
            return this.scalePositionsMap(this.origins);
        }
        /**
         * @readonly
         * @description {@link GradumDragEvent.previousPositions} in document space. Falls back to the raw
         * positions when scaling is not authorized.
         */
        get scaledPreviousPositions() {
            if (!this.scalingAuthorized)
                return this.previousPositions;
            return this.scalePositionsMap(this.previousPositions);
        }
        /**
         * @readonly
         * @description {@link GradumDragEvent.positions} in document space. Falls back to the raw positions
         * when scaling is not authorized.
         */
        get scaledPositions() {
            if (!this.scalingAuthorized)
                return this.positions;
            return this.scalePositionsMap(this.positions);
        }
        /**
         * @readonly
         * @description How far each pointer moved since the previous event, keyed by pointer id. A pointer
         * with no previous position — on drag start, or when a finger has just joined — reports a zero delta
         * rather than being left out, so a delta is always defined for every active pointer.
         */
        get deltaPositions() {
            return this.positions.mapValues((key, position) => {
                const previousPosition = this.previousPositions.get(key);
                // No previous position (drag start, or a finger just joined) → zero delta,
                // so consumers reading deltas on the first event get a defined Point.
                return previousPosition ? position.sub(previousPosition) : new Point(0, 0);
            });
        }
        /**
         * @readonly
         * @description The average movement across all pointers since the previous event. Use it to move
         * something with the drag without caring how many fingers are down.
         */
        get deltaPosition() {
            return Point.midPoint(...this.deltaPositions.valuesArray());
        }
        /**
         * @readonly
         * @description {@link GradumDragEvent.deltaPositions} in document space, so the deltas match the
         * coordinates of a panned or zoomed canvas.
         */
        get scaledDeltaPositions() {
            return this.scaledPositions.mapValues((key, position) => {
                const previousPosition = this.scaledPreviousPositions.get(key);
                return previousPosition ? position.sub(previousPosition) : new Point(0, 0);
            });
        }
        /**
         * @readonly
         * @description The average movement across all pointers since the previous event, in document space.
         */
        get scaledDeltaPosition() {
            return Point.midPoint(...this.scaledDeltaPositions.valuesArray());
        }
    };
})();

/**
 * @internal
 * @class GradumEventManagerPointerOperator
 * @extends GradumOperator
 * @description Turns raw pointer input into Gradum's click, long-press, move, and drag events. It tracks
 * every active pointer so multi-touch gestures stay coherent, and decides what an interaction is by
 * watching it: a press becomes a long press once it outlives `longPressDuration`, or a drag once it
 * travels past `moveThreshold`.
 */
class GradumEventManagerPointerOperator extends GradumOperator {
    keyName = "pointer";
    pointerDown = (e) => this.pointerDownFn(e);
    pointerMove = (e) => this.pointerMoveFn(e);
    pointerUp = (e) => this.pointerUpFn(e);
    pointerCancel = (e) => this.pointerCancelFn(e);
    lostPointerCapture = (e) => this.lostPointerCaptureFn(e);
    /**
     * @description Cancel the browser's own handling of a pointer event, where the manager is set to and
     * what the pointer is on has not asked to be left alone.
     *
     * The target decides, not the manager alone: cancelling the default of a press is how the platform is
     * told not to move focus, place a caret, or extend a selection as the pointer drags, so a manager set
     * to prevent would otherwise make every field on the page behave unlike every other field on the
     * machine. See {@link GradumSelector.preventDefaults} for naming an exception by hand.
     * @param {PointerEvent} e - The event to cancel.
     * @param {boolean} isTouch - Whether it came from a touch.
     * @returns {boolean} Whether the default was cancelled.
     * @protected
     */
    preventDefaults(e, isTouch) {
        const wanted = isTouch
            ? (this.element.preventDefaultTouch || this.element.wheelEventsEnabled)
            : this.element.preventDefaultMouse;
        if (!wanted)
            return false;
        if (!gradum(e.target).shouldPreventDefaults(e.type, e))
            return false;
        e.preventDefault();
        return true;
    }
    /**
     * @description Take focus off whatever had it, when a press lands somewhere else.
     *
     * The browser does this itself on a press, and cancelling the default is what stops it — so a field
     * left focused would stay focused, and stay open, however far away the next press was. Only done where
     * the default was actually cancelled: everywhere else the browser is still seeing to it.
     * @param {any} target - What the press landed on.
     * @protected
     */
    moveFocusAway(target) {
        const active = document.activeElement;
        if (!active || active === document.body)
            return;
        //A press inside whatever is focused is not a press somewhere else.
        if (target instanceof Node && active.contains(target))
            return;
        active.blur?.();
    }
    pointerDownFn(e) {
        if (!e.composedPath().includes(this.model.lockState.lockOrigin)) {
            document.activeElement?.blur?.();
            this.element.unlock();
        }
        if (!this.element.enabled)
            return;
        //Check if it's touch
        const isTouch = e.pointerType === "touch";
        //Prevent default actions (especially useful for touch events on iOS and iPadOS), unless what was
        //pressed asked to be left alone — and stand in for the focus handling that cancelling takes away.
        if (this.preventDefaults(e, isTouch))
            this.moveFocusAway(e.target);
        //Update input device
        if (isTouch)
            this.model.inputDevice = exports.InputDevice.touch;
        else if (this.model.inputDevice === exports.InputDevice.unknown || this.model.inputDevice === exports.InputDevice.touch)
            this.model.inputDevice = exports.InputDevice.mouse;
        //Initialize origin & previous position using pointerId
        const id = e.pointerId;
        const position = new Point(e.clientX, e.clientY);
        this.model.origins.set(id, position);
        this.model.previousPositions.set(id, position);
        //Capture this pointer so we keep receiving move/up even if the pointer leaves the element
        const target = document.elementFromPoint(position.x, position.y);
        if (target)
            target.setPointerCapture?.(e.pointerId);
        //Update click mode
        this.model.activePointers.add(id);
        this.model.utils.setClickMode(isTouch ? this.model.activePointers.size : e.button, isTouch);
        //Return if click events are disabled
        if (!this.element.clickEventsEnabled)
            return;
        // Fire click start
        this.fireClick(this.model.origins.first, GradumEventName.clickStart);
        this.model.currentAction = exports.ActionMode.click;
        // Long-press timer
        this.model.utils.setTimer(GradumEventName.longPress, () => {
            if (this.model.currentAction !== exports.ActionMode.click)
                return;
            this.model.currentAction = exports.ActionMode.longPress;
            this.fireClick(this.model.origins.first, GradumEventName.longPress);
        }, this.model.longPressDuration);
    }
    pointerMoveFn(e) {
        if (!this.element.enabled)
            return;
        //Check if is touch
        const isTouch = e.pointerType === "touch";
        if (!this.element.moveEventsEnabled && !this.element.dragEventsEnabled
            && !(isTouch && this.element.wheelEventsEnabled))
            return;
        //Prevent default actions
        this.preventDefaults(e, isTouch);
        //New positions map
        this.model.positions = new GradumMap();
        // Only update the current pointer's position (others remain tracked from prior moves)
        this.model.positions.set(e.pointerId, new Point(e.clientX, e.clientY));
        // Clear cached target origin, and the hit targets grabbed with it, if not dragging
        if (this.model.currentAction !== exports.ActionMode.drag) {
            this.model.lastTargetOrigin = null;
            this.model.lastOriginHits = undefined;
        }
        //Fire touch scroll/pinch events (2-finger only)
        if (isTouch && this.element.wheelEventsEnabled) {
            const currentPos = new Point(e.clientX, e.clientY);
            const prevPos = this.model.previousPositions.get(e.pointerId);
            if (this.model.activePointers.size === 2 && prevPos) {
                const otherId = [...this.model.activePointers].find(id => id !== e.pointerId);
                const otherPos = this.model.previousPositions.get(otherId);
                if (otherPos) {
                    const prevCenter = Point.midPoint(prevPos, otherPos);
                    const currentCenter = Point.midPoint(currentPos, otherPos);
                    const scrollDelta = currentCenter.sub(prevCenter);
                    const pinchDelta = Point.dist(currentPos, otherPos) - Point.dist(prevPos, otherPos);
                    const centerTarget = document.elementFromPoint(currentCenter.x, currentCenter.y) || document;
                    if (scrollDelta.x !== 0 || scrollDelta.y !== 0)
                        this.emitter.fire("dispatchEvent", centerTarget, GradumWheelEvent, { delta: scrollDelta, eventName: GradumEventName.scroll });
                    if (pinchDelta !== 0)
                        this.emitter.fire("dispatchEvent", centerTarget, GradumWheelEvent, { delta: new Point(0, pinchDelta), eventName: GradumEventName.pinch });
                }
            }
        }
        //Fire move event if enabled
        if (this.element.moveEventsEnabled)
            this.fireDrag(this.model.positions, GradumEventName.move);
        //If drag events are enabled and user is interacting
        if (this.model.currentAction !== exports.ActionMode.none && this.element.dragEventsEnabled) {
            //Initialize drag
            if (this.model.currentAction !== exports.ActionMode.drag) {
                //Check if any tracked origin moved beyond threshold
                if (!Array.from(this.model.origins.entries()).some(([key, origin]) => {
                    const p = (key === e.pointerId)
                        ? this.model.positions.get(key)
                        : this.model.previousPositions.get(key);
                    return p && Point.dist(p, origin) > this.model.moveThreshold;
                })) {
                    this.model.previousPositions.set(e.pointerId, this.model.positions.get(e.pointerId));
                    return;
                }
                //If didn't return --> fire drag start and set action to drag
                clearCache(this);
                this.fireDrag(this.model.origins, GradumEventName.dragStart);
                this.model.currentAction = exports.ActionMode.drag;
            }
            //Fire drag step
            this.fireDrag(this.model.positions);
        }
        //Update previous positions for the moved pointer
        this.model.previousPositions.set(e.pointerId, this.model.positions.get(e.pointerId));
    }
    pointerUpFn(e) {
        if (!this.element.enabled)
            return;
        //Check if is touch
        const isTouch = e.pointerType === "touch";
        //Prevent default actions
        this.preventDefaults(e, isTouch);
        //Clear any timer set
        this.model.utils.clearTimer(GradumEventName.longPress);
        //Initialize a new positions map
        this.model.positions = new GradumMap();
        this.model.positions.set(e.pointerId, new Point(e.clientX, e.clientY));
        //If action was drag --> fire drag end
        if (this.model.currentAction === exports.ActionMode.drag && this.element.dragEventsEnabled) {
            this.fireDrag(this.model.positions, GradumEventName.dragEnd);
        }
        //If click events are enabled
        if (this.element.clickEventsEnabled) {
            //If action is click --> fire click
            if (this.model.currentAction === exports.ActionMode.click) {
                this.fireClick(this.model.positions.first, GradumEventName.click);
            }
            //Fire click end
            this.fireClick(this.model.origins.first, GradumEventName.clickEnd);
        }
        //Cleanup for this pointerId only
        this.model.origins.delete(e.pointerId);
        this.model.previousPositions.delete(e.pointerId);
        this.model.activePointers.delete(e.pointerId);
        //If no more active pointers, reset modes
        if (this.model.activePointers.size === 0) {
            this.model.currentAction = exports.ActionMode.none;
            this.model.currentClick = exports.ClickMode.none;
        }
    }
    pointerCancelFn(e) {
        if (!this.model.activePointers.has(e.pointerId))
            return;
        this.model.utils.clearTimer(GradumEventName.longPress);
        this.model.positions = new GradumMap();
        this.model.positions.set(e.pointerId, new Point(e.clientX, e.clientY));
        if (this.model.currentAction === exports.ActionMode.drag && this.element.dragEventsEnabled)
            this.fireDrag(this.model.positions, GradumEventName.dragEnd);
        if (this.element.clickEventsEnabled)
            this.fireClick(this.model.origins.first, GradumEventName.clickEnd);
        this.model.origins.delete(e.pointerId);
        this.model.previousPositions.delete(e.pointerId);
        this.model.activePointers.delete(e.pointerId);
        if (this.model.activePointers.size === 0) {
            this.model.currentAction = exports.ActionMode.none;
            this.model.currentClick = exports.ClickMode.none;
        }
    }
    lostPointerCaptureFn(e) {
        // lostpointercapture fires after pointercancel too; guard avoids double-cleanup
        if (this.model.activePointers.has(e.pointerId))
            this.pointerCancelFn(e);
    }
    /**
     * @private
     * @function fireClick
     * @description Fire a click-family event at whichever element sits under the given position.
     * @param {Point} p - The screen position the click happened at. Nothing fires when it is undefined.
     * @param {GradumEventNameEntry} [eventName=GradumEventName.click] - The event name to fire, letting the
     * same path emit click start, click end, and long press.
     */
    fireClick(p, eventName = GradumEventName.click) {
        if (!p)
            return;
        const target = document.elementFromPoint(p.x, p.y) || document;
        this.emitter.fire("dispatchEvent", target, GradumEvent, { position: p, eventName: eventName });
    }
    /**
     * @private
     * @function fireDrag
     * @description Fire a drag-family event at the drag's origin element, carrying the origin, the previous
     * position, and the current position of every active pointer.
     * @param {GradumMap<number, Point>} positions - Current position per pointer id. Nothing fires when it
     * is undefined.
     * @param {GradumEventNameEntry} [eventName=GradumEventName.drag] - The event name to fire, letting the
     * same path emit drag start, drag, and drag end.
     */
    fireDrag(positions, eventName = GradumEventName.drag) {
        if (!positions)
            return;
        this.emitter.fire("dispatchEvent", this.getFireOrigin(positions), GradumDragEvent, {
            positions: positions,
            previousPositions: this.model.previousPositions,
            origins: this.model.origins,
            eventName: eventName
        });
    }
    /**
     * @description One step up the DOM from a node, crossing out of a shadow root by its host.
     */
    parentOf(node) {
        return node.parentElement ?? (node instanceof ShadowRoot ? node.host : undefined);
    }
    getFireOrigin(positions, reload = false) {
        if (!this.model.lastTargetOrigin || reload) {
            const origin = this.model.origins.first ? this.model.origins.first : positions.first;
            this.model.lastTargetOrigin = document.elementFromPoint(origin.x, origin.y);
            //Resolved here, with the origin, rather than per event: a drag has to keep reaching the object it
            //grabbed, not whatever the pointer has since moved over. Stays a Node itself, because the
            //dispatch operator calls the native dispatchEvent on it.
            //
            //Asked of every resolver from the origin upwards, because the node a drag starts on is not
            //always the one that knows what is under it — a canvas is its own deepest node, but an editor
            //has elements of its own in between.
            this.model.lastOriginHits = new Map();
            for (let node = this.model.lastTargetOrigin; node; node = this.parentOf(node)) {
                const resolver = gradum(node).hitResolver;
                if (resolver)
                    this.model.lastOriginHits.set(node, resolver(origin, undefined) ?? []);
            }
        }
        return this.model.lastTargetOrigin;
    }
}

/**
 * @internal
 * @class GradumEventManagerDispatchOperator
 * @extends GradumOperator
 * @description Dispatches Gradum events along the composed path. It runs two sequential passes over that
 * same path: a capture pass from the outermost entry down to the event target, then a bubble pass back up.
 * The capture pass reaches only listeners bound with `capture: true`. The bubble pass reaches every other
 * listener — `@listener` methods and those bound with `gradum(el).on()` — and is the only pass that runs
 * tool `@behavior` methods. Each pass stops early when a handler returns anything other than
 * `Propagation.propagate`.
 *
 * Each event is preceded by an interact event carrying the same data. The two travel separately, so stopping
 * one does not stop the other.
 *
 * Dispatch hands the event back, so whoever fired it can read what handlers did with it — `defaultPrevented`
 * above all, which the operators that synthesize from native input carry back to the native event.
 *
 * *Note: move events are the exception. Their composed path is the drag origin's ancestor chain, which
 * omits elements merely sitting under the cursor, so they are dispatched in a single pass over the
 * z-stack at the pointer instead — topmost first, stopping at the first handler that does not
 * propagate. A move handler therefore sees neither a capture pass nor a bubble pass.*
 */
class GradumEventManagerDispatchOperator extends GradumOperator {
    keyName = "dispatch";
    boundHooks = new Map();
    setupChangedCallbacks() {
        super.setupChangedCallbacks();
        this.emitter.add("dispatchEvent", this.dispatchEvent);
    }
    dispatchEvent = (target, eventType, properties) => {
        if (!target)
            return;
        //A copy of the held keys, not the manager's own list: that one is pushed to and spliced from for the
        //life of the page, so every event handed the list itself would go on changing after it fired.
        properties.keys = [...this.model.currentKeys];
        properties.toolName = this.element.getCurrentToolName(this.model.currentClick);
        properties.clickMode = this.model.currentClick;
        properties.inputDevice = this.model.inputDevice;
        properties.eventManager = this.element;
        properties.eventInitDict = { bubbles: true, cancelable: true, composed: true };
        properties.authorizeScaling = this.element.authorizeEventScaling;
        properties.scalePosition = this.element.scaleEventPosition;
        //An event that names no position of its own still happens somewhere. A key press is the case that
        //matters: it happens wherever the pointer is, which is what lets a handler ask what it is over
        //through `closest` or `scaledPosition`. The manager's positions map is rebuilt on every pointer move
        //and never cleared, so it names the pointer's last known place.
        const positioned = properties;
        if (positioned.position === undefined)
            positioned.position = this.model.positions?.first ?? null;
        if (properties.eventName === GradumKeyEventName.keyPressed)
            this.element.setToolByKey(properties["keyPressed"]);
        else if (properties.eventName === GradumKeyEventName.keyReleased)
            this.element.setTool(undefined, exports.ClickMode.key, { select: false });
        //Handed back so the caller can read the outcome — above all whether a handler called
        //`preventDefault()`, which is only a decision until it is carried to the native event.
        const event = new eventType(properties);
        //Fired first, so that it still goes out when a handler of the event itself removes the target, and so
        //that the constrainers solved for that event cover whatever an interact handler changed.
        const interaction = new eventType({ ...properties,
            eventName: GradumInteractEventName.interact, inputEventName: properties.eventName });
        target.dispatchEvent(interaction);
        target.dispatchEvent(event);
        if (interaction.defaultPrevented)
            event.preventDefault();
        return event;
    };
    /**
     * @private
     * @function expandPath
     * @description Splice the objects reported by any {@link GradumSelector.hitResolver} in the path into the
     * path itself, so things an element merely paints — shapes on a canvas — are dispatched to like children
     * of it. Hits land at lower indices than the element that reported them, which is what gives them the
     * right position in both passes: capture descends into them last, bubble reaches them first.
     *
     * A hit with no parent yet becomes a virtual child of the reporting element (see
     * {@link GradumSelector.virtualChildren}), so climbing back out works without the scene tracking parentage.
     * @param {EventTarget[]} path - The path to expand, from {@link Event.composedPath} or a z-stack.
     * @param {Event} event - The event being dispatched, passed on to the resolvers.
     * @returns {object} The expanded path, and the set of entries that were contributed. Returns `path`
     * itself when no resolver contributed anything, so dispatch is untouched for everyone not using this.
     */
    expandPath(path, event) {
        const position = event instanceof GradumEvent ? event.position : undefined;
        if (!position)
            return { path, hits: [] };
        let expanded;
        const hits = [];
        //A drag stays with what it grabbed. The hits were resolved once at the drag origin, so re-running the
        //resolver at the current pointer would hand the drag to whatever is underneath now. Move events are
        //deliberately excluded: hovering wants what is under the cursor, not what was grabbed.
        const sticky = event instanceof GradumDragEvent
            && event.inputEventName !== GradumMoveEventName.move
            && this.model.lastOriginHits?.size > 0;
        for (let i = 0; i < path.length; i++) {
            const entry = path[i];
            const resolver = entry instanceof Node ? gradum(entry).hitResolver : undefined;
            const resolved = !resolver ? []
                : sticky && this.model.lastOriginHits.has(entry) ? this.model.lastOriginHits.get(entry)
                    : resolver(position, event) ?? [];
            if (resolved.length === 0) {
                expanded?.push(entry);
                continue;
            }
            //First contribution: catch the output up to everything skipped so far.
            expanded ??= path.slice(0, i);
            for (const hit of resolved) {
                if (!hit || typeof hit !== "object")
                    continue;
                //Wrapped raw: gradum() otherwise unwraps any object carrying an `element` field, which is
                //right for an MVC piece but would silently bind a scene object's parentage to whatever it
                //happens to keep under that name.
                if (!gradum(hit, true).parent)
                    gradum(entry).addChild(hit);
                hits.push(hit);
                expanded.push(hit);
            }
            expanded.push(entry);
        }
        return { path: expanded ?? path, hits };
    }
    getToolHandlingCallback(type, e) {
        const toolName = this.element.getCurrentToolName(this.model.currentClick);
        // For move events, composedPath() is the drag-origin's ancestor chain and never
        // includes non-topmost components at the current cursor (e.g. Playback behind
        // ClipRenderer). Use the full z-stack at the cursor instead, dispatching topmost-first
        // and stopping at the first handler that returns non-propagate.
        if (e instanceof GradumDragEvent && e.inputEventName === GradumMoveEventName.move && e.position) {
            const { x, y } = e.position;
            const stack = this.expandPath(document.elementsFromPoint?.(x, y) ?? [], e);
            this.recordHits(e, stack);
            for (const el of stack.path) {
                if (!this.isDispatchable(el, stack))
                    continue;
                const propagate = gradum(el).executeAction(type, toolName, e, undefined, undefined, this.element);
                if (propagate !== exports.Propagation.propagate)
                    break;
            }
            return;
        }
        const expanded = this.expandPath(e.composedPath?.() || [], e);
        this.recordHits(e, expanded);
        const path = expanded.path;
        //Root to target. A refusal here ends the dispatch outright — the capture phase is for taking an
        //event away from everything below and after it, and a `break` that only left this loop would hand
        //the event straight to the bubble pass, which is everything it was being taken from.
        for (let i = path.length - 1; i >= 0; i--) {
            if (!this.isDispatchable(path[i], expanded))
                continue;
            const propagate = gradum(path[i]).executeAction(type, toolName, e, { capture: true }, undefined, this.element);
            if (propagate !== exports.Propagation.propagate) {
                e.stopPropagation();
                return;
            }
        }
        //Target to root.
        for (let i = 0; i < path.length; i++) {
            if (!this.isDispatchable(path[i], expanded))
                continue;
            const propagate = gradum(path[i]).executeAction(type, toolName, e, { capture: false }, undefined, this.element);
            if (propagate !== exports.Propagation.propagate) {
                e.stopPropagation();
                break;
            }
        }
    }
    /**
     * @private
     * @description Whether a path entry should be dispatched to. Nodes always are; anything else only when a
     * hit resolver contributed it, which keeps `Window` — in every composed path, and not a Node — out.
     */
    isDispatchable(entry, expanded) {
        return entry instanceof Node || expanded.hits.includes(entry);
    }
    /**
     * @private
     * @description Hand the expansion to the event, so handlers and {@link GradumEvent.closest} can read what
     * was hit without resolving anything again.
     */
    recordHits(e, expanded) {
        if (!(e instanceof GradumEvent))
            return;
        e.dispatchPath = expanded.path;
        e.hits = expanded.hits;
    }
    setupCustomDispatcher(type) {
        if (this.boundHooks.has(type))
            return;
        const hook = (e) => this.getToolHandlingCallback(type, e);
        this.boundHooks.set(type, hook);
        document.addEventListener(type, hook, { capture: true });
    }
    removeCustomDispatcher(type) {
        const hook = this.boundHooks.get(type);
        if (!hook)
            return;
        document.removeEventListener(type, hook, { capture: true });
        this.boundHooks.delete(type);
    }
}

/**
 * @class GradumHandler
 * @group MVC
 * @category Handler
 *
 * @template {GradumModel} ModelType - The element's MVC model type.
 * @description Holds model-level logic that would otherwise crowd the model itself. A handler sees only
 * `this.model` — no element and no view — so use it for computations and edits over the model's data, and
 * reach for a {@link GradumOperator} when the DOM is involved. Register one with the `@handler` decorator.
 */
class GradumHandler {
    /**
     * @description The key of the handler. Used to retrieve it in the main component. If not set, if the element's
     * class name is MyElement and the handler's class name is MyElementSomethingHandler, the key would
     * default to "something".
     */
    keyName;
    /**
     * @description The model this handler operates on. Assigned by the MVC wiring when the handler is
     * registered, so it is set by the time `initialize` runs.
     */
    model;
    /**
     * @readonly
     * @description Whether {@link GradumHandler.initialize} has run.
     */
    initialized = false;
    /**
     * @constructor
     * @description Create a handler. Handlers are normally constructed without arguments — the MVC wiring
     * binds {@link GradumHandler.model} when the handler is registered on its model.
     * @param {ModelType} [model] - The model to bind. Omit it to let the MVC wiring bind one on registration.
     */
    constructor(model) {
        if (model)
            this.model = model;
        this.setup();
    }
    /**
     * @function setup
     * @description Called in the constructor. Use for setup that should happen at instantiation,
     * before `this.initialize()` is called.
     * @protected
     */
    setup() { }
    /**
     * @function initialize
     * @description Starts the handler's `@effect` methods. Called by the MVC wiring once the handler's
     * model is bound; there is no need to call it by hand.
     *
     * Not done in the constructor: a method decorator registers its effect as the instance is built, after
     * the base constructor has run, so effects started there would be started before there were any — and
     * before {@link GradumHandler.model} was bound for them to read.
     */
    initialize() {
        if (this.initialized)
            return;
        this.initialized = true;
        initializeEffects(this);
    }
    /**
     * @function detach
     * @description Stops the handler's `@effect` methods, so a handler removed from a model stops
     * recomputing against the model it is about to lose. Called for you when the handler is removed;
     * initializing it again starts them.
     *
     * A handler sees no element and no view, so there is nothing else of its to take back.
     */
    detach() {
        if (!this.initialized)
            return;
        this.initialized = false;
        disposeEffect(this);
    }
}
addRegistryCategory(GradumHandler);
define(GradumHandler);

/**
 * @internal
 * @class GradumEventManagerUtilsHandler
 * @extends GradumHandler
 * @description Shared helpers for the event manager's operators: mapping a native button number to a
 * {@link ClickMode}, resolving which Gradum event names are enabled, running the named timers behind
 * long-press detection, and activating a tool.
 */
class GradumEventManagerUtilsHandler extends GradumHandler {
    keyName = "utils";
    setClickMode(button, isTouch = false) {
        if (isTouch)
            button--;
        switch (button) {
            case -1:
                this.model.currentClick = exports.ClickMode.none;
                return;
            case 0:
                this.model.currentClick = exports.ClickMode.left;
                return;
            case 1:
                this.model.currentClick = exports.ClickMode.middle;
                return;
            case 2:
                this.model.currentClick = exports.ClickMode.right;
                return;
            default:
                this.model.currentClick = exports.ClickMode.other;
                return;
        }
    }
    applyEventNames(eventNames) {
        for (const eventName in eventNames)
            DefaultEventName[eventName] = eventNames[eventName];
    }
    //Sets a timer function associated with a certain event name, with its duration
    setTimer(timerName, callback, duration) {
        this.clearTimer(timerName);
        this.model.timerMap.set(timerName, setTimeout(() => {
            callback();
            this.clearTimer(timerName);
        }, duration));
    }
    //Clears timer associated with the provided event name
    clearTimer(timerName) {
        const timer = this.model.timerMap.get(timerName);
        if (!timer)
            return;
        clearTimeout(timer);
        this.model.timerMap.delete(timerName);
    }
    activateTool(element, toolName, value, manager) {
        if (value)
            $(element).onToolActivate(toolName, manager).fire();
        else
            $(element).onToolDeactivate(toolName, manager).fire();
    }
}

function expose(...args) {
    if (typeof args[0] === "object") {
        if (args.length < 3)
            return;
        return applyExpose(args[0], args[2], args[1], args[3] ?? true);
    }
    else {
        return function (value, context) {
            return exposeDecorator(args[0], args[1] ?? true, value, context);
        };
    }
}
/**
 * @internal
 * @function applyExpose
 * @description Install a single forwarding accessor on a host, reading and writing the same key on the
 * instance found at `rootKey`. Backs both the `@expose` decorator and its imperative form.
 * @param {any} host - The object to define the property on.
 * @param {string} key - The property key to forward.
 * @param {string} rootKey - Dot path to the inner instance to forward to, e.g. `"view.scrubber"`.
 * @param {boolean} exposeSetter - Whether writes are forwarded. When `false` the property is read-only, and
 * assigning to it logs a warning.
 */
function applyExpose(host, key, rootKey, exposeSetter) {
    const nestedRoots = rootKey.split(".").filter(Boolean);
    const getLowestRoot = (h) => nestedRoots.reduce((p, r) => p?.[r], h);
    const descriptor = getFirstDescriptorInChain(host, key);
    Object.defineProperty(host, key, {
        configurable: true,
        enumerable: descriptor?.enumerable ?? true,
        get() { return getLowestRoot(this)?.[key]; },
        set(value) {
            if (!exposeSetter) {
                console.warn(`"${key}" is exposed read-only from "${rootKey}", so the value assigned to it was ignored.`);
                return;
            }
            const r = getLowestRoot(this);
            if (r)
                r[key] = value;
        },
    });
}
/**
 * @internal
 * @function exposeDecorator
 * @template {object} Type - The class carrying the decorated member.
 * @template Value - The type of the exposed value.
 * @description The decorator half of {@link expose}, deferring the actual wiring to `applyExpose` until the
 * instance exists.
 * @param {string} rootKey - Dot path to the inner instance to forward to.
 * @param {boolean} exposeSetter - Whether writes are forwarded.
 * @param {any} value - The decorated member, as handed over by the decorator protocol.
 * @param {ClassFieldDecoratorContext | ClassAccessorDecoratorContext} context - The decorator context.
 */
function exposeDecorator(rootKey, exposeSetter, value, context) {
    if (!rootKey)
        return value;
    const { kind, name } = context;
    const key = String(name);
    const nestedRoots = rootKey.split(".").filter(Boolean);
    const getLowestRoot = (host) => nestedRoots.reduce((p, r) => p?.[r], host);
    if (kind === "method") {
        return function (...args) {
            const root = getLowestRoot(this);
            const fn = root?.[key];
            if (typeof fn === "function")
                return fn.apply(root, args);
        };
    }
    context.addInitializer(function () {
        applyExpose(this, key, rootKey, exposeSetter);
    });
}

/**
 * @class GradumContextManager
 * @group Event Handling
 * @category GradumContextManager
 *
 * @description The objects the user is currently focused on — a selection, made into an object. Tools,
 * operators and shortcuts can read it to know what to act on, and change it to move the focus.
 *
 * Every change takes an optional `updateSelected` flag, defaulting to {@link GradumContextManager.updateSelected}.
 * When set, `gradum(object).selected` follows membership: `true` for objects added, `false` for objects removed.
 *
 * The context can hold a {@link GradumModel} instead of an element, meaning "this object, wherever it is shown".
 * Its `selected` state then applies to every element the model is attached to (`model.attachedElements`, read
 * at the time of the change), so all representations of one object are selected together.
 *
 * Removing a node also removes every node in the context that is inside it (unless
 * {@link GradumContextManager.removeDescendants} or `remove`'s argument turns that off), so the context doesn't
 * hold an object whose container has just left it.
 *
 * A node that leaves the document leaves the context too, unless {@link GradumContextManager.removeOnDetach} is
 * turned off. Moving a node elsewhere in the document keeps it in focus.
 *
 * Every object has a **level**: how deep it sits among the things the user can focus on, so that a card and a
 * clip inside it can be told apart even when both are in focus. A level can be given to one object
 * ({@link GradumContextManager.setLevel}, or `add`'s `level` option), or to a whole class.
 *
 * Where nothing is given, the levels are learned class by class, as objects are added: the first class seen is at
 * 0, a class seen inside it at 1, and one seen around it takes its place, pushing it and what was learned under it
 * one level down. A subclass follows the level of the class it extends until it has to learn its own. See
 * {@link GradumContextManager.getLevel}.
 *
 * To follow the context as a whole, subscribe to {@link GradumContextManager.onChange}, or read
 * {@link GradumContextManager.objects}, {@link GradumContextManager.size} or {@link GradumContextManager.has} in an
 * `@effect`: they are reactive, so the effect runs again whenever the context changes.
 *
 * Each {@link GradumEventManager} has its own, at {@link GradumEventManager.contextManager}. Most applications
 * need only the default one, reached through {@link GradumContextManager.instance}.
 */
let GradumContextManager = (() => {
    let _context_decorators;
    let _context_initializers = [];
    let _context_extraInitializers = [];
    return class GradumContextManager {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _context_decorators = [signal];
            __esDecorate(null, null, _context_decorators, { kind: "field", name: "context", static: false, private: false, access: { has: obj => "context" in obj, get: obj => obj.context, set: (obj, value) => { obj.context = value; } }, metadata: _metadata }, _context_initializers, _context_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        /**
         * @protected
         * @static
         * @description Every manager that has been created, in creation order.
         */
        static managers = [];
        /**
         * @static
         * @readonly
         * @description The default manager: the {@link GradumEventManager.contextManager} of
         * {@link GradumEventManager.instance}. Both are created on first access, so reading this is always safe.
         */
        static get instance() {
            return GradumEventManager.instance.contextManager;
        }
        /**
         * @static
         * @description Every manager currently registered. Reading gives a copy, so mutating the result does
         * not affect the registry; assign a new array to replace it.
         */
        static get allManagers() {
            return [...this.managers];
        }
        static set allManagers(managers) {
            this.managers = managers;
        }
        /**
         * @protected
         * @readonly
         * @description The objects currently in focus. Reactive: reading it from an effect subscribes to every change
         * of the context.
         */
        context = __runInitializers(this, _context_initializers, new Set());
        /**
         * @readonly
         * @description Fired once for every object that enters or leaves the context, with the object and whether it
         * is now in it. Adding an object already there, or removing one that isn't, fires nothing. `set` and `clear`
         * fire once per object they remove or add, removals first.
         *
         * @example
         * ```ts
         * GradumContextManager.instance.onChange.add((object, inContext) => {
         *     if (inContext) presence.broadcast(object);
         * });
         * ```
         */
        onChange = (__runInitializers(this, _context_extraInitializers), new Delegate());
        /**
         * @description The default for every function's `updateSelected` argument: whether adding and removing
         * objects also sets their `gradum(object).selected`. Defaults to `true`.
         */
        updateSelected = true;
        /**
         * @description The default for `remove`'s `removeDescendants` argument: whether removing a node also removes
         * every object in the context that is inside it. Defaults to `true`.
         */
        removeDescendants = true;
        /**
         * @description Whether a node that leaves the document is also removed from the context, shortly after. A node
         * added to the context before it enters the document stays until it has entered and left it. Models are not
         * affected. Defaults to `true`.
         */
        removeOnDetach = true;
        /**
         * @description Whether an object inside another whose level comes from the same class sits one level below
         * it, rather than at the class's level: a card in a card at 1, a card in that one at 2. A level given to the
         * object itself still wins. Defaults to `true`.
         */
        nestedLevels = true;
        //Levels given to one object, and to every instance of a class.
        objectLevels = new WeakMap();
        classLevels = new Map();
        //Levels learned for classes as their instances were added, and the class each was learned under.
        learnedLevels = new Map();
        learnedUnder = new Map();
        detachObserver = new MutationObserver(() => this.refreshConnected());
        //The nodes in focus that have been in the document: only those can leave it.
        connected = new WeakSet();
        /**
         * @constructor
         * @description Create a context manager and register it in {@link GradumContextManager.allManagers}.
         * To use it by default, assign it to {@link GradumEventManager.contextManager}.
         */
        constructor() {
            GradumContextManager.managers.push(this);
        }
        /**
         * @readonly
         * @description The objects currently in focus, in the order they were added. A copy: mutating it does
         * not change the context. Reactive, like {@link size} and {@link has}: an `@effect` reading it runs again
         * when the context changes.
         */
        get objects() {
            return Array.from(this.context);
        }
        /**
         * @readonly
         * @description How many objects are in focus.
         */
        get size() {
            return this.context.size;
        }
        /**
         * @function has
         * @description Whether an object is in focus.
         * @param {object} object - The object to check.
         * @returns {boolean} `true` if it is in the context.
         */
        has(object) {
            return this.context.has(object);
        }
        /**
         * @function set
         * @description Make one object the whole context: every other object is removed, then this one is added.
         * @param {object} object - The object to focus on.
         * @param {boolean | ContextOptions} [options] - Whether to also deselect the removed objects and select this
         * one (defaulting to {@link updateSelected}), or {@link ContextOptions} that can also give it a level.
         * @returns {this} The manager, for chaining.
         */
        set(object, options) {
            const updateSelected = this.optionsOf(options).updateSelected;
            //Every other object goes anyway, so there is nothing to cascade, and the one kept is never caught
            //up in its ancestor's removal (which would deselect it only to select it again).
            for (const entry of this.objects) {
                if (entry !== object)
                    this.delete(entry, updateSelected);
            }
            return this.add(object, options);
        }
        /**
         * @function add
         * @description Add an object to the context. Does nothing to the set if it is already there.
         * @param {object} object - The object to add.
         * @param {boolean | ContextOptions} [options] - Whether to also set `gradum(object).selected` to `true`
         * (defaulting to {@link updateSelected}), or {@link ContextOptions} that can also give it a level. Without
         * one, a level is learned for its class (see {@link getLevel}).
         * @returns {this} The manager, for chaining.
         *
         * @example
         * ```ts
         * context.add(card);              //Card is learned at 0
         * context.add(clip);              //Clip, inside it, at 1
         * context.add(clip, {level: 1});  //Or given
         * ```
         */
        add(object, options) {
            if (!object)
                return this;
            const { updateSelected, level } = this.optionsOf(options);
            if (level !== undefined)
                this.setLevel(object, level);
            else
                this.learnLevel(object);
            const added = !this.context.has(object);
            this.context.add(object);
            if (object instanceof Node)
                this.watch(object);
            if (updateSelected)
                this.markSelected(object, true);
            if (added)
                this.announce(object, true);
            return this;
        }
        /**
         * @function remove
         * @description Remove an object from the context and, if asked, every object in the context that is inside
         * it (when it is a node). Does nothing if it isn't there.
         * @param {object} object - The object to remove.
         * @param {boolean} [updateSelected=this.updateSelected] - Also set `gradum(...).selected` to `false` on
         * each object removed.
         * @param {boolean} [removeDescendants=this.removeDescendants] - Also remove the objects in the context that
         * are inside it.
         * @returns {this} The manager, for chaining.
         */
        remove(object, updateSelected = this.updateSelected, removeDescendants = this.removeDescendants) {
            if (!this.delete(object, updateSelected))
                return this;
            if (!removeDescendants || !(object instanceof Node))
                return this;
            for (const entry of this.objects) {
                if (this.isInside(entry, object))
                    this.delete(entry, updateSelected);
            }
            return this;
        }
        /**
         * @function clear
         * @description Remove every object from the context.
         * @param {boolean} [updateSelected=this.updateSelected] - Also set `gradum(object).selected` to `false` on each.
         * @returns {this} The manager, for chaining.
         */
        clear(updateSelected = this.updateSelected) {
            for (const object of this.objects)
                this.delete(object, updateSelected);
            return this;
        }
        /**
         * @function apply
         * @description Run a callback on every object in focus, in the order they were added. Iterates over a copy,
         * so the callback may change the context.
         * @param {(object: object, index: number) => void} callback - Called with each object and its index.
         * @returns {this} The manager, for chaining.
         */
        apply(callback) {
            this.objects.forEach((object, index) => callback(object, index));
            return this;
        }
        /**
         * @function getLevel
         * @description How deep an object sits among the things the user can focus on, whether or not it is in the
         * context now. The first of:
         * - the level given to the object itself;
         * - the level of its class: given to it or to the nearest class it extends, or else learned for it, or for the
         *   nearest class it extends, when instances were added (see {@link add}). With {@link nestedLevels}, an
         *   object inside another whose level comes from the same class sits one below that object;
         * - one more than the nearest object above it with a level, climbing through virtual parents and shadow
         *   roots, or `0` when there is none.
         *
         * Given a class instead, the level given to it or the nearest class it extends, or else learned for them.
         * @param {ContextLevelTarget} target - The object, or the class.
         * @returns {number} The level. `undefined` only for a class with none.
         */
        getLevel(target) {
            if (typeof target === "function")
                return this.classLevelOf(this.levelClassOf(target));
            return this.knownLevelOf(target) ?? this.computeLevel(target);
        }
        /**
         * @function setLevel
         * @description Give an object, or every instance of a class and its subclasses, a level. A level given to an
         * object wins over everything else, {@link nestedLevels} included. One given to a class wins over what is
         * learned. Assign `undefined` to take it away again.
         * @param {ContextLevelTarget} target - The object, or the class.
         * @param {number} level - The level, or `undefined` to remove it.
         * @returns {this} The manager, for chaining.
         *
         * @example
         * ```ts
         * context.setLevel(Card, 0).setLevel(Clip, 1);
         * ```
         */
        setLevel(target, level) {
            const levels = typeof target === "function" ? this.classLevels : this.objectLevels;
            if (level === undefined)
                levels.delete(target);
            else
                levels.set(target, level);
            return this;
        }
        /**
         * @function getLevelParent
         * @description The nearest object above another that has a level, given or learned: what the object's level
         * counts from. Wrappers in between are skipped. Climbs through virtual parents and shadow roots.
         * @param {object} object - The object.
         * @returns {object} The object above it, or `undefined` when nothing above it has a level.
         */
        getLevelParent(object) {
            return this.levelledAncestorOf(object);
        }
        /**
         * @function forgetLevels
         * @description Forget every level learned so far, keeping those given with {@link setLevel}.
         * @returns {this} The manager, for chaining.
         */
        forgetLevels() {
            this.learnedLevels.clear();
            this.learnedUnder.clear();
            return this;
        }
        /**
         * @protected
         * @function computeLevel
         * @description The level of an object whose class has none, given or learned: one more than the nearest object
         * above it with a level, or `0`.
         * @param {object} object - The object.
         * @returns {number} Its level.
         */
        computeLevel(object) {
            const above = this.levelledAncestorOf(object);
            return above ? this.knownLevelOf(above) + 1 : 0;
        }
        /**
         * @protected
         * @function learnLevel
         * @description Learn from an object being added, unless a level is given to it or its class:
         * - a class with nothing learned, by itself or by a class it extends, goes one below the nearest object above
         *   it with a level, or at `0`;
         * - a subclass keeps following the class it extends while that is deep enough, and otherwise learns its own
         *   level, one below the object above it;
         * - a class learned no deeper than the object above goes one below it, with every class learned under it. Not
         *   when the object is inside one of the same class: that is a nesting, which {@link nestedLevels} decides;
         * - the classes of the objects in focus inside it, learned no deeper than it, go one below it.
         * @param {object} object - The object being added.
         */
        learnLevel(object) {
            const type = object.constructor;
            if (typeof type !== "function" || this.objectLevels.has(object) || this.givenClassOf(type))
                return;
            const above = this.levelledAncestorOf(object);
            const minimum = above ? this.knownLevelOf(above) + 1 : 0;
            const nested = this.hasAncestorOfClass(object, type);
            const source = this.learnedClassOf(type);
            if (!source)
                this.learn(type, minimum, above);
            else if (nested) ;
            else if (source !== type) {
                //A subclass following the class it extends: kept while it fits.
                if (this.learnedLevels.get(source) < minimum)
                    this.learn(type, minimum, above);
            }
            else if (this.learnedLevels.get(type) < minimum) {
                this.shiftLearned(type, minimum - this.learnedLevels.get(type));
                this.linkUnder(type, above);
            }
            //Found around objects already in focus: those go under it.
            const level = this.classLevelOf(this.levelClassOf(type));
            for (const entry of this.objects) {
                const inner = entry.constructor;
                if (inner === type || typeof inner !== "function" || this.objectLevels.has(entry))
                    continue;
                const innerSource = this.givenClassOf(inner) ? undefined : this.learnedClassOf(inner);
                if (!innerSource || !this.isAbove(object, entry))
                    continue;
                const innerLevel = this.learnedLevels.get(innerSource);
                if (innerLevel > level)
                    continue;
                if (innerSource === inner)
                    this.shiftLearned(inner, level + 1 - innerLevel, type);
                else
                    this.learnedLevels.set(inner, level + 1);
                this.learnedUnder.set(inner, type);
            }
        }
        /**
         * @private
         * @function learn
         * @description Learn a level for a class, under the class of the object above it, if that was learned too.
         */
        learn(type, level, above) {
            this.learnedLevels.set(type, level);
            this.linkUnder(type, above);
        }
        /** @private @description Record a learned class as learned under the class the object above it follows. */
        linkUnder(type, above) {
            const outer = above && !this.givenClassOf(above.constructor) ? this.learnedClassOf(above.constructor) : undefined;
            if (outer && outer !== type)
                this.learnedUnder.set(type, outer);
        }
        /**
         * @private
         * @function shiftLearned
         * @description Move a learned class, and every class learned under it, by the same number of levels.
         */
        shiftLearned(type, by, stop) {
            const moved = new Set([type]);
            //Following each class's chain up, so that a class learned under one already moved moves as well.
            for (const candidate of this.learnedLevels.keys()) {
                const seen = new Set();
                for (let up = this.learnedUnder.get(candidate); up && !seen.has(up) && up !== stop; up = this.learnedUnder.get(up)) {
                    seen.add(up);
                    if (up === type)
                        moved.add(candidate);
                }
            }
            moved.delete(stop);
            moved.forEach(entry => this.learnedLevels.set(entry, this.learnedLevels.get(entry) + by));
        }
        /**
         * @private
         * @function knownLevelOf
         * @description The level given to an object, or else that of its class, nesting included; `undefined` when its
         * class has none.
         */
        knownLevelOf(object) {
            if (this.objectLevels.has(object))
                return this.objectLevels.get(object);
            const type = this.levelClassOf(object.constructor);
            if (!type)
                return undefined;
            const level = this.classLevelOf(type);
            if (!this.nestedLevels)
                return level;
            //Inside an object whose level comes from the same class: one below whatever is above it.
            let sameClass = false;
            for (let node = this.parentOf(object); node && !sameClass; node = this.parentOf(node))
                sameClass = !this.objectLevels.has(node) && this.levelClassOf(node.constructor) === type;
            if (!sameClass)
                return level;
            return Math.max(level, this.knownLevelOf(this.levelledAncestorOf(object)) + 1);
        }
        /**
         * @private
         * @function levelClassOf
         * @description The class a level comes from: the class or nearest class extended with a given level, or else
         * with a learned one.
         */
        levelClassOf(type) {
            if (typeof type !== "function")
                return undefined;
            return this.givenClassOf(type) ?? this.learnedClassOf(type);
        }
        /** @private @description The level a class has, given or learned. */
        classLevelOf(type) {
            return type ? this.classLevels.get(type) ?? this.learnedLevels.get(type) : undefined;
        }
        /** @private @description The class, or nearest class it extends, given a level. */
        givenClassOf(type) {
            for (let entry = type; typeof entry === "function"; entry = Object.getPrototypeOf(entry))
                if (this.classLevels.has(entry))
                    return entry;
            return undefined;
        }
        /** @private @description The class, or nearest class it extends, with a learned level. */
        learnedClassOf(type) {
            for (let entry = type; typeof entry === "function"; entry = Object.getPrototypeOf(entry))
                if (this.learnedLevels.has(entry))
                    return entry;
            return undefined;
        }
        /**
         * @private
         * @function levelledAncestorOf
         * @description The nearest object above another that has a level, given or learned.
         */
        levelledAncestorOf(object) {
            for (let node = this.parentOf(object); node; node = this.parentOf(node))
                if (this.knownLevelOf(node) !== undefined)
                    return node;
            return undefined;
        }
        /** @private @description Whether an object is inside one of exactly the given class. */
        hasAncestorOfClass(object, type) {
            for (let node = this.parentOf(object); node; node = this.parentOf(node))
                if (node.constructor === type)
                    return true;
            return false;
        }
        /**
         * @private
         * @function isAbove
         * @description Whether an object is strictly above another, through virtual parents and shadow roots.
         */
        isAbove(ancestor, object) {
            for (let node = this.parentOf(object); node; node = this.parentOf(node))
                if (node === ancestor)
                    return true;
            return false;
        }
        /**
         * @private
         * @function parentOf
         * @description One step up, from a node, a virtual object or a shadow root to its host.
         */
        parentOf(object) {
            if (object instanceof ShadowRoot)
                return object.host;
            return parentOf(object);
        }
        /**
         * @private
         * @function optionsOf
         * @description The options of `add` and `set`, with the defaults filled in.
         */
        optionsOf(options) {
            if (typeof options === "boolean")
                return { updateSelected: options };
            return { ...options, updateSelected: options?.updateSelected ?? this.updateSelected };
        }
        closest(type) {
            for (const object of this.objects) {
                const match = gradum(object).closest(type);
                if (match)
                    return match;
            }
            return null;
        }
        /**
         * @function closestPiece
         * @description Find the nearest piece of the given class, starting from each object in focus in turn, and return
         * the first match. Same matching as `gradum(object).closestPiece()`.
         * @param {new (...args: any[]) => Type} type - The piece class to match.
         * @returns {Type | null} The first match, or `null` if no object in focus has one.
         */
        closestPiece(type) {
            for (const object of this.objects) {
                const match = gradum(object).closestPiece(type);
                if (match)
                    return match;
            }
            return null;
        }
        closestAll(type) {
            const matches = new Set();
            for (const object of this.objects) {
                const match = gradum(object).closest(type);
                if (match)
                    matches.add(match);
            }
            return Array.from(matches);
        }
        /**
         * @protected
         * @function delete
         * @description Remove one object from the set, without touching the objects inside it.
         * @param {object} object - The object to remove.
         * @param {boolean} updateSelected - Also set `gradum(object).selected` to `false`.
         * @returns {boolean} Whether it was in the context.
         */
        delete(object, updateSelected) {
            if (!this.context.delete(object))
                return false;
            if (object instanceof Node) {
                this.connected.delete(object);
                if (!this.objects.some(entry => entry instanceof Node))
                    this.detachObserver.disconnect();
            }
            if (updateSelected)
                this.markSelected(object, false);
            this.announce(object, false);
            return true;
        }
        /**
         * @private
         * @function announce
         * @description Tell the effects reading the context and the subscribers of {@link onChange} that an object
         * entered or left it.
         * @param {object} object - The object.
         * @param {boolean} inContext - Whether it is now in the context.
         */
        announce(object, inContext) {
            markDirty(this, "context");
            this.onChange.fire(object, inContext);
        }
        /**
         * @private
         * @function watch
         * @description Start noticing when a node leaves the document, including through a shadow root it is in.
         * @param {Node} node - The node.
         */
        watch(node) {
            this.detachObserver.observe(document, { childList: true, subtree: true });
            if (!node.isConnected)
                return;
            this.connected.add(node);
            for (let root = node.getRootNode(); root instanceof ShadowRoot; root = root.host.getRootNode())
                this.detachObserver.observe(root, { childList: true, subtree: true });
        }
        /**
         * @private
         * @function refreshConnected
         * @description Remove the nodes that have left the document. Runs once the changes are over, so a node that
         * was only moved is already back.
         */
        refreshConnected() {
            for (const object of this.objects) {
                if (!(object instanceof Node))
                    continue;
                if (object.isConnected)
                    this.watch(object);
                else if (this.removeOnDetach && this.connected.has(object))
                    this.remove(object);
            }
        }
        /**
         * @protected
         * @function markSelected
         * @description Set `gradum(...).selected` on an object, and, for a model, on every element attached to it.
         * When deselecting, an element that is still in the context, directly or through its model, stays selected.
         * @param {object} object - The object added or removed.
         * @param {boolean} value - Whether it is now selected.
         */
        markSelected(object, value) {
            gradum(object).selected = value || this.isSelectedThroughContext(object);
            if (!(object instanceof GradumModel))
                return;
            for (const element of object.attachedElements) {
                gradum(element).selected = value || this.isSelectedThroughContext(element);
            }
        }
        /**
         * @protected
         * @function isSelectedThroughContext
         * @description Whether an object is in the context, directly or through the model it is attached to.
         * @param {object} object - The object.
         * @returns {boolean} `true` if it should stay selected.
         */
        isSelectedThroughContext(object) {
            if (this.context.has(object))
                return true;
            const model = gradum(object).model;
            return !!model && this.context.has(model);
        }
        /**
         * @protected
         * @function isInside
         * @description Whether an object is a node strictly inside another, crossing shadow roots on the way up.
         * @param {object} object - The possible descendant.
         * @param {Node} ancestor - The possible ancestor.
         * @returns {boolean} `true` if `ancestor` contains `object` and is not `object` itself.
         */
        isInside(object, ancestor) {
            if (!(object instanceof Node) || object === ancestor)
                return false;
            let node = object;
            while (node) {
                node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
                if (node === ancestor)
                    return true;
            }
            return false;
        }
    };
})();

//TODO Create merged events maybe --> fire event x when "mousedown" | "touchstart" | "mousemove" etc.
/**
 * @class GradumEventManager
 * @group Event Handling
 * @category GradumEventManager
 *
 * @extends GradumBaseElement
 * @template {string} ToolType - The union of tool names this manager recognizes.
 * @description Listens to native mouse, trackpad, touch, and keyboard input and turns it into Gradum's
 * richer events — {@link GradumEvent}, {@link GradumDragEvent}, {@link GradumKeyEvent}, and
 * {@link GradumWheelEvent} — so a click, a long press, and a drag arrive as distinct, named events
 * rather than something each component has to derive itself. It also owns the current tool per
 * {@link ClickMode}, and can map screen coordinates into document space for every event it fires. Every input
 * event comes with an interact event, for listeners that care about any input at all.
 *
 * Most applications need only one, reached through {@link GradumEventManager.instance}.
 */
let GradumEventManager = (() => {
    let _classSuper = GradumBaseElement;
    let _instanceExtraInitializers = [];
    let _keyOperator_decorators;
    let _keyOperator_initializers = [];
    let _keyOperator_extraInitializers = [];
    let _wheelOperator_decorators;
    let _wheelOperator_initializers = [];
    let _wheelOperator_extraInitializers = [];
    let _pointerOperator_decorators;
    let _pointerOperator_initializers = [];
    let _pointerOperator_extraInitializers = [];
    let _dispatchOperator_decorators;
    let _dispatchOperator_initializers = [];
    let _dispatchOperator_extraInitializers = [];
    let _inputDevice_decorators;
    let _inputDevice_initializers = [];
    let _inputDevice_extraInitializers = [];
    let _onInputDeviceChange_decorators;
    let _onInputDeviceChange_initializers = [];
    let _onInputDeviceChange_extraInitializers = [];
    let _currentClick_decorators;
    let _currentClick_initializers = [];
    let _currentClick_extraInitializers = [];
    let _currentKeys_decorators;
    let _currentKeys_initializers = [];
    let _currentKeys_extraInitializers = [];
    let _onToolChange_decorators;
    let _onToolChange_initializers = [];
    let _onToolChange_extraInitializers = [];
    let _authorizeEventScaling_decorators;
    let _authorizeEventScaling_initializers = [];
    let _authorizeEventScaling_extraInitializers = [];
    let _scaleEventPosition_decorators;
    let _scaleEventPosition_initializers = [];
    let _scaleEventPosition_extraInitializers = [];
    let _moveThreshold_decorators;
    let _moveThreshold_initializers = [];
    let _moveThreshold_extraInitializers = [];
    let _longPressDuration_decorators;
    let _longPressDuration_initializers = [];
    let _longPressDuration_extraInitializers = [];
    let _set_keyEventsEnabled_decorators;
    let _set_wheelEventsEnabled_decorators;
    let _set_moveEventsEnabled_decorators;
    let _set_mouseEventsEnabled_decorators;
    let _set_touchEventsEnabled_decorators;
    let _set_clickEventsEnabled_decorators;
    let _set_dragEventsEnabled_decorators;
    return class GradumEventManager extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _keyOperator_decorators = [operator()];
            _wheelOperator_decorators = [operator()];
            _pointerOperator_decorators = [operator()];
            _dispatchOperator_decorators = [operator()];
            _inputDevice_decorators = [expose("model", false)];
            _onInputDeviceChange_decorators = [expose("model", false)];
            _currentClick_decorators = [expose("model", false)];
            _currentKeys_decorators = [expose("model", false)];
            _onToolChange_decorators = [expose("model", false)];
            _authorizeEventScaling_decorators = [expose("model")];
            _scaleEventPosition_decorators = [expose("model")];
            _moveThreshold_decorators = [expose("model")];
            _longPressDuration_decorators = [expose("model")];
            _set_keyEventsEnabled_decorators = [auto()];
            _set_wheelEventsEnabled_decorators = [auto()];
            _set_moveEventsEnabled_decorators = [auto()];
            _set_mouseEventsEnabled_decorators = [auto()];
            _set_touchEventsEnabled_decorators = [auto()];
            _set_clickEventsEnabled_decorators = [auto()];
            _set_dragEventsEnabled_decorators = [auto()];
            __esDecorate(this, null, _set_keyEventsEnabled_decorators, { kind: "setter", name: "keyEventsEnabled", static: false, private: false, access: { has: obj => "keyEventsEnabled" in obj, set: (obj, value) => { obj.keyEventsEnabled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_wheelEventsEnabled_decorators, { kind: "setter", name: "wheelEventsEnabled", static: false, private: false, access: { has: obj => "wheelEventsEnabled" in obj, set: (obj, value) => { obj.wheelEventsEnabled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_moveEventsEnabled_decorators, { kind: "setter", name: "moveEventsEnabled", static: false, private: false, access: { has: obj => "moveEventsEnabled" in obj, set: (obj, value) => { obj.moveEventsEnabled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_mouseEventsEnabled_decorators, { kind: "setter", name: "mouseEventsEnabled", static: false, private: false, access: { has: obj => "mouseEventsEnabled" in obj, set: (obj, value) => { obj.mouseEventsEnabled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_touchEventsEnabled_decorators, { kind: "setter", name: "touchEventsEnabled", static: false, private: false, access: { has: obj => "touchEventsEnabled" in obj, set: (obj, value) => { obj.touchEventsEnabled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_clickEventsEnabled_decorators, { kind: "setter", name: "clickEventsEnabled", static: false, private: false, access: { has: obj => "clickEventsEnabled" in obj, set: (obj, value) => { obj.clickEventsEnabled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _set_dragEventsEnabled_decorators, { kind: "setter", name: "dragEventsEnabled", static: false, private: false, access: { has: obj => "dragEventsEnabled" in obj, set: (obj, value) => { obj.dragEventsEnabled = value; } }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, null, _keyOperator_decorators, { kind: "field", name: "keyOperator", static: false, private: false, access: { has: obj => "keyOperator" in obj, get: obj => obj.keyOperator, set: (obj, value) => { obj.keyOperator = value; } }, metadata: _metadata }, _keyOperator_initializers, _keyOperator_extraInitializers);
            __esDecorate(null, null, _wheelOperator_decorators, { kind: "field", name: "wheelOperator", static: false, private: false, access: { has: obj => "wheelOperator" in obj, get: obj => obj.wheelOperator, set: (obj, value) => { obj.wheelOperator = value; } }, metadata: _metadata }, _wheelOperator_initializers, _wheelOperator_extraInitializers);
            __esDecorate(null, null, _pointerOperator_decorators, { kind: "field", name: "pointerOperator", static: false, private: false, access: { has: obj => "pointerOperator" in obj, get: obj => obj.pointerOperator, set: (obj, value) => { obj.pointerOperator = value; } }, metadata: _metadata }, _pointerOperator_initializers, _pointerOperator_extraInitializers);
            __esDecorate(null, null, _dispatchOperator_decorators, { kind: "field", name: "dispatchOperator", static: false, private: false, access: { has: obj => "dispatchOperator" in obj, get: obj => obj.dispatchOperator, set: (obj, value) => { obj.dispatchOperator = value; } }, metadata: _metadata }, _dispatchOperator_initializers, _dispatchOperator_extraInitializers);
            __esDecorate(null, null, _inputDevice_decorators, { kind: "field", name: "inputDevice", static: false, private: false, access: { has: obj => "inputDevice" in obj, get: obj => obj.inputDevice, set: (obj, value) => { obj.inputDevice = value; } }, metadata: _metadata }, _inputDevice_initializers, _inputDevice_extraInitializers);
            __esDecorate(null, null, _onInputDeviceChange_decorators, { kind: "field", name: "onInputDeviceChange", static: false, private: false, access: { has: obj => "onInputDeviceChange" in obj, get: obj => obj.onInputDeviceChange, set: (obj, value) => { obj.onInputDeviceChange = value; } }, metadata: _metadata }, _onInputDeviceChange_initializers, _onInputDeviceChange_extraInitializers);
            __esDecorate(null, null, _currentClick_decorators, { kind: "field", name: "currentClick", static: false, private: false, access: { has: obj => "currentClick" in obj, get: obj => obj.currentClick, set: (obj, value) => { obj.currentClick = value; } }, metadata: _metadata }, _currentClick_initializers, _currentClick_extraInitializers);
            __esDecorate(null, null, _currentKeys_decorators, { kind: "field", name: "currentKeys", static: false, private: false, access: { has: obj => "currentKeys" in obj, get: obj => obj.currentKeys, set: (obj, value) => { obj.currentKeys = value; } }, metadata: _metadata }, _currentKeys_initializers, _currentKeys_extraInitializers);
            __esDecorate(null, null, _onToolChange_decorators, { kind: "field", name: "onToolChange", static: false, private: false, access: { has: obj => "onToolChange" in obj, get: obj => obj.onToolChange, set: (obj, value) => { obj.onToolChange = value; } }, metadata: _metadata }, _onToolChange_initializers, _onToolChange_extraInitializers);
            __esDecorate(null, null, _authorizeEventScaling_decorators, { kind: "field", name: "authorizeEventScaling", static: false, private: false, access: { has: obj => "authorizeEventScaling" in obj, get: obj => obj.authorizeEventScaling, set: (obj, value) => { obj.authorizeEventScaling = value; } }, metadata: _metadata }, _authorizeEventScaling_initializers, _authorizeEventScaling_extraInitializers);
            __esDecorate(null, null, _scaleEventPosition_decorators, { kind: "field", name: "scaleEventPosition", static: false, private: false, access: { has: obj => "scaleEventPosition" in obj, get: obj => obj.scaleEventPosition, set: (obj, value) => { obj.scaleEventPosition = value; } }, metadata: _metadata }, _scaleEventPosition_initializers, _scaleEventPosition_extraInitializers);
            __esDecorate(null, null, _moveThreshold_decorators, { kind: "field", name: "moveThreshold", static: false, private: false, access: { has: obj => "moveThreshold" in obj, get: obj => obj.moveThreshold, set: (obj, value) => { obj.moveThreshold = value; } }, metadata: _metadata }, _moveThreshold_initializers, _moveThreshold_extraInitializers);
            __esDecorate(null, null, _longPressDuration_decorators, { kind: "field", name: "longPressDuration", static: false, private: false, access: { has: obj => "longPressDuration" in obj, get: obj => obj.longPressDuration, set: (obj, value) => { obj.longPressDuration = value; } }, metadata: _metadata }, _longPressDuration_initializers, _longPressDuration_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        /**
         * @protected
         * @static
         * @description Every manager that has been created, in creation order.
         */
        static managers = [];
        /**
         * @static
         * @readonly
         * @description The default manager. Creating one on first access, so reading this is always safe.
         */
        static get instance() {
            if (GradumEventManager.managers.length == 0)
                this.managers.push(GradumEventManager.create());
            return GradumEventManager.managers[0];
        }
        /**
         * @static
         * @description Every manager currently registered. Reading gives a copy, so mutating the result does
         * not affect the registry; assign a new array to replace it.
         */
        static get allManagers() {
            return [...this.managers];
        }
        static set allManagers(managers) {
            this.managers = managers;
        }
        /**
         * @readonly
         * @description This manager's model, holding its live input state.
         */
        get model() {
            return gradum(this).model;
        }
        /**
         * @static
         * @description The MVC pieces and event-type switches a new manager starts with. Every event family is
         * enabled by default; pass the matching {@link EnabledGradumEventTypes} flag to `create` to turn one off.
         */
        static defaultProperties = {
            model: GradumEventManagerModel,
            operators: [
                GradumEventManagerKeyOperator,
                GradumEventManagerWheelOperator,
                GradumEventManagerPointerOperator,
                GradumEventManagerDispatchOperator
            ],
            handlers: GradumEventManagerUtilsHandler,
            keyEventsEnabled: true,
            wheelEventsEnabled: true,
            mouseEventsEnabled: true,
            touchEventsEnabled: true,
            clickEventsEnabled: true,
            dragEventsEnabled: true,
            moveEventsEnabled: true,
        };
        keyOperator = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _keyOperator_initializers, void 0));
        wheelOperator = (__runInitializers(this, _keyOperator_extraInitializers), __runInitializers(this, _wheelOperator_initializers, void 0));
        pointerOperator = (__runInitializers(this, _wheelOperator_extraInitializers), __runInitializers(this, _pointerOperator_initializers, void 0));
        dispatchOperator = (__runInitializers(this, _pointerOperator_extraInitializers), __runInitializers(this, _dispatchOperator_initializers, void 0));
        /**
         * @description The currently identified input device. It is not 100% accurate, especially when differentiating
         * between mouse and trackpad.
         */
        inputDevice = (__runInitializers(this, _dispatchOperator_extraInitializers), __runInitializers(this, _inputDevice_initializers, void 0));
        /**
         * @readonly
         * @description Fired whenever the identified input device changes.
         */
        onInputDeviceChange = (__runInitializers(this, _inputDevice_extraInitializers), __runInitializers(this, _onInputDeviceChange_initializers, void 0));
        /**
         * @readonly
         * @description The pointer button or input mode currently in use.
         */
        currentClick = (__runInitializers(this, _onInputDeviceChange_extraInitializers), __runInitializers(this, _currentClick_initializers, void 0));
        /**
         * @readonly
         * @description The keyboard keys currently held down.
         */
        currentKeys = (__runInitializers(this, _currentClick_extraInitializers), __runInitializers(this, _currentKeys_initializers, void 0));
        /**
         * @readonly
         * @description Fired when the tool held by a click mode changes, with the previous tool, the new
         * tool, and the mode.
         */
        onToolChange = (__runInitializers(this, _currentKeys_extraInitializers), __runInitializers(this, _onToolChange_initializers, void 0));
        /**
         * @description Whether events fired by this manager compute scaled positions. Assign a callback to
         * decide per event.
         */
        authorizeEventScaling = (__runInitializers(this, _onToolChange_extraInitializers), __runInitializers(this, _authorizeEventScaling_initializers, void 0));
        /**
         * @description Converts a screen position into document space for every event this manager fires.
         * Set it so events stay correct under a panned or zoomed canvas.
         */
        scaleEventPosition = (__runInitializers(this, _authorizeEventScaling_extraInitializers), __runInitializers(this, _scaleEventPosition_initializers, void 0));
        /**
         * @description How far, in pixels, a pointer must travel before the interaction counts as a drag
         * rather than a click. Defaults to `10`.
         */
        moveThreshold = (__runInitializers(this, _scaleEventPosition_extraInitializers), __runInitializers(this, _moveThreshold_initializers, void 0));
        /**
         * @description How long, in milliseconds, a pointer must be held still before a long press fires.
         * Defaults to `500`.
         */
        longPressDuration = (__runInitializers(this, _moveThreshold_extraInitializers), __runInitializers(this, _longPressDuration_initializers, void 0));
        _contextManager = __runInitializers(this, _longPressDuration_extraInitializers);
        /**
         * @description The context manager holding the objects in focus for this event manager. Each event manager
         * creates its own. Assign another one to replace it, or to share one between event managers.
         */
        get contextManager() {
            return this._contextManager ??= new GradumContextManager();
        }
        set contextManager(value) {
            this._contextManager = value;
        }
        /**
         * @constructor
         * @description Create an event manager and register it in {@link GradumEventManager.allManagers}.
         * The first one created becomes {@link GradumEventManager.instance}.
         */
        constructor() {
            super();
            GradumEventManager.managers.push(this);
        }
        /**
         * @function initialize
         * @description Start listening to pointer input on the document and clear any lock. Called
         * automatically by the element lifecycle.
         */
        initialize() {
            super.initialize();
            //Creates the context manager, unless one was given.
            this.contextManager;
            this.unlock();
            document.addEventListener("pointerdown", this.pointerOperator.pointerDown, { passive: false });
            document.addEventListener("pointermove", this.pointerOperator.pointerMove, { passive: false });
            document.addEventListener("pointerup", this.pointerOperator.pointerUp, { passive: false });
            document.addEventListener("pointercancel", this.pointerOperator.pointerCancel, { passive: false });
            //TODO
            this.dispatchOperator.setupCustomDispatcher("pointerdown");
        }
        /**
         * @description Whether keyboard input is listened to and turned into {@link GradumKeyEvent}s. Setting it
         * to `false` reverts key handling to the native event names.
         */
        set keyEventsEnabled(value) {
            if (value) {
                document.addEventListener("keydown", this.keyOperator.keyDown);
                document.addEventListener("keyup", this.keyOperator.keyUp);
            }
            else {
                document.removeEventListener("keydown", this.keyOperator.keyDown);
                document.removeEventListener("keyup", this.keyOperator.keyUp);
            }
            this.applyAndHookEvents(GradumKeyEventName, DefaultKeyEventName, value);
        }
        /**
         * @description Whether wheel input is listened to and turned into {@link GradumWheelEvent}s. Setting it to
         * `false` reverts wheel handling to the native event names.
         */
        set wheelEventsEnabled(value) {
            if (value)
                document.body.addEventListener("wheel", this.wheelOperator.wheel, { passive: false });
            else
                document.body.removeEventListener("wheel", this.wheelOperator.wheel);
            this.applyAndHookEvents(GradumWheelEventName, DefaultWheelEventName, value);
        }
        /**
         * @description Whether pointer movement produces Gradum move events. Setting it to `false` reverts move
         * handling to the native event names.
         */
        set moveEventsEnabled(value) {
            this.applyAndHookEvents(GradumMoveEventName, DefaultMoveEventName, value);
        }
        /**
         * @description Whether mouse input is processed. Setting it to `false` reverts mouse handling to the native
         * event names.
         */
        set mouseEventsEnabled(value) {
            //TODO
            // if (value) {
            //     doc.on("pointerdown", this.pointerOperator.pointerDown, {passive: false, propagate: true});
            //     doc.on("pointermove", this.pointerOperator.pointerMove, {passive: false, propagate: true});
            //     doc.on("pointerup", this.pointerOperator.pointerUp, {passive: false, propagate: true});
            //     doc.on("pointercancel", this.pointerOperator.pointerCancel, {passive: false, propagate: true});
            // } else {
            //     doc.removeListener("mousedown", this.pointerOperator.pointerDown);
            //     doc.removeListener("mousemove", this.pointerOperator.pointerMove);
            //     doc.removeListener("mouseup", this.pointerOperator.pointerUp);
            //     doc.removeListener("mouseleave", this.pointerOperator.pointerLeave);
            // }
        }
        /**
         * @description Whether touch input is processed. Setting it to `false` reverts touch handling to the native
         * event names.
         */
        set touchEventsEnabled(value) {
            // if (value) {
            //     doc.on("touchstart", this.pointerOperator.pointerDown, {passive: false, propagate: true});
            //     doc.on("touchmove", this.pointerOperator.pointerMove, {passive: false, propagate: true});
            //     doc.on("touchend", this.pointerOperator.pointerUp, {passive: false, propagate: true});
            //     doc.on("touchcancel", this.pointerOperator.pointerUp, {passive: false, propagate: true});
            // } else {
            //     doc.removeListener("touchstart", this.pointerOperator.pointerDown);
            //     doc.removeListener("touchmove", this.pointerOperator.pointerMove);
            //     doc.removeListener("touchend", this.pointerOperator.pointerUp);
            //     doc.removeListener("touchcancel", this.pointerOperator.pointerUp);
            // }
        }
        /**
         * @description Whether click, click start/end, and long-press events fire. Setting it to `false` reverts
         * click handling to the native event names.
         */
        set clickEventsEnabled(value) {
            this.applyAndHookEvents(GradumClickEventName, DefaultClickEventName, value);
        }
        /**
         * @description Whether drag and drag start/end events fire. Setting it to `false` reverts drag handling to
         * the native event names.
         */
        set dragEventsEnabled(value) {
            this.applyAndHookEvents(GradumDragEventName, DefaultDragEventName, value);
        }
        /*
         *
         *
         * State and lock management
         *
         *
         *
         */
        /**
         * @function lock
         * @description Temporarily override the manager's state on behalf of one node, for the duration of
         * an interaction. Use it to impose settings mid-gesture — suppressing native touch scrolling while a
         * drag is in flight, say — then call {@link GradumEventManager.unlock} to hand them back. Any
         * existing lock is released first, so locks do not nest.
         * @param {Node} origin - The node establishing the lock.
         * @param {GradumEventManagerStateProperties} value - The state to impose while the lock is held.
         */
        lock(origin, value) {
            this.unlock();
            this.model.lockState.lockOrigin = origin;
            for (const key in value)
                this.model.lockState[key] = value[key];
        }
        /**
         * @function unlock
         * @description Release the current lock, so the manager's own state applies again.
         */
        unlock() {
            this.model.lockState = { lockOrigin: document.body };
        }
        /**
         * @description Whether the manager is processing input. Reading combines the manager's own setting
         * with any active lock, so a lock can disable it without overwriting the underlying value; assigning
         * changes only the manager's own setting.
         */
        get enabled() {
            return this.model.state.enabled && (this.model.lockState.enabled ?? true);
        }
        set enabled(value) {
            this.model.state.enabled = value;
        }
        /**
         * @description Whether wheel input has its native default suppressed, blocking browser page zoom and
         * scroll. Combines the manager's setting with any active lock, as {@link GradumEventManager.enabled} does.
         */
        get preventDefaultWheel() {
            return this.model.state.preventDefaultWheel && (this.model.lockState.preventDefaultWheel ?? true);
        }
        set preventDefaultWheel(value) {
            this.model.state.preventDefaultWheel = value;
        }
        /**
         * @description Whether mouse input has its native default suppressed. Combines the manager's setting
         * with any active lock, as {@link GradumEventManager.enabled} does.
         */
        get preventDefaultMouse() {
            return this.model.state.preventDefaultMouse && (this.model.lockState.preventDefaultMouse ?? true);
        }
        set preventDefaultMouse(value) {
            this.model.state.preventDefaultMouse = value;
        }
        /**
         * @description Whether touch input has its native default suppressed, blocking native scrolling and
         * pinch-zoom. Combines the manager's setting with any active lock, as
         * {@link GradumEventManager.enabled} does.
         */
        get preventDefaultTouch() {
            return this.model.state.preventDefaultTouch && (this.model.lockState.preventDefaultTouch ?? true);
        }
        set preventDefaultTouch(value) {
            this.model.state.preventDefaultTouch = value;
        }
        /**
         * @description All three prevent-default settings at once. *Note: the getter and setter are not
         * symmetric — reading gives `true` when **any** of wheel, mouse, or touch is suppressed, while
         * assigning sets **all three** to the given value.*
         */
        get preventDefaults() {
            return this.preventDefaultMouse || this.preventDefaultTouch || this.preventDefaultWheel;
        }
        set preventDefaults(value) {
            this.model.state.preventDefaultWheel = value;
            this.model.state.preventDefaultMouse = value;
            this.model.state.preventDefaultTouch = value;
        }
        /*
         *
         *
         * Tool management
         *
         *
         *
         */
        /**
         * @readonly
         * @description Every registered tool instance, across all tool names, flattened into one array.
         */
        get toolsArray() {
            const array = [];
            for (const tools of this.model.tools.values())
                array.push(...tools.toArray());
            return array;
        }
        /**
         * @function getCurrentTool
         * @description Get the tool instance currently held by a click mode.
         * @param {ClickMode} [mode=this.model.currentClick] - The click mode to read. Defaults to the mode
         * currently in use.
         * @returns {Node} The tool held by that mode, or `undefined` if it holds none.
         */
        getCurrentTool(mode = this.model.currentClick) {
            return this.model.currentTools.get(mode);
        }
        /**
         * @function getCurrentTools
         * @description Get every instance sharing the name of the tool currently held by a click mode. Use
         * it when several elements — toolbar buttons in different places, say — represent the same tool.
         * @param {ClickMode} [mode=this.model.currentClick] - The click mode to read. Defaults to the mode
         * currently in use.
         * @returns {Node[]} All instances of that tool, or an empty array if the mode holds none.
         */
        getCurrentTools(mode = this.model.currentClick) {
            return this.getToolsByName(this.getCurrentToolName(mode));
        }
        /**
         * @function getCurrentToolName
         * @description Get the name of the tool currently held by a click mode.
         * @param {ClickMode} [mode=this.model.currentClick] - The click mode to read. Defaults to the mode
         * currently in use.
         * @returns {ToolType} The tool's name, or `undefined` if the mode holds none.
         */
        getCurrentToolName(mode = this.model.currentClick) {
            return this.getToolName(this.getCurrentTool(mode));
        }
        /**
         * @function getToolName
         * @description Get the name a tool instance is registered under.
         * @param {Node} tool - The tool instance to look up.
         * @returns {ToolType} The registered name, or `undefined` if the node is not a registered tool.
         */
        getToolName(tool) {
            for (const [toolName, weakSet] of this.model.tools.entries()) {
                if (weakSet.has(tool))
                    return toolName;
            }
        }
        /**
         * @function getSimilarTools
         * @description Get every instance registered under the same name as the given tool, including the
         * tool itself.
         * @param {Node} tool - The tool instance to match against.
         * @returns {Node[]} All instances sharing its name, or an empty array if it is not registered.
         */
        getSimilarTools(tool) {
            for (const [toolName, weakSet] of this.model.tools.entries()) {
                if (weakSet.has(tool))
                    return weakSet.toArray();
            }
            return [];
        }
        /**
         * @function getToolsByName
         * @description Get every tool instance registered under a name.
         * @param {ToolType} name - The tool name to look up.
         * @returns {Node[]} All instances registered under that name, or an empty array if there are none.
         */
        getToolsByName(name) {
            return this.model.tools.get(name)?.toArray() || [];
        }
        /**
         * @function getToolByName
         * @description Get a single tool instance registered under a name. Pass a predicate to choose among
         * several instances.
         * @param {ToolType} name - The tool name to look up.
         * @param {(tool: Node) => boolean} [predicate] - Chooses which instance to return. Without it, the
         * first registered instance is returned.
         * @returns {Node} The matching instance, or `undefined` if there is none.
         */
        getToolByName(name, predicate) {
            const tools = this.getToolsByName(name);
            return predicate ? tools?.find(predicate) : tools?.[0];
        }
        /**
         * @function getToolsByKey
         * @description Get every tool instance bound to a keyboard key.
         * @param {string} key - The key the tool is mapped to.
         * @returns {Node[]} All instances bound to that key, or an empty array if the key maps to nothing.
         */
        getToolsByKey(key) {
            const toolName = this.model.mappedKeysToTool.get(key);
            if (!toolName)
                return [];
            return this.getToolsByName(toolName);
        }
        /**
         * @function getToolByKey
         * @description Get a single tool instance bound to a keyboard key. Pass a predicate to choose among
         * several instances.
         * @param {string} key - The key the tool is mapped to.
         * @param {(tool: Element) => boolean} [predicate] - Chooses which instance to return. Without it, the
         * first one is returned.
         * @returns {Node} The matching instance, or `undefined` if there is none.
         */
        getToolByKey(key, predicate) {
            const tools = this.getToolsByKey(key);
            return predicate ? tools?.find(predicate) : tools?.[0];
        }
        /**
         * @function addTool
         * @description Register a tool instance under a name, so the manager can make it current and find it
         * again. Several instances may share one name.
         * @param {ToolType} toolName - The name to register the instance under.
         * @param {Node} tool - The tool instance.
         * @param {string} [key] - A keyboard key that selects this tool when pressed.
         */
        addTool(toolName, tool, key) {
            if (!this.model.tools.has(toolName))
                this.model.tools.set(toolName, new GradumWeakSet());
            const tools = this.model.tools.get(toolName);
            if (!tools.has(tool))
                tools.add(tool);
            if (key)
                this.model.mappedKeysToTool.set(key, toolName);
        }
        /**
         * @function removeTool
         * @description Undo {@link GradumEventManager.addTool}: the instance is no longer found under that name, and
         * stops being the current tool if it was. The name's keyboard key is freed once no instance is left.
         * @param {ToolType} toolName - The name the instance was registered under.
         * @param {Node} tool - The tool instance.
         */
        removeTool(toolName, tool) {
            const tools = this.model.tools.get(toolName);
            if (!tools?.has(tool))
                return;
            if (this.getToolName(tool) === toolName)
                for (const [mode, current] of [...this.model.currentTools]) {
                    if (current === tool)
                        this.setTool(undefined, mode, { setAsNoAction: false });
                }
            tools.delete(tool);
            if (tools.size > 0)
                return;
            this.model.tools.delete(toolName);
            for (const [key, name] of [...this.model.mappedKeysToTool]) {
                if (name === toolName)
                    this.model.mappedKeysToTool.delete(key);
            }
        }
        /**
         * @function setTool
         * @description Make a tool the current one for a click mode, so interactions in that mode are
         * attributed to it. The previously held tool is deselected and deactivated first, and
         * {@link GradumEventManager.onToolChange} fires once the swap is done. Passing a tool that is not
         * registered with this manager does nothing.
         * @param {Node} tool - The tool instance to make current. Pass `undefined` to clear the mode.
         * @param {ClickMode} type - The click mode to bind the tool to.
         * @param {SetToolOptions} [options={}] - Whether to select and activate the tool, and whether it also
         * becomes the tool for `ClickMode.none`.
         */
        setTool(tool, type, options = {}) {
            if (!isUndefined(tool) && !$(tool).isTool(this))
                return;
            gradum(options).applyDefaults({ select: true, activate: true, setAsNoAction: type == exports.ClickMode.left });
            //Get previous tool
            const previousTool = this.model.currentTools.get(type);
            if (previousTool) {
                //Return if it's the same
                if (previousTool === tool)
                    return;
                //Deselect and deactivate previous tool
                this.getSimilarTools(previousTool).forEach(element => {
                    if (options.select)
                        gradum(element).selected = false;
                    if (options.activate)
                        this.model.utils.activateTool(element, this.getToolName(previousTool), false, this);
                });
            }
            //Select new tool (and maybe set it as the tool for no click mode)
            this.model.currentTools.set(type, tool);
            if (options.setAsNoAction)
                this.model.currentTools.set(exports.ClickMode.none, tool);
            //Select and activate the tool
            this.getSimilarTools(tool).forEach(element => {
                if (options.activate)
                    this.model.utils.activateTool(element, this.getToolName(tool), true, this);
                if (options.select)
                    gradum(element).selected = true;
            });
            //Fire tool changed
            this.onToolChange.fire(previousTool, tool, type);
        }
        /**
         * @function setToolByKey
         * @description Make the tool bound to a keyboard key current for `ClickMode.key`. The tool is
         * activated but not visually selected.
         * @param {string} key - The key whose tool should become current.
         * @returns {boolean} Whether a tool was bound to that key and therefore set.
         */
        setToolByKey(key) {
            const toolName = this.model.mappedKeysToTool.get(key);
            if (!toolName)
                return false;
            this.setTool(this.getToolByName(toolName), exports.ClickMode.key, { select: false });
            return true;
        }
        /*
         *
         *
         * Utils
         *
         *
         */
        /**
         * @function setupCustomDispatcher
         * @description Start dispatching an additional event type through the Gradum two-pass dispatch, so
         * tool behaviors and interactor listeners receive it like any built-in Gradum event. Registering the
         * same type twice is a no-op.
         * @param {string} type - The event type to dispatch.
         */
        setupCustomDispatcher(type) {
            return this.dispatchOperator.setupCustomDispatcher(type);
        }
        /**
         * @protected
         * @function applyAndHookEvents
         * @description Switch a family of events between its Gradum names and its native names, and hook or
         * unhook the dispatcher for each. Backs the `*EventsEnabled` setters.
         * @param {Record<string, string>} gradumEventNames - The Gradum names for this family.
         * @param {Record<string, string>} defaultEventNames - The native names to fall back to.
         * @param {boolean} applyGradumEvents - Whether to use the Gradum names and hook the dispatcher, or
         * revert to the native names and unhook it.
         */
        applyAndHookEvents(gradumEventNames, defaultEventNames, applyGradumEvents) {
            this.model.utils.applyEventNames(applyGradumEvents ? gradumEventNames : defaultEventNames);
            for (const name of Object.values(applyGradumEvents ? gradumEventNames : defaultEventNames)) {
                if (applyGradumEvents)
                    this.dispatchOperator.setupCustomDispatcher(name);
                else
                    this.dispatchOperator.removeCustomDispatcher(name);
            }
        }
        /**
         * @function destroy
         * @description Shut the manager down: disable every event family, unhook its dispatchers, and clear
         * the tool-change subscribers. Registered tools are left in place.
         * @returns {this} Itself, allowing for method chaining.
         */
        destroy() {
            this.keyEventsEnabled = false;
            this.wheelEventsEnabled = false;
            this.mouseEventsEnabled = false;
            this.touchEventsEnabled = false;
            this.dragEventsEnabled = false;
            this.clickEventsEnabled = false;
            this.dispatchOperator.removeCustomDispatcher(GradumInteractEventName.interact);
            this.onToolChange.clear();
            return this;
        }
    };
})();
define(GradumEventManager);

/**
 * @class Listener
 * @group Components
 * @category Data Structures
 *
 * @template {Node} TargetType - The type of the event target.
 * @template {ListenerCallback<TargetType>} CallbackType - The type of the callback executed by this listener.
 * @description Object representing an event listener, storing its metadata (type, target, toolName, options,
 * manager) and providing utilities to execute and match it.
 */
class Listener {
    /** @description Event type (e.g., `"click"`, `"pointermove"`). */
    type;
    /** @description Target node this listener is associated with. */
    target;
    /** @description Name of the tool this listener is bound to (if any). */
    toolName;
    /** @description Callback provided by the user. */
    callback;
    /**
     * @description Bundled listener that adapts native events to the {@link ListenerCallback} signature.
     */
    bundledListener;
    /** @description Listener options used for registration and additional behaviors.*/
    options;
    /** @description Associated event manager used to coordinate listener execution. */
    manager;
    /** @description Last animation frame index during which this listener executed. */
    lastExecutionFrame;
    /** @description Last timestamp (ms) at which this listener executed. */
    lastExecutionTime;
    /**
     * @constructor
     * @description Create a listener from its configuration. A {@link GradumSelector} passed as `target`
     * is unwrapped to the element it wraps.
     * @param {ListenerProperties<TargetType, CallbackType>} properties - Listener configuration.
     */
    constructor(properties) {
        if (properties.target instanceof GradumSelector)
            properties.target = properties.target.element;
        this.type = properties.type;
        this.target = properties.target;
        this.toolName = properties.toolName;
        this.callback = properties.callback;
        this.bundledListener = (e) => this.callback(e, this.target);
        this.options = properties.options ?? {};
        this.manager = properties.manager ?? GradumEventManager.instance;
    }
    /**
     * @function execute
     * @description Executes the listener using its bundled signature.
     * @param {Event} e - Event passed to the callback.
     * @returns {Propagation} Propagation returned by the callback.
     */
    execute(e) {
        return this.bundledListener(e);
    }
    /**
     * @function executeOn
     * @description Executes the underlying callback on an explicit target.
     * @param {Event} e - Event passed to the callback.
     * @param {TargetType} target - Target node.
     * @param {...any[]} args - Additional arguments forwarded to the callback.
     * @returns {any} Whatever the callback returns (typically {@link Propagation}).
     */
    executeOn(e, target, ...args) {
        return this.callback(e, target, ...args);
    }
    /**
     * @function match
     * @description Checks whether this listener matches a subset of properties. The options match when every
     * option given has the same value in this listener's options; everything else, the target and the manager
     * included, must be the same value or object.
     * @param {MatchListenerProperties<TargetType, CallbackType>} [properties={}] - Properties to match against.
     * @returns {boolean} Whether this listener matches.
     */
    match(properties = {}) {
        for (let [key, value] of Object.entries(properties)) {
            if (key === "target" && value instanceof GradumSelector)
                value = value.element;
            if (key === "optionsToSkip")
                continue;
            if (value === undefined) {
                if (key === "toolName" && this.toolName !== undefined)
                    return false;
                continue;
            }
            if (key === "options" && typeof value === "object") {
                for (const [subKey, subValue] of Object.entries(value)) {
                    if (properties.optionsToSkip?.includes(subKey))
                        continue;
                    if (subValue === undefined)
                        continue;
                    if (this.options[subKey] !== subValue)
                        return false;
                }
                continue;
            }
            if (this[key] !== value)
                return false;
        }
        return true;
    }
}

/**
 * @decorator
 * @function solver
 * @group Decorators
 * @category MVC
 *
 * @description Stage-3 decorator that turns methods into constrainer solvers.
 * @example
 * ```ts
 * @solver private constrainPosition(properties: ConstrainerSolverProperties) {...}
 * ```
 * Is equivalent to:
 * ```ts
 * private constrainPosition(properties: ConstrainerSolverProperties) {...}
 *
 * public initialize() {
 *   ...
 *   $(this).addSolver(this.constrainPosition);
 * }
 * ```
 */
function solver(properties) {
    return function (value, context) {
        if (!properties || typeof properties !== "object")
            properties = {};
        if (!properties.name)
            properties.name = context?.name;
        context.addInitializer(function () {
            if (!this["solversMetadata"])
                return;
            for (let i = this["solversMetadata"].length - 1; i >= 0; i--) {
                if (this["solversMetadata"][i]?.name === properties.name)
                    this["solversMetadata"].splice(i, 1);
            }
            this["solversMetadata"]?.push(properties);
        });
        return value;
    };
}
/**
 * @decorator
 * @function checker
 * @group Decorators
 * @category MVC
 *
 * @description Stage-3 decorator that turns methods into constrainer checkers.
 * @example
 * ```ts
 * @checker private constrainPosition(properties: ConstrainerSolverProperties) {...}
 * ```
 * Is equivalent to:
 * ```ts
 * private constrainPosition(properties: ConstrainerSolverProperties) {...}
 *
 * public initialize() {
 *   ...
 *   $(this).addChecker(this.constrainPosition);
 * }
 * ```
 */
function checker(properties) {
    return function (value, context) {
        if (!properties || typeof properties !== "object")
            properties = {};
        if (!properties.name)
            properties.name = context?.name;
        context.addInitializer(function () {
            if (!this["checkersMetadata"])
                return;
            for (let i = this["checkersMetadata"].length - 1; i >= 0; i--) {
                if (this["checkersMetadata"][i]?.name === properties.name)
                    this["checkersMetadata"].splice(i, 1);
            }
            this["checkersMetadata"]?.push(properties);
        });
        return value;
    };
}
/**
 * @decorator
 * @function mutator
 * @group Decorators
 * @category MVC
 *
 * @description Stage-3 decorator that turns methods into constrainer mutators.
 * @example
 * ```ts
 * @mutator private constrainPosition(properties: ConstrainerSolverProperties) {...}
 * ```
 * Is equivalent to:
 * ```ts
 * private constrainPosition(properties: ConstrainerSolverProperties) {...}
 *
 * public initialize() {
 *   ...
 *   $(this).addMutator(this.constrainPosition);
 * }
 * ```
 */
function mutator(properties) {
    return function (value, context) {
        if (!properties || typeof properties !== "object")
            properties = {};
        if (!properties.name)
            properties.name = context?.name;
        context.addInitializer(function () {
            if (!this["mutatorsMetadata"])
                return;
            for (let i = this["mutatorsMetadata"].length - 1; i >= 0; i--) {
                if (this["mutatorsMetadata"][i]?.name === properties.name)
                    this["mutatorsMetadata"].splice(i, 1);
            }
            this["mutatorsMetadata"]?.push(properties);
        });
        return value;
    };
}

/**
 * @internal
 * @class ObserveUtils
 * @description Tracks which properties the `@observe` decorator has already patched, keyed by prototype.
 */
class ObserveUtils {
    constructorMap = new WeakMap();
    constructorData(target) {
        let obj = this.constructorMap.get(target);
        if (!obj) {
            obj = { installed: new Map() };
            this.constructorMap.set(target, obj);
        }
        return obj;
    }
}

if (!("metadata" in Symbol)) {
    Object.defineProperty(Symbol, "metadata", {
        value: Symbol.for("Symbol.metadata"),
        writable: false, enumerable: false, configurable: true,
    });
}
const utils = new ObserveUtils();
/**
 * @decorator
 * @function observe
 * @group Decorators
 * @category Attributes
 *
 * @description Stage-3 decorator for fields, getters, setters, and accessors that reflects a property to an HTML
 * attribute. So when the value of the property changes, it is reflected in the element's HTML attributes.
 * It also records the attribute name into the class's `observedAttributed` to listen for changes on the HTML.
 *
 * @example
 * ```ts
 * @define()
 * class MyClass extends HTMLElement {
 *    @observe fieldName: string = "hello";
 * }
 * ```
 *
 * Leads to:
 * ```html
 * <my-class field-name="hello"></my-class>
 * ```
 *
 */
function observe(value, context) {
    const { kind, name, static: isStatic } = context;
    const key = String(name);
    const attribute = camelToKebabCase(key);
    const backing = Symbol(`__observed_${key}`);
    if (context.metadata) {
        const observedAttributes = context.metadata.observedAttributes;
        if (!Object.prototype.hasOwnProperty.call(context.metadata, "observedAttributes"))
            context.metadata.observedAttributes = new Set(observedAttributes);
        else if (!observedAttributes)
            context.metadata.observedAttributes = new Set();
        context.metadata.observedAttributes.add(attribute);
    }
    context.addInitializer(function () {
        const prototype = isStatic ? this : getFirstPrototypeInChainWith(this, key);
        let customGetter;
        let customSetter;
        if (kind === "field" || kind === "accessor")
            try {
                this[backing] = this[name];
            }
            catch { }
        const read = function () {
            return customGetter ? customGetter.call(this) : this[backing];
        };
        const write = function (value) {
            const previous = this[key];
            if (previous === value)
                return;
            if (customSetter)
                customSetter.call(this, value);
            else
                this[backing] = value;
            this.setAttribute?.(attribute, stringify(this[key]));
        };
        if (kind === "field" || kind === "accessor") {
            const accessor = value;
            if (accessor?.get)
                customGetter = accessor.get;
            if (accessor?.set)
                customSetter = accessor.set;
            const descriptor = getFirstDescriptorInChain(this, key);
            if (descriptor?.get)
                customGetter = descriptor.get;
            if (descriptor?.set)
                customSetter = descriptor.set;
            Object.defineProperty(this, key, {
                configurable: true,
                enumerable: descriptor?.enumerable ?? true,
                get: () => read.call(this),
                set: (value) => write.call(this, value),
            });
        }
        else if (kind === "getter" || kind === "setter") {
            const installed = utils.constructorData(prototype).installed;
            if (installed.get(key))
                return;
            installed.set(key, true);
            const descriptor = getFirstDescriptorInChain(prototype, key) ?? {};
            if (typeof descriptor.get === "function")
                customGetter = descriptor.get;
            if (typeof descriptor.set === "function")
                customSetter = descriptor.set;
            Object.defineProperty(prototype, key, {
                configurable: true,
                enumerable: !!descriptor?.enumerable,
                get: function () { return read.call(this); },
                set: function (value) { write.call(this, value); },
            });
        }
    });
}

const members = new WeakMap();
const sharedSignals = new WeakMap();
//Tool instances, and whether their name is settled.
const tools = new WeakMap();
//Instances that follow the tool of an element that has none yet.
const waiting = new WeakMap();
/**
 * @decorator
 * @function toolSignal
 * @group Decorators
 * @category Signal
 *
 * @description Stage-3 decorator that turns a member into a reactive signal whose value belongs to a tool. It is the
 * same for everything that declares a member of that name for that tool, under the same event manager. Use it for what
 * is about the tool itself, such as the color a bucket paints with, whichever element it is used from.
 *
 * Which tool it belongs to depends on what declares it, unless `toolName` is given:
 * - **On a {@link GradumTool}**: that tool. A variation made with {@link GradumTool.curry} has its own name, and so its
 * own value.
 * - **On anything else** (a {@link GradumElement}, view, operator, interactor...): the first tool of its element. Until
 * the element has one, the value is the instance's own.
 *
 * The first starting value given is the one kept, and whatever comes later takes it on in place of its own. Outside of
 * the tool, declare the member without a starting value to leave it to the tool.
 * @param {string} [toolName] - The name of the tool the value belongs to.
 *
 * @example
 * ```ts
 * class BucketTool extends GradumTool {
 *   public toolName = "bucket";
 *   @toolSignal() public color: string = "black";
 * }
 *
 * //Follows the color of the bucket, and can change it.
 * class ColorPreview extends GradumElement {
 *   @toolSignal("bucket") public color: string;
 *
 *   @effect protected updateColor() { gradum(this).setStyle("backgroundColor", this.color ?? ""); }
 * }
 * ```
 */
function toolSignal(toolName) {
    return function (value, context) {
        const key = context.name;
        context.addInitializer(function () { getMember(this, key, toolName); });
        const decorated = signalUtils.signalDecorator(value, context, function () { return getEntry(this, key, toolName).get(); }, function (v) { getEntry(this, key, toolName).set(v); });
        if (context.kind !== "field")
            return decorated;
        return function (initial) {
            getMember(this, key, toolName).entry.set(initial);
            return initial;
        };
    };
}
/**
 * @internal
 * @function holdToolSignals
 * @description Have a tool instance keep its {@link toolSignal}s to itself until {@link shareToolSignals} is called.
 * While it is being built, it may not have its final name yet.
 * @param {ToolInstance} tool - The tool instance.
 */
function holdToolSignals(tool) {
    tools.set(tool, false);
}
/**
 * @internal
 * @function shareToolSignals
 * @description Connect the {@link toolSignal}s of a tool instance, and of whatever was waiting for its element to have
 * a tool.
 * @param {ToolInstance} tool - The tool instance, once it has its final name.
 */
function shareToolSignals(tool) {
    if (tools.get(tool))
        return;
    tools.set(tool, true);
    connectAll(tool);
    const followers = waiting.get(tool.element);
    waiting.delete(tool.element);
    followers?.forEach(follower => connectAll(follower));
}
/**
 * @internal
 * @function getToolSignals
 * @description The current values of the {@link toolSignal}s that belong to a tool.
 * @param {ToolInstance} tool - The tool instance.
 * @returns {Record<string, any>} The values, by member name.
 */
function getToolSignals(tool) {
    const values = {};
    //One declared with a tool name of its own is about another tool.
    members.get(tool)?.forEach((member, key) => {
        if (!member.toolName)
            values[key] = getEntry(tool, key).get();
    });
    return values;
}
function getMember(target, key, toolName) {
    if (!members.has(target))
        members.set(target, new Map());
    const byKey = members.get(target);
    if (!byKey.has(key))
        byKey.set(key, { entry: utils$a.createSignalEntry(), toolName, connected: false });
    return byKey.get(key);
}
function getEntry(target, key, toolName) {
    const member = getMember(target, key, toolName);
    connect(target, key, member);
    return member.entry;
}
function connectAll(target) {
    members.get(target)?.forEach((member, key) => connect(target, key, member));
}
function connect(target, key, member) {
    if (member.connected || tools.get(target) === false)
        return;
    untrack(() => {
        const { toolName, manager } = findTool(target, member.toolName);
        if (!toolName)
            return;
        member.connected = true;
        const own = member.entry;
        //An accessor keeps its starting value to itself until it is written.
        const value = own.get() ?? target[key];
        const shared = getShared(manager, toolName, key);
        member.entry = shared.entry;
        if (!shared.hasValue && value !== undefined) {
            if (shared.entry.get() === undefined)
                shared.entry.set(value);
            shared.hasValue = true;
        }
        own.emit(); //Whatever read the instance's own value has to read the tool's instead.
    });
}
function getShared(manager, toolName, key) {
    if (!sharedSignals.has(manager))
        sharedSignals.set(manager, new Map());
    const byTool = sharedSignals.get(manager);
    if (!byTool.has(toolName))
        byTool.set(toolName, new Map());
    const byKey = byTool.get(toolName);
    if (!byKey.has(key))
        byKey.set(key, { entry: utils$a.createSignalEntry(), hasValue: false });
    return byKey.get(key);
}
function findTool(target, toolName) {
    const given = target.manager;
    const manager = given instanceof GradumEventManager ? given : GradumEventManager.instance;
    if (tools.has(target))
        return { toolName: toolName ?? target.toolName, manager };
    if (toolName)
        return { toolName, manager };
    const element = gradum(target).element;
    const tool = gradum(element).tools[0];
    if (tool) {
        //Connected first, so that its starting value is there to be read.
        shareToolSignals(tool);
        return { toolName: tool.toolName, manager: tool.manager };
    }
    toolName = gradum(element).getToolName(manager);
    if (!toolName) {
        if (!waiting.has(element))
            waiting.set(element, new Set());
        waiting.get(element).add(target);
    }
    return { toolName, manager };
}

/**
 * @function flexCol
 * @group Element Creation
 * @category Flex Elements
 *
 * @template {HTMLTag} Tag - The tag of the element to create.
 * @description Create an element that lays its children out in a vertical flex column.
 * @param {GradumProperties<Tag>} [properties] - Object containing properties of the element. Defaults
 * to a `<div>` when no tag is given.
 * @returns {ValidHTMLElement<Tag>} The created element, with `display: flex` and
 * `flex-direction: column` already applied.
 */
function flexCol(properties) {
    const el = element(properties);
    $(el).setStyles({ display: "flex", flexDirection: "column" }, true);
    return el;
}
/**
 * @function flexColCenter
 * @group Element Creation
 * @category Flex Elements
 *
 * @template {HTMLTag} Tag - The tag of the element to create.
 * @description Create a vertical flex column that also centers its children on both axes.
 * Same as {@link flexCol}, with the centering styles applied on top.
 * @param {GradumProperties<Tag>} [properties] - Object containing properties of the element. Defaults
 * to a `<div>` when no tag is given.
 * @returns {ValidHTMLElement<Tag>} The created element, with `display: flex`,
 * `flex-direction: column`, `justify-content: center`, and `align-items: center` applied.
 */
function flexColCenter(properties) {
    const el = flexCol(properties);
    $(el).setStyles({ justifyContent: "center", alignItems: "center" }, true);
    return el;
}
/**
 * @function flexRow
 * @group Element Creation
 * @category Flex Elements
 *
 * @template {HTMLTag} Tag - The tag of the element to create.
 * @description Create an element that lays its children out in a horizontal flex row.
 * @param {GradumProperties<Tag>} [properties] - Object containing properties of the element. Defaults
 * to a `<div>` when no tag is given.
 * @returns {ValidHTMLElement<Tag>} The created element, with `display: flex` and
 * `flex-direction: row` already applied.
 */
function flexRow(properties) {
    const el = element(properties);
    $(el).setStyles({ display: "flex", flexDirection: "row" }, true);
    return el;
}
/**
 * @function flexRowCenter
 * @group Element Creation
 * @category Flex Elements
 *
 * @template {HTMLTag} Tag - The tag of the element to create.
 * @description Create a horizontal flex row that also centers its children on both axes.
 * Same as {@link flexRow}, with the centering styles applied on top.
 * @param {GradumProperties<Tag>} [properties] - Object containing properties of the element. Defaults
 * to a `<div>` when no tag is given.
 * @returns {ValidHTMLElement<Tag>} The created element, with `display: flex`,
 * `flex-direction: row`, `justify-content: center`, and `align-items: center` applied.
 */
function flexRowCenter(properties) {
    const el = flexRow(properties);
    $(el).setStyles({ justifyContent: "center", alignItems: "center" }, true);
    return el;
}
/**
 * @function spacer
 * @group Element Creation
 * @category Flex Elements
 *
 * @template {HTMLTag} Tag - The tag of the element to create.
 * @description Create an element that absorbs the free space of its flex parent, pushing the
 * siblings on either side of it apart.
 * @param {GradumProperties<Tag>} [properties] - Object containing properties of the element. Defaults
 * to a `<div>` when no tag is given.
 * @returns {ValidHTMLElement<Tag>} The created element, with `flex-grow: 1` already applied.
 */
function spacer(properties) {
    const el = element(properties);
    $(el).setStyle("flexGrow", 1, true);
    return el;
}

/**
 * @class GradumInteractor
 * @group MVC
 * @category Interactor
 *
 * @extends GradumOperator
 * @template {object} ElementType - The type of the main component.
 * @template {GradumView} ViewType - The element's MVC view type.
 * @template {GradumModel} ModelType - The element's MVC model type.
 * @template {GradumEmitter} EmitterType - The element's MVC emitter type.
 * @description Class representing an MVC interactor. It holds event listeners to set up on the element itself, or
 * the custom defined target.
 */
class GradumInteractor extends GradumOperator {
    /**
     * @description The node the interactor's `@listener` methods are bound to. Defaults to the element itself.
     *
     * It can be changed at any point: assigning after the interactor has initialized takes the listeners off
     * the old node and binds them to the new one, so an interactor can follow a target that is only known
     * later — a parent assigned during layout, or a node another view creates. Assigning before it initializes
     * simply decides where they will first be bound.
     */
    get target() {
        return this._target;
    }
    set target(value) {
        if (this._target === value)
            return;
        this._target = value;
        //A no-op until the listeners have actually been bound once, so setting a target during construction
        //does not reach forward and bind them before the interactor has initialized.
        reattachListenersAndBehaviors(this);
    }
    /**
     * @readonly
     * @description The name of the tool (if any) to listen for.
     */
    toolName;
    /**
     * @readonly
     * @description The associated event manager. Defaults to `GradumEventManager.instance`.
     */
    manager;
    /**
     *
     * @readonly
     * @description Optional custom options to define per event type.
     */
    options;
    /**
     * @constructor
     * @description Create an interactor bound to an element. Anything omitted from `properties` falls back to
     * the value already declared on the instance, then to a default — the event manager to
     * {@link GradumEventManager.instance}, and the listener options to an empty object.
     * @param {GradumInteractorProperties} properties - The element to attach to, plus the tool name, target,
     * event manager, and listener options.
     */
    constructor(properties) {
        super(properties);
        this.manager = properties.manager ?? this.manager ?? GradumEventManager.instance;
        this.toolName = properties.toolName ?? this.toolName ?? undefined;
        this.options = properties.listenerOptions ?? {};
        const host = this.element;
        try {
            this.target = properties.target ?? this.target ?? (host instanceof Node ? host
                : host?.element instanceof Node ? host.element
                    : undefined);
        }
        catch { }
    }
}
addRegistryCategory(GradumInteractor);
define(GradumInteractor);

//Numbers the variations that are not given a name.
let curriedCount = 0;
/**
 * @class GradumTool
 * @group MVC
 * @category Tool
 *
 * @extends GradumOperator
 * @template {object} ElementType - The type of the element.
 * @template {GradumView} ViewType - The element's view type, if any.
 * @template {GradumModel} ModelType - The element's model type, if any.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if any.
 * @description A named mode that changes what interacting with an element does. Its `@behavior` methods run
 * during the bubble pass of the event loop, from the event's target upwards. On each element they come before
 * the listeners that are not tied to a tool, so a tool can claim an interaction and stop it reaching those
 * listeners and the element's ancestors. Only the active tool for a given click mode receives events, along
 * with any tool embedded in the element.
 */
class GradumTool extends GradumOperator {
    /**
     * @description The name of the tool.
     */
    toolName;
    /**
     * @readonly
     * @description The names of the tools this one was curried from, closest first. An element that ignores any of
     * them ignores this tool too. Set by {@link GradumTool.curry}.
     */
    variationOf;
    /**
     * @readonly
     * @description The name of the tool this one was curried from, or `undefined` if it was not made with
     * {@link GradumTool.curry}. For a curry of a curry, it is the closest one.
     */
    curryOf;
    /**
     * @readonly
     * @description The target of this tool. If defined, will embed the tool.
     */
    embeddedTarget;
    /**
     * @readonly
     * @description The associated event manager. Defaults to `GradumEventManager.instance`.
     */
    manager;
    /**
     * @readonly
     * @description Custom activation event to listen to. Defaults to the default click event name. Ignored while the
     * tool is embedded.
     */
    activationEvent = DefaultEventName.click;
    /**
     * @readonly
     * @description Click mode that will hold this tool when activated. Defaults to `ClickMode.left`.
     */
    clickMode = exports.ClickMode.left;
    /**
     * @readonly
     * @description Optional keyboard key to map to this tool. When pressed, it will be set as the current key tool.
     */
    key;
    /**
     * @description CSS class or classes marking that this tool is the active one, added when it is activated and
     * removed when it is not. A tool changes what interacting means, and the page usually has to show it —
     * a different cursor, text that no longer takes a caret — which is a matter for CSS rather than for the
     * tool itself.
     * @example
     * ```ts
     * class EraserTool extends GradumTool {
     *   public toolName = "eraser";
     *   public activeClasses = "erasing";  //body.erasing in the stylesheet
     * }
     * ```
     */
    activeClasses;
    /**
     * @description What carries {@link GradumTool.activeClasses}. Defaults to `document.body`, so a
     * stylesheet can reach anything on the page from it.
     */
    activeClassesTarget;
    /**
     * @constructor
     * @description Create a tool bound to an element. Anything omitted from `properties` falls back to the
     * value already declared on the instance, then to a default — the event manager to
     * {@link GradumEventManager.instance}, the activation event to the default click name, and the click mode
     * to `ClickMode.left`.
     * @param {GradumToolProperties} properties - The element to attach to, plus the tool name, embedded
     * target, activation event, click mode, mapped key, and the activation and engagement callbacks.
     */
    constructor(properties) {
        super(properties);
        holdToolSignals(this);
        this.toolName = properties.toolName ?? this.toolName ?? undefined;
        if (properties.embeddedTarget)
            this.embeddedTarget = properties.embeddedTarget;
        if (properties.onActivate)
            this.onActivate = properties.onActivate;
        if (properties.onDeactivate)
            this.onDeactivate = properties.onDeactivate;
        if (properties.onEngage)
            this.onEngage = properties.onEngage;
        if (properties.onDisengage)
            this.onDisengage = properties.onDisengage;
        if (properties.activationEvent)
            this.activationEvent = properties.activationEvent;
        if (properties.clickMode)
            this.clickMode = properties.clickMode;
        if (properties.customActivation)
            this.customActivation = properties.customActivation;
        if (properties.key)
            this.key = properties.key;
        if (properties.activeClasses)
            this.activeClasses = properties.activeClasses;
        if (properties.activeClassesTarget)
            this.activeClassesTarget = properties.activeClassesTarget;
        this.manager = properties.manager ?? this.manager ?? GradumEventManager.instance;
        this.setup();
    }
    /**
     * @static
     * @function curry
     * @template {new (...args: any[]) => GradumTool} Type - The tool class this is called on.
     * @description Create a variation of this tool with some of its properties set in advance. The variation is a
     * tool class of its own, with its own name, so it can be used next to the original and curried again.
     * @param {CurryToolProperties<InstanceType<Type>>} [properties={}] - The values to assign to each new instance, over the
     * tool's own defaults. A `toolName` is generated from the original's when not given, and `keyName` defaults to
     * the `toolName`. Set `inheritIgnore` to `false` for elements that ignore the original tool to still accept the
     * variation.
     * @returns {Type} The new tool class.
     * @example
     * ```ts
     * const GreenPaintTool = BucketTool.curry({toolName: "greenPaint", color: Color.from("#2e9e4f")});
     * GradumButton.create({text: "Green", tools: GreenPaintTool});
     * ```
     */
    static curry(properties = {}) {
        const { inheritIgnore = true, ...values } = properties;
        const id = ++curriedCount;
        return class extends this {
            constructor(...args) {
                super(...args);
                const toolName = values.toolName ?? `${this.toolName}-${id}`;
                const variationOf = inheritIgnore ? [this.toolName, ...(this.variationOf ?? [])] : [];
                Object.assign(this, { keyName: toolName }, values, { toolName, variationOf, curryOf: this.toolName });
            }
        };
    }
    /**
     * @readonly
     * @description The current values of this tool's {@link toolSignal}s, by name. Give them to {@link GradumTool.curry}
     * to make a variation that keeps the tool as it is now.
     */
    get toolSignals() {
        return getToolSignals(this);
    }
    /**
     * @function initializeUIElements
     * @override
     * @description Connects the tool's {@link toolSignal}s to those of its other instances, so that its UI is built with
     * their values, then runs {@link setupUIElements}, once.
     */
    initializeUIElements() {
        shareToolSignals(this);
        super.initializeUIElements();
    }
    /**
     * @function initialize
     * @override
     * @description Initialization function that calls {@link GradumSelector.makeTool} on `this.element`, sets it up,
     * and attaches all the defined tool behaviors. `onActivate`, `onDeactivate`, `onEngage` and `onDisengage` are
     * looked up each time they fire, so assigning them after this still takes effect.
     */
    initialize() {
        if (this.toolName)
            gradum(this).makeTool(this.toolName, {
                onActivate: () => this.onActivate?.(),
                onDeactivate: () => this.onDeactivate?.(),
                onEngage: (target, toolInstance) => this.onEngage?.(target, toolInstance),
                onDisengage: (target, toolInstance) => this.onDisengage?.(target, toolInstance),
                activationEvent: this.activationEvent,
                clickMode: this.clickMode,
                customActivation: typeof this.customActivation === "function" ? this.customActivation.bind(this) : undefined,
                key: this.key,
                variationOf: this.variationOf,
                curryOf: this.curryOf,
                instance: this,
                activeClasses: this.activeClasses,
                activeClassesTarget: this.activeClassesTarget,
                manager: this.manager,
            });
        if (this.embeddedTarget)
            gradum(this).embedTool(this.embeddedTarget, this.manager);
        super.initialize();
    }
    /**
     * @function detach
     * @description Undoes {@link initialize}: the element is no longer this tool. The tool's behaviors keep working
     * for the other elements that carry it. Called for you when the tool is removed from the element.
     */
    detach() {
        if (this.toolName)
            gradum(this).unmakeTool(this.toolName, this.manager);
        super.detach();
        if (!this.toolName)
            return;
        //Behaviors are registered once per name. If they were this one's, another element's tool takes over.
        this.manager.getToolsByName(this.toolName).forEach(element => gradum(element).tools.forEach((tool) => {
            if (tool.toolName === this.toolName && tool.manager === this.manager)
                reattachListenersAndBehaviors(tool);
        }));
    }
}
addRegistryCategory(GradumTool);
define(GradumTool);

/**
 * @class GradumView
 * @group MVC
 * @category View
 *
 * @template {object} ElementType - The type of the element attached to the view.
 * @template {GradumModel} ModelType - The model type used in this view.
 * @template {GradumEmitter} EmitterType - The emitter type used in this view.
 * @description A base view class for MVC elements, providing structure for initializing and managing UI setup and
 * event listeners. Designed to be devoid of logic and only handle direct UI changes.
 */
class GradumView {
    /**
     * @description The main component this view is attached to.
     */
    element;
    /**
     * @description The model instance this view is bound to.
     */
    model;
    /**
     * @description The emitter instance used for event communication.
     */
    emitter;
    /**
     * @constructor
     * @param {GradumViewProperties<ElementType, ModelType, EmitterType>} properties - Properties to initialize the view with.
     */
    constructor(properties) {
        this.element = properties.element;
        if (properties.model)
            this.model = properties.model;
        if (properties.emitter)
            this.emitter = properties.emitter;
        this.setup();
    }
    /**
     * @function setup
     * @description Called in the constructor. Use for setup that should happen at instantiation,
     * before `this.initialize()` is called.
     * @protected
     */
    setup() { }
    /**
     * @description How many of the UI phases the element has run ahead of {@link initialize}: 0 (none),
     * 1 (elements) or 2 (elements and layout). The element runs them across all its pieces first, then calls
     * `initialize`, which skips what already ran and resets this, so calling `initialize` again re-runs every
     * phase.
     */
    uiStage = 0;
    /**
     * @function initializeUIElements
     * @description Run {@link setupUIElements}, once. Called by the element for every piece (the view and its
     * operators) before any layout runs.
     */
    initializeUIElements() {
        if (this.uiStage >= 1)
            return;
        this.uiStage = 1;
        //The view's nodes are its own, not those of an operator that happens to be creating this element.
        this.runOwned(() => this.setupUIElements());
    }
    /**
     * @function initializeUILayout
     * @description Run {@link setupUILayout} (after {@link setupUIElements} if it hasn't run), once. Called by
     * the element for every piece after all their elements exist.
     */
    initializeUILayout() {
        this.initializeUIElements();
        if (this.uiStage >= 2)
            return;
        this.uiStage = 2;
        this.runOwned(() => this.setupUILayout());
    }
    /**
     * @function initialize
     * @description Initializes the view: runs whichever UI phases (elements, layout) haven't run yet, then sets
     * up its event listeners and change callbacks.
     */
    initialize() {
        this.initializeUILayout();
        //Only observers are recorded here, like on an operator: nodes count as the view's own when added during
        //its UI phases, or through `own()`.
        const setup = () => runWithDisposableOwner(this.ownedDisposables, () => {
            this.setupUIListeners();
            //Attached here rather than inside `setupUIListeners` so that a view overriding that method cannot
            //drop its own declared listeners by forgetting to call `super`.
            attachListenersAndBehaviors(this);
            this.setupChangedCallbacks();
        });
        //Run against the emitter on the record, so whatever the view subscribes while setting itself up can be
        //taken back when it is detached.
        if (this.emitter)
            this.emitter.attributeTo(this, setup);
        else
            setup();
        this.uiStage = 0;
    }
    /**
     * @readonly
     * @description The nodes this view added to the DOM during its UI phases, removed by {@link detach}.
     */
    ownedNodes = new Set();
    /**
     * @readonly
     * @description The observers this view created while setting itself up, destroyed by {@link detach}.
     */
    ownedDisposables = new Set();
    /**
     * @private
     * @function runOwned
     * @description Run part of the view's setup so that the nodes it adds and the observers it creates are
     * recorded as the view's own.
     */
    runOwned(work) {
        runWithOwner(this.ownedNodes, () => runWithDisposableOwner(this.ownedDisposables, work));
    }
    /**
     * @function own
     * @description Mark a node or virtual object as belonging to this view, so {@link detach} removes it. Only needed for nodes added
     * outside the UI phases: everything added through `gradum(...).addChild` while they run is recorded already.
     * @template {object} Type - The node's type.
     * @param {Type} node - The node.
     * @returns {Type} The same node, for chaining.
     */
    own(node) {
        if (node)
            this.ownedNodes.add(node);
        return node;
    }
    /**
     * @function detach
     * @description Take the view off its element: stop its listeners, emitter subscriptions and effects, destroy
     * the observers it created, and remove the nodes it added. Called when the element's view is replaced or
     * its model is detached; calling {@link initialize} afterwards builds it again from scratch. Styles its
     * effects set on the element itself stay until something else sets them.
     */
    detach() {
        detachListenersAndBehaviors(this);
        this.emitter?.removeFor(this);
        disposeEffect(this);
        this.ownedDisposables.forEach(disposable => disposable.destroy());
        this.ownedDisposables.clear();
        this.ownedNodes.forEach(removeOwnedNode);
        this.ownedNodes.clear();
        this.uiStage = 0;
    }
    /**
     * @function setupChangedCallbacks
     * @description Setup method for initializing data/model change listeners and associated UI logic.
     * @protected
     */
    setupChangedCallbacks() {
        initializeEffects(this);
    }
    /**
     * @function setupUIElements
     * @description Setup method for initializing and storing sub-elements of the UI.
     * @protected
     */
    setupUIElements() {
    }
    /**
     * @function setupUILayout
     * @description Setup method for creating the layout structure and injecting sub-elements into the DOM tree.
     * @protected
     */
    setupUILayout() {
    }
    /**
     * @function setupUIListeners
     * @description Setup method for defining DOM and input event listeners.
     * @protected
     */
    setupUIListeners() {
    }
}
addRegistryCategory(GradumView);
define(GradumView);

/**
 * @type {MetadataKeysTypes}
 * @group GradumSelector
 * @category MVC
 *
 * @description The metadata key each trait is stored under: see {@link MetadataKeysTypes}. Assign another name to
 * have every tool and constrainer read the trait from there, so the names can match an application's own.
 * Assign it before the objects are created, as some tools read their objects' traits when they first meet them.
 *
 * @example
 * ```ts
 * MetadataKey.selectable = "canSelect";
 * gradum(card).metadata.set(true, MetadataKey.selectable);
 * ```
 */
const MetadataKey = {
    modifiable: "modifiable",
    selectable: "selectable",
    substrate: "substrate"
};

/**
 * @function getFileExtension
 * @group Utilities
 * @category String
 *
 * @description Read the extension off a filename or path, leading dot included. Also used to tell a file path
 * from a directory path, since a directory yields an empty string.
 * @param {string} [str] - The filename or path to read.
 * @returns {string} The extension including its dot (`".png"`), or an empty string if there is none. Only
 * extensions of one to four characters are recognized.
 */
function getFileExtension(str) {
    if (!str || str.length == 0)
        return "";
    const match = str.match(/\.\S{1,4}$/);
    return match ? match[0] : "";
}

/**
 * @function hashString
 * @group Utilities
 * @category Hash
 *
 * @description Hash a string with SHA-256 and render it as hexadecimal. Use it when you need a stable
 * fingerprint of some content; use {@link hashBySize} when the result has to fit a length budget.
 * @param {string} input - The string to hash.
 * @returns {Promise<string>} The 64-character hexadecimal digest.
 */
async function hashString(input) {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}
/**
 * @function hashBySize
 * @group Utilities
 * @category Hash
 *
 * @description Hash a string with SHA-256 and render it as a short, URL-safe string of the requested length.
 * The alphabet is base64 with `+` and `/` swapped for `-` and `_` and the padding dropped, so the result is
 * safe in URLs and identifiers. Shorter lengths raise the chance of collisions.
 * @param {string} input - The string to hash.
 * @param {number} [chars=12] - How many characters the result should be.
 * @returns {Promise<string>} The truncated URL-safe digest.
 */
async function hashBySize(input, chars = 12) {
    const bytes = Math.ceil((chars * 6) / 8);
    const enc = new TextEncoder();
    const digest = await crypto.subtle.digest("SHA-256", enc.encode(input));
    const slice = new Uint8Array(digest).slice(0, bytes);
    return (typeof btoa === "function"
        ? btoa(String.fromCharCode(...slice))
        : Buffer.from(slice).toString("base64"))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/g, "")
        .slice(0, chars);
}

/**
 * @function linearInterpolation
 * @group Utilities
 * @category Interpolation
 *
 * @description Map a value from one range onto another, along the straight line through `(x1, y1)` and
 * `(x2, y2)`. Useful for turning a position into a ratio, a ratio into a size, and so on.
 * @param {number} x - The input value to map.
 * @param {number} x1 - Start of the input range.
 * @param {number} x2 - End of the input range.
 * @param {number} y1 - Value returned when `x` equals `x1`.
 * @param {number} y2 - Value returned when `x` equals `x2`.
 * @param {boolean} [strict=true] - Whether to clamp `x` into `[x1, x2]` first. Set it to `false` to allow
 * extrapolation beyond the given range.
 * @returns {number} The interpolated value.
 */
function linearInterpolation(x, x1, x2, y1, y2, strict = true) {
    if (strict) {
        const xMax = Math.max(x1, x2);
        const xMin = Math.min(x1, x2);
        if (x > xMax)
            x = xMax;
        if (x < xMin)
            x = xMin;
    }
    return y1 + ((x - x1) * (y2 - y1)) / (x2 - x1);
}

/**
 * @function replaceUrlParams
 * @group Utilities
 * @category URL
 *
 * @description Set query parameters on the current URL without adding a history entry, so the change cannot
 * be undone with the browser's back button. Use {@link pushUrlParams} when the change should be navigable.
 * Existing parameters of the same name are overwritten; the rest are left alone.
 * @param {...{name: string, value: string}[]} params - The parameters to set.
 */
function replaceUrlParams(...params) {
    const url = new URL(window.location.href);
    params.forEach(({ name, value }) => url.searchParams.set(name, value));
    history.replaceState(null, "", url);
}
/**
 * @function getUrlParam
 * @group Utilities
 * @category URL
 *
 * @description Read one query parameter from the current URL.
 * @param {string} name - The parameter to read.
 * @returns {string} The parameter's value, or `null` if it is not present.
 */
function getUrlParam(name) {
    const url = new URL(window.location.href);
    return url.searchParams.get(name);
}
/**
 * @function pushUrlParams
 * @group Utilities
 * @category URL
 *
 * @description Set query parameters on the current URL and add a history entry, so the change can be undone
 * with the browser's back button. Use {@link replaceUrlParams} when it should not be navigable.
 * @param {...{name: string, value: string}[]} params - The parameters to set.
 */
function pushUrlParams(...params) {
    const url = new URL(window.location.href);
    params.forEach(({ name, value }) => url.searchParams.set(name, value));
    history.pushState(null, "", url);
}
/**
 * @function clearUrlParams
 * @group Utilities
 * @category URL
 *
 * @description Strip every query parameter from the current URL without adding a history entry.
 */
function clearUrlParams() {
    const url = new URL(window.location.href);
    url.search = "";
    history.replaceState(null, "", url);
}

/**
 * @function formatMMSS
 * @group Utilities
 * @category String
 *
 * @description Format a duration in seconds as `"MM:SS"`, both parts zero-padded. Minutes are not capped at
 * 60, so a long duration reads as `"90:00"` rather than rolling into hours — use {@link formatHHMMSS} for that.
 * @param {number} seconds - The duration in seconds. Fractions are truncated.
 * @param {string} [separator=":"] - What to place between the parts.
 * @returns {string} The formatted duration.
 */
function formatMMSS(seconds, separator = ":") {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    const formattedMinutes = String(minutes).padStart(2, "0");
    const formattedSeconds = String(remainingSeconds).padStart(2, "0");
    return formattedMinutes + separator + formattedSeconds;
}
/**
 * @function formatHHMMSS
 * @group Utilities
 * @category String
 *
 * @description Format a duration in seconds as `"HH:MM:SS"`, each part zero-padded.
 * @param {number} seconds - The duration in seconds. Fractions are truncated.
 * @param {string} [separator=":"] - What to place between the parts.
 * @returns {string} The formatted duration.
 */
function formatHHMMSS(seconds, separator = ":") {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    const formattedHours = String(hours).padStart(2, "0");
    const formattedMinutes = String(minutes).padStart(2, "0");
    const formattedSeconds = String(remainingSeconds).padStart(2, "0");
    return formattedHours + separator + formattedMinutes + separator + formattedSeconds;
}
/**
 * @function formatMmSs
 * @group Utilities
 * @category String
 *
 * @description Format a duration in seconds in a compact, human-readable form such as `"2m30s"` — no
 * zero-padding, and the minutes part dropped entirely when the duration is under a minute.
 * @param {number} seconds - The duration in seconds. Fractions are truncated.
 * @param {string} [separator=""] - What to place between the minutes and seconds parts.
 * @returns {string} The formatted duration.
 */
function formatMmSs(seconds, separator = "") {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return (minutes > 0 ? (minutes + "m" + separator) : "") + remainingSeconds + "s";
}

/**
 * @function blobToUrl
 * @group Utilities
 * @category URL
 *
 * @description Read a blob into a `data:` URL that embeds its content, so it can be stored or sent as text.
 * The result is self-contained and needs no cleanup, unlike `URL.createObjectURL`, but is larger than the
 * original by roughly a third.
 * @param {Blob} blob - The blob to read.
 * @returns {Promise<string>} A `data:` URL holding the blob's content.
 */
function blobToUrl(blob) {
    return new Promise((resolve) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.readAsDataURL(blob);
    });
}
/**
 * @function urlToBlob
 * @group Utilities
 * @category URL
 *
 * @description Fetch a URL and hand back its content as a blob. Works with `data:` URLs as well as remote
 * ones, making it the inverse of {@link blobToUrl}.
 * @param {string} url - The URL to fetch.
 * @returns {Promise<Blob>} The fetched content.
 */
function urlToBlob(url) {
    return new Promise((resolve) => {
        fetch(url).then(res => resolve(res.blob()));
    });
}

/**
 * @function fetchSvg
 * @group Utilities
 * @category SVG
 *
 * @description Fetch an SVG file and parse it into a live element, ready to be inserted into the document.
 * Because the markup is parsed rather than placed in an `<img>`, the result can be styled and scripted.
 * @param {string} path - The path or URL to fetch the SVG from.
 * @param {boolean} [logError=true] - Whether to also log failures to the console. The promise rejects either
 * way.
 * @returns {Promise<SVGElement>} The parsed SVG element. Rejects on an empty path, a failed request, or
 * markup that does not parse.
 */
function fetchSvg(path, logError = true) {
    return new Promise((resolve, reject) => {
        if (!path || path.length === 0) {
            reject(new Error("Invalid path"));
            return;
        }
        fetch(path)
            .then(response => {
            if (!response.ok)
                throw new Error("Network response was not ok while loading your SVG");
            return response.text();
        })
            .then(svgText => {
            const svg = textToElement(svgText);
            if (!svg)
                throw new Error("Error parsing SVG text");
            resolve(svg);
        })
            .catch(error => {
            if (!logError)
                reject(error);
            console.error("Error fetching SVG:", error);
            reject(error);
        });
    });
}

/**
 * @function getVideoDuration
 * @group Utilities
 * @category Media
 *
 * @description Read how long a video is without displaying it, by loading just its metadata into a detached
 * element. Streams whose duration is not known upfront are handled by seeking to the end to force the browser
 * to resolve it. The element and any temporary object URL are cleaned up before the promise settles.
 * @param {Blob | string} input - The video to measure, as a blob or a URL. URLs are fetched anonymously, so
 * a remote server must allow cross-origin reads.
 * @param {number} [timeout=10000] - Milliseconds to wait for a length before giving up. `0` waits forever.
 * @returns {Promise<number>} The duration in seconds, always a finite number. Rejects if the metadata cannot
 * be loaded, if the video reports no usable length (such as `NaN`), or if none is found within `timeout`.
 */
async function getVideoDuration(input, timeout = 10000) {
    const el = video({ preload: "metadata" });
    return new Promise((resolve, reject) => {
        let objectUrl = null;
        let timer;
        //Settles once: later events, from the seek or from the cleanup itself, are ignored.
        const settle = (error) => {
            el.onerror = el.onloadedmetadata = el.ontimeupdate = el.ondurationchange = null;
            clearTimeout(timer);
            const duration = el.duration;
            el.removeAttribute("src");
            el.load();
            if (objectUrl)
                URL.revokeObjectURL(objectUrl);
            if (!error && Number.isFinite(duration))
                resolve(duration);
            else
                reject(new Error(error ?? `The video reports no usable duration (${duration})`));
        };
        if (timeout > 0)
            timer = setTimeout(() => settle(`No video duration found within ${timeout}ms`), timeout);
        el.onerror = () => settle("Failed to load video metadata");
        el.onloadedmetadata = () => {
            if (el.duration !== Infinity)
                return settle();
            //Unknown upfront, as in a recorded stream: seeking past the end makes the browser work it out.
            el.ontimeupdate = el.ondurationchange = () => {
                if (el.duration !== Infinity)
                    settle();
            };
            el.currentTime = 1e101;
        };
        if (typeof input === "string") {
            el.crossOrigin = "anonymous";
            el.src = input;
        }
        else {
            objectUrl = URL.createObjectURL(input);
            el.src = objectUrl;
        }
    });
}

/**
 * @function createYDoc
 * @group Utilities
 * @category Yjs
 *
 * @static
 * @description Creates a new YDoc with a default map and populates it with optional data.
 * @param {string} [mapKey="content"] - The key of the default map to setup. Defaults to "content".
 * @param {object} [data] - Optional data to set inside the default map.
 * @returns {{doc: YDoc, map: YMap}} - An object containing the YDoc and the default YMap.
 */
function createYDoc(mapKey = "content", data) {
    const doc = new yjs.Doc();
    const map = doc.getMap(mapKey);
    if (data)
        for (const [key, value] of Object.entries(data))
            map.set(key, value);
    return { doc, map };
}
/**
 * @function createYMap
 * @group Utilities
 * @category Yjs
 *
 * @static
 * @description Creates a YMap and populates it with key-value pairs from a plain object.
 * @param {object} data - The initial data to populate the YMap with.
 * @returns {YMap} A new YMap instance.
 */
function createYMap(data) {
    const map = new yjs.Map();
    for (const [key, value] of Object.entries(data))
        map.set(key, value);
    return map;
}
/**
 * @function createYArray
 * @group Utilities
 * @category Yjs
 *
 * @static
 * @template DataType - The type of the array's content.
 * @description Creates a YArray and populates it with elements from a plain array.
 * @param {DataType[]} data - The array of data to populate the YArray with.
 * @returns {YArray} A new YArray instance.
 */
function createYArray(data) {
    const array = new yjs.Array();
    array.push(data);
    return array;
}
/**
 * @function jsonToYjs
 * @group Utilities
 * @category Yjs
 *
 * @description Attempts to deep-convert a JSON structure into Yjs data.
 * @param {object} data - The JSON data to convert.
 * @returns {YAbstractType} The converted Yjs structure: a YMap for an object, a YArray for an array, and the
 * value itself for a primitive.
 */
function jsonToYjs(data) {
    if (Array.isArray(data)) {
        const arr = new yjs.Array();
        arr.push(data.map(jsonToYjs));
        return arr;
    }
    if (data && typeof data === "object") {
        const map = new yjs.Map();
        for (const [key, value] of Object.entries(data))
            map.set(key, jsonToYjs(value));
        return map;
    }
    return data;
}
/**
 * @function addInYMap
 * @group Utilities
 * @category Yjs
 *
 * @static
 * @async
 * @description Adds the provided data in the provided parent in the Yjs document, with a unique ID as its field name.
 * @param {object} data - The data to append to the Yjs document.
 * @param {YMap} parentYMap - The YMap to add the data to.
 * @param {string} [id] - Optional ID to use. If not provided, a unique ID is generated.
 * @returns {Promise<string>} The ID of the inserted data.
 */
async function addInYMap(data, parentYMap, id) {
    const generateId = async () => await hashBySize(parentYMap?.doc?.clientID?.toString(32) + randomId());
    if (!id) {
        id = await generateId();
        while (parentYMap?.get(id) !== undefined)
            id = await generateId();
    }
    parentYMap.set(id, data);
    return id;
}
/**
 * @function addInYArray
 * @group Utilities
 * @category Yjs
 *
 * @static
 * @description Adds the provided data in the provided parent array in the Yjs document.
 * @param {object} data - The data to append to the Yjs document.
 * @param {YArray} parentYArray - The YArray to which the data should be appended.
 * @param {number} [index] - The index to insert the data at. If omitted or invalid, it is appended at the end.
 * @returns {number} The index where the data was inserted.
 */
function addInYArray(data, parentYArray, index) {
    if (index == undefined || index > parentYArray.length) {
        index = parentYArray.length;
        parentYArray.push([data]);
    }
    else {
        if (index < 0)
            index = 0;
        parentYArray.insert(index, [data]);
    }
    return index;
}
/**
 * @function removeFromYArray
 * @group Utilities
 * @category Yjs
 *
 * @static
 * @description Remove the first occurrence of an entry from a YArray. Entries are matched by identity, so
 * pass the same object the array holds rather than an equal copy.
 * @param {unknown} entry - The entry to remove.
 * @param {YArray} parentYArray - The array to remove it from.
 * @returns {boolean} `true` if an entry was removed, `false` if it was not in the array.
 */
function removeFromYArray(entry, parentYArray) {
    const index = parentYArray.toArray().indexOf(entry);
    if (index < 0)
        return false;
    parentYArray.delete(index, 1);
    return true;
}
/**
 * @function deepObserveAny
 * @group Utilities
 * @category Yjs
 *
 * @static
 * @description Observes deeply for changes to any of the specified fields and invokes callback when any field
 * changes.
 * @param {YAbstractType} data - The Yjs type to observe.
 * @param {(fieldChanged: string | null, event: YEvent, target: YAbstractType) => void} callback - The function to
 * call when a matching field changes. `fieldChanged` is `null` for direct insertions/deletions on `data` itself.
 * @param {...string} fieldNames - List of field names to observe.
 */
function deepObserveAny(data, callback, ...fieldNames) {
    if (!data)
        return;
    const fields = new Set(fieldNames);
    data.observeDeep((events) => {
        for (const event of events) {
            const target = event.target;
            if (event.target === data && event instanceof yjs.YArrayEvent) {
                callback(null, event, target);
                return;
            }
            const parentMap = target._item?.parent;
            const key = target._item?.parentSub;
            for (const field of fields) {
                if ((event instanceof yjs.YMapEvent && event.changes.keys.has(field)) ||
                    (event instanceof yjs.YArrayEvent && parentMap instanceof yjs.Map && key === field) ||
                    (event.path?.some(segment => segment === field))) {
                    callback(field, event, target);
                    return;
                }
            }
        }
    });
}
/**
 * @function deepObserveAll
 * @group Utilities
 * @category Yjs
 *
 * @static
 * @description Observes deeply for changes to all specified fields and invokes callback only when all fields
 * have changed.
 * @param {YAbstractType} data - The Yjs type to observe.
 * @param {(event: YEvent, target: YAbstractType) => void} callback - The function to call when all fields change.
 * @param {...string} fieldNames - List of field names to observe.
 */
function deepObserveAll(data, callback, ...fieldNames) {
    if (!data)
        return;
    const fields = new Set(fieldNames);
    data.observeDeep(events => {
        const changedFields = new Set();
        for (const event of events) {
            const target = event.target;
            const parentMap = target._item?.parent;
            const key = target._item?.parentSub;
            for (const field of fields) {
                if ((event instanceof yjs.YMapEvent && event.changes.keys.has(field)) ||
                    (event instanceof yjs.YArrayEvent && parentMap instanceof yjs.Map && key === field) ||
                    (event.path?.some(segment => segment === field)))
                    changedFields.add(field);
            }
            if (changedFields.size === fields.size) {
                callback(event, target);
                return;
            }
        }
    });
}

/**
 * @function getEventPosition
 * @group Utilities
 * @category Geometry
 *
 * @description Read the pointer position out of an event, whichever kind it is. A {@link GradumEvent} yields
 * its scaled position, so the result already accounts for a panned or zoomed canvas; a native pointer event
 * yields raw client coordinates.
 * @param {Event} e - The event to read.
 * @returns {Point} The pointer position, or `undefined` for an event that carries none.
 */
function getEventPosition(e) {
    if (e instanceof GradumEvent)
        return e.scaledPosition;
    if (e instanceof PointerEvent)
        return new Point(e.clientX, e.clientY);
    return;
}

/**
 * @function closestPointOnEdge
 * @group Utilities
 * @category Geometry
 *
 * @description Find the point on a rectangle's outline nearest to a given point. Unlike
 * {@link closestPointOnAabb}, a point inside the rectangle is pushed out to the nearest edge rather than
 * returned as-is, so the result always sits on the border.
 * @param {Coordinate} pointer - The point to measure from.
 * @param {DOMRect} rect - The rectangle to measure against.
 * @returns {Point} A new point on the rectangle's outline; neither argument is modified.
 */
function closestPointOnEdge(pointer, rect) {
    const closestPoint = {
        x: trim(pointer.x, rect.right, rect.left),
        y: trim(pointer.y, rect.bottom, rect.top)
    };
    const axisFromSide = (side) => {
        if (side === exports.Side.top || side === exports.Side.bottom)
            return "y";
        if (side === exports.Side.left || side === exports.Side.right)
            return "x";
    };
    let closestSide = exports.Side.top;
    Object.values(exports.Side).forEach(side => {
        if (Math.abs(closestPoint[axisFromSide(side)] - rect[side])
            < Math.abs(closestPoint[axisFromSide(closestSide)] - rect[closestSide]))
            closestSide = side;
    });
    closestPoint[axisFromSide(closestSide)] = rect[closestSide];
    return new Point(closestPoint);
}
/**
 * @function pointInsideRect
 * @group Utilities
 * @category Geometry
 *
 * @description Check whether a point falls within a rectangle, with a tolerance band so a near miss still
 * counts — useful for hit-testing against a pointer, which rarely lands exactly on target.
 * @param {Coordinate} point - The point to test.
 * @param {DOMRect} rect - The rectangle to test against.
 * @param {number} [margin=5] - How far outside the rectangle still counts as inside, in pixels.
 * @returns {boolean} `true` if the point is inside the rectangle grown by `margin`.
 */
function pointInsideRect(point, rect, margin = 5) {
    return (point.x < rect.right + margin && point.x > rect.left - margin)
        && (point.y < rect.bottom + margin && point.y > rect.top - margin);
}

/**
 * @internal
 * @description The weight-to-sub-name mapping assumed for a font family when
 * {@link FontProperties.stylesPerWeights} is not given. Covers weights 100 through 900 in the naming
 * convention most distributed families follow, such as `Inter-SemiBoldItalic`.
 */
const defaultFamilyWeights = {
    900: { "Black": "normal", "BlackItalic": "italic" },
    800: { "ExtraBold": "normal", "ExtraBoldItalic": "italic" },
    700: { "Bold": "normal", "BoldItalic": "italic" },
    600: { "SemiBold": "normal", "SemiBoldItalic": "italic" },
    500: { "Medium": "normal", "MediumItalic": "italic" },
    400: { "Regular": "normal", "Italic": "italic" },
    300: { "Light": "normal", "LightItalic": "italic" },
    200: { "ExtraLight": "normal", "ExtraLightItalic": "italic" },
    100: { "Thin": "normal", "ThinItalic": "italic" },
};
/**
 * @internal
 * @function createFontFace
 * @description Build one `@font-face` rule for a single weight and style of a font. Each rule lists the same
 * URL under several formats so the browser can pick whichever it supports.
 * @param {string} name - The font family name to register.
 * @param {string} path - Path to the font file.
 * @param {string} format - The preferred format, listed first in the rule.
 * @param {string | number} weight - The weight the rule applies to.
 * @param {string} style - The style the rule applies to, such as `"normal"` or `"italic"`.
 * @returns {string} The `@font-face` rule as CSS text.
 */
function createFontFace(name, path, format, weight, style) {
    return css `
        @font-face {
            font-family: "${name}";
            src: url("${path}") format("${format}"), 
            url("${path}") format("woff"),
            url("${path}") format("truetype");
            font-weight: ${typeof weight == "string" ? "\"" + weight + "\"" : weight};
            font-style: "${style}";
        }`;
}
/**
 * @function loadLocalFont
 * @group Utilities
 * @category Font
 *
 * @description Register a local font with the document, so it can be used by family name in CSS. Generates
 * the `@font-face` rules and injects them as a stylesheet. Whether one file or a whole family is loaded is
 * inferred from the path — see {@link FontProperties}.
 * *Note: the passed object is filled in with the defaults it was missing, so it is modified in place.*
 * @param {FontProperties} font - Describes the font to load. Logs an error if `name` or `pathOrDirectory`
 * is missing.
 */
function loadLocalFont(font) {
    if (!font.name || !font.pathOrDirectory)
        console.error("Please specify font name and path/directory");
    const isFamily = getFileExtension(font.pathOrDirectory).length == 0;
    if (!font.stylesPerWeights)
        font.stylesPerWeights = isFamily ? defaultFamilyWeights : { "normal": "normal" };
    if (!font.format)
        font.format = "woff2";
    if (!font.extension)
        font.extension = ".ttf";
    if (font.extension[0] != ".")
        font.extension = "." + font.extension;
    stylesheet(Object.entries(font.stylesPerWeights).map(([weight, value]) => {
        const weightNumber = Number.parseInt(weight);
        const typedWeight = weightNumber ? weightNumber : weight;
        if (typeof value == "string")
            return createFontFace(font.name, font.pathOrDirectory, font.format, typedWeight, value);
        return Object.entries(value).map(([weightName, style]) => createFontFace(font.name, `${font.pathOrDirectory}/${font.name}-${weightName}${font.extension}`, font.format, typedWeight, style)).join("\n");
    }).join("\n"));
}

Object.defineProperty(exports, "YAbstractType", {
    enumerable: true,
    get: function () { return yjs.AbstractType; }
});
Object.defineProperty(exports, "YArray", {
    enumerable: true,
    get: function () { return yjs.Array; }
});
Object.defineProperty(exports, "YArrayEvent", {
    enumerable: true,
    get: function () { return yjs.YArrayEvent; }
});
Object.defineProperty(exports, "YDoc", {
    enumerable: true,
    get: function () { return yjs.Doc; }
});
Object.defineProperty(exports, "YEvent", {
    enumerable: true,
    get: function () { return yjs.YEvent; }
});
Object.defineProperty(exports, "YMap", {
    enumerable: true,
    get: function () { return yjs.Map; }
});
Object.defineProperty(exports, "YMapEvent", {
    enumerable: true,
    get: function () { return yjs.YMapEvent; }
});
Object.defineProperty(exports, "YText", {
    enumerable: true,
    get: function () { return yjs.Text; }
});
exports.$ = $;
exports.AnchorPoint = AnchorPoint;
exports.ApplyDefaultsMergeProperties = ApplyDefaultsMergeProperties;
exports.BasicInputEvents = BasicInputEvents;
exports.Color = Color;
exports.DefaultClickEventName = DefaultClickEventName;
exports.DefaultDragEventName = DefaultDragEventName;
exports.DefaultEventName = DefaultEventName;
exports.DefaultKeyEventName = DefaultKeyEventName;
exports.DefaultMoveEventName = DefaultMoveEventName;
exports.DefaultWheelEventName = DefaultWheelEventName;
exports.Delegate = Delegate;
exports.GradumBaseElement = GradumBaseElement;
exports.GradumClickEventName = GradumClickEventName;
exports.GradumConstrainer = GradumConstrainer;
exports.GradumContextManager = GradumContextManager;
exports.GradumDragEvent = GradumDragEvent;
exports.GradumDragEventName = GradumDragEventName;
exports.GradumElement = GradumElement;
exports.GradumEmitter = GradumEmitter;
exports.GradumEvent = GradumEvent;
exports.GradumEventManager = GradumEventManager;
exports.GradumEventName = GradumEventName;
exports.GradumHandler = GradumHandler;
exports.GradumHeadlessElement = GradumHeadlessElement;
exports.GradumInteractEventName = GradumInteractEventName;
exports.GradumInteractor = GradumInteractor;
exports.GradumKeyEvent = GradumKeyEvent;
exports.GradumKeyEventName = GradumKeyEventName;
exports.GradumMap = GradumMap;
exports.GradumModel = GradumModel;
exports.GradumMovable = GradumMovable;
exports.GradumMoveEventName = GradumMoveEventName;
exports.GradumNestedMap = GradumNestedMap;
exports.GradumNodeList = GradumNodeList;
exports.GradumObserver = GradumObserver;
exports.GradumOperator = GradumOperator;
exports.GradumProxiedElement = GradumProxiedElement;
exports.GradumQueue = GradumQueue;
exports.GradumRect = GradumRect;
exports.GradumSelector = GradumSelector;
exports.GradumTool = GradumTool;
exports.GradumView = GradumView;
exports.GradumWeakSet = GradumWeakSet;
exports.GradumWheelEvent = GradumWheelEvent;
exports.GradumWheelEventName = GradumWheelEventName;
exports.Listener = Listener;
exports.ListenerSet = ListenerSet;
exports.MathMLNamespace = MathMLNamespace;
exports.MathMLTags = MathMLTags;
exports.MetadataKey = MetadataKey;
exports.ModelStore = ModelStore;
exports.NonPassiveEvents = NonPassiveEvents;
exports.PlainStore = PlainStore;
exports.Point = Point;
exports.Reifect = Reifect;
exports.StatefulReifect = StatefulReifect;
exports.SvgNamespace = SvgNamespace;
exports.SvgTags = SvgTags;
exports.YStore = YStore;
exports.a = a;
exports.aabbCorners = aabbCorners;
exports.addInYArray = addInYArray;
exports.addInYMap = addInYMap;
exports.addRegistryCategory = addRegistryCategory;
exports.alphabeticalSorting = alphabeticalSorting;
exports.areEqual = areEqual;
exports.areSimilar = areSimilar;
exports.attachListenersAndBehaviors = attachListenersAndBehaviors;
exports.auto = auto;
exports.behavior = behavior;
exports.blindElement = blindElement;
exports.blobToUrl = blobToUrl;
exports.button = button;
exports.cache = cache$1;
exports.callOnce = callOnce;
exports.callOncePerInstance = callOncePerInstance;
exports.camelToKebabCase = camelToKebabCase;
exports.camelToSentenceCase = camelToSentenceCase;
exports.canvas = canvas;
exports.checker = checker;
exports.clearCache = clearCache;
exports.clearCacheEntry = clearCacheEntry;
exports.clearUrlParams = clearUrlParams;
exports.closestPointOnAabb = closestPointOnAabb;
exports.closestPointOnEdge = closestPointOnEdge;
exports.closestPointOnSegment = closestPointOnSegment;
exports.constrainer = constrainer;
exports.createProxy = createProxy;
exports.createYArray = createYArray;
exports.createYDoc = createYDoc;
exports.createYMap = createYMap;
exports.css = css;
exports.dataSignal = dataSignal;
exports.deepObserveAll = deepObserveAll;
exports.deepObserveAny = deepObserveAny;
exports.define = define;
exports.detachListenersAndBehaviors = detachListenersAndBehaviors;
exports.disposeEffect = disposeEffect;
exports.div = div;
exports.eachEqualToAny = eachEqualToAny;
exports.effect = effect;
exports.element = element;
exports.equalToAny = equalToAny;
exports.expose = expose;
exports.fetchSvg = fetchSvg;
exports.findRegistered = findRegistered;
exports.flexCol = flexCol;
exports.flexColCenter = flexColCenter;
exports.flexRow = flexRow;
exports.flexRowCenter = flexRowCenter;
exports.form = form;
exports.formatHHMMSS = formatHHMMSS;
exports.formatMMSS = formatMMSS;
exports.formatMmSs = formatMmSs;
exports.g = g;
exports.generateTagFunction = generateTagFunction;
exports.getAllRegistered = getAllRegistered;
exports.getConstructorChain = getConstructorChain;
exports.getDeclaringPrototype = getDeclaringPrototype;
exports.getEffectDisposer = getEffectDisposer;
exports.getEventPosition = getEventPosition;
exports.getFileExtension = getFileExtension;
exports.getFirstDescriptorInChain = getFirstDescriptorInChain;
exports.getFirstPrototypeInChainWith = getFirstPrototypeInChainWith;
exports.getPrototypeChain = getPrototypeChain;
exports.getRegisteredByCategories = getRegisteredByCategories;
exports.getRegisteredElements = getRegisteredElements;
exports.getRegisteredEntry = getRegisteredEntry;
exports.getRegisteredMvc = getRegisteredMvc;
exports.getSignal = getSignal;
exports.getSuperDescriptor = getSuperDescriptor;
exports.getSuperMethod = getSuperMethod;
exports.getUrlParam = getUrlParam;
exports.getVideoDuration = getVideoDuration;
exports.gr = gr;
exports.gradum = gradum;
exports.gradumify = gradumify;
exports.h1 = h1;
exports.h2 = h2;
exports.h3 = h3;
exports.h4 = h4;
exports.h5 = h5;
exports.h6 = h6;
exports.handler = handler;
exports.hasPropertyInChain = hasPropertyInChain;
exports.hasSeparatingAxisForPolygons = hasSeparatingAxisForPolygons;
exports.hashBySize = hashBySize;
exports.hashString = hashString;
exports.img = img;
exports.initializeEffects = initializeEffects;
exports.input = input;
exports.interactor = interactor;
exports.intersectSegments = intersectSegments;
exports.isNull = isNull;
exports.isPointInConvexPolygon = isPointInConvexPolygon;
exports.isTextEntry = isTextEntry;
exports.isUndefined = isUndefined;
exports.isolatedModelSignal = isolatedModelSignal;
exports.jsonToYjs = jsonToYjs;
exports.kebabToCamelCase = kebabToCamelCase;
exports.linearInterpolation = linearInterpolation;
exports.link = link;
exports.listener = listener;
exports.loadLocalFont = loadLocalFont;
exports.markDirty = markDirty;
exports.markDirtyPath = markDirtyPath;
exports.mod = mod;
exports.mutator = mutator;
exports.nestedModelSignal = nestedModelSignal;
exports.observe = observe;
exports.operator = operator;
exports.p = p;
exports.parse = parse;
exports.pointInsideRect = pointInsideRect;
exports.polygonsIntersect = polygonsIntersect;
exports.projectPolygonOntoAxis = projectPolygonOntoAxis;
exports.pushUrlParams = pushUrlParams;
exports.randomFromRange = randomFromRange;
exports.randomId = randomId;
exports.randomString = randomString;
exports.reattachListenersAndBehaviors = reattachListenersAndBehaviors;
exports.removeFromYArray = removeFromYArray;
exports.replaceUrlParams = replaceUrlParams;
exports.segmentIntersectsPolygon = segmentIntersectsPolygon;
exports.setSignal = setSignal;
exports.signal = signal;
exports.solver = solver;
exports.spacer = spacer;
exports.span = span;
exports.stringify = stringify;
exports.style = style;
exports.stylesheet = stylesheet;
exports.textToElement = textToElement;
exports.textarea = textarea;
exports.tool = tool;
exports.toolSignal = toolSignal;
exports.trackSignal = trackSignal;
exports.trim = trim;
exports.untrack = untrack;
exports.urlToBlob = urlToBlob;
exports.video = video;
