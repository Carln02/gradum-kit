import {
    ActionMode,
    ClickMode,
    InputDevice,
    GradumEventManagerLockStateProperties,
    GradumEventManagerStateProperties,
    PerInputDevice,
    PressClaimHandlers
} from "./gradumEventManager.types";
import {GradumEventManagerUtilsHandler} from "./handlers/gradumEventManager.utilsHandler";
import {handler} from "../../decorators/mvc";
import {GradumModel} from "../../mvc/model/model";
import {auto} from "../../decorators/auto/auto";
import {Point} from "../../datatypes/point/point";
import {GradumMap} from "../../datatypes/map/map";
import {GradumWeakSet} from "../../datatypes/weakSet/weakSet";
import {Delegate} from "../../datatypes/delegate/delegate";
import {signal} from "../../decorators/reactivity/reactivity";

/**
 * @internal
 * @class GradumEventManagerModel
 * @extends GradumModel
 * @description Holds a {@link GradumEventManager}'s live input state: which pointers are down and where
 * they started, the current click mode and action mode, the keys held, the registered tools and their
 * key bindings, and the thresholds separating a click from a drag or a long press. The manager's
 * operators read and update this as raw input arrives.
 */
export class GradumEventManagerModel extends GradumModel {
    @handler() public utils: GradumEventManagerUtilsHandler;

    public readonly state: GradumEventManagerStateProperties = GradumModel.from({
        enabled: true,
        preventDefaultMouse: false,
        preventDefaultTouch: false,
        preventDefaultWheel: false
    });

    public lockState: GradumEventManagerLockStateProperties = GradumModel.from();

    //Delegate fired when the input device changes
    public readonly onInputDeviceChange: Delegate<(device: InputDevice) => void>
        = new Delegate<(device: InputDevice) => void>();

    /**
     * @description Delegate fired when the tool bound to a click mode changes, receiving the old tool, the
     * new tool, and the mode it changed on.
     */
    public readonly onToolChange: Delegate<(oldTool: Node, newTool: Node, type: ClickMode) => void> = new Delegate();

    //Input events states
    public readonly currentKeys: string[] = GradumModel.from([]);
    @signal public currentAction: ActionMode = ActionMode.none;
    @signal public currentClick: ClickMode = ClickMode.none;
    @signal public wasRecentlyTrackpad: boolean = false;

    //Threshold differentiating a click from a drag
    @signal public moveThreshold: number = 10;
    //Duration to reach long press
    @signal public longPressDuration: number = 500;
    //How far a press can stray and still be held
    @signal public longPressTolerance: PerInputDevice<number> = {touch: 16};

    @signal public authorizeEventScaling: boolean | (() => boolean);
    @signal public scaleEventPosition: (position: Point) => Point;

    public activePointers = new Set<number>();

    //The owner of the current press, if one claimed it, with what it hears of it
    public pressClaim: PressClaimHandlers & {owner: object};

    //Saved values (Maps to account for different touch points and their IDs)
    public readonly origins: GradumMap<number, Point> = new GradumMap();
    public readonly previousPositions: GradumMap<number, Point> = new GradumMap();
    public positions: GradumMap<number, Point>;

    public lastTargetOrigin: Node;

    /**
     * @description The objects a {@link GradumSelector.hitResolver} reported where the drag began. Resolved
     * alongside {@link lastTargetOrigin} and reused for the rest of the drag, so grabbing a shape on a canvas
     * keeps sending it the drag even once the pointer has moved off it — the same way pointer capture keeps a
     * drag with the element it started on.
     *
     * Kept per resolving element, since the node a drag starts on is not always the one that reported what
     * is under it: a resolver can sit on an ancestor, with ordinary elements of its own in between.
     */
    public lastOriginHits: Map<Node, object[]>;

    //Single timer instance --> easily cancel it and set it again
    public readonly timerMap: GradumMap<string, NodeJS.Timeout> = new GradumMap();

    //All created tools
    public readonly tools: Map<string, GradumWeakSet<Node>> = new Map();
    //Tools mapped to keys
    public readonly mappedKeysToTool: Map<string, string> = new Map();

    //Tools currently held by the user (one - or none - per each click button/mode)
    public readonly currentTools: Map<ClickMode, Node> = new Map();

    @auto({
        initialValue: InputDevice.unknown,
        callBefore: function (value) {
            if (value == InputDevice.trackpad) this.wasRecentlyTrackpad = true
        }
    })
    public set inputDevice(value: InputDevice) {
        this.onInputDeviceChange.fire(value);
    }
}