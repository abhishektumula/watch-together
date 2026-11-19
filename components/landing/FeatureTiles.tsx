'use client';

import { Icon, type IconName } from '@/components/Icon';
import { Avatar, Segmented, Stage } from '@/components/stageshow/kit';
import './feature-tiles.css';

// Three stills under the hero, one idea each, in the app's own look and icons.

/** The pop-out: both faces in a small always-on-top window over a movie playing full screen. */
function PopOutStill() {
  return (
    <Stage width={400} height={280} theme="dark" className="ft ft-popout">
      {() => (
        <>
          <img className="ft-movie" src="/landing/movie.jpg" alt="" draggable={false} />
          <div className="ft-pip">
            <div className="ft-pip-face">
              <Avatar name="Maya" size={28} />
            </div>
            <div className="ft-pip-face" data-self>
              <Avatar name="You" size={28} tone="ink" className="ft-self" />
            </div>
          </div>
        </>
      )}
    </Stage>
  );
}

const LAYOUTS: [IconName, string][] = [
  ['layoutCinema', 'Cinema'],
  ['layoutSidebar', 'Sidebar'],
  ['layoutStrip', 'Strip'],
  ['layoutFaces', 'Faces'],
];

/** The screen menu: four layouts, hide faces, pop out. */
function LayoutsStill() {
  return (
    <Stage width={400} height={280} theme="dark" className="ft ft-layouts">
      {() => (
        <>
          <img className="ft-movie ft-movie--inset" src="/landing/movie.jpg" alt="" draggable={false} />
          <div className="ft-menu">
            <div className="ft-menu-label">Layout</div>
            <Segmented
              className="ft-seg"
              value={0}
              items={LAYOUTS.map(([icon, label]) => (
                <span key={label} className="ft-seg-item">
                  <Icon name={icon} size={18} strokeWidth={1.5} />
                  {label}
                </span>
              ))}
            />
            <div className="ft-menu-sep" />
            <div className="ft-menu-item">
              <Icon name="eyeOff" size={16} />
              Hide faces
            </div>
            <div className="ft-menu-item">
              <Icon name="popOut" size={16} />
              Pop out faces
              <span className="ft-kbd">P</span>
            </div>
            <div className="ft-menu-item">
              <Icon name="volume" size={16} />
              Movie
              <span className="ft-track">
                <span className="ft-fill" />
              </span>
            </div>
          </div>
        </>
      )}
    </Stage>
  );
}

/** A private room: an ID, a password, one invite to copy. */
function RoomStill() {
  return (
    <Stage width={400} height={280} theme="dark" className="ft ft-room">
      {() => (
        <div className="ft-card">
          <div className="ft-card-title">Room created</div>
          <div className="ft-field">
            <span>Room ID</span>
            <code>kfp-trwm-qai</code>
          </div>
          <div className="ft-field">
            <span>Password</span>
            <code>M64R94</code>
          </div>
          <span className="ft-copy">
            <Icon name="copy" size={16} />
            Copy invite
          </span>
          <div className="ft-card-rest">
            <span style={{ width: 72 }} />
            <span style={{ width: '100%', height: 36 }} />
          </div>
        </div>
      )}
    </Stage>
  );
}

const TILES = [
  {
    still: <PopOutStill />,
    title: 'Pop out faces',
    text: 'Playing the movie full screen in another app? Pop both cameras into a small window that floats above everything.',
  },
  {
    still: <LayoutsStill />,
    title: 'Four layouts',
    text: 'Faces over the movie, beside it, under it, or big with the movie small. Each of you picks your own.',
  },
  {
    still: <RoomStill />,
    title: 'A room for two',
    text: 'Every room gets an ID and a password, and a third person is turned away. Video goes straight between you.',
  },
];

export function FeatureTiles() {
  return (
    <section className="home-features">
      {TILES.map((t) => (
        <article key={t.title} className="feature">
          <div className="feature-still" aria-hidden>
            {t.still}
          </div>
          <h2>{t.title}</h2>
          <p>{t.text}</p>
        </article>
      ))}
    </section>
  );
}
