/**
 * @internal
 * @description Marks the prototypes of views and operators (and so of interactors, tools and constrainers): pieces,
 * which are given their element, view, model and emitter when they are attached to an element. Kept in a module
 * with no imports, so the decorators can recognize a piece without importing the MVC classes.
 */
export const pieceSymbol = Symbol("__gradumPiece__");

//What a piece is given when it is attached, and so never takes as a property.
const givenOnAttach = ["element", "view", "model", "emitter"];

const nameOf = (target: object) => (target?.constructor?.name ?? "").replace(/^_+/, "") || "A piece";

/**
 * @internal
 * @function isPiece
 * @description Whether an object is a view, operator, interactor, tool or constrainer.
 * @param {any} target - The object.
 * @returns {boolean} Whether it is a piece.
 */
export function isPiece(target: any): boolean {
    return !!target?.[pieceSymbol];
}

/**
 * @internal
 * @function assignPieceProperties
 * @description Assign values to a piece, after its own field initializers have run, so the values win over them.
 * The element, view, model and emitter are left out, with a warning: a piece is given them when it is attached.
 * @param {object} piece - The piece.
 * @param {object} [properties] - The values, by field name.
 */
export function assignPieceProperties(piece: object, properties?: object) {
    for (const [key, value] of Object.entries(properties ?? {})) {
        if (givenOnAttach.includes(key)) {
            console.warn(`Gradum: ${nameOf(piece)} was given ${key === "element" ? "an" : "a"} ${key} to be created `
                + `with, which a piece is given when it is attached. It was left out.`);
            continue;
        }
        piece[key] = value;
    }
}

/**
 * @internal
 * @function createPiece
 * @description Build a piece of the given class, with the given values, attached to nothing yet.
 * @param {new () => object} Class - The piece's class.
 * @param {object} [properties] - The values to assign, by field name.
 * @returns {object} The piece.
 */
export function createPiece<Type extends object>(Class: new () => Type, properties?: object): Type {
    const piece = new Class();
    assignPieceProperties(piece, properties);
    return piece;
}

/**
 * @internal
 * @function curryPiece
 * @description A subclass of a piece's class whose instances start with the given values. It keeps the class's
 * name, so it is given the same key when attached, and its instances are instances of the class.
 * @param {new (...args: any[]) => object} Class - The piece's class.
 * @param {object} [properties] - The values each instance starts with, by field name.
 * @returns {new (...args: any[]) => object} The subclass.
 */
export function curryPiece<Type extends new (...args: any[]) => object>(Class: Type, properties?: object): Type {
    const curried = class extends Class {
        public constructor(...args: any[]) {
            super(...args);
            assignPieceProperties(this, properties);
        }
    };
    Object.defineProperty(curried, "name", {value: Class.name});
    return curried;
}
