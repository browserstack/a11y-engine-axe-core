describe('dom.getElementByReference', () => {
  const html = axe.testUtils.html;

  const fixture = document.getElementById('fixture');

  afterEach(() => {
    fixture.innerHTML = '';
  });

  it('should return null if the attribute is not found', () => {
    fixture.innerHTML = '<a id="link" href="#target">Hi</a>';
    const node = document.getElementById('link'),
      result = axe.commons.dom.getElementByReference(node, 'usemap');

    assert.isNull(result);
  });

  it('should return null if the attribute does not start with "#"', () => {
    fixture.innerHTML = '<a id="link" usemap="target">Hi</a>';
    const node = document.getElementById('link'),
      result = axe.commons.dom.getElementByReference(node, 'href');

    assert.isNull(result);
  });

  it('should return null if no targets are found', () => {
    fixture.innerHTML = '<a id="link" href="#target">Hi</a>';
    const node = document.getElementById('link'),
      result = axe.commons.dom.getElementByReference(node, 'href');

    assert.isNull(result);
  });

  it('should return node if target is found (href)', () => {
    fixture.innerHTML = html`
      <a id="link" href="#target">Hi</a>
      <a id="target"></a>
    `;

    const node = document.getElementById('link'),
      expected = document.getElementById('target'),
      result = axe.commons.dom.getElementByReference(node, 'href');

    assert.equal(result, expected);
  });

  it('should return node if target is found (usemap)', () => {
    fixture.innerHTML = html`
      <img id="link" usemap="#target">Hi</a>
      <map id="target"></map>
    `;

    const node = document.getElementById('link'),
      expected = document.getElementById('target'),
      result = axe.commons.dom.getElementByReference(node, 'usemap');

    assert.equal(result, expected);
  });

  it('should prioritize ID', () => {
    fixture.innerHTML = html`
      <a id="link" href="#target">Hi</a>
      <a id="target"></a>
      <a name="target"></a>
    `;

    const node = document.getElementById('link'),
      expected = document.getElementById('target'),
      result = axe.commons.dom.getElementByReference(node, 'href');

    assert.equal(result, expected);
  });

  it('should fallback to name', () => {
    fixture.innerHTML = html`
      <a id="link" href="#target">Hi</a>
      <a name="target" id="target0"></a>
    `;

    const node = document.getElementById('link'),
      expected = document.getElementById('target0'),
      result = axe.commons.dom.getElementByReference(node, 'href');

    assert.equal(result, expected);
  });

  it('should return the first matching element with name', () => {
    fixture.innerHTML = html`
      <a id="link" href="#target">Hi</a>
      <a name="target" id="target0"></a>
      <a name="target"></a>
    `;

    const node = document.getElementById('link'),
      expected = document.getElementById('target0'),
      result = axe.commons.dom.getElementByReference(node, 'href');

    assert.equal(result, expected);
  });

  it('returns the first matching element using Angular skiplinks', () => {
    fixture.innerHTML = html`
      <a id="link" href="/#target">Hi</a>
      <a name="target" id="target0"></a>
      <a name="target"></a>
    `;

    const node = document.getElementById('link'),
      expected = document.getElementById('target0'),
      result = axe.commons.dom.getElementByReference(node, 'href');

    assert.equal(result, expected);
  });

  it('should work with absolute links', () => {
    const currentPage = window.location.origin + window.location.pathname;

    fixture.innerHTML = html`<a id="link" href="${currentPage}#target">Hi</a>
      <a id="target"></a>
      <a name="target"></a>`;

    const node = document.getElementById('link'),
      expected = document.getElementById('target'),
      result = axe.commons.dom.getElementByReference(node, 'href');

    assert.equal(result, expected);
  });
  it("should not resolve a target that exists only in the link's shadow root", () => {
    fixture.innerHTML = '<div id="host"></div>';
    const shadow = fixture
      .querySelector('#host')
      .attachShadow({ mode: 'open' });
    shadow.innerHTML = '<a href="#target">Hi</a><div id="target"></div>';
    const result = axe.commons.dom.getElementByReference(
      shadow.querySelector('a'),
      'href'
    );
    assert.isNull(result);
  });

  it('should not throw on a malformed percent-encoded fragment', () => {
    fixture.innerHTML = '<a href="#100%">Hi</a><div id="100%"></div>';
    const result = axe.commons.dom.getElementByReference(
      fixture.querySelector('a'),
      'href'
    );
    assert.equal(result, fixture.querySelector('div'));
  });

  it('should decode valid escapes in a partly malformed fragment', () => {
    fixture.innerHTML = '<a href="#a%20b%">Hi</a><div id="a b%"></div>';
    const result = axe.commons.dom.getElementByReference(
      fixture.querySelector('a'),
      'href'
    );
    assert.equal(result, fixture.querySelector('div'));
  });

  it('should try the raw fragment before the decoded one', () => {
    fixture.innerHTML =
      '<a href="#a%20b">Hi</a><div id="a b"></div><div id="a%20b"></div>';
    const result = axe.commons.dom.getElementByReference(
      fixture.querySelector('a'),
      'href'
    );
    assert.equal(result, document.getElementById('a%20b'));
  });

  it('should not return a non-anchor element matched by name for href', () => {
    fixture.innerHTML = '<a href="#target">Hi</a><form name="target"></form>';
    const result = axe.commons.dom.getElementByReference(
      fixture.querySelector('a'),
      'href'
    );
    assert.isNull(result);
  });

  it('should still return a map matched by name for usemap', () => {
    fixture.innerHTML = '<img usemap="#target" /><map name="target"></map>';
    const result = axe.commons.dom.getElementByReference(
      fixture.querySelector('img'),
      'usemap'
    );
    assert.equal(result, fixture.querySelector('map'));
  });

  it('should decode invalid UTF-8 bytes in a fragment to replacement characters', () => {
    fixture.innerHTML = '<a href="#a%FF%20b">Hi</a><div id="a\uFFFD b"></div>';
    const result = axe.commons.dom.getElementByReference(
      fixture.querySelector('a'),
      'href'
    );
    assert.equal(result, fixture.querySelector('div'));
  });

  it('should keep a leading byte order mark when decoding a malformed fragment', () => {
    fixture.innerHTML =
      '<a href="#%EF%BB%BFa%FF">Hi</a><div id="\uFEFFa\uFFFD"></div>';
    const result = axe.commons.dom.getElementByReference(
      fixture.querySelector('a'),
      'href'
    );
    assert.equal(result, fixture.querySelector('div'));
  });
});
