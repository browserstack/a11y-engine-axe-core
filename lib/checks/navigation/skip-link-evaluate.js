import {
  getElementByReference,
  isVisibleToScreenReaders
} from '../../commons/dom';
import { getRootNode, nodeLookup } from '../../core/utils';

function skipLinkEvaluate(node) {
  const target = getElementByReference(node, 'href');
  if (target && nodeLookup(target).vNode) {
    return isVisibleToScreenReaders(target) || undefined;
  }
  if (getRootNode(node) !== document) {
    this.data({ messageKey: 'shadowTarget' });
    return undefined;
  }
  return false;
}

export default skipLinkEvaluate;
