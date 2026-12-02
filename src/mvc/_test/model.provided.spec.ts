import {describe, it, expect} from "vitest";
import * as Y from "yjs";
import {GradumModel} from "../model/model";
import {GradumYModel} from "../model/yModel";
import {GradumElement} from "../../gradumElement/gradumElement";
import {GradumView} from "../view/view";
import {define} from "../../decorators/define/define";
import {dataSignal, effect, isolatedModelSignal, nestedModelSignal} from "../../decorators/reactivity/reactivity";

//Effects re-run on a microtask.
const tick = () => new Promise(resolve => setTimeout(resolve, 20));
const model = (data: object) => GradumModel.create({data, initialize: true, makeSignals: true});

describe("setNested", () => {
    it("makes the provided instance the nested model, and stores its data at the key", () => {
        const note = model({title: "a"});
        const editor = model({draft: ""});
        editor.setNested(note, "note");

        expect(editor.nest("note")).toBe(note);
        expect(editor.getNested("note")).toBe(note);
        expect(editor.get("note")).toBe(note.data);
        expect(editor.get("note", "title")).toBe("a");
    });

    it("writes through the parent reach the shared model and everything tracking it", async () => {
        const note = model({title: "a"});
        const editor = model({}).setNested(note, "note");
        let seen = "";
        effect(() => { seen = note.get("title"); });

        editor.set("b", "note", "title");
        await tick();
        expect(note.get("title")).toBe("b");
        expect(seen).toBe("b");
    });

    it("writes through the shared model are tracked through the parent", async () => {
        const note = model({title: "a"});
        const editor = model({}).setNested(note, "note");
        let seen = "";
        effect(() => { seen = editor.get("note", "title"); });

        note.set("c", "title");
        await tick();
        expect(seen).toBe("c");
    });

    it("follows the shared model when its data is replaced, announcing it once", () => {
        const note = model({title: "a"});
        const editor = model({}).setNested(note, "note");
        const changes: unknown[] = [];
        editor.onKeyChanged.add((value, ...keys) => changes.push(keys));

        note.data = {title: "z"};
        expect(editor.get("note")).toBe(note.data);
        expect(editor.get("note", "title")).toBe("z");
        expect(changes).toEqual([["note"]]);
    });

    it("replaces the shared model's data when the parent sets the key", () => {
        const note = model({title: "a"});
        const editor = model({}).setNested(note, "note");
        const changes: unknown[] = [];
        editor.onKeyChanged.add((value, ...keys) => changes.push(keys));

        const next = {title: "n"};
        editor.set(next, "note");
        expect(note.data).toBe(next);
        expect(editor.get("note")).toBe(next);
        expect(changes).toEqual([["note"]]);
    });

    it("can be shared by two parents", () => {
        const note = model({title: "a"});
        const a = model({}).setNested(note, "note");
        const b = model({}).setNested(note, "note");
        a.set("x", "note", "title");
        expect(b.get("note", "title")).toBe("x");
    });

    it("nests along a key path", () => {
        const note = model({title: "a"});
        const parent = model({section: {}}).setNested(note, "section", "note");
        expect(parent.nest("section", "note")).toBe(note);
        expect(parent.get("section", "note", "title")).toBe("a");
    });

    it("keeps the shared model when the parent's data is swapped", () => {
        const note = model({title: "a"});
        const editor = model({draft: ""}).setNested(note, "note");
        editor.data = {draft: "x", note: {title: "ignored"}};
        expect(editor.nest("note")).toBe(note);
        expect(note.get("title")).toBe("a");
        expect(editor.get("note", "title")).toBe("a");
    });

    it("never clears the shared model", () => {
        const note = model({title: "a"});
        const editor = model({}).setNested(note, "note");
        editor.clear();
        expect(note.get("title")).toBe("a");

        const other = model({}).setNested(note, "note");
        other.delete("note");
        expect(note.get("title")).toBe("a");
        expect(other.getNested("note")).toBeUndefined();
        expect(other.get("note")).toBeUndefined();
    });

    it("unlinks with undefined or removeNested, leaving the shared model alone", () => {
        const note = model({title: "a"});
        const editor = model({}).setNested(note, "note");
        editor.setNested(undefined, "note");
        expect(editor.getNested("note")).toBeUndefined();

        note.data = {title: "later"};
        expect(editor.get("note", "title")).toBe("a");

        editor.setNested(note, "note").removeNested("note");
        expect(editor.getNested("note")).toBeUndefined();
    });
});

