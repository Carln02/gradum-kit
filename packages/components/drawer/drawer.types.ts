import {GradumIconSwitchProperties} from "../icon/iconSwitch/iconSwitch.types";
import {GradumIconSwitch} from "../icon/iconSwitch/iconSwitch";
import {Reifect} from "@gradum-kit/core";
import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {GradumElementProperties} from "@gradum-kit/core";
import {GradumProperties} from "@gradum-kit/core";
import {GradumEmitter} from "@gradum-kit/core";
import {Open, Side} from "@gradum-kit/core";
import {PartialRecord} from "@gradum-kit/core";
import {GradumDrawer} from "./drawer";

/**
 * @group Components
 * @category Containers
 */
type GradumDrawerProperties<
    ViewType extends GradumView = GradumView,
    DataType extends object = object,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> = GradumElementProperties<ViewType, DataType, ModelType, EmitterType> & {
    side?: Side,
    offset?: number | PartialRecord<Open, number>
    hideOverflow?: boolean,

    panel?: GradumProperties | HTMLElement,
    thumb?: GradumProperties | HTMLElement,

    icon?: string | Element | GradumIconSwitchProperties<Side> | GradumIconSwitch<Side>;
    attachSideToIconName?: boolean;
    rotateIconBasedOnSide?: boolean;

    open?: boolean,
    transition?: Reifect<HTMLElement>
}

declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-drawer": GradumDrawer
    }
}

export {GradumDrawerProperties};