'use client';

import type { CSSProperties } from 'react';
import { Icon } from '@/components/Icon';
import { Avatar, Popover, Stage, Window, type Act, type Layout } from '@/components/stageshow/kit';
import './hero-demo.css';

// The landing hero: Watch Together's own call screen in its own dark look and icons.
// Beats: two faces on the call; the cursor clicks Share; the movie fills the stage while
// both faces shrink into the corner on top of it (the whole point of the app); a 🍿
// reaction floats up over the movie; the payoff holds; Share is clicked again to stop,
// which is the visible cause of the reset.
//
// Real strings: Maya, You, the room ID, "Connected with Maya", one chat message. The rest
// (older chat) is placeholder.

type S = { sharing: boolean; menu: boolean; burst: boolean };

const initial: S = { sharing: false, menu: false, burst: false };
const POSTER: S = { sharing: true, menu: false, burst: false };

const REACTIONS = ['❤️', '😂', '😮', '🔥', '👏', '🍿'];

type Box = { left: number; top: number; width: number; height: number };
type Geometry = { remote: Box; self: Box; avatar: number };

// Each face tile is one element that moves and resizes between the two layouts, so the
// viewer sees the faces travel into the corner instead of being replaced.
const GEO: Record<Layout, { faces: Geometry; cinema: Geometry }> = {
  wide: {
    faces: {
      remote: { left: 18, top: 58, width: 246, height: 138 },
      self: { left: 276, top: 58, width: 246, height: 138 },
      avatar: 56,
    },
    cinema: {
      remote: { left: 404, top: 98, width: 112, height: 63 },
      self: { left: 404, top: 167, width: 112, height: 63 },
      avatar: 26,
    },
  },
  // Phone column: a landscape crop of the same window, faces side by side
  compact: {
    faces: {
      remote: { left: 15, top: 42, width: 150, height: 84 },
      self: { left: 177, top: 42, width: 150, height: 84 },
      avatar: 34,
    },
    cinema: {
      remote: { left: 238, top: 50, width: 80, height: 45 },
      self: { left: 238, top: 99, width: 80, height: 45 },
      avatar: 18,
    },
  },
};

const REST: Record<Layout, { x: number; y: number }> = { wide: { x: 566, y: 118 }, compact: { x: 186, y: 76 } };

async function script(a: Act<S>) {
  await a.wait(900);

  // Share the movie
  a.mark('share');
  await a.move({ at: 'share', x: 0.72, y: 0.72 });
  await a.wait(150);
  await a.click();
  await a.set({ sharing: true });
  await a.move(REST[a.layout]);
  await a.wait(1500);

  // React with popcorn
  a.mark('react');
  await a.move({ at: 'react', x: 0.72, y: 0.72 });
  await a.click();
  await a.set({ menu: true });
  await a.wait(350);
  await a.move({ at: 'pop', x: 0.7, y: 0.75 });
  await a.wait(120);
  await a.click();
  await a.set({ menu: false, burst: true });

  // Payoff: the movie with both faces on it
  a.mark('payoff');
  await a.move(REST[a.layout]);
  await a.wait(2200);

  // Stop sharing: the faces come back to the middle
  await a.move({ at: 'share', x: 0.72, y: 0.72 });
  await a.wait(120);
  await a.click();
  await a.set({ sharing: false, burst: false });
  await a.move(REST[a.layout]);
  await a.wait(900);
}

/**
 * The tile is always drawn at its big size and placed by a transform: translate to its box,
 * scale to its width. Both layouts are 16:9, so the scale is uniform (nothing stretches) and
 * the text rides one lasting layer instead of snapping to whole pixels as it travels.
 */
function place(box: Box, big: Box): CSSProperties {
  const k = box.width / big.width;
  return {
    width: big.width,
    height: big.height,
    transform: `translate(${box.left}px, ${box.top}px) scale(${k})`,
    // Corners: 12px at full size, 8px once small
    borderRadius: k < 1 ? 8 / k : 12,
  };
}

function Face({ name, label, box, big, avatar, self }: { name: string; label: string; box: Box; big: Box; avatar: number; self?: boolean }) {
  return (
    <div className="wh-face" data-self={self || undefined} style={place(box, big)}>
      <Avatar name={name} size={avatar} tone={self ? 'ink' : 'person'} className="wh-avatar" />
      <span className="wh-tag">{label}</span>
    </div>
  );
}

export function HeroDemo() {
  return (
    <Stage<S>
      width={720}
      height={440}
      compact={{ below: 640, width: 358, height: 290 }}
      theme="dark"
      initial={initial}
      poster={POSTER}
      script={script}
      cursor={{ at: REST }}
      className="wh"
    >
      {(s, _rect, layout) => {
        const big = GEO[layout].faces;
        const g = GEO[layout][s.sharing ? 'cinema' : 'faces'];
        return (
          <Window url="localhost:3000/room/kfp-trwm-qai" urlShape="pill" className="wh-win" body={{ className: 'wh-body' }}>
            <div className="wh-main">
              <div className="wh-stage" data-sharing={s.sharing || undefined}>
                <div className="wh-screen">
                  <img src="/landing/movie.jpg" alt="" draggable={false} />
                  <span className="wh-burst" data-on={s.burst || undefined} aria-hidden>
                    🍿
                  </span>
                </div>
                <Face name="Maya" label="Maya" box={g.remote} big={big.remote} avatar={big.avatar} />
                <Face name="You" label="You" box={g.self} big={big.self} avatar={big.avatar} self />
              </div>
              {/* Kept mounted in both designs; the phone crop simply ends before it */}
              <aside className="wh-chat">
                  <div className="wh-chat-head">Chat</div>
                  <div className="wh-msgs">
                    <span className="wh-bar" style={{ width: 96 }} />
                    <span className="wh-bar wh-bar--mine" style={{ width: 70 }} />
                    <span className="wh-msg">
                      <b>Maya</b>
                      Popcorn&apos;s ready
                    </span>
                  </div>
                  <div className="wh-composer" />
              </aside>
            </div>

            <div className="wh-controls">
              <div className="wh-status">
                <span className="wh-chip">kfp-trwm-qai</span>
                <span className="wh-dot" />
                Connected with Maya
              </div>
              <div className="wh-buttons">
                <span className="wh-btn">
                  <Icon name="mic" size={18} />
                </span>
                <span className="wh-btn">
                  <Icon name="video" size={18} />
                </span>
                <span className="wh-btn" data-target="share" data-active={s.sharing || undefined}>
                  {/* Both glyphs stay mounted and crossfade, so the icon changes on itself */}
                  <span className="wh-glyph" data-on={!s.sharing || undefined}>
                    <Icon name="share" size={18} />
                  </span>
                  <span className="wh-glyph" data-on={s.sharing || undefined}>
                    <Icon name="shareStop" size={18} />
                  </span>
                </span>
                <span className="wh-btn" data-target="react" data-active={s.menu || undefined}>
                  <Icon name="smile" size={18} />
                </span>
                <span className="wh-btn wh-leave">
                  <Icon name="phoneOff" size={18} />
                </span>
              </div>
              {/* Anchored over the reaction button; a sibling of the row so it never widens a slot */}
              <Popover show={s.menu} origin="bottom" className="wh-reactions">
                {REACTIONS.map((r) => (
                  <span key={r} className="wh-reaction" data-target={r === '🍿' ? 'pop' : undefined}>
                    {r}
                  </span>
                ))}
              </Popover>
            </div>
          </Window>
        );
      }}
    </Stage>
  );
}
