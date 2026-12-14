import { intraListSimilarity } from '../metrics/intra-list-similarity';
import { precisionAtK } from '../metrics/precision-at-k';
import type { Sweep, SweepPoint } from './sweep';

const width = 640;
const height = 400;
const plot = { left: 64, right: 610, top: 24, bottom: 340 };
const step = 0.05;

interface Scale {
  readonly ticks: readonly number[];
  at(value: number): number;
}

function scale(values: readonly number[], from: number, to: number): Scale {
  const low = Math.floor(Math.min(...values) / step - 0.2) * step;
  const high = Math.ceil(Math.max(...values) / step + 0.2) * step;
  const count = Math.round((high - low) / step);
  return {
    ticks: Array.from({ length: count + 1 }, (_, position) => low + position * step),
    at: (value) => from + ((value - low) / (high - low)) * (to - from),
  };
}

const fixed = (value: number): string => value.toFixed(1);
const similarityOf = (point: SweepPoint): number => point.metrics[intraListSimilarity.name] ?? 0;
const precisionOf = (point: SweepPoint): number => point.metrics[precisionAtK.name] ?? 0;

const styles = `
.sweep-chart text { font: 12px system-ui, sans-serif; fill: #666666; }
.sweep-chart .label { fill: #191919; }
.sweep-chart .surface { fill: #ffffff; }
.sweep-chart .grid { stroke: #e7e7e7; stroke-width: 1; }
.sweep-chart .floor { stroke: #666666; stroke-width: 1; stroke-dasharray: 4 4; }
.sweep-chart .path { stroke: #2a78d6; stroke-width: 2; fill: none; }
.sweep-chart .point { fill: #2a78d6; stroke: #ffffff; stroke-width: 2; }
.sweep-chart .recommended { fill: none; stroke: #191919; stroke-width: 2; }
@media (prefers-color-scheme: dark) {
  .sweep-chart text { fill: #9c9c9c; }
  .sweep-chart .label { fill: #efefef; }
  .sweep-chart .surface { fill: #191919; }
  .sweep-chart .grid { stroke: #303030; }
  .sweep-chart .floor { stroke: #9c9c9c; }
  .sweep-chart .path { stroke: #3987e5; }
  .sweep-chart .point { fill: #3987e5; stroke: #191919; }
  .sweep-chart .recommended { stroke: #efefef; }
}`;

export function renderSweepChart({ points, recommendation }: Sweep): string {
  const floor = recommendation.baselinePrecision - recommendation.tolerance;
  const x = scale(points.map(similarityOf), plot.left, plot.right);
  const y = scale([...points.map(precisionOf), floor], plot.bottom, plot.top);
  const at = (point: SweepPoint) => ({
    cx: fixed(x.at(similarityOf(point))),
    cy: fixed(y.at(precisionOf(point))),
  });
  const labelled = new Set([0, 0.5, 0.7, 1, recommendation.lambda]);
  const vertical = x.ticks.map(
    (tick) =>
      `<line class="grid" x1="${fixed(x.at(tick))}" x2="${fixed(x.at(tick))}" y1="${plot.top}" y2="${plot.bottom}"/>` +
      `<text x="${fixed(x.at(tick))}" y="${plot.bottom + 18}" text-anchor="middle">${tick.toFixed(2)}</text>`,
  );
  const horizontal = y.ticks.map(
    (tick) =>
      `<line class="grid" x1="${plot.left}" x2="${plot.right}" y1="${fixed(y.at(tick))}" y2="${fixed(y.at(tick))}"/>` +
      `<text x="${plot.left - 8}" y="${fixed(y.at(tick) + 4)}" text-anchor="end">${tick.toFixed(2)}</text>`,
  );
  const marks = points.map((point) => {
    const { cx, cy } = at(point);
    const title = `lambda ${point.lambda}: precision@5 ${precisionOf(point)}, intra-list similarity ${similarityOf(point)}`;
    const ring =
      point.lambda === recommendation.lambda
        ? `<circle class="recommended" cx="${cx}" cy="${cy}" r="10"/>`
        : '';
    const label = labelled.has(point.lambda)
      ? `<text class="label" x="${cx}" y="${fixed(Number(cy) + (point.lambda === 0 ? 22 : -14))}" text-anchor="middle">\u03bb ${point.lambda}</text>`
      : '';
    return `${ring}<circle class="point" cx="${cx}" cy="${cy}" r="5"><title>${title}</title></circle>${label}`;
  });
  const path = points.map((point) => `${at(point).cx},${at(point).cy}`).join(' ');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" class="sweep-chart" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Precision at 5 against intra-list similarity for each MMR lambda. ${recommendation.line}">`,
    `<style>${styles}</style>`,
    `<rect class="surface" width="${width}" height="${height}"/>`,
    ...vertical,
    ...horizontal,
    `<line class="floor" x1="${plot.left}" x2="${plot.right}" y1="${fixed(y.at(floor))}" y2="${fixed(y.at(floor))}"/>`,
    `<text x="${plot.left + 8}" y="${fixed(y.at(floor) - 8)}">lowest precision allowed (baseline minus ${recommendation.tolerance})</text>`,
    `<polyline class="path" points="${path}"/>`,
    ...marks,
    `<text x="${(plot.left + plot.right) / 2}" y="${height - 16}" text-anchor="middle">intra-list similarity@5 (further left is more varied)</text>`,
    `<text transform="translate(16 ${(plot.top + plot.bottom) / 2}) rotate(-90)" text-anchor="middle">precision@5</text>`,
    '</svg>',
    '',
  ].join('\n');
}
