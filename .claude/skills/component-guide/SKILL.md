---
name: component-guide
description: Architecture and API guide for Gradum (the architecture) and Gradum Kit (its TypeScript toolkit). Covers elements, views, models, operators, handlers, interactors, tools, constrainers, signals, effects, observers, events and Y.js sync. Use this whenever creating, extending, reviewing or debugging code built on Gradum Kit - adding a component, feature, tool, interaction, layout, constraint or shared model, or deciding where a piece of behaviour should live. Explicit developer instructions always outrank it.
---

# Gradum Kit Component Guide

**Gradum** is the programming architecture: the concepts, principles and ways of organizing
Creative Support Tools (CSTs). **Gradum Kit** is the concrete TypeScript toolkit that
implements it: the classes, APIs, signals, effects and other mechanisms you write code with.
Part I covers Gradum only. Parts II and III cover Gradum Kit.

## How to use this guide

> **The developer's explicit instructions always take precedence over this guide's architectural
> recommendations. This guide describes Gradum Kit's intended programming model and provides
> useful defaults when implementation decisions are left open. Do not override, reinterpret, or
> resist an explicit architectural or implementation decision simply because another approach is
> recommended here.**

In practice:

1. **Follow explicit decisions.** If the developer asks for one class, a certain file layout, or
   a direct mutation, implement that. Don't add a lecture or a second version.
2. **Restructure when a new request makes it worthwhile.** A request sometimes shows that a small
   restructuring would help, such as abstracting two or three specific classes into a more general
   one. What to do depends on where the existing structure came from:
   - **The developer wrote it or asked for it, or you can't tell:** propose the restructuring and ask
     before doing it. Say what would change and what it makes easier. If they decline, implement the
     request within the current structure.
   - **Claude Code wrote it, and the developer never asked for that structure:** go ahead and
     restructure, then mention it in your summary. The conversation, or a `Co-Authored-By: Claude`
     line in the git history, can show this.

   In both cases, the reason is the request at hand, not only that this guide would have organized
   the code differently.
3. **Don't add abstractions because they are described here.** Every piece is optional.
4. **Use the guide where the request is silent.** It supplies defaults for open decisions. The
   conventions already present in the project come before those defaults.
5. **Explain real limitations.** If an instruction conflicts with how the toolkit works, say what
   the limitation is. Don't quietly build something else.

**How to read the examples.** Each example shows how one particular case was handled, under that
case's assumptions. Examples teach a way of thinking about a problem. They do not prescribe its
solution. A similar-looking request may deserve a different answer, so reuse the reasoning before
reusing the code.

**Wording.** "Typically", "consider" and "by default" mark recommendations. "Must", "never" and
"required" are reserved for technical requirements, where ignoring them breaks something.

## Table of contents

**Part I. Architectural Philosophy (Gradum)**

