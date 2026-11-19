'use client';

import dynamic from 'next/dynamic';

// The hero picks its wide or phone design from the width it's given, which the server can't
// know. Rendering it only in the browser means a phone never flashes the wide design first;
// the placeholder holds the same space so nothing below shifts when it arrives.
const HeroDemo = dynamic(() => import('./HeroDemo').then((m) => m.HeroDemo), {
  ssr: false,
  loading: () => <div className="hero-slot" />,
});

export function HeroSlot() {
  return <HeroDemo />;
}
