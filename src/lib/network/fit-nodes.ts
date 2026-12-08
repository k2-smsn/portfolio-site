import { createNodes } from "./create-nodes";
import type { Area, NetworkNode, NetworkSettings, Random } from "./network-types";

// Gives the right number of nodes for the area. Nodes that already exist are kept, so resizing the window
// does not reshuffle the whole web: a bigger area adds nodes and a smaller one drops the extra ones.
export function fitNodes(nodes: NetworkNode[], area: Area, settings: NetworkSettings, random: Random = Math.random): NetworkNode[] {
  const count = countNodes(area, settings);
  const kept = keepNodes(nodes, count);
  const added = createNodes(count - kept.length, area, settings, random);

  return [...kept, ...added];
}

function countNodes(area: Area, settings: NetworkSettings): number {
  const megapixels = (area.width * area.height) / 1_000_000;
  const wanted = Math.round(megapixels * settings.nodesPerMegapixel);
  return Math.min(settings.maxNodes, Math.max(settings.minNodes, wanted));
}

function keepNodes(nodes: NetworkNode[], count: number): NetworkNode[] {
  return nodes.slice(0, count);
}
