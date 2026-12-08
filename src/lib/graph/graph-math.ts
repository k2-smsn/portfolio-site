export type LabelSide = "right" | "left" | "top" | "bottom";

// Which side of a node its label goes on: the side its direction from the centre points to, so the label never
// sits on the line that joins the node to the centre. Directions within 45 degrees of straight up or down put the
// label above or below.
export function labelSide(angle: number): LabelSide {
  const x = Math.cos(angle);
  const y = Math.sin(angle);
  if (Math.abs(x) >= Math.abs(y)) return x >= 0 ? "right" : "left";
  return y >= 0 ? "bottom" : "top";
}
