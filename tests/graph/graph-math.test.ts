import { describe, expect, it } from "vitest";
import { labelSide } from "../../src/lib/graph/graph-math";

describe("labelSide", () => {
  it("puts the label on the side the node points to", () => {
    expect(labelSide(0)).toBe("right");
    expect(labelSide(Math.PI)).toBe("left");
    expect(labelSide(Math.PI / 2)).toBe("bottom");
    expect(labelSide(-Math.PI / 2)).toBe("top");
    expect(labelSide(0.6)).toBe("right");
  });
});
