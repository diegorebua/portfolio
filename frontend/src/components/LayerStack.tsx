type Props = {
  className?: string;
};

// Top plate first.
const PLATES = ['visual', 'data', 'delivery'] as const;

/** Three glass plates, stacked: the mark of the site. Built with CSS only. */
export default function LayerStack({ className }: Props) {
  return (
    <span className={`layer-stack${className ? ` ${className}` : ''}`} aria-hidden="true">
      {PLATES.map(plate => <span className="layer-plate" key={plate} />)}
    </span>
  );
}
