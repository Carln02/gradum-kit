import {describe, it, expect, vi} from "vitest";
import {div} from "../../../elementCreation/basicElements";
import {gradum} from "../../gradumFunctions";
import {Propagation} from "../../event/event.types";

describe("Tool: embedded", () => {
    it("embedTool is a no-op when the element is not a tool", () => {
        const host = div({id: "emb-0"});
        const target = div({id: "emb-0-target"});

        gradum(host).embedTool(target);
        expect(gradum(host).isEmbeddedTool()).toBe(false);
        expect(gradum(host).getEmbeddedToolTarget()).toBeUndefined();
    });

    it("embedTool stores and exposes the embedded target once the node is a tool", () => {
        const host = div({id: "emb-1"});
        const target = div({id: "emb-1-target"});

        gradum(host).makeTool("brush");
        gradum(host).embedTool(target);

        expect(gradum(host).isEmbeddedTool()).toBe(true);
        expect(gradum(host).getEmbeddedToolTarget()).toBe(target);
    });

    it("applyTool runs behaviors on the host (not auto-proxied to embedded)", () => {
        const host = div({id: "emb-2-host"});
        const target = div({id: "emb-2-target"});

        gradum(host).makeTool("brush");
        gradum(host).embedTool(target);

        const def = vi.fn().mockReturnValue(Propagation.stopPropagation);
        gradum(host).addToolBehavior("pointerdown", def, "brush");

        const consumed = gradum(host).applyTool("brush", "pointerdown", new Event("x"));
        expect(consumed).toBe(Propagation.stopPropagation);

        expect(def.mock.calls[0][1]).toBe(host);
    });

    it("embedTool(undefined) no longer embeds the tool", () => {
        const host = div({id: "emb-3-host"});
        const target = div({id: "emb-3-target"});
        const behavior = vi.fn();
        gradum(host).makeTool("emb-3").addToolBehavior("gradum-click", behavior, "emb-3");
        const click = () => gradum(host).executeAction("gradum-click", undefined, new Event("click"));

        gradum(host).embedTool(target);
        click();
        expect(behavior.mock.calls.map(call => call[1])).toEqual([target]);

        gradum(host).embedTool(undefined);
        expect(gradum(host).isEmbeddedTool()).toBe(false);
        expect(gradum(host).getEmbeddedToolTarget()).toBeUndefined();
        click();
        expect(behavior).toHaveBeenCalledTimes(1);
    });

    describe("passing events on", () => {
        const tree = () => {
            const outer = div({parent: document.body});
            const middle = div({parent: outer});
            const inner = div({parent: middle});
            const host = div({parent: document.body});
            return {outer, middle, inner, host};
        };
        const act = (node: Node, capture = false) =>
            gradum(node).executeAction("gradum-click", undefined, new Event("click"), capture ? {capture} : undefined);
        const reached = (toolName: string, handledBy?: Node) => {
            const nodes: Node[] = [];
            gradum(document.body).addToolBehavior("gradum-click", (_e, node) => {
                nodes.push(node);
                return node === handledBy ? Propagation.stopPropagation : Propagation.propagate;
            }, toolName);
            return nodes;
        };

        it("goes up from the target until something handles it", () => {
            const {outer, middle, inner, host} = tree();
            gradum(host).makeTool("emb-up").embedTool(inner);
            const nodes = reached("emb-up", middle);
            expect(act(host)).toBe(Propagation.stopPropagation);
            expect(nodes).toEqual([inner, middle]);
            expect(nodes).not.toContain(outer);
        });

        it("goes all the way when nothing does, then on from the host", () => {
            const {outer, middle, inner, host} = tree();
            gradum(host).makeTool("emb-all").embedTool(inner);
            const nodes = reached("emb-all");
            const own = vi.fn();
            gradum(host).on("gradum-click", own);
            expect(act(host)).toBe(Propagation.propagate);
            expect(nodes.slice(0, 4)).toEqual([inner, middle, outer, document.body]);
            expect(own).toHaveBeenCalledTimes(1);
        });

        it("reaches the tool's listeners on the way, down when capturing", () => {
            for (const capture of [false, true]) {
                const {outer, inner, host} = tree();
                gradum(host).makeTool("emb-listen").embedTool(inner);
                const order: string[] = [];
                for (const [name, node] of Object.entries({outer, inner}))
                    gradum(node).onTool("gradum-click", "emb-listen", () => {order.push(name)}, {capture});
                act(host, capture);
                expect(order).toEqual(capture ? ["outer", "inner"] : ["inner", "outer"]);
            }
        });

        it("leaves the parents alone when the target, or something around it, ignores the tool", () => {
            const {middle, inner, host} = tree();
            gradum(host).makeTool("emb-ignored").embedTool(inner);
            const nodes = reached("emb-ignored");
            gradum(middle).ignoreTool("emb-ignored");
            act(host);
            expect(nodes).toEqual([]);
        });
    });
});
