"use strict";
[require("@gradum-kit/core"), require("@gradum-kit/components")].forEach(member => {
    for (const key of Object.keys(member)) {
        if (key !== "default" && !Object.prototype.hasOwnProperty.call(exports, key))
            Object.defineProperty(exports, key, {enumerable: true, get: () => member[key]});
    }
});
