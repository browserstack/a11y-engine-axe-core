import {
  getElementByReference,
  isVisibleToScreenReaders
} from '../../commons/dom';

function skipLinkEvaluate(node) {
  const target = getElementByReference(node, 'href');
  if (target) {
    return isVisibleToScreenReaders(target) || undefined;
  }
  // The target may be in another shadow tree, which ID lookup can't reach
  if (node.getRootNode() !== document) {
    this.data({ messageKey: 'shadowTarget' });
    return undefined;
  }
  return false;
}

export default skipLinkEvaluate;
