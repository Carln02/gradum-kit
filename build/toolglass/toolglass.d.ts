import { GradumTool, Propagation, GradumEvent, Point, GradumView, GradumModel, GradumEmitter, GradumInteractor, GradumDragEvent, GradumKeyEvent } from '@gradum-kit/core';
import { GradumRichElement, GradumButton, GradumIcon, GradumMarkingMenu } from '@gradum-kit/components';

declare class ToolglassSlot extends GradumRichElement {
    static defaultProperties: any;
    protected curryButton: GradumButton;
    get tool(): GradumTool;
    get curried(): boolean;
    fill(source: HTMLElement): void;
    take(slot: ToolglassSlot): void;
    clear(): void;
    curry(): void;
    protected setupUIElements(): void;
    protected setupUILayout(): void;
    protected setupUIListeners(): void;
    protected longPress(): Propagation;
    protected canCurry(): boolean;
    showCurry(value: boolean): void;
    protected clickStart(e: GradumEvent): void;
    protected dragStart(): void;
    protected replaceTool(Tool: typeof GradumTool, toolName?: string): void;
    protected createIcon(toolName: string): GradumIcon;
}

declare class Toolglass extends GradumMarkingMenu {
    static defaultProperties: any;
    slotCount: number;
    set pinned(value: boolean);
    get pinned(): boolean;
    set editing(value: boolean);
    get editing(): boolean;
    protected ring: HTMLElement;
    protected handle: HTMLElement;
    protected editButton: GradumButton;
    get slots(): ToolglassSlot[];
    getSlotAt(position: Point): ToolglassSlot;
    isOnEditButton(position: Point): boolean;
    protected setupUIElements(): void;
    protected setupUILayout(): void;
    protected setupUIListeners(): void;
    protected updateState(): void;
}

declare class ToolglassApplyInteractor<ElementType extends Toolglass = Toolglass, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumInteractor<ElementType, ViewType, ModelType, EmitterType> {
    keyName: string;
    options: {
        capture: boolean;
    };
    protected interact(e: GradumEvent): void;
}

declare class ToolglassEditInteractor<ElementType extends Toolglass = Toolglass, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumInteractor<ElementType, ViewType, ModelType, EmitterType> {
    keyName: string;
    accessor target: Node;
    options: {
        capture: boolean;
    };
    protected dragged: HTMLElement;
    protected interact(e: GradumEvent): Propagation;
    protected dragStart(e: GradumDragEvent): Propagation;
    protected drag(e: GradumDragEvent): Propagation;
    protected dragEnd(e: GradumDragEvent): Propagation;
    protected highlight(slot: ToolglassSlot): void;
    protected findElementWithTool(e: GradumEvent): HTMLElement;
}

declare class ToolglassKeyInteractor<ElementType extends Toolglass = Toolglass, ViewType extends GradumView = GradumView<any, any>, ModelType extends GradumModel = GradumModel, EmitterType extends GradumEmitter = GradumEmitter> extends GradumInteractor<ElementType, ViewType, ModelType, EmitterType> {
    keyName: string;
    accessor target: Node;
    doublePressDelay: number;
    protected lastPress: number;
    protected held: boolean;
    protected keyPressed(e: GradumKeyEvent): void;
    protected keyReleased(e: GradumKeyEvent): void;
    protected isTyping(): boolean;
}

export { Toolglass, ToolglassApplyInteractor, ToolglassEditInteractor, ToolglassKeyInteractor, ToolglassSlot };
