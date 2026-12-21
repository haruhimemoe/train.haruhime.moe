/**
 * @file src/utils/map-shape.ts
 * @desc A map's shape from its .osu hit objects (before the clock rate): how much of it is
 *       jumps, flow, sliders, sharp angles, bursts, streams and deathstreams, its longest run
 *       and how often the rhythm changes, plus the alt and tech reads (spaced and cut streams,
 *       odd bursts, mixed snaps), and analysis's map tags (mapTags: learned from osu! user tags),
 *       which drive sub-skills and the alt, tech and precision gates. Pure, so it's unit tested.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Mon Dec 21, 2026
 */

import { type MapShape, mapTags } from "@haruhimemoe/analysis";

/** Hit object type bits. */
const CIRCLE = 1;
const SLIDER = 2;
const SPINNER = 8;

/** One hit object: where it starts, where it ends, when, and whether it is a circle. */
type Note = { x: number; y: number; endX: number; endY: number; time: number; circle: boolean };

const circleSize = (text: string): number => {
  const match = /^CircleSize\s*:\s*([\d.]+)/m.exec(text);
  const cs = match ? Number(match[1]) : 5;
  return Number.isFinite(cs) ? cs : 5;
};

const sliderEnd = (parts: readonly string[], x: number, y: number): [number, number] => {
  const slides = Number(parts[6]);
  if (Number.isFinite(slides) && slides % 2 === 0) return [x, y];
  const points = (parts[5] ?? "").split("|").slice(1);
  const [endX, endY] = (points.at(-1) ?? "").split(":").map(Number);
  return endX !== undefined && endY !== undefined && Number.isFinite(endX) && Number.isFinite(endY)
    ? [endX, endY]
    : [x, y];
};

const notesOf = (text: string): Note[] => {
  const start = text.indexOf("[HitObjects]");
  if (start < 0) return [];
  const notes: Note[] = [];
  for (const line of text.slice(start + "[HitObjects]".length).split(/\r?\n/)) {
    if (line.startsWith("[")) break;
    const parts = line.split(",");
    const [x = Number.NaN, y = Number.NaN, time = Number.NaN, type = 0] = parts
      .slice(0, 4)
      .map(Number);
    if (parts.length < 5 || ![x, y, time, type].every(Number.isFinite)) continue;
    if (type & SPINNER || !(type & (CIRCLE | SLIDER))) continue;
    const [endX, endY] = type & SLIDER ? sliderEnd(parts, x, y) : [x, y];
    notes.push({ x, y, endX, endY, time, circle: !(type & SLIDER) });
  }
  return notes.sort((a, b) => a.time - b.time);
};

const share = (count: number, total: number): number =>
  total > 0 ? Math.min(1, Math.max(0, count / total)) : 0;

/**
 * @function mapShape
 * @param osuText {string} a .osu file's text
 * @param bpm {number} the map's BPM without mods, above 0
 * @returns {MapShape | null} the shape; null when there are no hit objects or no BPM
 */
