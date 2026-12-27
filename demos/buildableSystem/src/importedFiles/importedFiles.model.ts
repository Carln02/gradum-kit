import {GradumModel, handler} from "../../../../build/gradum-kit/gradum-kit.esm";
import {PluginEntry} from "./importedFiles.types";
import {ImportedFilesFilesHandler} from "./importedFiles.filesHandler";

export class ImportedFilesModel extends GradumModel<Map<string, PluginEntry>> {
    @handler() public filesHandler: ImportedFilesFilesHandler;

    public clear(clearData: boolean = true) {
        for (const entry of this.values) URL.revokeObjectURL(entry.blobUrl);
        super.clear(clearData);
    }

    public delete(...keys: any[]) {
        if (keys.length === 1) {
            const entry = this.get(keys[0]);
            if (entry) URL.revokeObjectURL(entry.blobUrl);
        }
        super.delete(...keys);
    }
}