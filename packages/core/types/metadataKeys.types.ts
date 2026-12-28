/**
 * @interface MetadataKeys
 * @group GradumSelector
 * @category MVC
 *
 * @description The names of the metadata keys that tools and constrainers read from the objects they apply to,
 * such as whether an object can be selected. A package that reads more of them adds their names here, through
 * declaration merging on `"@gradum-kit/core"`.
 * @property {string} modifiable - Whether tools may change the object. Read as `false` when missing.
 * @property {string} selectable - Whether the object can be selected. When missing, its `modifiable` answers.
 * @property {string} substrate - Whether the object is a surface others are placed on, such as a canvas.
 */
interface MetadataKeys {
    modifiable: string,
    selectable: string,
    substrate: string
}

/**
 * @type {MetadataKeysTypes}
 * @group GradumSelector
 * @category MVC
 *
 * @description The metadata key each trait is stored under: see {@link MetadataKeysTypes}. Assign another name to
 * have every tool and constrainer read the trait from there, so the names can match an application's own.
 * Assign it before the objects are created, as some tools read their objects' traits when they first meet them.
 *
 * @example
 * ```ts
 * MetadataKey.selectable = "canSelect";
 * gradum(card).metadata.set(true, MetadataKey.selectable);
 * ```
 */
const MetadataKey: MetadataKeys = {
    modifiable: "modifiable",
    selectable: "selectable",
    substrate: "substrate"
};

export {MetadataKey, MetadataKeys};