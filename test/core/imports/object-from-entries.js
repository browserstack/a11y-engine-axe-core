// [a11y-critical]: tests for the local Object.fromEntries helper
describe('axe.imports.ObjectFromEntries', () => {
  const objectFromEntries = axe.imports.ObjectFromEntries;

  it('should not be the native Object.fromEntries', () => {
    assert.isFunction(objectFromEntries);
    assert.notStrictEqual(objectFromEntries, Object.fromEntries);
  });

  it('should build an object from an array of pairs', () => {
    assert.deepEqual(
      objectFromEntries([
        ['a', 1],
        ['b', 'two'],
        ['c', null]
      ]),
      { a: 1, b: 'two', c: null }
    );
  });

  it('should return an empty object for empty input', () => {
    assert.deepEqual(objectFromEntries([]), {});
    assert.deepEqual(objectFromEntries(new Map()), {});
  });

  it('should accept iterables', () => {
    assert.deepEqual(
      objectFromEntries(
        new Map([
          ['a', 1],
          ['b', 2]
        ])
      ),
      { a: 1, b: 2 }
    );
    assert.deepEqual(objectFromEntries(new Set([['a', 1]])), { a: 1 });

    function* pairs() {
      yield ['a', 1];
      yield ['b', 2];
    }
    assert.deepEqual(objectFromEntries(pairs()), { a: 1, b: 2 });
  });

  it('should accept the result of Object.entries', () => {
    const source = { a: 1, b: [2], c: { d: 3 } };
    const result = objectFromEntries(Object.entries(source));
    assert.deepEqual(result, source);
    assert.notStrictEqual(result, source);
  });

  it('should let a later key win', () => {
    assert.deepEqual(
      objectFromEntries([
        ['a', 1],
        ['b', 2],
        ['a', 3]
      ]),
      { a: 3, b: 2 }
    );
  });

  it('should turn keys into strings', () => {
    assert.deepEqual(
      objectFromEntries([
        [1, 'one'],
        [true, 'yes']
      ]),
      { 1: 'one', true: 'yes' }
    );
  });

  it('should throw for null and undefined', () => {
    assert.throws(() => objectFromEntries(null), TypeError);
    assert.throws(() => objectFromEntries(undefined), TypeError);
  });
});
