import {div, $, PopupFallbackMode, GradumPopupProperties, GradumPopup, GradumButton} from "../../../../../build/gradum-kit/gradum-kit.esm";
import {box} from "../../demoBox/demoBox";
import "./popup.css";

function makeTrigger(label: string = "Trigger", popupProperties: GradumPopupProperties = {}) {
    const trg = GradumButton.create({text: label});
    const tip = GradumPopup.create({
        ...popupProperties,
        anchor: trg,
        children: [
            div({
                classes: "popup-body",
                text: "Popup content."
            })
        ]
    });

    $(trg).on("click", () => {tip.show(true)});
    return {trigger: trg, popup: tip};
}

function testBasics() {
    box("GradumPopup — Basics")
        .addSubBox("Below", makeTrigger("Below", {
            anchorPosition: {x: 50, y: 100},
            popupPosition: {x: 50, y: 0},
            offsetFromAnchor: {x: 0, y: 8}
        }).trigger)
        .addSubBox("Above", makeTrigger("Above", {
            anchorPosition: {x: 50, y: 0},
            popupPosition: {x: 50, y: 100},
            offsetFromAnchor: {x: 0, y: -8}
        }).trigger)
        .addSubBox("Left", makeTrigger("Left", {
            anchorPosition: {x: 0, y: 50},
            popupPosition: {x: 100, y: 50},
            offsetFromAnchor: {x: -8, y: 0}
        }).trigger)
        .addSubBox("Right", makeTrigger("Right", {
            anchorPosition: {x: 100, y: 50},
            popupPosition: {x: 0, y: 50},
            offsetFromAnchor: {x: 8, y: 0}
        }).trigger);
}

function testFallbackModes() {
    box("GradumPopup — Fallback: invert vs offset")
        .addSubBox("Near right viewport edge", makeTrigger("invert →", {
            anchorPosition: {x: 100, y: 50},
            popupPosition: {x: 0, y: 50},
            offsetFromAnchor: {x: 12, y: 0},
            fallbackModes: PopupFallbackMode.invert
        }).trigger, makeTrigger("offset →", {
            anchorPosition: {x: 100, y: 50},
            popupPosition: {x: 0, y: 50},
            offsetFromAnchor: {x: 12, y: 0},
            fallbackModes: PopupFallbackMode.offset
        }).trigger);
}

function testViewportMarginsAndMaxSize() {
    const b = box("GradumPopup — viewport margin & max size");

    const {trigger, popup} = makeTrigger("Open tall", {
        anchorPosition: {x: 50, y: 100},
        popupPosition: {x: 50, y: 0},
        viewportMargin: {x: 16, y: 24},
        offsetFromAnchor: {x: 0, y: 10},
    })

    //TODO FIX
    const bigContent = (lines: number = 40) => div({
        classes: "popup-body",
        text: Array.from({length: lines}, (_, i) => `Row ${i + 1}`).join("\n")
    });

    b.addSubBox("Margin=16/24, tall content", trigger);
    b.addContent(GradumButton.create({
        text: "Shorten (20 rows)",
        onClick: () => {
            popup.innerHTML = "";
            $(popup).addChild(bigContent(20));
            if ($(popup).isShown) popup.recomputePosition();
        }
    }));
    b.addContent(GradumButton.create({
        text: "Make taller (120 rows)",
        onClick: () => {
            popup.innerHTML = "";
            $(popup).addChild(bigContent(120));
            if ($(popup).isShown) popup.recomputePosition();
        }
    }));
}

