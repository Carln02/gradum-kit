import {GradumButton} from "./button";

declare module "@gradum-kit/core" {
    interface GradumElementTagNameMap {
        "gradum-button": GradumButton
    }
}