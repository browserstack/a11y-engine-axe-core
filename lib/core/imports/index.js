import './polyfills';

// some of these imports require polyfills to be loaded first
import { CssSelectorParser } from 'css-selector-parser';
import doT from '@deque/dot';
import emojiRegexText from 'emoji-regex';
import memoize from 'memoizee';
import Color from 'colorjs.io';
import ArrayFrom from './array-from'; // [a11y-critical]: drop core-js Array.from (Chrome Web Store obfuscation flag)
import ObjectFromEntries from './object-from-entries'; // [a11y-critical]: exported so the local helper can be unit tested

// prevent striping newline characters from strings (e.g. failure
// summaries). value must be synced with build/configure.js
// [a11y-core]: the fork's build uses build/configure.js, not upstream's .mjs
doT.templateSettings.strip = false;

/**
 * Namespace `axe.imports` which holds required external dependencies
 *
 * @namespace imports
 * @memberof axe
 */
export {
  CssSelectorParser,
  doT,
  emojiRegexText,
  memoize,
  Color as Colorjs,
  ArrayFrom,
  ObjectFromEntries
};
