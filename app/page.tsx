import { HomeForms } from '@/components/HomeForms';
import { Icon } from '@/components/Icon';
import { FeatureTiles } from '@/components/landing/FeatureTiles';
import { HeroSlot } from '@/components/landing/HeroSlot';

export default function HomePage() {
  return (
    <main className="home">
      <section className="home-hero">
        <div className="home-copy">
          <span className="brand">
            <span className="brand-mark">
              <Icon name="logo" size={18} />
            </span>
            Watch Together
          </span>
          <h1>Watch movies together, face to face.</h1>
          <p className="lead">A private room for two. Share the movie and both of you stay on screen, right on top of it.</p>
          <HomeForms />
        </div>
        <div className="home-demo" aria-label="Animated preview: sharing a movie while both faces float over it" role="img">
          <HeroSlot />
        </div>
      </section>

      <FeatureTiles />

      <footer className="home-foot">Peer-to-peer video · Nothing is recorded · Best in desktop Chrome or Edge</footer>
    </main>
  );
}
