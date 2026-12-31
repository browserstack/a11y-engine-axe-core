import arrayFrom from './array-from';

/**
 * Minimal Object.fromEntries (iterables and array-likes of [key, value]).
 * [a11y-critical]: used instead of core-js-pure/actual/object/from-entries, which
 * bundles the same IE-only Object.create fallback as core-js Array.from, and the
 * Chrome Web Store flags that code as obfuscated.
 */
export default function objectFromEntries(entries) {
  const result = {};
  arrayFrom(entries, entry => {
    result[entry[0]] = entry[1];
  });
  return result;
}