describe("setNested, isolated", () => {
    it("leaves the parent's data alone but reads through the model", async () => {
        const note = model({title: "a"});
        const editor = model({draft: ""}).setNested(note, "note", {isolated: true});

        expect("note" in editor.data).toBe(false);
        expect(editor.get("note", "title")).toBe("a");

        let seen = "";
        effect(() => { seen = editor.get("note", "title"); });
        note.set("b", "title");
        await tick();
        expect(seen).toBe("b");
    });

    it("unlinks on delete without touching the model", () => {
        const note = model({title: "a"});
        const editor = model({}).setNested(note, "note", {isolated: true});
        editor.delete("note");
        expect(editor.getNested("note")).toBeUndefined();
        expect(note.get("title")).toBe("a");
    });

    it("shares a Y.js type that lives elsewhere in the document", () => {
        const doc = new Y.Doc();
        const notes = doc.getMap("notes");
        const yNote = new Y.Map();
        notes.set("n1", yNote);
        yNote.set("title", "a");

        const note = GradumYModel.create({data: yNote as any, initialize: true});
        const editor = GradumYModel.create({data: doc.getMap("editor") as any, initialize: true});
        editor.setNested(note, "note", {isolated: true});

        editor.set("b", "note", "title");
        expect(yNote.get("title")).toBe("b");
        expect(doc.getMap("editor").has("note")).toBe(false);
    });
});

class NoteModel extends GradumModel {
    @dataSignal() title: string = "";
}

class NoteEditorModel extends GradumModel {
    @nestedModelSignal() note: NoteModel;
    @isolatedModelSignal() isolatedNote: NoteModel;
    @dataSignal() draft: string = "secret";
}

class NoteCardView extends GradumView<any, NoteModel> {
    public text = "";
    @effect protected render() { this.text = this.model.title; }
}

class NoteEditorView extends GradumView<any, NoteEditorModel> {
    public text = "";
    @effect protected render() { this.text = `${this.model.note.title}|${this.model.draft}`; }
}

class ProvidedNoteCard extends GradumElement {
    public static defaultProperties = {view: NoteCardView};
}
define(ProvidedNoteCard, "provided-note-card");

class ProvidedNoteEditor extends GradumElement {
    public static defaultProperties = {view: NoteEditorView};
}
define(ProvidedNoteEditor, "provided-note-editor");

describe("model signal decorators", () => {
    it("assigning a model to @nestedModelSignal nests that instance", () => {
        const note = NoteModel.create({data: {title: "a"}, initialize: true}) as NoteModel;
        const editor = NoteEditorModel.create({initialize: true}) as NoteEditorModel;
        editor.note = note;
        expect(editor.note).toBe(note);
        expect(editor.get("note")).toBe(note.data);
    });

    it("assigning a model to @isolatedModelSignal nests it, isolated", () => {
        const note = NoteModel.create({data: {title: "a"}, initialize: true}) as NoteModel;
        const editor = NoteEditorModel.create({initialize: true}) as NoteEditorModel;
        editor.isolatedNote = note;
        expect(editor.isolatedNote).toBe(note);
        expect(editor.get("isolatedNote", "title")).toBe("a");
        expect("isolatedNote" in editor.data).toBe(false);
    });

    it("keeps every element in sync in real time, and the private data private", async () => {
        const note = NoteModel.create({data: {title: "a"}, initialize: true}) as NoteModel;
        const editorModel = NoteEditorModel.create({initialize: true}) as NoteEditorModel;
        editorModel.note = note;

        const card = ProvidedNoteCard.create({parent: document.body, model: note} as any) as any;
        const editor = ProvidedNoteEditor.create({parent: document.body, model: editorModel} as any) as any;
        expect(card.view.text).toBe("a");
        expect(editor.view.text).toBe("a|secret");

        editorModel.note.title = "b";
        await tick();
        expect(card.view.text).toBe("b");
        expect(editor.view.text).toBe("b|secret");

        note.title = "c";
        await tick();
        expect(editor.view.text).toBe("c|secret");
        expect(note.get("draft")).toBeUndefined();
    });
});
