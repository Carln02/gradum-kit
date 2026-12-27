import {GradumView} from "@gradum-kit/core";
import {GradumModel} from "@gradum-kit/core";
import {GradumElementProperties} from "@gradum-kit/core";
import {GradumEmitter} from "@gradum-kit/core";
import {GradumIcon} from "./icon";

/**
 * @type {GradumIconProperties}
 * @group Components
 * @category Basics
 *
 * @extends GradumElementProperties
 * @template {GradumView} ViewType - The element's view type, if initializing MVC.
 * @template {object} DataType - The element's data type, if initializing MVC.
 * @template {GradumModel} ModelType - The element's model type, if initializing MVC.
 * @template {GradumEmitter} EmitterType - The element's emitter type, if initializing MVC.
 * @description Properties to initialize a {@link GradumIcon}. Values left out fall back to
 * {@link GradumIcon.defaultProperties}.
 * @property {string} icon - Name of the icon, file extension included to override the resolved type.
 * @property {string} [iconColor] - Color applied to the icon.
 * @property {(svg: SVGElement) => void} [onLoaded] - Called with the loaded SVG element, to modify it once
 * it is available. Ignored for icons that are not SVGs.
 * @property {(error: any) => void} [onFailed] - Called when the icon could not be loaded.
 * @property {string} [type] - File type of the icon, used when the name carries no extension.
 * @property {string} [directory] - Directory the icon is loaded from.
 */
type GradumIconProperties<
    ViewType extends GradumView = GradumView,
    DataType extends object = object,
    ModelType extends GradumModel = GradumModel,
    EmitterType extends GradumEmitter = GradumEmitter
> = GradumElementProperties<ViewType, DataType, ModelType, EmitterType> & {
    type?: string;
    directory?: string;

    icon: string;
    iconColor?: string;
    onLoaded?: (svg: SVGElement) => void;
    onFailed?: (error: any) => void;
};

declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-icon": GradumIcon
    }
}

export {GradumIconProperties};