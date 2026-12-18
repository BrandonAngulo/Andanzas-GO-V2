// Fusión profunda de diccionarios: `over` gana sobre `base` en las hojas, pero los
// objetos anidados se combinan (un espacio de nombres definido en dos archivos no se pisa).
export function deepMerge<A extends Record<string, any>, B extends Record<string, any>>(base: A, over: B): A & B {
    const out: Record<string, any> = { ...base };
    for (const key of Object.keys(over)) {
        const a = out[key];
        const b = (over as Record<string, any>)[key];
        const bothObjects = a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b);
        out[key] = bothObjects ? deepMerge(a, b) : b;
    }
    return out as A & B;
}
