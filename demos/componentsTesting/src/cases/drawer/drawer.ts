import {
    $, drawer, div, h4, p, Side, GradumButton
} from "../../../../../build/gradum-kit/gradum-kit.esm";
import {box} from "../../demoBox/demoBox";
import "./drawer.css";

function drawerTest1_Basics() {
    const dLeft = drawer({
        icon: "chevron",
        side: Side.left,
        attachSideToIconName: true,
        hideOverflow: true,
        children: [p({text: "Left drawer content."})],
    });

    const dRight = drawer({
        icon: "chevron",
        side: Side.right,
        hideOverflow: true,
        children: [p({text: "Right drawer content."})],
    });

    const dTop = drawer({
        icon: "chevron",
        side: Side.top,
        attachSideToIconName: true,
        hideOverflow: true,
        children: [p({text: "Top drawer content."})],
    });

    const dBottom = drawer({
        icon: "chevron",
        side: Side.bottom,
        hideOverflow: true,
        children: [p({text: "Bottom drawer content."})],
    });

    box("GradumDrawer — Basics")
        .addSubBox("Left", dLeft, GradumButton.create({text: "Toggle", onClick: () => (dLeft.open = !dLeft.open)}))
        .addSubBox("Right", dRight, GradumButton.create({text: "Toggle", onClick: () => (dRight.open = !dRight.open)}))
        .addSubBox("Top", dTop, GradumButton.create({text: "Toggle", onClick: () => (dTop.open = !dTop.open)}))
        .addSubBox("Bottom", dBottom, GradumButton.create({text: "Toggle", onClick: () => (dBottom.open = !dBottom.open)}));
}

function drawerTest2_OverflowVsTransform() {
    const overflow = drawer({
        icon: "chevron",
        side: Side.left,
        hideOverflow: true, // container grows (width/height) instead of transform
        children: [div({text: "Overflow=hidden mode\n(Thumb drags should resize the container)"})],
    });

    const transform = drawer({
        icon: "chevron",
        side: Side.left,
        hideOverflow: false, // transform translate is used
        children: [div({text: "Transform mode\n(translateX/Y instead of resizing container)"})],
    });

    box("GradumDrawer — hideOverflow vs transform")
        .addSubBox("hideOverflow = true", overflow,
            GradumButton.create({text: "Open", onClick: () => (overflow.open = true)}),
            GradumButton.create({text: "Close", onClick: () => (overflow.open = false)}),
        )
        .addSubBox("hideOverflow = false", transform,
            GradumButton.create({text: "Open", onClick: () => (transform.open = true)}),
            GradumButton.create({text: "Close", onClick: () => (transform.open = false)}),
        );
}

function drawerTest3_Offsets() {
    const fixed = drawer({
        icon: "chevron",
        side: Side.bottom,
        hideOverflow: true,
        offset: 12,                 // same open/closed extra offset
        children: [div({text: "offset: 12 (both states)"})],
    });

    const perState = drawer({
        icon: "chevron",
        side: Side.bottom,
        hideOverflow: true,
        offset: {open: 24, closed: 4}, // different open/closed offsets
        children: [div({text: "offset: { open: 24, closed: 4 }"})],
    });

    box("GradumDrawer — offset")
        .addSubBox("Single number", fixed, GradumButton.create({text: "Toggle", onClick: () => (fixed.open = !fixed.open)}))
        .addSubBox("Per-state", perState, GradumButton.create({text: "Toggle", onClick: () => (perState.open = !perState.open)}));
}

function drawerTest4_IconBehavior() {
    const byName = drawer({
        icon: "chevron",                // icon-switch with appended side in name
        attachSideToIconName: true,
        side: Side.left,
        children: [p({text: "attachSideToIconName = true"})],
    });

    const byRotate = drawer({
        icon: "chevron",
        rotateIconBasedOnSide: true,    // rotate via reifect styles
        side: Side.left,
        children: [p({text: "rotateIconBasedOnSide = true"})],
    });

    box("GradumDrawer — icon modes")
        .addSubBox("Append side to icon name", byName,
            GradumButton.create({text: "Toggle", onClick: () => (byName.open = !byName.open)}),
            GradumButton.create({
                text: "Cycle side",
                onClick: () => {
                    const order = [Side.left, Side.top, Side.right, Side.bottom];
                    const i = order.indexOf(byName.side);
                    byName.side = order[(i + 1) % order.length];
                },
            }),
        )
        .addSubBox("Rotate icon based on side", byRotate,
            GradumButton.create({text: "Toggle", onClick: () => (byRotate.open = !byRotate.open)}),
            GradumButton.create({
                text: "Cycle side",
                onClick: () => {
                    const order = [Side.left, Side.top, Side.right, Side.bottom];
                    const i = order.indexOf(byRotate.side);
                    byRotate.side = order[(i + 1) % order.length];
                },
            }),
        );
}

