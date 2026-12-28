import {describe, it, expect} from "vitest";
import {GradumElement} from "../../gradumElement/gradumElement";
import {GradumView} from "../view/view";
import {GradumConstrainer} from "../constrainer/constrainer";
import {gradum} from "../../gradumFunctions/gradumFunctions";
import {define} from "../../decorators/define/define";
import {div} from "../../elementCreation/basicElements";
import {GradumNodeList} from "../../datatypes/nodeList/nodeList";

//A host whose objects live in a layer its view builds, as a canvas keeps its cards in a content layer.
class LayeredView extends GradumView<any, any> {
    public content: HTMLElement;

    protected setupUIElements() {
        super.setupUIElements();
        this.content = div({classes: "content"});
    }

    protected setupUILayout() {
        super.setupUILayout();
        gradum(this).addChild(this.content);
    }
}

class LayeredConstrainer extends GradumConstrainer<LayeredHost, LayeredView> {
    public constrainerName = "layered";

    protected createObjectList(): GradumNodeList {
        return new GradumNodeList(this.view.content?.children);
    }
}

class LayeredHost extends GradumElement<LayeredView> {
    public static defaultProperties: any = {view: LayeredView, constrainers: LayeredConstrainer};
}
define(LayeredHost, "test-layered-host");

describe("a constrainer's lists", () => {
    it("are made once the host's view has built what they follow", () => {
        const host = LayeredHost.create({parent: document.body}) as LayeredHost;
        const card = div({parent: host.view.content});
        const constrainer = gradum(host).getConstrainer("layered") as LayeredConstrainer;

        expect(constrainer.objectList.has(card)).toBe(true);
        expect(constrainer.triggerList.has(card)).toBe(true);
        expect(gradum(host).getConstrainerObjectList("layered").has(card)).toBe(true);
        host.remove();
    });

    it("keep a list assigned to them", () => {
        const host = LayeredHost.create({parent: document.body}) as LayeredHost;
        const constrainer = gradum(host).getConstrainer("layered") as LayeredConstrainer;
        const own = {id: "own"};
        constrainer.objectList = new GradumNodeList().add(own);

        expect(constrainer.objectList.has(own)).toBe(true);
        host.remove();
    });
});
