import {video} from "../../elementCreation/basicElements";

/**
 * @function getVideoDuration
 * @group Utilities
 * @category Media
 *
 * @description Read how long a video is without displaying it, by loading just its metadata into a detached
 * element. Streams whose duration is not known upfront are handled by seeking to the end to force the browser
 * to resolve it. The element and any temporary object URL are cleaned up before the promise settles.
 * @param {Blob | string} input - The video to measure, as a blob or a URL. URLs are fetched anonymously, so
 * a remote server must allow cross-origin reads.
 * @param {number} [timeout=10000] - Milliseconds to wait for a length before giving up. `0` waits forever.
 * @returns {Promise<number>} The duration in seconds, always a finite number. Rejects if the metadata cannot
 * be loaded, if the video reports no usable length (such as `NaN`), or if none is found within `timeout`.
 */
async function getVideoDuration(input: Blob | string, timeout: number = 10000): Promise<number> {
    const el = video({preload: "metadata"});

    return new Promise<number>((resolve, reject) => {
        let objectUrl: string | null = null;
        let timer: ReturnType<typeof setTimeout> | undefined;

        //Settles once: later events, from the seek or from the cleanup itself, are ignored.
        const settle = (error?: string) => {
            el.onerror = el.onloadedmetadata = el.ontimeupdate = el.ondurationchange = null;
            clearTimeout(timer);
            const duration = el.duration;
            el.removeAttribute("src");
            el.load();
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            if (!error && Number.isFinite(duration)) resolve(duration);
            else reject(new Error(error ?? `The video reports no usable duration (${duration})`));
        };

        if (timeout > 0) timer = setTimeout(() => settle(`No video duration found within ${timeout}ms`), timeout);
        el.onerror = () => settle("Failed to load video metadata");

        el.onloadedmetadata = () => {
            if (el.duration !== Infinity) return settle();
            //Unknown upfront, as in a recorded stream: seeking past the end makes the browser work it out.
            el.ontimeupdate = el.ondurationchange = () => {
                if (el.duration !== Infinity) settle();
            };
            el.currentTime = 1e101;
        };

        if (typeof input === "string") {
            el.crossOrigin = "anonymous";
            el.src = input;
        } else {
            objectUrl = URL.createObjectURL(input);
            el.src = objectUrl;
        }
    });
}

export {getVideoDuration};