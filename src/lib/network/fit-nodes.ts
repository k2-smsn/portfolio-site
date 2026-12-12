import { bandMargin, clearBand, keepClearOfBand, sidesWidth } from "./clear-band";
import { createNodes } from "./create-nodes";
import type { Area, NetworkNode, NetworkSettings, Random } from "./network-types";
import { edgeInset, keepInside } from "./screen-edges";

// Gives the right number of nodes for the area. Nodes that already exist are kept, so resizing the window
// does not reshuffle the whole web: a bigger area adds nodes and a smaller one drops the extra ones. A kept node
// that the resized screen left outside the edge inset moves back inside it, and one that the resized band now covers
// moves out to the nearer side. New nodes fill the side with fewer nodes first, so the sides stay even.
export function fitNodes(nodes: NetworkNode[], area: Area, settings: NetworkSettings, random: Random = Math.random): NetworkNode[] {
  const count = countNodes(area, settings);
  const kept = keepNodes(nodes, count);
  const cleared = clearKeptNodes(kept, area, settings);
  const added = createNodes(count - kept.length, area, settings, random, cleared);

  return [...cleared, ...added];
}

// Only the sides hold nodes, so only their area counts. The web on the sides is then as dense as the setting says.
function countNodes(area: Area, settings: NetworkSettings): number {
  const megapixels = (sidesWidth(area, clearBand(area, settings)) * area.height) / 1_000_000;
  const wanted = Math.round(megapixels * settings.nodesPerMegapixel);
  return Math.min(settings.maxNodes, Math.max(settings.minNodes, wanted));
}

function keepNodes(nodes: NetworkNode[], count: number): NetworkNode[] {
  return nodes.slice(0, count);
}

function clearKeptNodes(nodes: NetworkNode[], area: Area, settings: NetworkSettings): NetworkNode[] {
  const band = clearBand(area, settings);
  const margin = bandMargin(band, settings);
  const inset = edgeInset(area, band, settings);
  return nodes.map((node) => keepClearOfBand(keepInside(node, area, inset), band, margin));
}
