// Shapes for the hero drawing: a tangled ball of loops, and the three lanes it unravels into.
import { FINDINGS, type Tone } from '../data/sample';

export type Point = [number, number];
export const VIEW = { width: 720, height: 560 };
export const START_X = 22;
export const LANE_Y = [96, 272, 448];
export const LANE_END = [694, 590, 486];
const BALL = { x: 360, y: 272, radius: 232 };
const SAMPLES = 56;

export interface Thread { tone: Tone | 'stray'; loop: Point[]; line: Point[]; delay: number }

// Seeded, so the ball looks the same on every visit.
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildThreads(): Thread[] {
  const next = random(7);
  return Array.from({ length: 48 }, (_, i) => {
    const lane = i % FINDINGS.length;
    const rx = BALL.radius * (0.86 + next() * 0.14);
    const ry = BALL.radius * (0.1 + next() * 0.86);
    const tilt = next() * Math.PI;
    const phase = next() * Math.PI * 2;
    const offset = (next() - 0.5) * 9;
    const loop = Array.from({ length: SAMPLES }, (_, j): Point => {
      const angle = (j / SAMPLES) * Math.PI * 2 + phase;
      const x = rx * Math.cos(angle);
      const y = ry * Math.sin(angle);
      return [BALL.x + x * Math.cos(tilt) - y * Math.sin(tilt), BALL.y + x * Math.sin(tilt) + y * Math.cos(tilt)];
    });
    // Each closed loop folds flat onto its lane: out along it, and back.
    const line = Array.from({ length: SAMPLES }, (_, j): Point => {
      const u = 1 - Math.abs(1 - (2 * j) / SAMPLES);
      return [START_X + (LANE_END[lane]! - START_X) * u, LANE_Y[lane]! + offset * Math.sin(Math.PI * u)];
    });
    return { tone: i < 40 ? FINDINGS[lane]!.id : 'stray', loop, line, delay: next() * 0.35 };
  });
}

const format = (p: Point) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const middle = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

export function smoothLoop(points: Point[]): string {
  const n = points.length;
  let d = `M${format(middle(points[n - 1]!, points[0]!))}`;
  for (let i = 0; i < n; i++) d += `Q${format(points[i]!)} ${format(middle(points[i]!, points[(i + 1) % n]!))}`;
  return `${d}Z`;
}

export interface Placed { label: string; flagged: boolean; x: number; y: number; drop?: string }

// Nodes sit along their lane; a branch node hangs just below it.
export function placeNodes(lane: number): Placed[] {
  const nodes = FINDINGS[lane]!.nodes;
  const y = LANE_Y[lane]!;
  const main = nodes.filter((node) => !node.branch).length;
  let placed = 0;
  let lastX = START_X;
  return nodes.map((node) => {
    if (node.branch) {
      const x = lastX + 92;
      return { label: node.label, flagged: !!node.flagged, x, y: y + 36, drop: `M${lastX + 30} ${y}C${lastX + 52} ${y} ${lastX + 54} ${y + 36} ${x} ${y + 36}` };
    }
    placed += 1;
    lastX = START_X + ((LANE_END[lane]! - START_X) * placed) / main;
    return { label: node.label, flagged: !!node.flagged, x: lastX, y };
  });
}
