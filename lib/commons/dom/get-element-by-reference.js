import isCurrentPageLink from './is-current-page-link';
import { nodeLookup } from '../../core/utils';

/**
 * Returns a reference to the element matching the attr URL fragment value
 * @method getElementByReference
 * @memberof axe.commons.dom
 * @instance
 * @param {Element|VirtualNode} node
 * @param {String} attr Attribute name (href)
 * @return {Element}
 */
// [a11y-rule-skip-link]: keep the fragment decoding and name lookup below, they
// are needed to recognise skip links inside shadow DOM
function getElementByReference(node, attr) {
  const { vNode, domNode } = nodeLookup(node);
  // the link can be outside the current tree, where it has no virtual node
  const fragment = vNode ? vNode.attr(attr) : domNode.getAttribute(attr);
  if (!fragment) {
    return null;
  }

  if (attr === 'href' && !isCurrentPageLink(domNode)) {
    return null;
  }

  const anchorsOnly = attr === 'href';
  if (fragment.indexOf('#') === -1) {
    return findIndicatedElement(fragment, anchorsOnly);
  }

  const raw = fragment.substr(fragment.indexOf('#') + 1);
  const decoded = decodeFragment(raw);
  return (
    findIndicatedElement(raw, anchorsOnly) ||
    (decoded !== raw ? findIndicatedElement(decoded, anchorsOnly) : null)
  );
}

function findIndicatedElement(fragment, anchorsOnly) {
  const byId = document.getElementById(fragment);
  if (byId) {
    return byId;
  }
  const byName = Array.from(document.getElementsByName(fragment)).find(
    el => !anchorsOnly || el.nodeName.toLowerCase() === 'a'
  );
  return byName || null;
}

function decodeFragment(fragment) {
  try {
    return decodeURIComponent(fragment);
  } catch {
    if (
      typeof TextDecoder === 'function' &&
      typeof TextEncoder === 'function'
    ) {
      return decodeBytes(fragment);
    }
    return fragment.replace(/(?:%[0-9a-f]{2})+/gi, escapes => {
      try {
        return decodeURIComponent(escapes);
      } catch {
        return escapes;
      }
    });
  }
}

function decodeBytes(fragment) {
  const encoder = new TextEncoder();
  const bytes = [];
  let i = 0;
  while (i < fragment.length) {
    const escape = fragment.substr(i, 3);
    if (/^%[0-9a-f]{2}$/i.test(escape)) {
      bytes.push(parseInt(escape.substr(1), 16));
      i += 3;
    } else {
      const char = String.fromCodePoint(fragment.codePointAt(i));
      bytes.push(...encoder.encode(char));
      i += char.length;
    }
  }
  return new TextDecoder('utf-8', { ignoreBOM: true }).decode(
    new Uint8Array(bytes)
  );
}

export default getElementByReference;