function testDynamicUpdates() {
    const b = box("GradumPopup — dynamic updates");

    const {trigger, popup} = makeTrigger("Toggle props", {
        anchorPosition: {x: 50, y: 100},
        popupPosition: {x: 50, y: 0},
        viewportMargin: 8,
        offsetFromAnchor: {x: 0, y: 8},
    });

    b.addSubBox("Start below", trigger);
    b.addContent(GradumButton.create({
        text: "Flip vertical (above/below)",
        onClick: () => {
            const isBelow = popup.anchorPosition.y === 100;
            popup.anchorPosition = {x: 50, y: isBelow ? 0 : 100};
            popup.popupPosition = {x: 50, y: isBelow ? 100 : 0};
            popup.offsetFromAnchor = {x: 0, y: isBelow ? -8 : 8};
            if ($(popup).isShown) popup.recomputePosition();
        }
    }));
    b.addContent(GradumButton.create({
        text: "Fallback = invert",
        onClick: () => {
            popup.fallbackModes = {x: PopupFallbackMode.invert, y: PopupFallbackMode.invert};
            if ($(popup).isShown) popup.recomputePosition();
        }
    }));
    b.addContent(GradumButton.create({
        text: "Fallback = offset",
        onClick: () => {
            popup.fallbackModes = {x: PopupFallbackMode.offset, y: PopupFallbackMode.offset};
            if ($(popup).isShown) popup.recomputePosition();
        }
    }));
    b.addContent(GradumButton.create({
        text: "vmargin = 32",
        onClick: () => {
            popup.viewportMargin = 32;
            if ($(popup).isShown) popup.recomputePosition();
        }
    }));
    b.addContent(GradumButton.create({
        text: "vmargin = 0",
        onClick: () => {
            popup.viewportMargin = 0;
            if ($(popup).isShown) popup.recomputePosition();
        }
    }));
}

function testScrollScenario() {
    const b = box("GradumPopup — window scroll scenario");

    // Add big spacer to require scrolling
    const spacerTop = div({styles: {height: "40vh"}, text: ""});
    const spacerBot = div({styles: {height: "60vh"}, text: ""});

    const region = div({
        styles: {display: "grid", gap: "0.5rem", placeItems: "center"}
    });

    const {trigger, popup} = makeTrigger("Scroll then open", {
        anchorPosition: {x: 50, y: 100},
        popupPosition: {x: 50, y: 0},
        offsetFromAnchor: {x: 0, y: 10},
        viewportMargin: {x: 12, y: 12}
    });

    $(region).addChild([spacerTop, trigger, spacerBot]);
    b.addSubBox("Open after scrolling", region);

    // little helper buttons
    b.addContent(GradumButton.create({
        text: "Scroll to trigger",
        onClick: () => trigger.scrollIntoView({behavior: "smooth", block: "center"})
    }));
    b.addContent(GradumButton.create({text: "Open popup", onClick: () => popup.show(true)}));
    b.addContent(GradumButton.create({text: "Close popup", onClick: () => popup.show(false)}));
}

function testPlacementWithoutFrames() {
    const b = box("GradumPopup — placed without an animation frame");

    const {trigger, popup} = makeTrigger("Open normally", {
        anchorPosition: {x: 50, y: 100},
        popupPosition: {x: 50, y: 0},
        offsetFromAnchor: {x: 0, y: 8}
    });
    const readout = div({classes: "popup-readout", text: "left: —   top: —"});
    const report = (label: string) => readout.textContent =
        `${label} → left: ${popup.style.left || "(unset)"}   top: ${popup.style.top || "(unset)"}`;

    b.addSubBox("Open it, then open it with frames paused", trigger);

    /**
     * Runs the work with no animation frames, as a backgrounded tab would. Deferred out of the click that
     * asked for it: a popup closes itself on a click elsewhere, and opening one during that very click
     * would have it close again straight away — which is also nearer the case this is about, a popup
     * opened by something other than a fresh gesture.
     */
    const withFramesPaused = (label: string, work: () => void) => setTimeout(() => {
        const frames = window.requestAnimationFrame;
        window.requestAnimationFrame = (() => 0) as any;
        try {
            work();
        } finally {
            window.requestAnimationFrame = frames;
        }
        report(label);
    });

    b.addContent(GradumButton.create({
        text: "Open with frames paused",
        //The placement used to be queued for a frame, so a popup opened here was shown never positioned.
        onClick: () => withFramesPaused("paused", () => {popup.show(false); popup.show(true);})
    }));

    b.addContent(GradumButton.create({
        text: "Move the anchor, place with frames paused",
        onClick: () => withFramesPaused("moved, paused", () => {
            trigger.style.marginLeft = trigger.style.marginLeft === "180px" ? "" : "180px";
            popup.show(true);
            //Public now: a caller that knows the anchor has moved can say so, rather than showing an
            //already-shown popup again purely to have it place itself.
            popup.recomputePosition();
        })
    }));

    b.addContent(GradumButton.create({text: "Close", onClick: () => {popup.show(false); report("closed");}}));
    b.addContent(readout);
}

export function setupPopupTests() {
    testBasics();
    testPlacementWithoutFrames();
    testFallbackModes();
    testViewportMarginsAndMaxSize();
    testDynamicUpdates();
    testScrollScenario();
}