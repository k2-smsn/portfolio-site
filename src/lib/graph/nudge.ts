// A fixed amount between -1 and 1 for a node, worked out from its id and what the amount is for. The same id and
// purpose always give the same amount, so a nudged node sits in the same spot on every visit, while different nodes
// get different amounts. The hash is FNV-1a, which is short and spreads similar ids well.
export function nudge(id: string, purpose: string): number {
  return (hash(`${purpose}:${id}`) / 0xffffffff) * 2 - 1;
}

function hash(text: string): number {
  let value = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 0x01000193) >>> 0;
  }
  return value;
}
