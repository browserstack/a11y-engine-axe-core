describe('skip-link', () => {
  const html = axe.testUtils.html;

  const fixture = document.getElementById('fixture');

  it('should return true if the href points to an element with an ID', () => {
    fixture.innerHTML =
      '<a href="#target">Click Here</a><h1 id="target">Introduction</h1>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isTrue(axe.testUtils.getCheckEvaluate('skip-link')(node));
  });

  it('should return true if the href points to an element with an name', () => {
    fixture.innerHTML = '<a href="#target">Click Here</a><a name="target"></a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isTrue(axe.testUtils.getCheckEvaluate('skip-link')(node));
  });

  it('should return false if the href points to a non-existent element', () => {
    fixture.innerHTML =
      '<a href="#spacecamp">Click Here</a><h1 id="mainheader">Introduction</h1>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isFalse(axe.testUtils.getCheckEvaluate('skip-link')(node));
  });

  it('should return undefined if the target has display:none', () => {
    fixture.innerHTML = html`
      <a href="#target">Click Here</a>
      <h1 id="target" style="display:none">Introduction</h1>
    `;
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isUndefined(axe.testUtils.getCheckEvaluate('skip-link')(node));
  });

  it('should return undefined if the target has aria-hidden=true', () => {
    fixture.innerHTML = html`
      <a href="#target">Click Here</a>
      <h1 id="target" aria-hidden="true">Introduction</h1>
    `;
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const node = fixture.querySelector('a');
    assert.isUndefined(axe.testUtils.getCheckEvaluate('skip-link')(node));
  });
  it('should return true if a link in shadow DOM points to a light DOM target', () => {
    fixture.innerHTML = '<div id="host"></div><main id="target">Main</main>';
    const shadow = fixture
      .querySelector('#host')
      .attachShadow({ mode: 'open' });
    shadow.innerHTML = '<a href="#target">Skip</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    assert.isTrue(
      axe.testUtils.getCheckEvaluate('skip-link')(shadow.querySelector('a'))
    );
  });

  it('should return undefined if a link in shadow DOM has a target it cannot reach', () => {
    fixture.innerHTML = '<div id="host"></div><div id="other"></div>';
    const shadow = fixture
      .querySelector('#host')
      .attachShadow({ mode: 'open' });
    shadow.innerHTML = '<a href="#target">Skip</a>';
    const otherShadow = fixture
      .querySelector('#other')
      .attachShadow({ mode: 'open' });
    otherShadow.innerHTML = '<main id="target">Main</main>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const checkContext = new axe.testUtils.MockCheckContext();
    assert.isUndefined(
      axe.testUtils
        .getCheckEvaluate('skip-link')
        .call(checkContext, shadow.querySelector('a'))
    );
    assert.deepEqual(checkContext._data, { messageKey: 'shadowTarget' });
  });

  it('should return undefined if a shadow DOM link targets light DOM content that is not rendered', () => {
    fixture.innerHTML = '<div id="host"><main id="target">Main</main></div>';
    const shadow = fixture
      .querySelector('#host')
      .attachShadow({ mode: 'open' });
    shadow.innerHTML = '<a href="#target">Skip</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const checkContext = new axe.testUtils.MockCheckContext();
    assert.isUndefined(
      axe.testUtils
        .getCheckEvaluate('skip-link')
        .call(checkContext, shadow.querySelector('a'))
    );
    assert.deepEqual(checkContext._data, { messageKey: 'shadowTarget' });
  });

  it('should return undefined if a shadow DOM link targets an element only in its own shadow root', () => {
    fixture.innerHTML = '<div id="host"></div>';
    const shadow = fixture
      .querySelector('#host')
      .attachShadow({ mode: 'open' });
    shadow.innerHTML =
      '<a href="#target">Skip</a><main id="target">Main</main>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    const checkContext = new axe.testUtils.MockCheckContext();
    assert.isUndefined(
      axe.testUtils
        .getCheckEvaluate('skip-link')
        .call(checkContext, shadow.querySelector('a'))
    );
    assert.deepEqual(checkContext._data, { messageKey: 'shadowTarget' });
  });

  it('should still return false for a light DOM link with a missing target', () => {
    fixture.innerHTML = '<a href="#spacecamp">Click Here</a>';
    axe._tree = axe.utils.getFlattenedTree(fixture);
    assert.isFalse(
      axe.testUtils.getCheckEvaluate('skip-link')(fixture.querySelector('a'))
    );
  });
});
