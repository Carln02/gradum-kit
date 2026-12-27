import {SongData} from "../song/song.types";
import {GradumElementProperties} from "../../../../build/gradum-kit/gradum-kit.esm";
import {SongsPanelView} from "./songsPanel.view";

export type SongsPanelData = SongData[];

export type SongsPanelProperties = GradumElementProperties<SongsPanelView, SongsPanelData>;