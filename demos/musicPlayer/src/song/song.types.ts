import {GradumElementProperties} from "../../../../build/gradum-kit/gradum-kit.esm";
import {SongModel} from "./song.model";
import {SongView} from "./song.view";

export type SongData = {
    id: string,
    title: string,
    album: string,
    artist: string,
    cover?: string,
    duration?: number
};

export type SongProperties = GradumElementProperties<SongView, SongData, SongModel>;

export enum SongState {
    default = "default",
    moving = "moving",
}