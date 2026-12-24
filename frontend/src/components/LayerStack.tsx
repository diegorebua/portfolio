import { LAYER_PATTERNS, PATTERN_BOX, type Primitive } from '../content/layers';

type Props = {
  /** Draws the line art of each plate. Without it the stack is the small mark. */
  detailed?: boolean;
  /** Plate to lift, counted from the top one. */
  active?: number;
  className?: string;
};

function Shape({ primitive }: { primitive: Primitive }) {
  if (primitive.kind === 'rect') {
    const { x, y, w, h, r = 0, fill } = primitive;
    return <rect x={x} y={y} width={w} height={h} rx={r} className={fill ? 'is-filled' : undefined} />;
  }
  if (primitive.kind === 'circle') {
    const { cx, cy, r, fill } = primitive;
    return <circle cx={cx} cy={cy} r={r} className={fill ? 'is-filled' : undefined} />;
  }
  return <polyline points={primitive.points.map(point => point.join(',')).join(' ')} />;
}

/** Three glass plates, stacked: the mark of the site. Built with CSS only. */
export default function LayerStack({ detailed = false, active, className }: Props) {
  const classes = ['layer-stack', detailed ? 'layer-stack--detailed' : '', className ?? ''].filter(Boolean).join(' ');
  return (
    <span className={classes} aria-hidden="true">
      {LAYER_PATTERNS.map((pattern, index) => (
        <span className={`layer-plate${active === index ? ' is-active' : ''}`} key={pattern.id}>
          {detailed && (
            <svg viewBox={`0 0 ${PATTERN_BOX.width} ${PATTERN_BOX.height}`} focusable="false">
              {pattern.primitives.map((primitive, position) => <Shape key={position} primitive={primitive} />)}
            </svg>
          )}
        </span>
      ))}
    </span>
  );
}
