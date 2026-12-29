import {describe, expect, it} from "vitest";
import {Reifect} from "../reifect";
import {StatefulReifect} from "../statefulReifect";

//A reifect without states reads and writes its configuration without them; its stateful base keeps the per-state
//record to itself. Its accessors used to be replaced by the base's, so reading one gave the per-state record.
describe("a reifect without states", () => {
    it("reads back what it was given, as one interpolator, mentioning no state", () => {
        const reifect = new Reifect<any>({});
        reifect.styles = (index: number) => ({opacity: String(index / 2)});
        const styles = reifect.styles as Function;
        expect(typeof styles).toBe("function");
        expect(styles(1, 2, {})).toEqual({opacity: "0.5"});
        expect(reifect.styles).not.toHaveProperty("default");
    });

    it("turns a plain value into an interpolator returning it", () => {
        const reifect = new Reifect<any>({});
        reifect.properties = {hidden: true};
        expect((reifect.properties as Function)(0, 1, {})).toEqual({hidden: true});
    });

    it("applies what it was given", () => {
        const object: any = {};
        const reifect = new Reifect<any>({properties: (index: number) => ({index})});
        reifect.attach(object);
        reifect.apply(object);
        expect(object.index).toBe(0);
    });
});

describe("a reifect with states", () => {
    it("reads its configuration per state", () => {
        const reifect = new StatefulReifect<"on" | "off", any>({states: ["on", "off"]});
        reifect.properties = {on: {lit: true}, off: {lit: false}};
        expect(Object.keys(reifect.properties)).toEqual(["on", "off"]);
        expect(reifect.properties.on(0, 1, {})).toEqual({lit: true});
    });
});
