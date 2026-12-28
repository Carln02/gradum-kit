import {
    Color,
    define,
    effect,
    gradum,
    GradumBaseElement,
    initializeEffects,
    Point,
    Reifect,
    signal, MetadataKey} from "@gradum-kit/core";

/**
 * @description A row of objects between two ends. The ends are placed by hand; the objects between them are
 * spread out evenly, and blend from one end to the other in every {@link blendedProperties property} the ends share.
 *
 * Nothing here knows what kind of objects they are: {@link createObject} makes them. Each is given a `delete()`
 * that takes it out of the list, so a delete tool removes it as it would any other object.
 */
class ObjectList extends GradumBaseElement {
    /** @description How many objects the list holds, the two ends included. */
    @signal public count: number = 10;

    /** @description Makes one object of the list, and puts it where it should be. Must be given. */
    public createObject: (index: number) => object;

    /**
     * @description The properties the objects between the ends take from them. Only those both ends have, as a
     * `Point`, a `Color` or a number, are blended.
     */
    public blendedProperties: string[] = ["position", "size", "color", "rotation"];

    /** @description The objects, from one end to the other. */
    public readonly objects: any[] = [];

    private readonly reifect: Reifect<any> = new Reifect<any>({
        properties: (index: number, total: number) => {
            const t = (index + 1) / (total + 1), values = {};
            for (const key of this.blendedProperties) {
                const value = blend(this.start?.[key], this.end?.[key], t);
                if (value !== undefined) values[key] = value;
            }
            return values;
        }
    });

    //Starts the list once its properties, {@link createObject} among them, are set.
    protected static customCreate(properties: object): object {
        const list = super.customCreate(properties);
        initializeEffects(list);
        return list;
    }

    public get start(): any {
        return this.objects[0];
    }

    public get end(): any {
        return this.objects[this.objects.length - 1];
    }

    @effect private updateCount() {
        const count = Math.max(0, this.count);
        for (const removed of this.objects.splice(count)) {
            this.reifect.detach(removed);
            gradum(removed).remove();
        }
        while (this.objects.length < count) this.objects.push(this.adopt(this.createObject(this.objects.length)));
        if (!this.objects.length) return;

        this.objects.forEach((object, index) =>
            gradum(object).metadata.set(index === 0 || index === this.objects.length - 1, MetadataKey.modifiable));
        this.reifect.detach(this.start, this.end);
        this.reifect.attach(...this.objects.slice(1, -1));
        this.reifect.apply(undefined, {recomputeProperties: true});
    }

    /**
     * @description Take an object out of the list. The objects between the ends spread out again to fill the
     * gap. An end is replaced by its neighbour, which takes its place.
     * @param {object} object - One of the list's objects.
     */
    public deleteObject(object: object) {
        const index = this.objects.indexOf(object);
        if (index < 0) return;
        this.reifect.detach(...this.objects);
        if (index !== this.objects.length - 1) {
            if (index === 0) this.copyInto(this.start, this.objects[1]);
            this.copyInto(this.objects[this.objects.length - 2], this.end);
        }
        //The last one goes: the others have taken on what made each of them what it was.
        this.count--;
    }

    /** @description Give an object everything that places it, so that it can stand in for another. */
    protected copyInto(object: any, other: any) {
        if (!object || !other || object === other) return;
        for (const key of this.blendedProperties) if (key in other) object[key] = other[key];
    }

    private adopt(object: any): any {
        if (object && typeof object.delete === "function") object.delete = () => this.deleteObject(object);
        return object;
    }
}

/** @description The value a fraction `t` of the way from `a` to `b`, for points, colors and numbers. */
function blend(a: unknown, b: unknown, t: number): unknown {
    if (a instanceof Point && b instanceof Point) return Point.linearInterpolation(a, b, t);
    if (a instanceof Color && b instanceof Color) return Color.interpolate(a, b, t);
    if (typeof a === "number" && typeof b === "number") return a + (b - a) * t;
}

define(ObjectList);

export {ObjectList};
