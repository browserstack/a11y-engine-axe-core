describe('dom.isSkipLink', () => {
  const html = axe.testUtils.html;

  const fixture = document.getElementById('fixture');
  let baseEl;

  afterEach(() => {
    fixture.innerHTML = '';

    if (baseEl) {
      baseEl.parentNode.removeChild(baseEl);
      baseEl = null;
    }
  });

  it('should return true if the href points to an ID', () => {
    fixture.innerHTML = '<a href="#target">Click Here</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isTrue(axe.commons.dom.isSkipLink(node));
  });

  it('should return false if the href points to another document', () => {
    fixture.innerHTML = '<a href="something.html#target">Click Here</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isFalse(axe.commons.dom.isSkipLink(node));
  });

  it('should return true if the URI encoded href points to an element with an ID', () => {
    fixture.innerHTML = '<a href="#%3Ctarget%3E">Click Here</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isTrue(axe.commons.dom.isSkipLink(node));
  });

  it('should return true if the URI is an Angular skiplink', () => {
    fixture.innerHTML = '<a href="/#target">Click Here</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isTrue(axe.commons.dom.isSkipLink(node));
  });

  it('should return false if the URI is angular #!', () => {
    fixture.innerHTML = '<a href="#!target">Click Here</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isFalse(axe.commons.dom.isSkipLink(node));
  });

  it('should return false if the URI is angular #/', () => {
    fixture.innerHTML = '<a href="#/target">Click Here</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isFalse(axe.commons.dom.isSkipLink(node));
  });

  it('should return true for multiple skip-links', () => {
    fixture.innerHTML =
      '<a id="skip-link1" href="#target1">Click Here></a><a id="skip-link2" href="/#target2">Click Here></a><a id="skip-link3" href="#target3">Click Here></a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const nodes = fixture.querySelectorAll('a');
    for (var i = 0; i < nodes.length; i++) {
      assert.isTrue(axe.commons.dom.isSkipLink(nodes[i]));
    }
  });

  it('should return true if the element is before a page link', () => {
    fixture.innerHTML =
      '<a id="skip-link" href="#target">Click Here></a><a href="/page">New Page</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('#skip-link');
    assert.isTrue(axe.commons.dom.isSkipLink(node));
  });

  it('should return false if the element is after a page link', () => {
    fixture.innerHTML =
      '<a href="/page">New Page</a><a id="skip-link" href="#target">Click Here></a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('#skip-link');
    assert.isFalse(axe.commons.dom.isSkipLink(node));
  });

  it('should ignore links that start with `href=javascript`', () => {
    fixture.innerHTML =
      '<a href="javascript:void">New Page</a><a id="skip-link" href="#target">Click Here></a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('#skip-link');
    assert.isTrue(axe.commons.dom.isSkipLink(node));
  });

  it('should return true for hash href that resolves to current page', () => {
    fixture.innerHTML = html`<a href="${window.location.pathname}#target"
      >Click Here</a
    >`;
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isTrue(axe.commons.dom.isSkipLink(node));
  });

  it('should return true for absolute path hash href', () => {
    const url = window.location.href;
    fixture.innerHTML = html`<a href="${url}#target">Click Here</a>`;
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isTrue(axe.commons.dom.isSkipLink(node));
  });

  it('should return false for absolute path href that points to another document', () => {
    const origin = window.location.origin;
    fixture.innerHTML = html`<a href="${origin}/something.html#target"
      >Click Here</a
    >`;
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isFalse(axe.commons.dom.isSkipLink(node));
  });

  it('should return false for href with <base> tag that points to another document', () => {
    baseEl = document.createElement('base');
    baseEl.href = 'https://www.google.com/';
    document.getElementsByTagName('head')[0].appendChild(baseEl);

    // Use a stable path that won't accidentally match the angular skip-link
    // regex (/#) regardless of what window.location.pathname is in the test runner.
    // With base https://www.google.com/ the resolved URL becomes
    // https://www.google.com/page.html#target, which is a different origin.
    fixture.innerHTML = html`<a href="/page.html#target">Click Here</a>`;
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isFalse(axe.commons.dom.isSkipLink(node));
  });
  it('should return true for a skip link in a nested shadow root before a page link', () => {
    fixture.innerHTML =
      '<div id="skip-host"></div><main id="target"><a href="/page">New Page</a></main>';
    const outer = fixture
      .querySelector('#skip-host')
      .attachShadow({ mode: 'open' });
    outer.innerHTML = '<div></div>';
    const inner = outer.querySelector('div').attachShadow({ mode: 'open' });
    inner.innerHTML = '<a href="#target">Skip to content</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    assert.isTrue(axe.commons.dom.isSkipLink(inner.querySelector('a')));
  });

  it('should return false for a link in a shadow root after a page link', () => {
    fixture.innerHTML =
      '<a href="/page">New Page</a><div id="skip-host"></div><main id="target"></main>';
    const shadow = fixture
      .querySelector('#skip-host')
      .attachShadow({ mode: 'open' });
    shadow.innerHTML = '<a href="#target">Skip to content</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    assert.isFalse(axe.commons.dom.isSkipLink(shadow.querySelector('a')));
  });

  it('should use flat tree order for a skip link slotted before a page link', () => {
    fixture.innerHTML =
      '<div id="skip-host"><a id="skip-link" href="#target">Skip</a></div>';
    const shadow = fixture
      .querySelector('#skip-host')
      .attachShadow({ mode: 'open' });
    shadow.innerHTML = '<slot></slot><a href="/page">New Page</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    assert.isTrue(
      axe.commons.dom.isSkipLink(fixture.querySelector('#skip-link'))
    );
  });

  it('should use values from the current tree when the tree is replaced without clearing the cache', () => {
    fixture.innerHTML =
      '<a href="/page">New Page</a><div id="skip-host"></div><main id="target"></main>';
    let shadow = fixture
      .querySelector('#skip-host')
      .attachShadow({ mode: 'open' });
    shadow.innerHTML = '<a href="#target">Skip to content</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    assert.isFalse(axe.commons.dom.isSkipLink(shadow.querySelector('a')));

    fixture.innerHTML =
      '<div id="skip-host"></div><main id="target"><a href="/page">New Page</a></main>';
    shadow = fixture.querySelector('#skip-host').attachShadow({ mode: 'open' });
    shadow.innerHTML = '<a href="#target">Skip to content</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    assert.isTrue(axe.commons.dom.isSkipLink(shadow.querySelector('a')));
  });
});