function drawerTest5_LiveSideChanges() {
    const d = drawer({
        icon: "chevron",
        attachSideToIconName: true,
        side: Side.right,
        children: [div({text: "I move around as you change side"})],
    });

    box("GradumDrawer — live side changes")
        .addSubBox("Drawer", d,
            GradumButton.create({text: "Open/Close", onClick: () => (d.open = !d.open)}),
            GradumButton.create({text: "Side: Left", onClick: () => (d.side = Side.left)}),
            GradumButton.create({text: "Side: Right", onClick: () => (d.side = Side.right)}),
            GradumButton.create({text: "Side: Top", onClick: () => (d.side = Side.top)}),
            GradumButton.create({text: "Side: Bottom", onClick: () => (d.side = Side.bottom)}),
        );
}

function drawerTest6_ResizeObserver() {
    const d = drawer({
        icon: "chevron",
        side: Side.bottom,
        hideOverflow: true, // easiest to see height change
        children: [div({text: "Growing content…"})],
    });

    let lines = 1;
    box("GradumDrawer — content resize")
        .addSubBox("Resize on content change", d,
            GradumButton.create({
                text: "Add line",
                onClick: () => {
                    lines += 1;
                    $(d.panel).addChild(p({text: `Line ${lines}`}));
                    // drawer.refresh() is not needed; ResizeObserver should adjust translation
                },
            }),
            GradumButton.create({
                text: "Remove last line",
                onClick: () => {
                    const last = d.panel.lastElementChild;
                    if (last) last.remove();
                },
            }),
            GradumButton.create({text: "Open/Close", onClick: () => (d.open = !d.open)}),
        );
}

function drawerTest7_Nested() {
    const inner = drawer({
        icon: "chevron",
        side: Side.right,
        attachSideToIconName: true,
        hideOverflow: true,
        children: [p({text: "Inner drawer"})],
    });

    const outer = drawer({
        icon: "chevron",
        side: Side.left,
        attachSideToIconName: true,
        hideOverflow: true,
        children: [
            h4({text: "Outer drawer"}),
            div({text: "Has a nested drawer →"}),
            inner,
        ],
    });

    box("GradumDrawer — nested")
        .addSubBox("Outer + Inner",
            outer,
            GradumButton.create({text: "Toggle outer", onClick: () => (outer.open = !outer.open)}),
            GradumButton.create({text: "Toggle inner", onClick: () => (inner.open = !inner.open)}),
        );
}

function drawerTest8_RaceProps() {
    const racer = drawer({
        icon: "chevron",
        side: Side.left,
        hideOverflow: false,
        attachSideToIconName: true,
        children: [div({text: "Props change quickly; should stay consistent"})],
    });

    box("GradumDrawer — stress/race")
        .addSubBox("Racer", racer,
            GradumButton.create({
                text: "Go!",
                onClick: () => {
                    const sides = [Side.left, Side.top, Side.right, Side.bottom];
                    let i = 0;
                    const id = setInterval(() => {
                        racer.open = i % 2 === 0;
                        racer.side = sides[i % sides.length];
                        racer.offset = i % 3 === 0 ? {open: 18, closed: 2} : 8;
                        i++;
                        if (i > 12) clearInterval(id);
                    }, 120);
                },
            }),
        );
}

//A drawer's position used to be written only by something *changing* it. Nothing changes as one is built:
//a closed drawer is `open === false` from the start, so the `open = false` of its own setup was dropped as
//unchanged and the position was never written. With `hideOverflow` on — where closed means the panel
//container collapsed — the container stayed at the panel's natural size and the drawer stood fully open
//while reporting itself closed. This case reads both out, so the two can be seen agreeing.
function drawerTest9_ClosedOnArrival() {
    const untouched = drawer({
        icon: "chevron",
        side: Side.left,
        hideOverflow: true,
        offset: {open: 12, closed: 0},
        children: [p({text: "Nobody has touched me."})],
    });

    const bornOpen = drawer({
        icon: "chevron",
        side: Side.left,
        hideOverflow: true,
        offset: {open: 12, closed: 0},
        open: true,
        children: [p({text: "I was built open."})],
    });

    const readout = div({classes: "drawer-readout"});
    const report = () => {
        const lines = ([["untouched", untouched], ["born open", bornOpen]] as [string, typeof untouched][])
            .map(([name, d]) => `${name}: open=${d.open}, translation=${d.translation}, `
                + `container=${Math.round(d.panelContainer.getBoundingClientRect().width)}px`);
        readout.textContent = lines.join("\n");
    };
    //Once the boxes below have put the drawers in the document: there is nothing to measure before that.
    //A timer rather than a frame, so the readout still fills in a tab that is not being shown.
    setTimeout(report);

    box("GradumDrawer — position on arrival")
        .addSubBox("Untouched", untouched,
            GradumButton.create({text: "Toggle", onClick: () => {untouched.open = !untouched.open; setTimeout(report, 300)}}))
        .addSubBox("Built open", bornOpen,
            GradumButton.create({text: "Toggle", onClick: () => {bornOpen.open = !bornOpen.open; setTimeout(report, 300)}}))
        .addSubBox("Readout", readout, GradumButton.create({text: "Re-read", onClick: report}));
}

export function setupDrawerTests() {
    drawerTest1_Basics();
    drawerTest2_OverflowVsTransform();
    drawerTest3_Offsets();
    drawerTest4_IconBehavior();
    drawerTest5_LiveSideChanges();
    drawerTest6_ResizeObserver();
    drawerTest7_Nested();
    drawerTest8_RaceProps();
    drawerTest9_ClosedOnArrival();
}