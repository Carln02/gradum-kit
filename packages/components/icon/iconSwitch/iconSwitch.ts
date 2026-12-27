import {GradumIcon} from "../icon";
import {StatefulReifect} from "@gradum-kit/core";
import {StatefulReifectProperties} from "@gradum-kit/core";
import {define} from "@gradum-kit/core";
import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {auto} from "@gradum-kit/core";
import {GradumEmitter} from "@gradum-kit/core";
import {OnOff} from "@gradum-kit/core";
import {GradumIconSwitchProperties} from "./iconSwitch.types";

/**
 * @group Components
 * @category Basics
 */
class GradumIconSwitch<
    State extends string | number | symbol = OnOff,
    ViewType extends GradumView = GradumView<any, any>,
    DataType extends object = object,
    ModelType extends GradumModel<DataType> = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> extends GradumIcon<ViewType, DataType, ModelType, EmitterType> {
     public declare readonly properties: GradumIconSwitchProperties<any>;

    /**
     * @description The reifect that swaps the icon between its states. Assign reifect properties to build one.
     */
    public get switchReifect(): StatefulReifect<State, GradumIcon> {return}

    @auto({
        preprocessValue: function (value: StatefulReifect<State, GradumIcon> | StatefulReifectProperties<State, GradumIcon>) {
            if (value instanceof StatefulReifect) return value;
            else return new StatefulReifect<State, GradumIcon>(value || {});
        }
    }) public set switchReifect(value: StatefulReifect<State, GradumIcon> | StatefulReifectProperties<State, GradumIcon>) {
        this.switchReifect.attach(this);
        if (this.defaultState) this.switchReifect.apply(this.defaultState, this);
    }

    @auto() public set defaultState(value: State) {
        this.switchReifect?.apply(value, this);
    }

    @auto() public set appendStateToIconName(value: boolean) {
        if (value) {
            const properties: any = this.switchReifect.properties;
            this.switchReifect.states.forEach(state => {
               properties[state] = {...properties[state], icon: this.icon + "-" + state.toString()};
            });
            this.switchReifect.properties = properties;
        }
    }

    /**
     * @function initialize
     * @description Set the icon up in its default state.
     */
    public initialize() {
        //The state comes first, since it may rename the icon, which is loaded as it is initialized.
        if (this.defaultState) this.switchReifect?.apply(this.defaultState, this);
        super.initialize();
    }
}

define(GradumIconSwitch);
export {GradumIconSwitch};