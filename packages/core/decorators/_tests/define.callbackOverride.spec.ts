import {describe, it, expect, beforeEach} from "vitest";
import {define} from "../define/define";
import {GradumElement} from "../../gradumElement/gradumElement";
import {observe} from "../observe/observe";

const log: string[] = [];
beforeEach(() => {log.length = 0;});

class BaseEl extends GradumElement {}
define(BaseEl, "test-override-base");

class ChildEl extends BaseEl {
    public connectedCallback() {
        log.push("child");
        super.connectedCallback();
    }
}
define(ChildEl, "test-override-child");

class GrandChildEl extends ChildEl {
    public connectedCallback() {
        log.push("grandchild");
        super.connectedCallback();
    }
}
define(GrandChildEl, "test-override-grandchild");

class OwnEl extends GradumElement {
    public connectedCallback() {
        log.push("own");
        super.connectedCallback();
    }
}
define(OwnEl, "test-override-own");

const connect = (Type: any) => {
    const element = Type.create() as GradumElement;
    element.onAttach.add(() => log.push("attached"));
    document.body.append(element);
    return element;
};

describe("overriding connectedCallback", () => {
    it("in a subclass of a defined element runs each level once", () => {
        connect(ChildEl);
        expect(log).toEqual(["child", "attached"]);
    });

    it("works through several levels, and still adds the tag classes", () => {
        const element = connect(GrandChildEl);
        expect(log).toEqual(["grandchild", "child", "attached"]);
        expect(element.classList.contains("test-override-base")).toBe(true);
        expect(element.classList.contains("test-override-grandchild")).toBe(true);
    });

    it("in the defined class itself is not discarded", () => {
        connect(OwnEl);
        expect(log).toEqual(["own", "attached"]);
    });

    it("leaves an element without an override as it was", () => {
        connect(BaseEl);
        expect(log).toEqual(["attached"]);
    });
});

describe("overriding attributeChangedCallback", () => {
    class AttrBase extends GradumElement {
        @observe public level: number;
    }
    define(AttrBase, "test-override-attr-base");

    class AttrChild extends AttrBase {
        public attributeChangedCallback(name: string, oldValue?: string, newValue?: string) {
            log.push(`${name}=${newValue}`);
            (AttrBase.prototype as any).attributeChangedCallback.call(this, name, oldValue, newValue);
        }
    }
    define(AttrChild, "test-override-attr-child");

    it("does not recurse, and still reaches the property", () => {
        const element = AttrChild.create() as any;
        element.setAttribute("level", "3");
        //The property reflects back onto the attribute, which the browser reports as a second change.
        expect(log).toEqual(["level=3", "level=3"]);
        expect(element.level).toBe(3);
    });
});
