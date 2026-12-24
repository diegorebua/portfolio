type Props = {
  direction?: 'up-right' | 'right' | 'left';
};

const PATHS: Record<NonNullable<Props['direction']>, string> = {
  'up-right': 'M6 18 18 6M6 6h12v12',
  right: 'M4 12h16m-6-6 6 6-6 6',
  left: 'M20 12H4m6-6-6 6 6 6',
};

export default function ArrowIcon({ direction = 'up-right' }: Props) {
  return (
    <svg className="icon-arrow" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[direction]} />
    </svg>
  );
}