1. [Components as Fundamental Building Blocks](#1-components-as-fundamental-building-blocks)
2. [Components and Their Pieces](#2-components-and-their-pieces)
3. [Optionality, Composition, and Replaceability](#3-optionality-composition-and-replaceability)
4. [Extending Components Through Composition](#4-extending-components-through-composition)
5. [Views and Alternative Representations](#5-views-and-alternative-representations)
6. [Constrainers: Rules as Independent Pieces](#6-constrainers-rules-as-independent-pieces)
7. [Reuse Within and Across Applications](#7-reuse-within-and-across-applications)
8. [Incremental Architecture and Gradual Decomposition](#8-incremental-architecture-and-gradual-decomposition)

**Part II. Technical Reference (Gradum Kit)**

9. [Architecture Overview and Class Relationships](#9-architecture-overview-and-class-relationships)
10. [Elements](#10-elements)
11. [Views](#11-views)
12. [Models and State Management](#12-models-and-state-management)
13. [Operators](#13-operators)
14. [Handlers](#14-handlers)
15. [Interactors](#15-interactors)
16. [Tools](#16-tools)
17. [Constrainers](#17-constrainers)
18. [Shared Infrastructure and APIs](#18-shared-infrastructure-and-apis)

**Part III. Development Procedures and Patterns (Gradum Kit)**

19. [Starting a New Application](#19-starting-a-new-application)
20. [Organizing Components and Files](#20-organizing-components-and-files)
21. [Creating and Extending Components](#21-creating-and-extending-components)
22. [Implementing a New Feature](#22-implementing-a-new-feature)
23. [Changing Layouts and Representations](#23-changing-layouts-and-representations)
24. [Implementing a New Tool](#24-implementing-a-new-tool)
25. [Implementing Interactors](#25-implementing-interactors)
26. [Implementing Constraints](#26-implementing-constraints)
27. [Organizing UI Creation, Layout, and Listeners](#27-organizing-ui-creation-layout-and-listeners)
28. [Managing State and Data](#28-managing-state-and-data)
29. [Reusing and Sharing Pieces](#29-reusing-and-sharing-pieces)
30. [General Development Guidelines and Common Mistakes](#30-general-development-guidelines-and-common-mistakes)

---

# PART I. Architectural Philosophy

This part describes Gradum, independently of any toolkit, class or API.

## 1. Components as Fundamental Building Blocks

A Gradum application is a set of **components**. A component is anything the developer finds
useful to treat as a unit: something with an identity, and usually some state, appearance or
behaviour of its own.

A component can be:

- a visual object the user manipulates, such as a shape, a note or an image
- a container that holds other components, such as a workspace, a panel or a list
- an interface element, such as a button, a toolbar or a menu
- an interactive affordance, such as a handle or a slider
- something nonvisual, such as a playback clock, a session or a document

Nothing decides in advance what deserves to be a component. The same label can be plain content
inside a larger component in one application, and a component in another where users select, move
and style it. The developer draws those boundaries, according to what the application needs to
name, reuse, vary or manipulate.

Components can contain other components, and an application is itself usually one component that
contains the rest.

## 2. Components and Their Pieces

A component can be made of **pieces**. Each kind of piece answers a different question.

| Piece | Question it answers |
|---|---|
| **Element** | What is this component, and how does the rest of the application address it? |
| **View** | How is it represented? |
| **Model** | What does it know? |
| **Operator** | What can it do, or what feature does it have? |
| **Handler** | What logic does its data need? |
| **Interactor** | How does it respond to the user acting on it? |
| **Tool** | What does the user's current action mean when applied to something? |
| **Constrainer** | What must hold among these things? |

Take a shape that users place in a workspace:

- its **element** is the shape itself, with the properties others use: position, size, color
- its **model** stores those values
- its **view** draws it
- an **operator** lets it be locked
- an **interactor** gives it a resize handle
- a **constrainer**, probably owned by the workspace, keeps it inside the bounds
- a **tool**, belonging to no shape in particular, moves whatever it is applied to

These are conceptual responsibilities first. A shape that only needs a position and a color can be
one piece that does everything. Splitting is available when it helps, one piece at a time, and a
component with three pieces is not less finished than one with eight.

Some boundaries are easy to blur:

- **Operator and handler.** An operator belongs to the component and may involve its appearance
  and interaction. A handler belongs to the data and knows nothing of the representation.
- **Interactor and tool.** An interactor describes how *this component* responds. A tool describes
  what *an action* does, to whatever it meets.
- **Operator and constrainer.** An operator adds behaviour. A constrainer states a rule or
  relationship that other behaviours are held to.

## 3. Optionality, Composition, and Replaceability

**Optionality.** No piece is mandatory. A component has the pieces its requirements call for.

**Composability.** Pieces add up. A component gains a capability by receiving a piece, and the
existing pieces don't need to know about the new one.

**Reusability through contracts.** A piece is reusable to the degree that it relies on *what
something offers* rather than *what something is*. A moving action that needs "something with a
position" works on components that don't exist yet. One that needs "a shape" works on shapes.

**Replaceability.** When a piece has a clear responsibility, another piece with the same
responsibility can take its place: a compact view for a detailed one, a synchronized model for a
local one, a strict rule for a lenient one.

**Dynamic composition.** Composition is not limited to the moment a component is written. A
capability can be attached while the application runs, then removed. A component can gain editing
affordances only while selected, or change representation while keeping its identity and data.

None of these is a goal by itself. They are worth paying for where variation, reuse or change
is real or likely.

## 4. Extending Components Through Composition

When a component needs something new, ask what *kind* of thing it is. The kind suggests a place.

| What is being added | Typical place |
|---|---|
| Independent behaviour or feature | a new operator |
| A direct affordance, such as a handle | a new interactor |
| A different layout or appearance | a new view |
| A rule, or a relationship among objects | a new constrainer |
| A user action that can apply to things | a new tool |
| Logic on the data itself | a new handler |
| A change in how data is represented or stored | an extended or replaced model |
| A change in the public interface or identity | an extended or modified element |

For example, to make a shape lockable: locking is an independent feature, so an operator fits. The
shape's view and data stay as they were, and the same operator may later serve a panel.

These are defaults, not mandatory routes. **Modifying an existing piece is sometimes better:**

- the new behaviour is a small variation of one that already exists
- separating it would duplicate a significant amount of code
- it is so entangled with an existing piece that a boundary would be artificial
- the component is small, and one more method is clearer than one more concept

A useful test: would someone reading the component look for this in its own place, or expect it
where the related behaviour already is?

## 5. Views and Alternative Representations

A component's **identity and data** are separate from its **representation**. A note is the same
note whether shown as a full card, a compact card, or a line in a side panel.

Two consequences follow.

**One component can have different views.** A view decides the layout, so another layout can be
another view. The new view can *extend* an existing one when they share most of their structure, or
be *independent* when they share only the data. Extending keeps shared behaviour in one place.
Independence avoids inheriting structure only to undo it. If most of an extension cancels what it
inherits, independence is usually the better choice.

**One object can have several representations at once.** When the workspace shows an object and a
panel lists it, both represent the same data. Neither is the source of the other. An edit made
through either one changes the data, and both follow. Copying data between representations creates
two truths that have to be reconciled.

While only one representation exists, its component can keep the data to itself. The question of
sharing arises with the second one.

## 6. Constrainers: Rules as Independent Pieces

Many rules don't belong to a single action: objects stay inside their container, sizes align to a
step, two things remain attached. If each action enforced the rule, each would repeat it, and the
next action could forget it.

A **constrainer** is the piece that holds such a rule. It states *what must hold*, independently of
*what caused the change*. Whether an object was dragged, nudged with a key, or repositioned by a
command, the same constrainer applies the same rule. Actions stay simple, and the constrainer can be
added, replaced or suspended without touching them.

A constrainer belongs to a component and concerns a set of objects, often the ones that component
contains. The workspace's constrainer keeps every shape inside the bounds, so no shape has to know
about the bounds.

It can uphold its rule in three ways, alone or combined:

- **Check:** refuse an action that would break the rule. A locked shape can't be moved.
- **Adjust:** correct a value before it is used. A requested width becomes the nearest step.
- **Solve:** repair the situation after a change. A shape dropped outside the bounds is brought back in,
  and a shape attached to it follows.

Applying a constrainer to a given kind of change can still take some wiring. Independence means the
rule is written once, not that it applies itself everywhere by magic.

Not every validation needs a constrainer. A value that must stay between 0 and 1 belongs with that
value. A condition of one action belongs with that action. Constrainers earn their place when a rule
concerns several objects, or several ways of changing them.

## 7. Reuse Within and Across Applications

Pieces with clear contracts can travel: the same locking behaviour on shapes and panels, the same
moving action on everything with a position, the same alignment rule in two containers, the same
toolbar in two applications.

This is a possibility, not a requirement. A piece written for one component, using that component's
particulars, is perfectly good. Generality costs something: options, indirection, and guesses about
needs that may never come. Usually it is cheaper to write the specific piece, then generalize when
a second use shows what actually varies.

## 8. Incremental Architecture and Gradual Decomposition

How much to decompose depends on the size of what is being written.

- **Small:** start simple, with one piece in one file.
- **Large:** decompose from the start. When a component would take more than about 100 lines, give its
  distinct responsibilities their own pieces, each in its own file. Don't write everything in one file
  and leave the splitting for later.

The 100 lines are an order of magnitude, not a limit to count against. Split by responsibility, never
by length alone: a 130-line piece that does one thing can stay whole, while cutting it in two
arbitrary halves only makes it harder to follow.

A component that starts small can then grow through stages.

1. **Start simple.** One piece holds the state, appearance and behaviour.
2. **Extract what becomes distinct.** When the appearance needs a variant, it becomes a view. When
   data is shared or synchronized, it becomes a model. When a feature is wanted elsewhere, it
   becomes an operator.
3. **Replace what changes.** Once a responsibility has its own piece, that piece can be exchanged.

Each step answers a need that has appeared. Signals that a step is worth taking:

- the same code is about to be written a second time
- a part must vary while the rest stays the same
- a part must be turned on and off, or attached to something else
- a file is growing past about 100 lines, or the change being made will take it there
- a piece has become hard to read because it does unrelated things

Without such a signal, a small component can stay simple, including permanently.

---

# PART II. Technical Reference

Gradum Kit's API. Everything here is exported by `gradum-kit`. Anything prefixed `Gradum` is library
code. Other classes in the examples are application code. Imports are omitted for brevity.

## 9. Architecture Overview and Class Relationships

| Piece | Base class | Can reach | Typical responsibility |
|---|---|---|---|
| Element | `GradumElement` | view, model, emitter, all its pieces | custom HTML element, public API |
| View | `GradumView` | `element`, `model`, `emitter` | DOM structure and reactive rendering |
| Model | `GradumModel` | its data, its handlers | state and change notification |
| Store | `ModelStore` (`PlainStore`, `YStore`) | the data it is given | where a model's data lives |
| Operator | `GradumOperator` | `element`, `view`, `model`, `emitter` | one feature: logic and the UI it needs |
| Handler | `GradumHandler` | `model` only | model-level logic |
| Interactor | `GradumInteractor` | same as operator | event listeners, affordances |
| Tool | `GradumTool` | same as operator, for the element that *carries* it | what an action does to its target |
| Constrainer | `GradumConstrainer` | same as operator | rules over a list of objects |

```text
HTMLElement
└── GradumElement                     GradumModel ─ uses ─ ModelStore
                                                           ├── PlainStore
GradumView                            GradumHandler        └── YStore
GradumOperator
├── GradumInteractor                  GradumEmitter
├── GradumTool
└── GradumConstrainer
```

`GradumOperator` doesn't extend `GradumView`, but it has the same lifecycle: the same `setup*` phases,
`initialize()`, `detach()`, effects and ownership (§11). So operators, interactors, tools and constrainers
can all own DOM, as a view does. Code that must accept either kind of piece checks for both classes.

Other element bases:

- `GradumProxiedElement` wraps an HTML element instead of being one.
- `GradumHeadlessElement` has no DOM at all. Its `@listener`s need an explicit `target`.
- `GradumBaseElement` is the minimal base.

**Not every component has every piece.** A lone `GradumElement` subclass is a complete component
(§10.6).

### 9.1 Initialization order

`create()` builds the element, applies its properties, then calls `initialize()` once:

1. the **element's own** phases: `setupUIElements` → `setupUILayout` → `setupUIListeners` →
   `setupChangedCallbacks`
2. `setupUIElements` on the view, operators, interactors, tools and constrainers
3. `setupUILayout` on the same pieces
4. the view's listeners, changed callbacks and effects, then the same for each other piece
5. handlers
6. the **model**, last, so the callbacks registered above see the initial data
7. the element's own `@effect`s

Consequences:

- In the element's own `setup*` phases, the DOM built by the view and operators **does not exist
  yet**. For work that needs the finished component, override `initialize()` and put it after
  `super.initialize()`.
- In any piece's `setupUILayout`, every piece's `setupUIElements` has already run.

A piece added to an already initialized element initializes itself on the spot. A piece added *during* the pass, such as an
interactor a view adds from its `setupUIListeners`, is initialized in the same pass, with every phase.

## 10. Elements

### 10.1 Defining

```typescript
export class Note extends GradumElement<NoteView, object, NoteModel> {
  public static defaultProperties = {
    view: NoteView,
    model: NoteModel,
    operators: LockOperator,
    interactors: [ResizeInteractor, HoverInteractor]
  };

  @expose("model") public position: Point;
}

define(Note, "my-note");
```

`define(Class, elementName?, className?, options?)` registers the custom element. The tag defaults to
the kebab-cased class name. The decorator form is `@define(className, elementName?, options?)`, with
the class name as a string. Elements also receive the tag names of their
prototype chain as CSS classes, so a subclass of `my-note` can be styled through `.my-note`.

Defined classes go into a registry: `findRegistered(name, category?)`, `getRegisteredElements()`,
`getRegisteredMvc()`, `getAllRegistered()`.

### 10.2 Creating

```typescript
const note = Note.create({
  parent: document.body,
  data: {position: new Point(10, 20)},
  classes: "highlighted"
});
```

`create()` accepts the element's own fields, plus `parent`, `data`, `model`, `view`, `operators`,
`handlers`, `interactors`, `tools`, `constrainers`, `id`, `classes`, `style`, `text`, `children`,
`listeners`, `onClick`, and so on. Prefer it to `new`, which doesn't apply properties or
initialize.

Values are applied in this order: model, data, MVC pieces, base properties, remaining fields,
parent, then `initialize()`.

### 10.3 `defaultProperties` and inheritance

- **Single roles** (`view`, `model`) are overridden by the most derived value. A value passed to
  `create()` wins over both.
- **Plural roles** (`operators`, `handlers`, `interactors`, `tools`, `constrainers`) are **merged**
  across the class hierarchy and with `create()`. A subclass that lists one operator gets that one
  *plus* the inherited ones.

To *replace* an inherited piece, give the new one the same key (§13.2). The subclass's entry is added
first, and the inherited one is skipped with a console warning.

### 10.4 Exposing and communicating

`@expose(rootKey, exposeSetter = true)` forwards an element field to one of its pieces:

```typescript
@expose("model") public position: Point;
@expose("model", false) public id: string;     // assignments are ignored, with a warning
```

Dotted roots such as `"view.toolbar"` work, and methods can be exposed as well. The element is
the component's public surface, so outside code typically uses `note.position`, not
`note.model.position`.

Typed accessors for pieces, resolved from the field name (`lockOperator` → key `lock`):

```typescript
@operator() protected lockOperator: LockOperator;
```

`@handler()`, `@interactor()`, `@tool()` and `@constrainer()` work the same way. Reading one that
doesn't exist throws. For an optional piece, use `gradum(this).getOperator("lock")`.

For events other components subscribe to, expose a `Delegate`:

```typescript
public readonly onDelete: Delegate<() => void> = new Delegate();
```

### 10.5 Lifecycle, hierarchy and metadata

| Need | Use |
|---|---|
| Code needing the wired component | `initialize()`, after `super.initialize()` |
| Reacting to entering, leaving or moving in the DOM | `this.onAttach.add(fn)`, `onDetach`, `onAdopt` |
| Children | `gradum(this).addChild(x)`, `remChild`, `childrenArray` (§18.1) |
| An ancestor | `gradum(this).closest(Workspace)` or `closest("my-workspace")` |
| Small per-element flags | `gradum(this).metadata.set(value, key)`, `.get(key)` |

Prefer the delegates to overriding `connectedCallback` or `disconnectedCallback`. An override must call
`super`, or the element's defaults and delegates are skipped.

`metadata` is a small model attached to any element. It suits traits that shared code reads, such as
whether the object can be selected. Call `metadata.makeSignal(key)` if an effect must react to a key.

Read and write the traits tools know through `MetadataKey`, not through literal strings:

```typescript
gradum(card).metadata.set(true, MetadataKey.selectable);
```

- Core names `modifiable` (read as `false` when missing), `selectable` (when missing, `modifiable` answers)
  and `substrate`, for a surface others are placed on.
- An app whose data uses other names renames a key once, before anything reads it:
  `MetadataKey.selectable = "canSelect"`.
- A package that reads more traits adds them to the `MetadataKeys` interface by declaration merging on
  `"@gradum-kit/core"`, and gives each a name with `??=`, so a name the app set first is kept.
  `@gradum-kit/basic-tools` does this for its traits (§18.5).

### 10.6 Simple elements without a view or model

An element can do everything itself. A default model is created for its `@dataSignal` fields. An element
with no model gets a plain `GradumModel` only when something needs one: `data` given to it, or a piece's
`@dataSignal` read or written. That model is the element's own, shared by all its pieces:

```typescript
export class Panel extends GradumElement {
  @dataSignal() public position: Point = new Point();

  @effect protected updatePosition() {
    gradum(this).setStyle("transform", `translate(${this.position.x}px, ${this.position.y}px)`);
  }
}
define(Panel, "my-panel");
```

It can also use the `setupUI*` phases, `@listener`, operators and the rest. Operators and tools treat
it like any other component.

## 11. Views

### 11.1 Phases

| Method | Intended for | `super` call |
|---|---|---|
| `setup()` | very early setup, inside the constructor | recommended |
| `setupUIElements()` | creating child elements and storing references | recommended |
| `setupUILayout()` | adding children to the DOM | recommended |
| `setupUIListeners()` | DOM and event listeners | **required** in operators, interactors, tools and constrainers, where it attaches `@listener`/`@behavior` |
| `setupChangedCallbacks()` | emitter callbacks, observers, model callbacks | **required** everywhere but in elements: it starts the `@effect`s |

Calling `super` everywhere is the simple habit that is always right.

- Subclass **field initializers run after `setup()`**, so fields don't have their values there.
- `setup()` currently runs **twice** in tools and constrainers. Keep it idempotent.

The phases are separate for two reasons. Pieces can rely on each other's DOM (§9.1), and a subclass
can override one concern without repeating the rest (§27).

### 11.2 Reactive rendering with `@effect`

```typescript
@effect protected updateLabel() {
  this.labelElement.textContent = this.model.label;
}
```

An effect runs once when it starts, records every signal it reads, and reruns when one changes.
Reruns are batched in a microtask, so several writes in a row cause one rerun and **the DOM is not
updated synchronously after an assignment**.

- Only signals *read during the run* are tracked. Read them before any early return that depends on
  something else.
- `untrack(() => ...)` reads without subscribing.
- Never call one `@effect` method from another. The caller also subscribes to everything the callee
  reads. Move shared code to a plain method.
- `@effect` is started on elements, views, operators, interactors, tools, constrainers and
  handlers. It is **not** started on models.
- `effect(fn)` is the standalone form. It returns a function that disposes it.
- One `@effect` of an instance can be handled by its method name: `initializeEffects(this, "updatePosition")`
  starts it, or runs it again at once, `disposeEffect(this, "updatePosition")` stops it, and
  `getEffectDisposer(this, "updatePosition")` gives a function that stops it. Without a name, they act on all of
  them. Running an effect at once is how to have the DOM up to date before the microtask, for example right
  after pointing a component at a new object.

### 11.3 Replacing a view

```typescript
Note.create({view: CompactNoteView, data});   // at creation
note.view = CompactNoteView;                   // later
gradum(note).removeView();
```

Replacing a view on an initialized element detaches the view, operators and interactors, then rebuilds
them around the new view. Data and identity remain.

### 11.4 Ownership and cleanup

When a piece is detached, Gradum Kit removes or disposes what it created **during setup**:

- nodes added with `gradum(...).addChild` / `addChildBefore`
- observers created by `generateObserver` / `generateDeepObserver`
- emitter subscriptions
- `@listener` and `@behavior` bindings, and effects

Nodes added later can be registered with `this.own(node)`. Timers, `window` listeners, subscriptions to
`Delegate`s, and state written onto other objects remain the piece's own to undo, in `detach()`:

```typescript
public detach() {
  clearTimeout(this.timeout);
  return super.detach();
}
```

Attaching the piece again rebuilds it, on the element it is attached to: a piece is given its element when
it is attached and loses it when it is taken off, so an interactor whose `target` was not set listens on
whichever element it is attached to now.

## 12. Models and State Management

### 12.1 Defining a model

A model's class says what it knows. Where its data lives is decided by the data it is given, through its
store (§12.10):

| Data | Store | Use when |
|---|---|---|
| plain objects, arrays, `Map`s | `PlainStore` | state local to this client |
| `YMap` / `YArray` | `YStore` | state synchronized or persisted through Y.js |

```typescript
export class NoteModel extends GradumModel {
  @dataSignal() public position: Point = new Point();
  @dataSignal() public label: string = "Untitled";
}

const model = NoteModel.create({data: {label: "Hi"}, initialize: true});
```

Creating the model through its element is more common: `Note.create({data})`. Standalone models need
`create({..., initialize: true})`; the option is ignored by the constructor.

`GradumModel.from(data)` gives a proxy that reads like the plain object, with the model at `$model`.

The same class serves both kinds of data:

```typescript
NoteModel.create({data: {label: "Hi"}});      // local
NoteModel.create({data: notes.get("a")});     // synchronized
```

### 12.2 Signal decorators

| Decorator | Stored in | Meaning |
|---|---|---|
| `@signal` | the instance | reactive, transient: hover, locked, open |
| `@dataSignal(...keys)` | the model's data | reactive and part of the data. Key defaults to the field name |
| `@nestedModelSignal(...keys)` | a nested model | reads return a model for that sub-data. Assign data, or a model to share |
| `@isolatedModelSignal(...keys)` | a nested model | the same, without writing into the parent's data |
| `@toolSignal(toolName?)` | the tool | one value per tool name, whichever element uses the tool (§16.7) |

- A `@dataSignal` initializer is a **default**, written only when the key is undefined.
- Signals compare by assignment. Mutating an object in place (`list.push(x)`) notifies nobody. Assign a
  new value, or call `markDirty(target, key)`. `Point` is immutable, so `position.add(delta)`
  already gives a new value.
- On an element, view or operator, `@dataSignal` uses the attached model's data.

Programmatic equivalents: `signal`, `effect`, `getSignal`, `setSignal`, `trackSignal`, `markDirty`,
`markDirtyPath`, `untrack`, `initializeEffects`, `disposeEffect`, `getEffectDisposer`.

### 12.3 `@auto`: shaping a setter

`@auto()` stores a setter's value and generates its getter. It can be combined with `@signal`:

```typescript
@signal @auto({preprocessValue: (value: number) => Math.min(1, Math.max(0, value))})
public set opacity(value: number) {}
```

| Option | Effect |
|---|---|
| `defaultValue` / `defaultValueCallback` | value returned while unset |
| `initialValue` / `initialValueCallback` | value assigned at construction |
| `preprocessValue` | transform before storing |
| `callBefore` / `callAfter` | side effects around storing |
| `cancelIfUnchanged` | skip identical values (**on by default**) |
| `setIfUndefined` | run the setter when the value is read while undefined |
| `executeSetterBeforeStoring` | run the setter's body before storing, not after |
| `returnDefinedGetterValue` | return the value of a getter you defined |
| `override` | replace an inherited accessor |

The setter's body runs on assignment only. To react to signals, use `@effect`.

### 12.4 Reading and writing

Keys form a path: the **value comes first, keys follow**.

| Method | Purpose |
|---|---|
| `get(...keys)`, `has(...keys)` | read |
| `set(value, ...keys)` | write |
| `add(value, ...keys)` | insert at a key or index, shifting later entries of an array |
| `push(value, ...keys)` | append, returning the index, or a random key for maps |
| `delete(...keys)` | remove |
| `nest(...keys)` | the model wrapping that entry, created once and reused |
| `setNested(model, ...keys)`, `getNested`, `removeNested` | place, read or unlink a nested model |
| `keys`, `values`, `entries`, `dataSize`, `toJSON()` | inspect |

`modelConstructor` decides the class of nested models:

```typescript
export class NotesModel extends GradumModel {
  public modelConstructor = NoteModel;   // nest(id) returns a NoteModel
}
```

Writing through the parent (`parent.set(value, "notes", id)`) and through the nested model
(`parent.notes.set(value, id)`) are equivalent.

### 12.5 Change propagation

```text
model.label = "New"
  ├─ effects that read model.label rerun (microtask)
  ├─ model.onKeyChanged fires (value, ...keys)
  ├─ emitter.addKey(callback, "label") callbacks fire
  ├─ matching observers update
  └─ with bubbleChanges on, the parent model announces it too
```

- `onKeyChanged` fires when a key changes.
- `onDataChanged(old, new)` fires when the whole data object is replaced. On creation it fires
  *before* `initialize()`, and only listeners added in the model's `setup()` hear it.
- A change is announced by the model it was made through, and by the model nested deepest at its path.
  A change made directly on Y.js data, or by another client, is announced by the latter. `bubbleChanges`
  (off by default) makes a model also announce its nested models' changes, under the full path: changing
  `x` in the model nested at `a` is announced as `a`, `x`.
- `enabledCallbacks = false` silences a model's callbacks and observers.

### 12.6 Observing collections

An observer keeps one instance per entry of a collection. It typically lives in a view's
`setupChangedCallbacks`:

```typescript
this.notesObserver = this.model.notes.generateObserver({
  onAdded: (data, self, id) => Note.create({model: this.model.notes.nest(id) as NoteModel, parent: this.element})
});
```

| Callback | Signature | Default |
|---|---|---|
| `onAdded` | `(data, self, ...keys) => instance` | none |
| `onUpdated` | `(data, instance, self, ...keys)` | sets `instance.data` and `dataId` |
| `onDeleted` | `(data, instance, self, ...keys)` | removes the instance from the observer and the DOM |

- `onAdded` fires for entries already present, and `onUpdated` follows it immediately.
- A custom `onDeleted` **replaces** the default, so it has to call `self.remove(...keys)`.
- `replaceOnUpdate(prev, next, instance, self, ...keys)` returns `true` to recreate the instance.
- Other options: `onInitialize`, `onDestroy`, `customConstructor`, `initialize`.

Keys after the options choose the depth: `generateObserver({...}, GradumModel.ALL)` observes entries one
level deeper, and `generateObserver({...}, "groupId")` the entries of one child.
`generateDeepObserver` also reports every deeper level.

An observer is a nested map of instances: `get(...keys)`, `has`, `values`, `size`, `getKey(instance)`,
`remove(...keys)`, `detach(...keys)` (forget without removing), `clear()`, `destroy()`.

### 12.7 Sharing models

Several elements can attach to the **same model instance**:

```typescript
Note.create({model, parent: workspace});
NoteEntry.create({model, parent: sidebar});
```

Both stay current, whichever one is edited. `model.attachedElements` lists them, and
`model.detach(element)` releases one.

With plain data, share the **model instance**. Two `GradumModel`s created from the same object both see
its values, but a change made through one doesn't notify the other.

A model can hold an application's whole collection of objects, with representations generated from it
(§28.4).

### 12.8 Y.js data

```typescript
const {doc, map} = createYDoc("content", {notes: createYMap({})});
const notes = map.get("notes") as YMap;

notes.set("a", createYMap({label: "Hi"}));
```

- A model given Y.js data observes it, so local edits, remote edits and direct Y.js calls all arrive
  through the same signals and observers.
- Unlike plain data, the same `YMap` can be wrapped by several models. They stay consistent through Y.js.
- Y.js stores serializable values only. For another type, add a mapping to the store, and declare the
  field's type so it reads back as that type:

```typescript
YStore.addMapping({
  type: Point,
  encode: (point: Point) => ({x: point.x, y: point.y}),
  decode: (raw) => new Point(raw.x, raw.y)
});

export class LineModel extends GradumModel {
  @dataSignal({type: Point}) public start: Point = new Point();   // a Point here, {x, y} in the document
}
```

- Helpers: `createYDoc`, `createYMap`, `createYArray`, `jsonToYjs`, `addInYMap` (async, generates an
  id), `addInYArray`, `removeFromYArray`, `deepObserveAny`, `deepObserveAll`. Nested plain objects
  aren't converted by `createYMap`. Use `jsonToYjs` for that.

Nested models work as with plain data, so a synchronized collection can be observed through
`@nestedModelSignal` and `nest(id)` (§12.6). Alternatively, give each entry's element its own `YMap`:

```typescript
// The element's model was created with {data: notes}
this.model.generateObserver({
  onAdded: (data) => SyncedNote.create({data, parent: this.element})
});
```

### 12.9 Escape hatches

`model.data` is the raw data. Writing to a plain object through it notifies nobody. Direct Y.js calls
are fine, since the model observes them. `doc.transact(...)` groups several Y.js writes.

### 12.10 Stores

A `ModelStore` reads, writes and watches one kind of data. A model asks the registry for the
highest-priority store that claims its data: `PlainStore` (priority 0) claims plain objects, arrays and
`Map`s, and `YStore` (10) claims Y.js types. Each level of the data is claimed on its own, so a plain
model can hold a synchronized branch: the model nested at that branch uses `YStore`.

```typescript
GradumModel.register(VersionedYStore);              // outranks YStore: ten more than the highest
GradumModel.register(DraftStore, {priority: 5});
GradumModel.setPriority(DraftStore, 15);
GradumModel.unregister(DraftStore);
GradumModel.getStore(YStore).addMapping({...});     // the registered instance, to configure it
```

| Scope | Use |
|---|---|
| every model | `GradumModel.register(Store)`, before creating the models that should use it |
| one model and those nested in it | `model.register(Store)`. Asked before the global ones, applied at once, even while the model runs |
| one model, whatever its data | `Model.create({data, store: Store})`, or assign `model.store` |

A new store extends `ModelStore`, or a store it varies. It implements `claims` (static), `get`, `set`,
`insert`, `has`, `delete`, `keys`, `isList` and `createContainer`, and, if it reports changes made outside
models, sets `notifies` and implements `observe`. Its contract says whether several models over the same
data hear each other: `YStore` does, `PlainStore` doesn't (§12.7).

Within data held by one notifying store, only the top model subscribes, and passes each change to the model
nested at its path. Nested models therefore cost no subscription, whenever they are created.

## 13. Operators

### 13.1 Role and access

An operator is one feature attached to one element: its logic, and the UI it needs. It reads
`this.element`, `this.view`, `this.model` and `this.emitter`, and `gradum(this)` targets the element.

Operators have the phases, effects and ownership described in §11. §22 builds a full one.

Type the operator's element as loosely as the feature allows, for example
`GradumOperator<Node>`, so that it can be attached to other components.

### 13.2 Adding, finding and removing

```typescript
static defaultProperties = {operators: LockOperator};       // by class
Note.create({operators: [LockOperator, TagOperator]});       // merged with the defaults

gradum(note).operators = TagOperator;                        // adds, doesn't replace
gradum(note).addOperator(TagOperator);                       // the same, one at a time
gradum(note).replaceOperator(OtherTagOperator);              // takes the place of whatever holds its key
gradum(note).getOperator("tag");
gradum(note).removeOperator("tag");                          // its UI and listeners go with it
```

`addOperator` and the plural setters accept a class or an instance you configured yourself.
`addInteractor`, `addTool`, `addConstrainer` and `addHandler` do too.

**Configuring a piece: `create` and `curry`.** Every piece class (views, operators, interactors, tools,
constrainers, handlers) has both:

```typescript
// One piece, configured now and attached later
Timeline.create({operators: SelectionBoxOperator.create({boxProperties: {placement: "inside"}})});
gradum(note).addOperator(TagOperator.create({tag: "urgent"}));

// The class with values set in advance, where a class is expected: each element gets its own instance
static defaultProperties = {operators: SelectionBoxOperator.curry({boxProperties: {placement: "inside"}})};
```

- `create(values)` builds the piece with any of its fields, and nothing else happens until it is attached.
  Attaching it gives it its element, view, model and emitter, derives its key from its class, and
  initializes it as a piece listed by class would be.
- The values are assigned after the class's field initializers, so they win over them.
- A piece has no element before it is attached, and constructors don't take one. Don't read `this.element`
  in a constructor or a field initializer: the setup phases are the place.
- `curry(values)` gives a subclass that keeps the class's name, so its instances get the same key.
- A class whose body is only values can usually become a `create` or a `curry`. One that overrides a method
  stays a subclass, and has `create` and `curry` too.
- **A piece is in one place at a time.** Attaching one that is already attached elsewhere moves it, with a
  warning. A `create` used where a `curry` belongs, such as in `defaultProperties`, makes every element take
  the piece from the previous one, and warns each time.
- Values assigned before a piece is attached are kept for it: a `@dataSignal` value is written into the
  element's model, a constrainer's `active` applied once it is registered.

Pieces can go on any element, plain ones included: `gradum(div).addOperator(BadgeOperator)` works on a `div`
made without `create()`. A Gradum element initializes its pieces with itself; a plain element has no such
step, so a piece added to it initializes as it is added.

**Keys.** A piece's key is its class name without the role suffix, and without the element's class name if
that is its prefix: `LockOperator` → `lock`, and `NoteLockOperator` on `Note` → `lock`. A piece named
after its element alone keeps that name: `NoteConstrainer` on `Note` → `note`. Set
`public keyName = "..."` to choose it. Two pieces of one role can't share a key on an element.

`add*` tells you what it did. It returns `true` when the element has the piece afterwards: it was added, or
one of its class was already at that key and is kept. It returns `false`, with a warning, when the key holds
a piece of another class. So `add*` is safe to call whenever a piece is wanted, for instance on every
selection. To swap pieces, `replace*` detaches whatever holds the key and puts the new piece there.

### 13.3 The emitter

One element and its pieces share an emitter, which lets them cooperate without references to each
other:

```typescript
this.emitter.add("lockChanged", (locked: boolean) => ...);
this.emitter.fire("lockChanged", true);
this.emitter.addKey(value => ..., "position");   // model key changes
```

`fire` returns the last defined value returned by a callback. From outside, use `gradum(el).emitter`.

### 13.4 Dependencies

An operator can require other pieces, such as a particular view field. That is a legitimate choice for
component-specific features. It simply limits where the operator can go. Document the
requirement if it isn't evident from the types.

## 14. Handlers

A handler holds model-level logic. It sees `this.model` and no element or view.

```typescript
export class NotesHandler extends GradumHandler<NotesModel> {
  public duplicate(id: string): string {
    return this.model.push({...this.model.get(id)}) as string;
  }
}
```

List it in the `handlers` of the element, which attaches it to the model. Read it with
`model.getHandler("notes")` or `@handler()`. For a model used without an element, call
`model.addHandler(NotesHandler.create())`: the key is derived from the class there as well, `notes` here, and
the handler is given the model. It is initialized as it is added if the model already is, otherwise when the
model initializes. Handlers support `setup()`, `initialize()` and `@effect`.

Prefer a method on the model while there are only a few. A handler becomes useful when a group of
operations forms its own subject, or is reused by several models. If the logic needs the element, it is
an operator.

## 15. Interactors

An interactor is an operator specialized in listening.

```typescript
export class HoverInteractor extends GradumInteractor<Node> {
  @listener() protected mouseenter() { gradum(this).toggleClass("hovered", true); }
  @listener() protected mouseleave() { gradum(this).toggleClass("hovered", false); }
}
```

| Field | Meaning |
|---|---|
| `target` | node the listeners are bound to. Defaults to the element. Reassigning rebinds |
| `toolName` | only listen while that tool is active |
| `manager` | event manager to use |
| `options` | listener options, such as `{capture: true}` |

To listen elsewhere, override `target` as an accessor: `public accessor target = document;`. A target that
depends on the element is read when the listeners are bound, after attaching, so a getter works and follows
the interactor to another element: `public get target() {return this.element?.inputElement;}`. So does
assigning `this.target` in a setup phase, which runs again on each attach. A field initializer reading
`this.element` does not: there is no element yet when it runs.

`@listener()` takes its event from the method's name: `click`, `dragStart`, `keyPressed`. Or be
explicit: `@listener({type, target, toolName, options})`. It also works on elements, views and
operators.

**Interactor or tool?** An interactor belongs to a component and responds to what happens on *it*,
whatever the tool, unless `toolName` is set. A tool belongs to an action and applies to *any* target. A
resize handle is an interactor that gives a component an affordance. What dragging it *does* can be a
tool, which the handle embeds (§25).

Interactors can own UI through the usual phases.

## 16. Tools

### 16.1 Defining

```typescript
export class MoveTool extends GradumTool {
  public toolName = "move";

  @behavior() public drag(e: GradumDragEvent, target: Node, options: ToolBehaviorOptions) { ... }
}
```

`@behavior()` maps a method to an event, as `@listener()` does. Its arguments are the event, the object
the tool is being applied to, and options including `isEmbedded`, `embeddedTarget` and `originalTarget`.

To repeat an action on other objects, such as a selection, call
`gradum(other).executeAction(type, toolName, event, undefined, original, manager)`. `originalTarget` is then the
object the action was first performed on, and the target itself otherwise. A tool that compares the pointer with
an object, to get an angle for example, should **measure from `originalTarget` and apply to the target**.

### 16.2 Carrying, activating, applying

Attaching a tool to an element makes that element **carry** it:

```typescript
GradumButton.create({text: "Move", tools: MoveTool, parent: toolbar});
```

Clicking the carrier activates the tool. Its behaviours then apply to whatever the user acts on.

| Member | Meaning |
|---|---|
| `toolName` | identity. Elements carrying the same name share one tool |
| `activationEvent`, `clickMode`, `key` | how it is activated, and for which button or key |
| `customActivation(element, manager)` | replaces the default click activation. An empty method disables it |
| `onActivate` / `onDeactivate` | the tool became, or stopped being, current |
| `onEngage(target, toolInstance)` / `onDisengage` | this carrier's tool starts or stops being the one applied. `toolInstance` is the carrier's own instance |
| `activeClasses`, `activeClassesTarget` | classes applied while active |
| `embeddedTarget` | object the tool always applies to |

Programmatic activation: `tool.activate()` and `tool.deactivate()`, or
`GradumEventManager.instance.setTool(carrier, ClickMode.left)`, with `getCurrentToolName()`, `onToolChange` and
`tool.active`. A tool needs no component: `SelectTool.create().activate()` gives it an element of its own, kept off
the page, so a screen can drag and select with no toolbar.

> **Each carrier keeps its own fields.** Behaviours run on the tool instance of the carrier being used,
> so four resize grips carrying one `"resize"` tool can each have their own `anchor` and `axis` as plain
> fields, with no `onEngage` to copy them anywhere. A subclass carrying the same name runs its own overrides.
> A setting that is the same for every carrier belongs in a `@toolSignal` (§16.7). A variant that should exist
> beside the original needs its own `toolName`, which `curry()` gives it (§16.8).

**How a behaviour is chosen.** A tool name keeps one behaviour per event type and method name, from the first
carrier that brings it. When the tool is applied, for each of them:

- if the instance of the carrier being used declares a `@behavior` of that name for that event, its own
  method runs, on it;
- otherwise the registered behaviour runs, on the instance that registered it. Carriers that don't declare a
  behaviour share the ones that exist, including those added with `gradum(el).addToolBehavior(...)`, which
  have no method name and always run as given.

Two different implementations of one method name for one tool name, in two classes carrying it, log a
warning: they work as described above, but which one runs then depends on the carrier being used. Give them
different method names, or different tool names, unless the override is meant. `getToolInstance(toolName)`
gives the instance of the carrier engaged, or else the first registered.

`gradum(carrier).removeTool(toolOrKey)` takes a tool off its carrier: the element stops activating it,
and if it was the current tool, there is none anymore. The tool's behaviours keep working for its other
carriers. `gradum(el).unmakeTool(toolName?)` does the same for a tool made with `makeTool`.

### 16.3 Embedded tools

An embedded tool acts on a fixed target whenever its carrier is used, with no activation:

```typescript
gradum(handle).embedTool(target);   // the handle must already carry a tool
```

Using the carrier never makes its tool the current one, so a handle needs no `customActivation`. If
another tool is active, it is offered the event first, with the handle as its target.

The embedded tool is applied as an active tool would be: to the target first, then to the target's
parents in turn, until a behaviour returns `Propagation.stopPropagation`. So a handle can be given
whatever was pressed, such as a label inside an object, and the object still gets its turn. If none
handles the event, it continues from the carrier. An object that ignores the tool, or is inside one that
does (§16.5), is skipped.

The target can change at any time. To act on whatever is under the pointer, set it as each press
begins, from a capturing listener on `interact`. `embedTool(undefined)` leaves the carrier with no
target, and so acting on nothing.

### 16.4 Propagation

A behaviour or listener returning nothing **lets the event continue**. Return
`Propagation.stopPropagation` once the event has been handled, otherwise the parents' turn comes next.

| Return value | Effect |
|---|---|
| `Propagation.propagate`, or nothing | continue |
| `Propagation.stopPropagation` | stop after this step, so that parents don't receive it |
| `Propagation.stopImmediatePropagation` | also skip remaining handlers in this step |

Dispatch has two passes along the event's path:

1. **Capture, root → target.** Only listeners bound with `{capture: true}`. Stopping here cancels the
   second pass.
2. **Bubble, target → root.** Everything else, *including tool behaviours*.

On each object in the bubble pass, the order is:

1. listeners bound to the active tool
2. the active tool's behaviours
3. the embedded tool, if the object has one
4. ordinary listeners

Each step runs only if the previous one let the event continue. So a tool that handles an event and
stops it also prevents ordinary listeners on that object. Move events are an exception: they go once
through the stack under the pointer, topmost first.

### 16.5 Excluding objects

`gradum(el).ignoreTool("move")` and `ignoreAllTools(true)` exempt an object **and everything inside
it**. `isToolIgnored(name)` asks.

### 16.6 Selection and context

`GradumContextManager.instance` holds the objects the user is currently working with. Each event manager has
its own context manager, at `eventManager.contextManager`, and `instance` is the default event manager's.
Assign another one there to replace or share it.

| Member | Purpose |
|---|---|
| `set(obj)`, `add(obj)`, `remove(obj)`, `clear()` | change the context |
| `has(obj)`, `objects`, `size`, `apply(fn)` | read it. `has`, `objects` and `size` are reactive |
| `onChange` | fired with `(object, inContext)` for each object that enters or leaves |
| `closest(type)`, `closestAll(type)` | ancestors of the context's objects |
| `updateSelected` | whether to update `gradum(obj).selected` (default true) |
| `removeDescendants` | whether removing an object also removes those inside it |
| `removeOnDetach` | whether a node leaving the document also leaves the context (default true) |

Pieces react through `gradum(el).onSelected`, or the `selected` class. To follow the selection as a whole,
subscribe to `onChange`, or read `objects` in an `@effect`. A **model** can be added as
well. All its attached elements are then marked selected, which suits an object shown in several places.

### 16.7 Values that belong to a tool

`@toolSignal()` makes a member a signal whose value belongs to a tool, not to one instance of it. Every
carrier of the tool, and anything else that declares it for that tool, reads and writes the same value,
under the same event manager:

```typescript
export class BucketTool extends GradumTool {
  public toolName = "bucket";
  @toolSignal() public color: Color = Color.from("#3b82f6");

  @effect protected updateBorder() {           // runs on every carrier
    gradum(this).setStyle("borderColor", this.color.toString());
  }
}

export class ColorPreview extends GradumElement {
  @toolSignal("bucket") public color: Color;   // follows the bucket's color, and can change it
}
```

- On a tool, it belongs to that tool. Elsewhere, to the tool named, or else to the first tool of the
  element.
- The first starting value is kept. Declare the member without one outside the tool, to leave it to the
  tool.
- `tool.toolSignals` gives their current values, by name.

### 16.8 Variations of a tool

`curry(properties)` makes a variation of a tool class, with some of its properties set in advance. The
variation is a tool of its own: it has its own name, its own `@toolSignal` values, can sit beside the
original in a toolbar, and can be curried again.

```typescript
const GreenPaintTool = BucketTool.curry({toolName: "greenPaint", color: Color.from("#2e9e4f")});
GradumButton.create({text: "Green", tools: GreenPaintTool, parent: toolbar});

// The tool as the user has set it up, kept as a variation
const Kept = BucketTool.curry(bucket.toolSignals);
```

- Only the tool's own properties are accepted, with their types. Without a `toolName`, one is generated
  from the original's.
- A variation is ignored wherever the original is (§16.5), unless curried with `inheritIgnore: false`.
- `tool.curryOf` is the name of the tool it was curried from, and `undefined` for one that wasn't.
  `gradum(el).toolIsCurryOf(toolName?)` gives the same for a tool of an element, its first by default.
- A setting the variation fixes is best left without a control: a green paint has no color to pick.
  Let the tool read its own value, and show the control only when it is meant to change.

`create` is the other way to configure a tool, for one carrier: `ResizeTool.create({anchor, axis})` gives a
grip a resize tool of its own, under the usual name. Settings that belong to each carrier, such as `anchor`,
`axis` and `space`, go there. A `@toolSignal` given to `create` warns, since those values belong to the tool's
name and the first carrier sets them: curry the tool to give it its own. In short, `create` configures a
carrier's tool, `curry` makes a tool with an identity of its own.

## 17. Constrainers

### 17.1 Three mechanisms

| Decorator | Timing | Answers | Return value |
|---|---|---|---|
| `@checker()` | before an event is handled, or on `check()` | is this allowed? | `false` blocks it |
| `@mutator()` | only when code calls `mutate()` | what should this value become? | the new value |
| `@solver()` | after an event is handled, or on `solve()` | is everything in order? If not, repair it | optional propagation |

```typescript
export class BoundsConstrainer extends GradumConstrainer<Node> {
  public constrainerName = "bounds";

  @solver() protected keepInside(properties: ConstrainerCallbackProperties) { ... }
  @checker() protected allowed(properties: ConstrainerCallbackProperties) { return true; }
  @mutator() protected clamp(properties: ConstrainerMutatorProperties) { return properties.value; }
}

const constrainer = gradum(workspace).getConstrainer("bounds");
constrainer.mutate({mutation: "clamp", value: 12});
```

**`constrainerName` is required.** Without it, nothing is registered, and no error appears.

Callbacks receive `{constrainer, constrainerHost, target, event, eventType, eventTarget, toolName,
eventOptions, manager}`. In solvers, `target` is the object being processed and `eventTarget` the one
the user acted on. In event checkers, use `eventTarget`.

### 17.2 Objects, queue and order

| Member | Meaning | Default |
|---|---|---|
| `objectList` | objects concerned | live children of the element |
| `triggerList` | objects whose events start a solve | the object list |
| `defaultQueue` | objects processed on each solve | the object list |
| `priority` | order among constrainers, lower first | 10 |
| `maxPasses` | times an object can be processed in one solve | 5 |
| `active` | whether it is applied | true |

The event's target is processed first, then the queue. With `defaultQueue = []`, only the target
is. Use `queue(...)` to request others, and `getObjectPasses(obj)`, `getObjectData(obj)` and
`setObjectData(obj, data)` for per-solve state.

### 17.3 When solvers run

Solvers run automatically **while an event is dispatched through a tool**, active or embedded, on a
trigger object or inside one. They don't run when a property is assigned in code, a remote
change arrives, or a shortcut acts on something outside the event's path. In those cases, ask:

```typescript
gradum(workspace).getConstrainer("bounds").solve({eventTarget: object});
```

- Solvers run several times per event. Write them to be **idempotent**, and assign only if the
  value differs.
- A programmatic solve has no `eventType`. A solver limited to certain events should let an undefined
  type through.
- Returning `Propagation.stopPropagation` skips the remaining solvers for that object.

### 17.4 Activation and removal

Set `constrainer.active`, or call `gradum(host).activateConstrainer(name)` / `deactivateConstrainer(name)`.

`onActivate` and `onDeactivate` are called when the state actually changes. They aren't called when the
constrainer is created, although it starts out active. `removeConstrainer` turns it off first, then its
solvers, checkers and mutators stop running. Adding it again sets it up anew.

## 18. Shared Infrastructure and APIs

### 18.1 The `gradum()` selector

`gradum(x)` wraps any object and returns the same wrapper each time. `g`, `gr` and `$` are aliases. On a
view, operator or other piece it targets the **element**, so `gradum(this)` works in all of them.
`gradum(obj, true)` targets the object itself.

| Area | Members |
|---|---|
| Hierarchy | `parent`, `children`, `childrenArray`, `siblings` (and their `Element`, `Node` and `virtual` forms), `addChild`, `addChildBefore`, `addToParent`, `remChild`, `removeAllChildren`, `remove`, `childAt`, `indexOfChild`, `hasChild`, `indexInParent`, `closest`, `findInParents`, `findInSubTree`, `bringToFront`, `sendToBack`, `childHandler` |
| Style, class | `setStyle`, `setStyles`, `appendStyle`, `closestRoot`, `addClass`, `removeClass`, `toggleClass`, `hasClass` |
| Selection | `selected`, `onSelected`, `defaultSelectedClasses` |
| Events | `on`, `onTool`, `removeListener`, `removeAllListeners`, `hasListener`, `executeAction`, `preventDefaults`, `bypassManagerOn`, `hitResolver` |
| Element | `setProperties`, `setAttribute`, `removeAttribute`, `focus`, `blur`, `clone`, `destroy`, `feedforward` |
| Pieces | `model`, `view`, `emitter`, `metadata`, `data`, `dataId`, `dataIndex`, and `add*` / `replace*` / `get*` / `remove*` per role |
| Tools | `makeTool`, `unmakeTool`, `isTool`, `applyTool`, `embedTool`, `getToolNames`, `toolIsCurryOf`, `ignoreTool`, `ignoreAllTools`, `isToolIgnored`, `addToolBehavior`, `onToolActivate`, `onToolEngage` |
| Constrainers | `makeConstrainer`, `addSolver`, `addChecker`, `addMutator`, `solveConstrainer`, `checkConstrainer`, `mutate`, `activateConstrainer`, `getConstrainerObjectList` |
| Transitions | `show(bool)`, `isShown`, `showTransition`, `makeDisplayTransition(display?)`, `applyReifect`, `toggleReifect` |
| Objects | `apply`, `applyDefaults`, `extract`, `getDifference`, `getIntersection` |

`closest` also takes the class of a piece, and returns the nearest element holding one:
`gradum(card).closest(SubstrateConstrainer)`. `closestPiece` runs the same search and returns the piece itself.
Both match by class, whatever key the piece is under, and climb out of painted objects through their hit
parent. `GradumEvent` and the context manager have both too, and the context manager's `closestAll` takes a
piece class as well.

`childHandler` redirects children to an inner node, so `addChild` on a component can fill its content
area. Use `show()` in preference to toggling `display`, so transitions apply. To show and hide through `display`,
assign `gradum(el).showTransition = gradum().makeDisplayTransition("flex")`, with the value it should show with.

`feedforward()` gives a temporary copy of an element, for previewing a result.

**Painted objects are children too.** An object with no DOM node, such as a shape drawn on a canvas, becomes a
*virtual child* with `gradum(canvas).addChild(shape)`, and every hierarchy member above handles it:

| | Everything | Elements | Nodes | Virtual objects |
|---|---|---|---|---|
| Parent | `parent` | `parentElement` | `parentNode` | `virtualParent` |
| Live children | `children` | `childElements` | `childNodes` | `virtualChildren` |
| Children array | `childrenArray` | `childElementsArray` | `childNodesArray` | `virtualChildrenArray` |
| Siblings | `siblings` | `siblingElements` | `siblingNodes` | `virtualSiblings` |

- Virtual children come first in `children`, and DOM children always stay over them.
- Members taking an index (`addChild`, `childAt`, `indexOfChild`, `removeChildAt`, `indexInParent`,
  `bringToFront`, `sendToBack`...) accept the list to count in, all children by default.
- Drawing them stays the app's job, for example by walking `virtualChildrenArray`.
- An element with virtual children gets a default `hitResolver`: the children under the pointer take part in
  event dispatch, topmost first, using their own `containsPoint(position)` or else `GradumRect.of`.
- A constrainer's default object list includes them, and `closest` climbs out of them through `parent`.

### 18.2 Events

Use `DefaultEventName` with `on()`. It resolves to the `gradum-*` events when the event manager handles
them, and to native names otherwise:

```typescript
gradum(button).on(DefaultEventName.click, () => {
  this.emitter.fire("toggleLock");
  return Propagation.stopPropagation;
});
```

`GradumEventName` holds the fixed `gradum-*` names, used for example to compare `eventType` in a solver.

| Event | Useful members |
|---|---|
| `GradumEvent` | `position`, `scaledPosition`, `target`, `keys`, `toolName`, `clickMode`, `inputDevice`, `closest(type)` |
| `GradumDragEvent` | the above, with `origins`, `positions`, `deltaPosition`, `scaledDeltaPosition` |
| `GradumWheelEvent` | `delta` |
| `GradumKeyEvent` | `keyPressed`, `keyReleased` |

- `DefaultEventName.interact` fires right before every other input event (clicks, keys, moves, drags, wheel),
  with the same data. `e.inputEventName` says which one it came with. It runs checkers but not solvers, since
  the event that follows does. Moves count too, so a hover fires it.
- Events travel through the hierarchy, so a listener on a container also hears its children. Compare
  `e.target` if only the container matters.
- `e.dispatchPath` lists everything the event went through, innermost first, painted objects reported by a
  `hitResolver` included. To ask which parts of an object a press started on, slice it up to the object
  (`e.dispatchPath.slice(0, e.dispatchPath.indexOf(object))`) rather than climbing from `e.target`, which
  only knows DOM nodes.
- Drags start after `moveThreshold` pixels, and keep the target they started on.
- A long press needs the pointer held `longPressDuration` milliseconds within `longPressTolerance` pixels of where
  it went down. The tolerance is its own, per device if wanted (`{touch: 24}`), so a finger that drifts past the
  drag threshold still holds: the long press then fires during the drag, which goes on.
- `manager.claimPress(owner, {onMove, onRelease, onCancel})` makes the press in progress the owner's for the rest
  of it, such as a menu following the press that opened it. The page then gets no more click, drag or long press
  from it, so nothing under the pointer is moved or clicked; a drag it had started gets its `dragEnd` first.
  `manager.pressOwner` says who has it. Prefer it to swallowing native events on `document`, which misses the
  events the manager assembles from them.
- `GradumEventManager.instance` configures the rest: `moveThreshold`, `longPressDuration`,
  `preventDefaultWheel`, `authorizeEventScaling`, `scaleEventPosition`, and `lock()` / `unlock()`.

For a container that pans or zooms, set `scaleEventPosition` to convert screen positions into its own
coordinates. `scaledPosition` and `scaledDeltaPosition` then follow. Without it, they equal the raw
values.

### 18.3 Choosing a communication channel

| Between | Typical channel |
|---|---|
| Data and rendering | signals and `@effect` |
| Pieces of one component | `emitter` |
| A component and the outside | fields and methods, `Delegate`s |
| A collection and its components | `GradumObserver` |
| Representations of one object | a shared model |
| A tool and its target | the target's methods and properties |

### 18.4 Data structures and ready-made components

Data structures: `Point` (immutable: `add`, `sub`, `mul`, `div`, `bound`, `round(step)`, `equals`),
`Color`, `GradumRect`, `Delegate`, `GradumNodeList`, `GradumMap`, `GradumNestedMap`, `GradumWeakSet`,
`GradumQueue`.

Enums used across the kit: `Axis` (`horizontal`, `vertical`, `both`, `none`), for a direction something
applies along, and `Space` (`scaled`, `screen`), for the coordinates a position or a delta is in. Both also
accept their string values, such as `"horizontal"`.

Components: `GradumButton`, `GradumIcon`, `GradumIconSwitch`, `GradumIconToggle`, `GradumInput`,
`GradumNumericalInput`, `GradumRichElement`, `GradumLabelElement`, `GradumSelect`, `GradumDropdown`,
`GradumDrawer`, `GradumPopup`, `GradumMarkingMenu`, `GradumSelectWheel`. `Reifect` and
`StatefulReifect` describe transitions between states.

For styling, a rich element's text element carries `gradum-rich-element-text`, whatever its tag, beside icons
carrying `gradum-icon`. A labelled element's `<label>` carries `gradum-label-element-label`, and the wrapper
around the rest `gradum-label-element-content`.

**Things shown over the page.** `lightDismiss(element, {onDismiss, escape?, isInside?, openedFrom?})` closes
something when the user presses outside it or hits Escape, and returns a function that stops it. It starts a frame
late, so the press that showed it doesn't close it. They nest: one opened from inside another (`openedFrom`, or
where the element sits) belongs to it. A press inside the inner one counts as inside the outer one, only the
innermost answers a press or Escape, so one press closes one layer, and the inner one closes with the outer one
(reason `"opener"`). `openedFrom: null` keeps one apart. With `dismissOpeners: true`, a press outside the inner
one also closes the ones below it, stopping at the first the press is inside. Escape always closes one layer.
`GradumPopup` uses it (`dismissible`, `dismissOnEscape`, `nested`, `dismissOpeners`, off by default, and an
overridable `isInside(e)`, which counts its anchor as inside). A `GradumMarkingMenu` nests in what its `opener` is
inside, with `dismissOpeners` on by default. `GradumButtonPopup` and `GradumDropdown` toggle their popup and leave outside presses
to the popup's dismissal, so they nest inside popups and in each other, and close one at a time. Their
`popupOpen` reads whether the popup is shown, however it was closed. A popup opened from an entry of
another popup nests in it through its anchor, although both sit in the shared popup container.

**Marking menus.** `GradumMarkingMenu` lays out its entries on a ring and answers which one is in a direction.
`open(position, {opener, openedOn})` shows it, `followPress()` lets the press that opened it go on into choosing,
and `choose(entry)` fires `onChoose`. Only one is open at a time (`GradumMarkingMenu.current`), it closes on a
press elsewhere, and it mirrors or shifts its arc to stay in the window (`fallbackModes`, `viewportMargin`). How a
followed press behaves is set with `releaseChooses`, `clickChooses`, `highlight`, `exclusive` and `releaseOutside`.
`GradumMarkingMenuInteractor` opens it when its element is held:

```typescript
Card.create({interactors: GradumMarkingMenuInteractor.with({menu, openOn: {touch: "release"}})});
```

Its policies are fields: `devices`, `clickModes`, `openOn` (on the hold, or on its release), `followPress`,
`consumePress`, and overridable `canOpen(e)`, `targetOf(e)` and `positionOf(e)`. When nested elements both
answer a hold, `GradumMarkingMenu.takesOver(candidate, current)` decides: the innermost, unless reassigned.

Plain elements have creation functions: `div({classes: "label"})`, `span`, `input`, and so on.
Any other tag goes through `element({tag: "section"})`.

**The kit has no look of its own.** Its stylesheets hold only what a component needs to work: positioning,
layout, hiding, pointer events. Colours, borders, padding, sizes of grips and handles, cursors and shadows are
the app's to write, through the classes the components carry (`.gradum-button`, `.gradum-dropdown`,
`.selection-box`, `.toolbar-divider`, and so on). Without them, a button looks like its content alone, and
a grip with no size can't be grabbed. A kit rule that an app usually overrides, such as the toolbar's
`position`, is written inside `:where()`, so that any app rule wins.

### 18.5 Basic tools and the traits they read

`@gradum-kit/basic-tools` holds ready-made tools (`SelectTool`, `ResizeTool`, `RotateTool`, `DeleteTool`,
`BucketTool`), the `SelectionBox` with its grips, `GroupInteractor`, which repeats an action on the rest of a
selection, and drag and drop. Its tools decide whether they apply from the target's metadata, not from its
class, so an app makes its objects fit by setting traits:

| Trait (`MetadataKey.*`) | Meaning | When missing |
|---|---|---|
| `modifiable` | tools may change the object | `false` |
| `selectable`, `movable`, `rotatable`, `deletable`, `paintable` | that tool applies | `modifiable` answers |
| `resizable` | `true` (`Axis.both`), `Axis.horizontal`, `Axis.vertical`, or `false` (`Axis.none`) | `modifiable` answers |
| `edgeResizable` | which edge grips the selection box shows: `true`, `Axis.horizontal`, `Axis.vertical`, `false` | the edges of a one-axis object, else none |
| `preventModification` | set on a *part*: a press starting on it leaves the object around it alone | `false` |
| `selectionBox` | selecting the object shows a box | `true` |

```typescript
gradum(card).metadata.set(true, MetadataKey.modifiable);            // selected, moved, resized, turned...
gradum(card).metadata.set(false, MetadataKey.deletable);            // ...but not deleted
gradum(clip).metadata.set(Axis.horizontal, MetadataKey.resizable);  // trimmed along the timeline only
gradum(slider).metadata.set(true, MetadataKey.preventModification); // dragging it doesn't move the card
```

- `hasTrait(el, key, e?, carrier?)` answers as the tools do: the trait if set, else `modifiable`. Given the
  event, it is also `false` when the press began on a part marked `preventModification`, other than the
  element carrying the tool (`isModificationPrevented`). Custom tools and checks should use it too.
- `resizeAxis(el)` gives the axis an object resizes along. An object resizable along one axis gets no corner
  grips, and `ResizeTool` keeps every drag to its axis.
- A click on the only object selected calls its `onReselect(e)`, if it has one: the place to open, edit or
  show more of an object that is clicked again.
- The select tool selects through `SelectTool.isSelectable(el, e?, carrier?)`, and the other tools have the same
  static checks (`RotateTool.isRotatable`, `DeleteTool.isDeletable`, ...). A subclass overrides them to decide
  from something else.
- `SelectionBox.supportedHandles(target)` decides which grips show. Override it to decide from the target's
  own properties.
- `SelectionBoxOperator.boxType` takes any subclass of `SelectionBox`, which must be `define`d: an
  undefined subclass is built as a plain `SelectionBox`, and an error is logged. Each grip carries its anchor as a class, such as
  `anchor-top-left` or `anchor-center-right`, beside `resize-handle`, `edge-handle` and its axis.
- A `GradumDrawer` follows its panel as it grows or shrinks. A `refresh()` called in the same turn as a
  change also measures again on the next frame, once the change is laid out.

**SVG elements need a namespace.** `element({tag: "svg"})` or `element({tag: "path"})` on its own
creates an HTML element with that name, which the browser does not draw: no error, just nothing on
screen. Pass the SVG namespace, for the `<svg>` root and for every shape inside it:

```typescript
const svg = element({tag: "svg", namespace: SvgNamespace, parent: this});
element({tag: "line", namespace: SvgNamespace, parent: svg});
```

`namespace: "svg"` does the same. `blindElement({tag: "path"})` works the namespace out from the tag,
for when the tag is only known at runtime.

---

# PART III. Development Procedures and Patterns

This part follows one generic application: a **workspace** containing **objects** that can be
created, selected, moved, resized, locked and listed in a side panel.

**The workspace is a teaching device.** Each section separates three things: the general procedure,
the reasoning behind this example's choices, and cases where another approach fits better. What the
example does is how to deal with *that* case. Take the way of thinking from it, and let the actual
request and the developer's instructions decide the solution.

## 19. Starting a New Application

**Procedure**

1. List the things the user will see, create and manipulate. The main ones are candidate components.
2. Decide which data exists, and whether more than one representation needs it (§12.7).
3. Build the smallest version that runs, often with simple elements (§10.6).
4. Add user actions as tools, and features as needs appear (§22).
5. Give large components separate pieces and files from the start. Extract from small ones as they
   grow (§8).

**Example.** The entry point creates the components and the controls that carry tools:

```typescript
// index.ts
const model = WorkspaceModel.create({initialize: true});

Workspace.create({model, parent: document.body});
ObjectList.create({model, parent: document.body});

const toolbar = div({classes: "toolbar", parent: document.body});
GradumButton.create({text: "Select", tools: SelectTool, parent: toolbar});
GradumButton.create({text: "Move", tools: MoveTool, parent: toolbar});
GradumButton.create({text: "Create", tools: CreateObjectTool, parent: toolbar});
```

**Reasoning.** The model is created first because two components represent the same objects. With the
workspace alone, `Workspace.create({parent: document.body})` would be enough, and the workspace would
create its own model. The toolbar is a plain `div` because nothing about it needs a component yet.

**Another approach fits when** the application is one widget, which can be a single element with no
toolbar, or when the project already has an entry point and its own conventions. Follow those.

## 20. Organizing Components and Files

One possible layout:

```text
src/
├── index.ts
├── components/
│   ├── workspace/
│   │   ├── workspace.ts
│   │   ├── workspace.model.ts
│   │   ├── workspace.view.ts
│   │   ├── workspace.objectsHandler.ts
│   │   └── workspace.gridConstrainer.ts
│   ├── object/
│   │   ├── object.ts
│   │   ├── object.model.ts
│   │   └── object.view.ts
│   └── objectList/
│       └── objectList.ts
├── interactors/
│   └── resize.interactor.ts
├── operators/
│   └── lock.operator.ts
└── tools/
    ├── select.tool.ts
    ├── move.tool.ts
    ├── resize.tool.ts
    └── createObject.tool.ts
```

Conventions used here:

- `<component>.<role>.ts` for a component's own pieces, such as `object.resizeInteractor.ts`
- shared folders for pieces used by several components
- a component's stylesheet beside it

**Reasoning.** Opening `object/` shows what an object is made of, and a feature is found by its file
name. Tools are shared because they belong to actions, not to one component.

This is an example, not a mandate. Small related classes can share a file, as long as it stays under
about 100 lines. Beyond that, give each piece its own file (§8). A piece can begin inside a
component's folder and move when a second component uses it. In an existing project, its current
organization wins.

## 21. Creating and Extending Components

### 21.1 Procedure

First estimate the size (§8). If the component is small, go through these steps only as far as it
needs. If it will take more than about 100 lines, plan its pieces now and write each in its own file.

1. **Element**, with the public properties. Stop here if it is enough.
2. **Model**, when state needs its own place: sharing, synchronization or logic.
3. **View**, when the DOM is substantial or may vary.
4. **Operators, interactors, constrainers**, as features arrive.

### 21.2 The object

Its data:

```typescript
// components/object/object.model.ts
export type ObjectData = {position?: Point, size?: Point, label?: string};

export class ObjectModel extends GradumModel {
  @dataSignal() public position: Point = new Point();
  @dataSignal() public size: Point = new Point(120, 80);
  @dataSignal() public label: string = "Object";
}
```

Its representation:

```typescript
// components/object/object.view.ts
export class ObjectView extends GradumView<any, ObjectModel> {
  protected labelElement: HTMLElement;

  protected setupUIElements() {
    super.setupUIElements();
    this.labelElement = div({classes: "object-label"});
  }

  protected setupUILayout() {
    super.setupUILayout();
    gradum(this).addChild(this.labelElement);
  }

  @effect protected updatePosition() {
    const {x, y} = this.model.position;
    gradum(this).setStyle("transform", `translate(${x}px, ${y}px)`);
  }

  @effect protected updateSize() {
    gradum(this).setStyles({width: this.model.size.x + "px", height: this.model.size.y + "px"});
  }

  @effect protected updateLabel() {
    this.labelElement.textContent = this.model.label;
  }
}
```

The element, which gives it an identity and a public interface. `LockOperator` and `ResizeInteractor`
are built in §22 and §25; the object works without them:

```typescript
// components/object/object.ts
export class WorkspaceObject extends GradumElement<any, any, ObjectModel> {
  public static defaultProperties: any = {
    view: ObjectView,
    model: ObjectModel,
    operators: LockOperator,
    interactors: ResizeInteractor
  };

  @expose("model") public position: Point;
  @expose("model") public size: Point;
  @expose("model") public label: string;

  public readonly onDelete: Delegate<() => void> = new Delegate();

  public initialize() {
    super.initialize();
    gradum(this).metadata.set(true, MetadataKey.selectable);
  }

  public move(delta: Point) {
    this.position = this.position.add(delta);
  }

  public delete() {
    this.onDelete.fire();
  }
}

define(WorkspaceObject, "my-object");
```

**Reasoning.** `delete()` announces instead of removing the element. Whoever owns the collection
decides what deletion means, and the element's removal follows from the data. In an application where
the element *is* the only record, `gradum(this).remove()` would be simpler and right.

### 21.3 The workspace

The workspace holds a collection of object data, and shows one component for each entry.

```typescript
// components/workspace/workspace.model.ts
export class ObjectsModel extends GradumModel {
  public modelConstructor = ObjectModel;
}

export class WorkspaceModel extends GradumModel {
  public modelConstructor = ObjectsModel;

  @nestedModelSignal() public objects: ObjectsModel;
  @handler() public objectsHandler: WorkspaceObjectsHandler;
}
```

```typescript
// components/workspace/workspace.objectsHandler.ts
export class WorkspaceObjectsHandler extends GradumHandler<WorkspaceModel> {
  public create(data: ObjectData = {}): string {
    const id = randomId();
    this.model.objects.set(data, id);
    return id;
  }

  public delete(id: string) {
    this.model.objects.delete(id);
  }
}
```

```typescript
// components/workspace/workspace.view.ts
export class WorkspaceView extends GradumView<any, WorkspaceModel> {
  public objectsObserver: GradumObserver<ObjectData, WorkspaceObject>;

  protected setupChangedCallbacks() {
    super.setupChangedCallbacks();
    this.objectsObserver = this.model.objects.generateObserver({
      onAdded: (data, self, id) => {
        const object = WorkspaceObject.create({
          model: this.model.objects.nest(id) as ObjectModel,
          parent: this.element
        }) as WorkspaceObject;
        object.onDelete.add(() => this.model.objectsHandler.delete(id as string));
        return object;
      }
    }) as any;
  }
}
```

```typescript
// components/workspace/workspace.ts
export class Workspace extends GradumElement<WorkspaceView, any, WorkspaceModel> {
  public static defaultProperties: any = {
    view: WorkspaceView,
    model: WorkspaceModel,
    handlers: WorkspaceObjectsHandler,
    constrainers: WorkspaceGridConstrainer
  };

  public createObject(data?: ObjectData): string {
    return this.model.objectsHandler.create(data);
  }

  public getObject(id: string): WorkspaceObject {
    return this.view.objectsObserver.get(id) as WorkspaceObject;
  }
}

define(Workspace, "my-workspace");
```

**Reasoning.** Creating an object writes data, and the observer produces the component. That way, undo,
loading, synchronization and a second representation all work through one path. `objects` needn't exist
beforehand: the first write through the nested model creates it, as an empty container of the parent's
store, and observers made before then follow it.

**Another approach fits when** the workspace is the only place objects appear and nothing is saved.
Then `WorkspaceObject.create({parent: workspace, data})` is enough, with no collection, handler or
observer.

### 21.4 Extending, attaching, removing

```typescript
// A subclass adds to what it inherits
export class ImageObject extends WorkspaceObject {
  public static defaultProperties: any = {view: ImageObjectView};
}

// One instance differs
WorkspaceObject.create({view: CompactObjectView, parent: workspace});

// At runtime
gradum(object).operators = TagOperator;
gradum(object).removeOperator("tag");
```

Use a subclass when the variation has a name of its own, creation options when only an instance
differs, and runtime attachment when the capability comes and goes.

## 22. Implementing a New Feature

**Procedure**

1. State the feature in one sentence, and note what it needs: state, UI, reactions, data.
2. Choose its place (§4). If the choice is between a new piece and an existing one, consider how much
   code would be duplicated.
3. Give it the weakest requirements that work.
4. Attach it, and check what removing it leaves behind.

**Example: locking.** "A locked object doesn't respond to tools. A button toggles it." It has state, UI
and behaviour, and nothing in the object depends on it, so this example uses an operator.

```typescript
// operators/lock.operator.ts
export class LockOperator extends GradumOperator<Node> {
  @signal public locked: boolean = false;
  protected lockButton: GradumButton;

  protected setupUIElements() {
    super.setupUIElements();
    this.lockButton = GradumButton.create({text: "Lock", classes: "lock-button"});
  }

  protected setupUILayout() {
    super.setupUILayout();
    gradum(this).addChild(this.lockButton);
  }

  protected setupUIListeners() {
    super.setupUIListeners();
    gradum(this.lockButton).on(DefaultEventName.click, () => {
      this.locked = !this.locked;
      return Propagation.stopPropagation;
    });
  }

  protected setupChangedCallbacks() {
    super.setupChangedCallbacks();
    this.emitter.add("setLock", (value: boolean) => this.locked = value);
  }

  @effect protected applyLock() {
    gradum(this.element).ignoreAllTools(this.locked).toggleClass("locked", this.locked);
    this.lockButton.text = this.locked ? "Unlock" : "Lock";
  }

  public detach() {
    gradum(this.element).ignoreAllTools(false).toggleClass("locked", false);
    return super.detach();
  }
}
```

**Reasoning**

- The element is typed `Node`, so anything can be lockable.
- `"setLock"` on the emitter lets other pieces lock the component without a reference to this class.
- `locked` is transient here. If it should be saved, use a `@dataSignal` (§28.1).
- Gradum Kit removes the button on detach, but `ignoreAllTools` is state written on the *element*,
  so the operator undoes it.
- A locked object ignores tools on everything inside it. Its button still works, since it uses an
  ordinary listener.

**Attach it elsewhere.** The same operator on a panel:

```typescript
// components/panel/panel.ts
export class Panel extends GradumElement {
  public static defaultProperties: any = {operators: LockOperator};

  @dataSignal() public position: Point = new Point();

  @effect protected updatePosition() {
    gradum(this).setStyle("transform", `translate(${this.position.x}px, ${this.position.y}px)`);
  }
}

define(Panel, "my-panel");
```

**Specialize it.** Suppose one kind of object is locked whenever it isn't selected:

```typescript
// operators/selectionLock.operator.ts
export class SelectionLockOperator extends LockOperator {
  public keyName = "lock";   // same key, so it takes the inherited operator's place
  protected readonly followSelection = (selected: boolean) => this.locked = !selected;

  protected setupChangedCallbacks() {
    super.setupChangedCallbacks();
    gradum(this.element).onSelected.add(this.followSelection);
  }

  public detach() {
    gradum(this.element).onSelected.remove(this.followSelection);
    return super.detach();
  }
}
```

**Another approach fits when**

- the feature is a property and an effect: adding a color to the object belongs in its model and view
- the variation is a setting: a field on the existing operator beats a subclass
- the feature concerns several objects at once: consider the container, or a constrainer (§26)
- the developer asks for it inside the element: put it there

## 23. Changing Layouts and Representations

**Procedure**

1. Is it the *same component* looking different (a view), or a *second place* showing the data (another
   component sharing the model)?
2. For a view: does it share most of the existing structure? Extend. Otherwise write it independently.
3. Keep the public interface unchanged, so tools and operators continue to work.

**Example: another view.** A compact object that keeps the label and ignores the size:

```typescript
// components/object/object.compactView.ts
export class CompactObjectView extends ObjectView {
  protected setupUILayout() {
    super.setupUILayout();
    gradum(this).addClass("compact");
  }

  @effect protected updateSize() {}
}
```

```typescript
WorkspaceObject.create({view: CompactObjectView, parent: workspace});
object.view = CompactObjectView;   // or switch an existing one
```

**Example: a second representation.** A list entry for each object, beside the workspace:

```typescript
// components/objectList/objectList.ts
export class ObjectEntryView extends GradumView<any, ObjectModel> {
  @effect protected updateText() {
    this.element.textContent = `${this.model.label} (${this.model.size.x} × ${this.model.size.y})`;
  }
}

export class ObjectEntry extends GradumElement<any, any, ObjectModel> {
  public static defaultProperties: any = {view: ObjectEntryView, model: ObjectModel};
}

define(ObjectEntry, "my-object-entry");

export class ObjectListView extends GradumView<any, WorkspaceModel> {
  protected setupChangedCallbacks() {
    super.setupChangedCallbacks();
    this.model.objects.generateObserver({
      onAdded: (data, self, id) => ObjectEntry.create({
        model: this.model.objects.nest(id) as ObjectModel,
        parent: this.element
      })
    });
  }
}

export class ObjectList extends GradumElement<any, any, WorkspaceModel> {
  public static defaultProperties: any = {view: ObjectListView, model: WorkspaceModel};
}

define(ObjectList, "my-object-list");
```

**Reasoning.** `nest(id)` returns the same model to both, so an entry updates as its object is
resized, and deleting the data removes both. Nothing is copied, and the list never asks the workspace
for its elements. The entry is its own component because it shares data with the object, and none of
its behaviour.

**Another approach fits when** the difference is only visual, where a CSS class or a property suffices,
or when the second display is a momentary summary, where reading the values once can do.

## 24. Implementing a New Tool

### 24.1 Procedure

1. Name the action, and the events it consists of (click, drag start, drag, drag end).
2. Decide what a target must offer.
3. For each event, consider this order:
   1. **Check** whether the target permits the action. If not, propagate.
   2. **Delegate** to the target's own method, if it has one.
   3. **Fall back** to changing a property the target exposes.
   4. **Propagate** if none applies, so that a parent gets its turn.
4. Return `Propagation.stopPropagation` after handling the event.
5. Attach the tool to a control, or embed it in a handle.

### 24.2 Example: moving

```typescript
// tools/move.tool.ts
export class MoveTool extends GradumTool {
  public toolName = "move";

  @behavior() public drag(e: GradumDragEvent, target: any) {
    if (gradum(target).metadata.get("movable") === false) return Propagation.propagate;

    const delta = this.adjust(e.scaledDeltaPosition);
    if (typeof target.move === "function") target.move(delta);
    else if (target.position instanceof Point) target.position = target.position.add(delta);
    else return Propagation.propagate;

    return Propagation.stopPropagation;
  }

  protected adjust(delta: Point): Point {
    return delta;
  }
}
```

**Reasoning**

- **Check first.** A tool is applied to things it didn't anticipate. Asking lets a component
  decline without the tool knowing why.
- **Delegate second.** Only the component knows what moving means for it. One that has to carry others
  along does so in `move()`, and the tool stays unchanged.
- **Fall back third.** Simple components then need no method. `Panel` in §22 moves because it has a
  `position`.
- **Propagate last.** The label inside an object is the first target of the event. It can't move, so the
  event reaches the object.

**Where does behaviour go?** If it describes *the action* (reading the gesture, adjusting the delta),
it belongs to the tool. If it describes *what the action means for one component*, it belongs to that
component. A tool that checks `target instanceof WorkspaceObject`, then `instanceof Panel`, has
usually taken on the second kind.

This order is a common pattern, not a requirement. A tool dedicated to one component can call it
directly, and that is simpler.

### 24.3 Example: creating, and selecting

```typescript
// tools/createObject.tool.ts
export class CreateObjectTool extends GradumTool {
  public toolName = "createObject";

  @behavior() public click(e: GradumEvent, target: any) {
    if (typeof target.createObject !== "function") return Propagation.propagate;
    target.createObject({position: e.scaledPosition});
    return Propagation.stopPropagation;
  }
}
```

```typescript
// tools/select.tool.ts
export class SelectTool extends GradumTool {
  public toolName = "select";

  @behavior() public click(e: GradumEvent, target: Node) {
    if (!gradum(target).metadata.get(MetadataKey.selectable)) return Propagation.propagate;

    const context = GradumContextManager.instance;
    if (!e.keys.includes("Shift")) context.set(target);
    else if (context.has(target)) context.remove(target);
    else context.add(target);
    return Propagation.stopPropagation;
  }
}
```

A tool that acts on *the selection* reads the same context:
`GradumContextManager.instance.apply(object => ...)`. The selection stays in one place, and the
components only react to it.

### 24.4 Interface, affordances and variants

- **The control and the behaviour are separate.** A button carries the tool. The tool doesn't know about
  the button, so a key or a menu entry can activate it as well.
- **An affordance on the target is an interactor**, which can embed the tool (§25).
- **A variant** can override a small hook, with its own name:

```typescript
// tools/horizontalMove.tool.ts
export class HorizontalMoveTool extends MoveTool {
  public toolName = "horizontalMove";

  protected adjust(delta: Point): Point {
    return new Point(delta.x, 0);
  }
}
```

If the variation is only a value, curry the tool instead of subclassing it, as a green paint is a bucket
with its color set (§16.8).

**Another approach fits when** the interaction only makes sense on one component and has no notion of a
current tool. A slider that follows the pointer is an interactor, or a listener.

## 25. Implementing Interactors

**Procedure**

1. Decide whether it only listens, or also provides an affordance.
2. Create the affordance in `setupUIElements`, and place it in `setupUILayout`.
3. Attach the action: `@listener` methods, or an embedded tool.
4. Prevent the affordance from triggering what is behind it.
5. Attach it through `interactors`, and check that removal leaves nothing.

**Example: a resize handle.** The action is a tool:

```typescript
// tools/resize.tool.ts
export class ResizeTool extends GradumTool {
  public toolName = "resize";

  @behavior() public drag(e: GradumDragEvent, target: any) {
    if (typeof target.resize === "function") target.resize(e.scaledDeltaPosition);
    else if (target.size instanceof Point) target.size = target.size.add(e.scaledDeltaPosition);
    else return Propagation.propagate;
    return Propagation.stopPropagation;
  }
}
```

The affordance is an interactor:

```typescript
// interactors/resize.interactor.ts
export class ResizeHandle extends GradumElement {}
define(ResizeHandle, "my-resize-handle");

export class ResizeInteractor extends GradumInteractor<Node> {
  protected handle: ResizeHandle;

  protected setupUIElements() {
    super.setupUIElements();
    this.handle = ResizeHandle.create({tools: ResizeTool}) as ResizeHandle;
    gradum(this.handle).embedTool(this.element);
  }

  protected setupUILayout() {
    super.setupUILayout();
    gradum(this).addChild(this.handle);
  }
}
```

The handle is positioned in CSS, for instance `position: absolute; right: 0; bottom: 0`.

**Reasoning.** Embedding the tool makes the handle work whatever tool is active, without making resizing
the current tool, and `ResizeTool` remains usable from a toolbar. A locked object's handle is disabled as
well, because it is inside the object. Nothing here names `WorkspaceObject`: anything with a `size`
or a `resize()` can have the handle.

**Lifecycle.** `gradum(object).removeInteractor("resize")` removes the handle. To show it only while the
object is selected, toggle it: `gradum(object).onSelected.add(value => gradum(handle).show(value))`.

**Another approach fits when** the gesture needs no tool. Direct listeners on the handle are then shorter:

```typescript
gradum(this.handle).on(DefaultEventName.drag, (e: GradumDragEvent) => {
  this.model.size = this.model.size.add(e.scaledDeltaPosition);
  return Propagation.stopPropagation;
});
```

## 26. Implementing Constraints

**Procedure**

1. State the rule with no mention of an action: "objects sit on the grid".
2. Choose the mechanism. Forbid with a checker, transform a proposed value with a mutator, repair
   afterwards with a solver (§17.1).
3. Choose the host, usually the smallest container of everything concerned.
4. Choose the objects to process on each solve: only the changed one, or all.
5. Make it idempotent, and write only when something changes.
6. Find every way the state can change, and call `solve()` where no tool event is involved.

**Example: positions snap to a grid once a drag ends.**

```typescript
// components/workspace/workspace.gridConstrainer.ts
export class WorkspaceGridConstrainer extends GradumConstrainer<Node> {
  public constrainerName = "grid";
  public defaultQueue: object[] = [];   // only the changed object matters
  public step: number = 20;

  @solver() protected snap(properties: ConstrainerCallbackProperties) {
    const {eventType} = properties;
    if (eventType && eventType !== GradumEventName.dragEnd) return;

    const target = properties.target as any;
    if (!(target?.position instanceof Point)) return;

    const snapped = target.position.round(this.step);
    if (!snapped.equals(target.position)) target.position = snapped;
  }
}
```

A change made by a command needs the explicit call:

```typescript
object.position = new Point(33, 33);
gradum(workspace).getConstrainer("grid").solve({eventTarget: object});
```

**Reasoning.** The move tool knows nothing about the grid, so any tool that moves objects benefits from
it. The solver accepts an undefined `eventType` so that programmatic solves work. The queue is empty
because one object's snapping never affects another's. A rule such as "objects don't overlap" would
need the whole list.

**Test it** through each path: dragging, an embedded handle, a keyboard command, loading, and a remote
change if the data is synchronized. Deactivate it and check that the rest still works.

**Another approach fits when**

- the rule concerns one value: `@auto({preprocessValue})` on the model, such as a minimum size
- the rule must hold for *every* write without exception, including remote ones: enforce it in the model
- the rule belongs to one action: put it in that tool

## 27. Organizing UI Creation, Layout, and Listeners

| Phase | Question | Example |
|---|---|---|
| `setupUIElements` | What exists? | `this.labelElement = div()` |
| `setupUILayout` | Where is it? | `gradum(this).addChild(this.labelElement)` |
| `setupUIListeners` | What does it respond to? | `gradum(button).on(...)` |
| `setupChangedCallbacks` | What does it follow? | `this.emitter.add(...)`, observers |

**Why separate them?** A subclass can then change one answer. Here, the order changes and nothing else:

```typescript
export class HeaderObjectView extends ObjectView {
  protected header: HTMLElement;

  protected setupUIElements() {
    super.setupUIElements();
    this.header = div({classes: "object-header"});
  }

  protected setupUILayout() {
    gradum(this).addChild(this.header);
    gradum(this.header).addChild(this.labelElement);
  }
}
```

Omitting `super.setupUILayout()` is deliberate here, because the view replaces the layout. The other
methods keep their `super` call.

**Common lifecycle mistakes**

| Symptom | Likely cause |
|---|---|
| Effects never run | `super.setupChangedCallbacks()` is missing |
| `@listener`s of an operator or interactor never fire | `super.setupUIListeners()` is missing |
| A child is `undefined` in the element's phases | the view's DOM isn't built yet (§9.1) |
| A field is `undefined` in `setup()` | field initializers haven't run (§11.1) |
| Duplicated UI after a view change | nodes added with plain `appendChild`, so not owned (§11.4) |
| A measurement is 0 | the element isn't laid out yet. Use `requestAnimationFrame` |

For a small component, one phase or an overridden `initialize()` can hold everything. The separation
starts to pay when someone needs to override or navigate it.

## 28. Managing State and Data

### 28.1 Where does this state belong?

| State | Typical place | Example |
|---|---|---|
| Should be saved, shared or undone | `@dataSignal` in the model | position, label |
| Concerns the component, for the moment | `@signal` on the element | being edited |
| Concerns one representation | `@signal` on the view | an open section |
| Concerns one feature | `@signal` on the operator | locked |
| Concerns a tool, wherever it is used from | `@toolSignal` on the tool | the bucket's color |
| Concerns the user's activity | the context or event manager | selection, current tool |
| Concerns several components | a shared model, or their container | the objects |
| Derived from other state | computed when needed | a bounding area |

If two representations of an object should agree on a value, it belongs in their shared model. If each
may differ, it belongs in each.

### 28.2 The DOM is output

Read positions, order and membership from the model, not from styles or children. The DOM can be
behind (§11.2), and another representation can't see it. Measuring rendered sizes is a legitimate
exception.

### 28.3 Editable content

When an effect writes to a field that the user is typing in, skip identical values, or the caret jumps:

```typescript
@effect protected updateText() {
  const text = this.model.label;
  if (this.input.innerText !== text) this.input.innerText = text;
}
```

### 28.4 Collections

In a component with a collection, one pattern is *write data, let observers create components*, as
in §21.3. It is worth its cost when objects are saved, synchronized, undone or shown twice.

For ordering or grouping that the user can change, store it as data: an order value, or a list of ids.
Moving an object's data between collections ends its instance in one observer and creates another.

### 28.5 Local or synchronized

Moving from local to synchronized data means giving the component Y.js data in place of plain objects:
`YMap`s created with `createYMap`, or `jsonToYjs` for existing JSON. Its classes don't change. For values
Y.js can't store, add a mapping and declare the field's type (§12.8).

Views, operators and tools that go through the component's properties don't change either. Keep transient
state, such as hover or the current selection, out of synchronized data unless others should see it.

## 29. Reusing and Sharing Pieces

| To reuse | Make it depend on | In the example |
|---|---|---|
| an operator on several components | `Node`, the emitter, common properties | `LockOperator` on objects and panels |
| a tool on new targets | a method or property of the target | `MoveTool` with `move()` or `position` |
| an interactor elsewhere | the embedded tool's contract | `ResizeInteractor` on anything with a `size` |
| a constrainer in another container | properties of the listed objects | the grid, hosted by another container |
| a view for a variant | protected phases and effects | `CompactObjectView` |

```typescript
WorkspaceObject.defaultProperties = {...};             // always
Panel.create({interactors: ResizeInteractor});         // this one
OtherContainer.create({constrainers: WorkspaceGridConstrainer});
```

**Component file or shared file?** Start beside the component. Move the piece to a shared folder, and drop
the component's name from the class, when something else uses it.

**Avoid premature generalization.** Options nobody sets, base classes with one subclass, and "manager"
layers added for later make code harder to change. Two similar pieces are often fine as two pieces.
When a third appears, what really varies is usually clear. If a new request reveals such an abstraction in
existing code, see rule 2 of [How to use this guide](#how-to-use-this-guide) for when to ask first.

## 30. General Development Guidelines and Common Mistakes

Each of these is a default, with its reason and its exception.

### 30.1 Prefer contracts to classes

**Why:** naming a class ties a piece to it, and each new component then needs an edit.

```typescript
if (target instanceof WorkspaceObject) target.position = ...;        // objects only
if (target.position instanceof Point) target.position = ...;         // anything positioned
```

**Otherwise:** for code that truly serves one component, the class check is clearer and better typed.

### 30.2 Avoid unnecessary dependencies

**Why:** a piece reaching into another's internals breaks when those change. Use public properties, the
emitter or the model.

```typescript
this.view.panel.header.button.text = "Locked";     // needs that exact structure
this.emitter.fire("lockChanged", true);            // whoever cares reacts
```

**Otherwise:** an operator written for one view can use that view's fields.

### 30.3 Avoid hardcoded collections of types

**Why:** a `switch` over kinds of objects has to be found and edited for each new kind. Let each kind
answer for itself, or keep the mapping in one place:

```typescript
const objectTypes = {object: WorkspaceObject, image: ImageObject};
const ObjectType = objectTypes[data.type];
```

**Otherwise:** a closed set of two or three cases that won't grow is fine as a condition.

### 30.4 Don't duplicate behaviour

**Why:** copies diverge. Extract a method, extend the class, or share the piece.

**Otherwise:** code that looks alike for unrelated reasons should stay apart.

### 30.5 Extend an existing piece, or add one?

Add a piece for an independent feature. Extend one when a new piece would repeat much of it, or when the
change is plainly simpler there: a field, an option, a protected hook.

**Otherwise:** whichever the developer asks for.

### 30.6 Operator or constrainer?

An operator *does* something for its component. A constrainer keeps something *true*, whichever piece
made the change. "Can be aligned with a button" is an operator. "Always stays aligned" is a constrainer.

**Otherwise:** a one-line rule for a single value belongs in the model (§26).

### 30.7 Keep data separate from its representation

**Why:** a second view, saving and synchronization all need data that exists without elements. Let the
view follow the model, and don't copy one component's data into another.

**Otherwise:** a small widget, shown once and never saved, can be its own data.

### 30.8 Use the existing infrastructure before building some

**Why:** custom versions miss the lifecycle, cleanup and tools' integration.

| Before writing | Consider |
|---|---|
| an event bus | `emitter`, `Delegate` |
| a selection list | `GradumContextManager` |
| pointer tracking for drags | `drag` events, with their deltas |
| code to re-render after changes | signals and `@effect` |
| a loop syncing children with data | `GradumObserver` |

**Otherwise:** when the toolkit doesn't cover the need, or another library is already used for it.

### 30.9 Respect lifecycles

**Why:** most "it doesn't update" and "it's still there" problems come from here. Call `super`, create DOM
in the setup phases, and undo in `detach()` what the toolkit doesn't own (§11.4, §27).

**Otherwise:** listeners on nodes that disappear with the component need no cleanup.

### 30.10 Be deliberate with propagation

**Why:** a handled event that isn't stopped also reaches the container, so one click selects an object and
creates another. Stop what you handle, and propagate what you don't (§16.4).

**Otherwise:** let it continue when a parent should also react, such as a counter of interactions.

### 30.11 Bypass the toolkit knowingly

`appendChild`, `addEventListener`, `model.data.x = ...` and direct style writes all work. They skip
ownership, tool dispatch or notifications.

**Otherwise:** they are appropriate for third-party libraries, performance-sensitive drawing, or
isolated details. A short comment helps the next reader.

### 30.12 Silent failures worth knowing

| Nothing happens, because | See |
|---|---|
| two pieces have the same key (a warning is logged) | §13.2 |
| the constrainer has no `constrainerName` | §17.1 |
| the solver needed a tool event, or an `eventTarget` | §17.3 |
| an object was mutated in place | §12.2 |
| the `@effect` is on a model | §11.2 |
| `embedTool` was called on an element carrying no tool | §16.3 |
| the object, or an ancestor, ignores tools | §16.5 |

### 30.13 Before finishing

- Does it do what the developer asked, in the way they asked?
- Was anything added that nobody needs?
- Is any new file well past 100 lines while holding several responsibilities? If so, split it (§8).
- Does it work when attached, removed, and attached again?
- Does it follow the project's existing conventions?

If this guide and the request disagree, **the request wins**.
