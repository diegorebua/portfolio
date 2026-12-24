import { Fragment } from 'react';
import type { Heading } from '../types';

/** The text of a heading: whole lines first, then the one that ends in the serif emphasis. */
export default function HeadingText({ heading }: { heading: Heading }) {
  return (
    <>
      {heading.lines?.map(line => <Fragment key={line}>{line}<br /></Fragment>)}
      {heading.prefix}
      <em className="editorial-serif">{heading.emphasis}</em>
    </>
  );
}
