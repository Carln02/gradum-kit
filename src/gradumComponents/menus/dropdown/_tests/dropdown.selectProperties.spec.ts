import {describe, it, expect} from "vitest";
import {GradumDropdown} from "../dropdown";
import {GradumSelectElement} from "../../../basics/selectElement/selectElement";

//A dropdown accepts everything a GradumSelect does, but used to keep only the properties it forwarded by hand:
//callbacks like `onSelect` were stored on the element and never reached the select, so they never fired.
describe("select properties given at creation", () => {
    it("calls onSelect given at creation", () => {
        const calls: [boolean, number][] = [];
        const dropdown = GradumDropdown.create({
            parent: document.body,
            values: ["none", "color", "size"],
            selectedValues: ["none"],
            onSelect: (selected: boolean, entry: HTMLElement, index: number) => calls.push([selected, index])
        });
        dropdown.select.select(dropdown.entries[1]);
        expect(calls).toContainEqual([true, 1]);
    });

    it("calls onSelect when it is listed before the values", () => {
        const calls: number[] = [];
        const dropdown = GradumDropdown.create({
            parent: document.body,
            onSelect: (selected: boolean, entry: HTMLElement, index: number) => { if (selected) calls.push(index); },
            values: ["a", "b"]
        });
        dropdown.select.select(dropdown.entries[1]);
        expect(calls).toContain(1);
    });

    it("forwards the entry callbacks", () => {
        const added: number[] = [];
        const clicked: HTMLElement[] = [];
        const dropdown = GradumDropdown.create({
            parent: document.body,
            onEntryAdded: (entry: HTMLElement, index: number) => added.push(index),
            onEntryClicked: (entry: HTMLElement) => clicked.push(entry),
            values: ["a", "b"]
        });
        expect(added).toEqual([0, 1]);
        dropdown.select.onEntryClicked.fire(dropdown.entries[0], new Event("click"));
        expect(clicked).toEqual([dropdown.entries[0]]);
    });

    it("forwards createEntry and getValue", () => {
        const element = GradumSelectElement.create({
            parent: document.body,
            createEntry: (value: string) => {
                const entry = document.createElement("div");
                entry.dataset.value = value.toUpperCase();
                return entry;
            },
            getValue: (entry: HTMLElement) => entry.dataset.value,
            values: ["a", "b"]
        });
        expect(element.select.values).toEqual(["A", "B"]);
    });

    it("exposes the select's delegates on the element", () => {
        const dropdown = GradumDropdown.create({parent: document.body, values: ["a", "b"]});
        let fired = 0;
        dropdown.onSelect.add(() => fired++);
        dropdown.select.select(dropdown.entries[1]);
        expect(fired).toBeGreaterThan(0);
    });
});

describe("createEntry given after values", () => {
    it("rebuilds the entries with it", () => {
        const element = GradumSelectElement.create({
            parent: document.body,
            values: ["a", "b"],
            createEntry: (value: string) => {
                const entry = document.createElement("div");
                entry.className = "custom";
                entry.textContent = value;
                return entry;
            }
        });
        expect(element.entries.every(entry => entry.classList.contains("custom"))).toBe(true);
        expect(element.select.values).toEqual(["a", "b"]);
        expect(element.select.selectedIndices).toEqual([0]);
    });
});

describe("createEntry assigned after entries exist", () => {
    it("rebuilds them and keeps the selection", () => {
        const element = GradumSelectElement.create({parent: document.body, values: ["a", "b", "c"]});
        element.select.selectedEntries = [element.entries[2]];

        element.createEntry = (value: string) => {
            const entry = document.createElement("div");
            entry.textContent = value;
            return entry;
        };
        expect(element.select.values).toEqual(["a", "b", "c"]);
        expect(element.select.selectedIndices).toEqual([2]);
    });
});
