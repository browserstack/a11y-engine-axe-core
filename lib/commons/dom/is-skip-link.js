import cache from '../../core/base/cache';
import { querySelectorAll, getRootNode } from '../../core/utils';
import isCurrentPageLink from './is-current-page-link';

/**
 * Determines if element is a skip link.
 *
 * Define a skip link as any anchor element whose resolved href
 * resolves to the current page and uses a fragment identifier (#)
 * and which precedes the first anchor element whose resolved href
 * does not resolve to the current page or that doesn't use a
 * fragment identifier.
 * @method isSkipLink
 * @memberof axe.commons.dom
 * @instance
 * @param  {Element} element
 * @return {Boolean}
 */
export default function isSkipLink(element) {
  if (!element.href) {
    return false;
  }

  const firstPageLink = getForTree('firstPageLink', generateFirstPageLink);

  if (!firstPageLink) {
    return true;
  }

  if (getRootNode(element) !== getRootNode(firstPageLink.actualNode)) {
    const linkOrder = getForTree('skipLinkFlatTreeOrder', generateLinkOrder);
    const index = linkOrder.get(element);
    return (
      index !== undefined && index < linkOrder.get(firstPageLink.actualNode)
    );
  }

  return (
    element.compareDocumentPosition(firstPageLink.actualNode) ===
    element.DOCUMENT_POSITION_FOLLOWING
  );
}

function getForTree(key, generate) {
  const entry = cache.get(key);
  if (entry && entry.tree === axe._tree) {
    return entry.value;
  }
  const value = generate();
  cache.set(key, { tree: axe._tree, value });
  return value;
}

function generateLinkOrder() {
  const linkOrder = new Map();
  querySelectorAll(axe._tree, 'a[href]').forEach((link, index) => {
    linkOrder.set(link.actualNode, index);
  });
  return linkOrder;
}

function generateFirstPageLink() {
  let firstPageLink;
  if (!window.location.origin) {
    firstPageLink = querySelectorAll(
      // TODO: es-module-_tree
      axe._tree,
      'a:not([href^="#"]):not([href^="/#"]):not([href^="javascript:"])'
    )[0];
  } else {
    firstPageLink = querySelectorAll(
      axe._tree,
      'a[href]:not([href^="javascript:"])'
    ).find(link => !isCurrentPageLink(link.actualNode));
  }

  // null will signify no first page link
  return firstPageLink || null;
}
