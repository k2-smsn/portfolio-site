import type { Point, Triangle } from "./network-types";

// Joins points into triangles that fill the space between them without crossing, and that are as far from thin slivers
// as the points allow. This is the Bowyer-Watson way to make a Delaunay triangulation: points are added one by one, the
// triangles whose circle holds the new point are taken out, and the hole is filled with triangles around that point.
export function triangulate(points: Point[]): Triangle[] {
  const corners = [...points, ...cornersAround(points)];
  const start = circleOf([points.length, points.length + 1, points.length + 2], corners);
  return points
    .reduce((circles, point, index) => addPoint(circles, point, index, corners), [start])
    .map(({ triangle }) => triangle)
    .filter((triangle) => triangle.every((corner) => corner < points.length));
}

// A triangle and the circle through its corners, with the square of the radius.
interface Circle {
  triangle: Triangle;
  x: number;
  y: number;
  square: number;
}

// The three corners of a triangle so large that all points lie well inside of it.
function cornersAround(points: Point[]): Point[] {
  const size = 1 + Math.max(...points.map(({ x, y }) => Math.max(Math.abs(x), Math.abs(y))));
  return [
    { x: -60 * size, y: -40 * size },
    { x: 60 * size, y: -40 * size },
    { x: 0, y: 80 * size },
  ];
}

function addPoint(circles: Circle[], { x, y }: Point, index: number, corners: Point[]): Circle[] {
  const holds = (circle: Circle) => (circle.x - x) ** 2 + (circle.y - y) ** 2 < circle.square;
  const edges = circles.filter(holds).flatMap(({ triangle: [a, b, c] }): [number, number][] => [[a, b], [b, c], [c, a]]);
  return [
    ...circles.filter((circle) => !holds(circle)),
    ...edges.filter((edge) => isOuter(edge, edges)).map(([a, b]) => circleOf([a, b, index], corners)),
  ];
}

// An edge that only one of the taken out triangles has lies on the rim of the hole.
function isOuter([a, b]: [number, number], edges: [number, number][]): boolean {
  return edges.filter(([c, d]) => (a === c && b === d) || (a === d && b === c)).length === 1;
}

function circleOf(triangle: Triangle, corners: Point[]): Circle {
  const [a, b, c] = triangle.map((corner) => corners[corner]!) as [Point, Point, Point];
  const [bx, by, cx, cy] = [b.x - a.x, b.y - a.y, c.x - a.x, c.y - a.y];
  const twice = 2 * (bx * cy - by * cx);
  const x = (cy * (bx ** 2 + by ** 2) - by * (cx ** 2 + cy ** 2)) / twice;
  const y = (bx * (cx ** 2 + cy ** 2) - cx * (bx ** 2 + by ** 2)) / twice;
  return { triangle, x: a.x + x, y: a.y + y, square: x ** 2 + y ** 2 };
}
