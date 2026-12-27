import {Coordinate, dataSignal, GradumModel, signal} from "@gradum-kit/core";

class StickyLineModel extends GradumModel {
    //The line itself. Everything else about it — where its handles are, where the line is drawn,
    //what it holds and where along it — follows from these two.
    @dataSignal() start: Coordinate = {x: 0, y: 0};
    @dataSignal() end: Coordinate = {x: 0, y: 0};

    //Not stored: nothing yet lets anyone change them, so there is no value to keep.
    @signal thickness: number = 2;
    @signal hitThickness: number = 10;
    @signal color: string = "black";
}

export {StickyLineModel};
