import { cloneElement, isValidElement } from 'react';
import { townPrinted } from '../../domain/display/townPrinted.js';

/**
 * organic/curlyNode.js: THE CURLY MARK WHERE A SETTLEMENT'S PAGE IS DRAWN (NEW WORDS 6, rows 468, 471 and 534). The words a page
 * is about to print, whether bare or inside its elements, with the typewriter's apostrophe turned as it is printed
 * (domain/display/townText.js :: curly). It runs over what is drawn, so every search, link and match before it read the stored
 * words. What is written in a field, and the choices of a list, are not touched; nor is an attribute.
 */
const AS_WRITTEN = new Set(['textarea', 'input', 'option', 'select', 'script', 'style']);

/** @param {any} node @returns {any} the same node where nothing in it turns */
export function curlyNode(node) {
  if (typeof node === 'string') return townPrinted(node);
  if (Array.isArray(node)) {
    const turned = node.map(curlyNode);
    return turned.some((n, i) => n !== node[i]) ? turned : node;
  }
  if (!isValidElement(node) || (typeof node.type === 'string' && AS_WRITTEN.has(node.type))) return node;
  const children = /** @type {{ children?: any }} */ (node.props).children;
  if (children === undefined || typeof children === 'function') return node;
  const turned = curlyNode(children);
  if (turned === children) return node;
  return Array.isArray(turned) ? cloneElement(node, undefined, ...turned) : cloneElement(node, undefined, turned);
}
