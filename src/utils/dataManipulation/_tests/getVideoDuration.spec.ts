import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {getVideoDuration} from "../video";

//jsdom loads no media: the element reports the duration the test gives it, and fires what the test says.
let duration: number;
let element: HTMLMediaElement;
const descriptors: [string, PropertyDescriptor][] = [];

function stub(name: string, descriptor: PropertyDescriptor) {
    descriptors.push([name, Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, name)]);
    Object.defineProperty(HTMLMediaElement.prototype, name, {configurable: true, ...descriptor});
}

beforeEach(() => {
    stub("duration", {get: () => duration});
    stub("src", {set(this: HTMLMediaElement) { element = this; }, get: () => ""});
    stub("currentTime", {set() {}, get: () => 0});
    stub("load", {value() {}});
    //jsdom has neither.
    URL.createObjectURL = vi.fn(() => "blob:video");
    URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
    for (const [name, descriptor] of descriptors.splice(0)) Object.defineProperty(HTMLMediaElement.prototype, name, descriptor);
    vi.restoreAllMocks();
    vi.useRealTimers();
});

const measure = (timeout?: number) => getVideoDuration(new Blob(), timeout);

describe("getVideoDuration", () => {
    it("resolves the length the metadata gives", async () => {
        duration = 12.5;
        const result = measure();
        element.onloadedmetadata(new Event("loadedmetadata"));
        await expect(result).resolves.toBe(12.5);
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:video");
    });

    it("rejects a length that is not a number, rather than resolving it", async () => {
        duration = NaN;
        const result = measure();
        element.onloadedmetadata(new Event("loadedmetadata"));
        await expect(result).rejects.toThrow(/no usable duration/);
    });

    it("seeks to find the length of a stream, and waits until it is known", async () => {
        duration = Infinity;
        const result = measure();
        element.onloadedmetadata(new Event("loadedmetadata"));
        element.ontimeupdate(new Event("timeupdate"));
        duration = 7;
        element.ondurationchange(new Event("durationchange"));
        await expect(result).resolves.toBe(7);
    });

    it("gives up after its timeout when the length never comes", async () => {
        vi.useFakeTimers();
        duration = Infinity;
        const result = measure(500);
        element.onloadedmetadata(new Event("loadedmetadata"));
        const settled = expect(result).rejects.toThrow(/within 500ms/);
        vi.advanceTimersByTime(500);
        await settled;
    });

    it("rejects when the metadata cannot be loaded", async () => {
        const result = measure();
        element.onerror(new Event("error"));
        await expect(result).rejects.toThrow(/Failed to load/);
    });
});