export const mapShape = (osuText: string, bpm: number): MapShape | null => {
  const notes = notesOf(osuText);
  if (notes.length === 0 || !(bpm > 0)) return null;
  const diameter = 2 * (54.4 - 4.48 * circleSize(osuText));
  const beat = 60000 / bpm;
  const spacing = (a: Note, b: Note) => Math.hypot(b.x - a.endX, b.y - a.endY) / diameter;

  const pairs = notes.slice(1).map((b, i) => ({ a: notes[i] ?? b, b }));
  const gap = (p: { a: Note; b: Note }) => p.b.time - p.a.time;
  const jumps = pairs.filter((p) => spacing(p.a, p.b) >= 2.5 && gap(p) <= (beat / 2) * 1.1).length;

  let flow = 0;
  let sharp = 0;
  const triplets = pairs.slice(1).map((q, i) => ({ p: pairs[i] ?? q, q }));
  for (const { p, q } of triplets) {
    if (spacing(p.a, p.b) < 1 || spacing(q.a, q.b) < 1) continue;
    const [a, b, c] = [p.a, p.b, q.b];
    const angle = Math.abs(
      Math.atan2(a.endY - b.y, a.endX - b.x) - Math.atan2(c.y - b.endY, c.x - b.endX),
    );
    const degrees = ((angle > Math.PI ? 2 * Math.PI - angle : angle) * 180) / Math.PI;
    if (degrees >= 120) flow++;
    else if (degrees < 60) sharp++;
  }

  let burst = 0;
  let stream = 0;
  let death = 0;
  let longestRun = 0;
  let spaced = 0;
  let cut = 0;
  let odd = 0;
  // Runs as [start note index, length], so cut streams can look at the gap to the next run.
  const runs: [number, number][] = [];
  const close = (start: number, length: number) => {
    longestRun = Math.max(longestRun, length);
    if (length >= 33) death += length;
    else if (length >= 9) stream += length;
    else if (length >= 3) burst += length;
    if (length >= 3 && length <= 7 && length % 2 === 1) odd += length;
    if (length >= 3) {
      runs.push([start, length]);
      const inside = pairs.slice(start, start + length - 1);
      if (inside.length > 0 && inside.every((p) => spacing(p.a, p.b) > 0.5)) spaced += length;
    }
  };
  let start = 0;
  let run = notes[0]?.circle ? 1 : 0;
  pairs.forEach((p, i) => {
    if (p.a.circle && p.b.circle && gap(p) <= (beat / 4) * 1.1) run++;
    else {
      close(start, run);
      start = i + 1;
      run = p.b.circle ? 1 : 0;
    }
  });
  close(start, run);
  // A stream is cut when another stream follows within a beat: the break flips the hands.
  const cutRuns = new Set<number>();
  runs.forEach(([s, length], i) => {
    const next = runs[i + 1];
    const last = notes[s + length - 1];
    const first = next ? notes[next[0]] : undefined;
    if (length < 5 || !next || next[1] < 5 || !last || !first) return;
    if (first.time - last.time <= beat) {
      cutRuns.add(i);
      cutRuns.add(i + 1);
    }
  });
  for (const i of cutRuns) cut += runs[i]?.[1] ?? 0;

  // Snap mix: gaps sorted into the nearest of 1/1..1/8 divisors; notes off the main one count.
  const divisors = [1, 2, 3, 4, 6, 8];
  const snaps = new Map<number, number>();
  for (const p of pairs) {
    const g = gap(p);
    if (g <= 0 || g > beat * 1.05) continue;
    const near = divisors.reduce((best, d) =>
      Math.abs(beat / d - g) < Math.abs(beat / best - g) ? d : best,
    );
    snaps.set(near, (snaps.get(near) ?? 0) + 1);
  }
  const snapped = [...snaps.values()].reduce((a, b) => a + b, 0);
  const main = Math.max(0, ...snaps.values());
  // Halves of the main divisor sit on the same grid (1/2 in a 1/4 map), so only 1/3 and 1/6
  // against an even grid, or even divisors against a triplet grid, count as mixed.
  const mainDivisor = [...snaps.entries()].find(([, n]) => n === main)?.[0] ?? 4;
  const triplet = (d: number) => d % 3 === 0;
  const offGrid = [...snaps.entries()]
    .filter(([d]) => triplet(d) !== triplet(mainDivisor))
    .reduce((a, [, n]) => a + n, 0);

  let changes = 0;
  let steps = 0;
  for (const { p, q } of triplets) {
    if (gap(p) <= 0 || gap(q) <= 0) continue;
    steps++;
    if (Math.abs(Math.log2(gap(q) / gap(p))) > 0.15) changes++;
  }

  return {
    jumpShare: share(jumps, pairs.length),
    flowShare: share(flow, triplets.length),
    sliderShare: share(notes.filter((n) => !n.circle).length, notes.length),
    sharpShare: share(sharp, triplets.length),
    burstShare: share(burst, notes.length),
    streamShare: share(stream, notes.length),
    deathShare: share(death, notes.length),
    longestRun,
    rhythmChange: share(changes, steps),
    spacedStreamShare: share(spaced, notes.length),
    cutStreamShare: share(cut, notes.length),
    oddBurstShare: share(odd, notes.length),
    snapMix: share(offGrid, snapped),
    tags: mapTags(osuText),
  };
};
