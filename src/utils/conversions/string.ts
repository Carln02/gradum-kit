/**
 * @function camelToKebabCase
 * @group Utilities
 * @category String
 *
 * @description Convert a camelCase string to kebab-case, the form HTML attributes and CSS properties use.
 * @param {string} [str] - The string to convert.
 * @returns {string} The kebab-case string, or `undefined` if the input was empty or missing.
 */
function camelToKebabCase(str?: string): string {
    if (!str || str.length == 0) return;
    return str.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

/**
 * @function kebabToCamelCase
 * @group Utilities
 * @category String
 *
 * @description Convert a kebab-case string to camelCase, the form JavaScript properties use.
 * @param {string} [str] - The string to convert.
 * @returns {string} The camelCase string, or `undefined` if the input was empty or missing.
 */
function kebabToCamelCase(str?: string): string {
    if (!str || str.length == 0) return;
    return str.replace(/-([a-z])/g, g => g[1].toUpperCase());
}

/**
 * @function camelToSentenceCase
 * @group Utilities
 * @category String
 *
 * @description Convert a camelCase string to Sentence case, to show a name to the user: `"addCircle"` gives
 * `"Add circle"`.
 * @param {string} [str] - The string to convert.
 * @returns {string} The Sentence case string, or `undefined` if the input was empty or missing.
 */
function camelToSentenceCase(str?: string): string {
    if (!str || str.length == 0) return;
    const words = str.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();
    return words[0].toUpperCase() + words.slice(1);
}

export {camelToKebabCase, kebabToCamelCase, camelToSentenceCase};