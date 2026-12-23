// [a11y-critical]: tests for the fork-only aria.ariadescribedbyText
describe('aria.ariadescribedbyText', () => {
  const html = axe.testUtils.html;
  const aria = axe.commons.aria;
  const queryFixture = axe.testUtils.queryFixture;
  const queryShadowFixture = axe.testUtils.queryShadowFixture;
  const fixture = document.getElementById('fixture');

  it('returns the text of the aria-describedby references', () => {
    const target = queryFixture(html`
      <button id="target" aria-describedby="foo">x</button>
      <div id="foo">Foo text</div>
    `);
    assert.equal(aria.ariadescribedbyText(target), 'Foo text');
  });

  it('works with DOM nodes', () => {
    const target = queryFixture(html`
      <button id="target" aria-describedby="foo">x</button>
      <div id="foo">Foo text</div>
    `);
    assert.equal(aria.ariadescribedbyText(target.actualNode), 'Foo text');
  });

  it('returns references in order', () => {
    const target = queryFixture(html`
      <button id="target" aria-describedby="bar baz foo">x</button>
      <div id="foo">Foo</div>
      <div id="bar">Bar</div>
      <div id="baz">Baz</div>
    `);
    assert.equal(aria.ariadescribedbyText(target), 'Bar Baz Foo');
  });

  it('skips references that do not exist', () => {
    const target = queryFixture(html`
      <button id="target" aria-describedby="missing foo">x</button>
      <div id="foo">Foo text</div>
    `);
    assert.equal(aria.ariadescribedbyText(target), 'Foo text');
  });

  it('returns "" without aria-describedby', () => {
    const target = queryFixture('<button id="target">x</button>');
    assert.equal(aria.ariadescribedbyText(target), '');
  });

  it('returns "" for an empty aria-describedby', () => {
    const target = queryFixture(
      '<button id="target" aria-describedby="">x</button>'
    );
    assert.equal(aria.ariadescribedbyText(target), '');
  });

  it('returns "" if the node is not an element', () => {
    const target = queryFixture('<div id="target">foo</div>');
    assert.equal(aria.ariadescribedbyText(target.actualNode.firstChild), '');
  });

  it('returns "" with context.inLabelledByContext: true', () => {
    const target = queryFixture(html`
      <button id="target" aria-describedby="foo">x</button>
      <div id="foo">Foo text</div>
    `);
    assert.equal(
      aria.ariadescribedbyText(target, { inLabelledByContext: true }),
      ''
    );
  });

  it('returns "" with context.inControlContext: true', () => {
    const target = queryFixture(html`
      <button id="target" aria-describedby="foo">x</button>
      <div id="foo">Foo text</div>
    `);
    assert.equal(
      aria.ariadescribedbyText(target, { inControlContext: true }),
      ''
    );
  });

  it('returns content of a `display:none` reference', () => {
    const target = queryFixture(html`
      <button id="target" aria-describedby="foo">x</button>
      <div id="foo" style="display:none">Foo text</div>
    `);
    assert.equal(aria.ariadescribedbyText(target), 'Foo text');
  });

  it('resolves references inside the same shadow tree', () => {
    const target = queryShadowFixture(
      '<div id="shadow"></div>',
      html`
        <button id="target" aria-describedby="foo">x</button>
        <div id="foo">Foo text</div>
      `
    );
    assert.equal(aria.ariadescribedbyText(target), 'Foo text');
  });

  it('reads references set through ariaDescribedByElements', function () {
    const target = queryFixture(html`
      <button id="target">x</button>
      <div id="foo">Foo text</div>
    `);
    if (!('ariaDescribedByElements' in target.actualNode)) {
      this.skip();
    }
    target.actualNode.ariaDescribedByElements = [
      target.actualNode.nextElementSibling
    ];
    assert.equal(aria.ariadescribedbyText(target), 'Foo text');
  });

  it('does not throw when a reference is outside the virtual tree', () => {
    const target = queryFixture(
      '<button id="target" aria-describedby="foo">x</button>'
    );
    const outOfTree = document.createElement('div');
    outOfTree.id = 'foo';
    outOfTree.textContent = 'Foo text';
    // Appended after axe.setup, so the node is never part of the virtual tree.
    fixture.appendChild(outOfTree);

    assert.doesNotThrow(() => aria.ariadescribedbyText(target));
    assert.equal(aria.ariadescribedbyText(target), '');
  });
});
