import { type CSSProperties, useEffect } from 'react';
import {
  ASSETS,
  type FallSpec,
  FINALE_GHOSTS,
  FINALE_GLOWS,
  type GlowSpec,
  type GhostSpec,
  HERO_FALLS,
  HERO_GHOSTS,
  HERO_GLOWS,
  NIGHT_FALLS,
  NIGHT_GLOWS,
  RITES_FALLS,
  RITES_GLOWS,
  SEAMS,
  STORY_FALLS,
  STORY_GHOSTS,
  STORY_GLOWS,
  spriteCropStyle,
} from './hollowmereData';
import { initHollowmere } from './hollowmereEngine';

function renderGlow(g: GlowSpec, key: string) {
  const style: CSSProperties = {
    left: `${g.left}%`,
    top: `${g.top}%`,
    width: `${g.width}%`,
    animationDelay: g.delay ? `-${g.delay}s` : undefined,
  };
  return <div key={key} className={g.cold ? 'glow cold' : 'glow'} style={style} aria-hidden="true" />;
}

function renderFall(f: FallSpec, key: string) {
  const style: CSSProperties = {
    left: `${f.left}%`,
    top: `${f.top}%`,
    width: `${f.width}%`,
    height: `${f.height}%`,
  };
  return (
    <canvas
      key={key}
      className="fall"
      data-kind={f.kind}
      data-speed={String(f.speed)}
      data-body={f.body ? '1' : undefined}
      style={style}
      aria-hidden="true"
    />
  );
}

function renderGhost(g: GhostSpec, key: string) {
  const style: CSSProperties = {
    ...spriteCropStyle(g.kind, g.width),
  };
  return (
    <div
      key={key}
      className="sprite ghost"
      data-x={String(g.x)}
      data-y={String(g.y)}
      data-phase={String(g.phase)}
      style={style}
      aria-hidden="true"
    />
  );
}

function renderBats(prefix: string, count: number, minY: number, maxY: number) {
  return Array.from({ length: count }).map((_, i) => (
    <div
      key={`${prefix}-bat-${i}`}
      className="sprite bat"
      data-min-y={String(minY)}
      data-max-y={String(maxY)}
      style={{ backgroundImage: `url('${ASSETS.sprites}')` }}
      aria-hidden="true"
    />
  ));
}

function SeamBand({ index }: { index: number }) {
  const seam = SEAMS[index];
  return (
    <div
      className="seam"
      style={{ '--focus': seam.focus } as CSSProperties}
      aria-hidden="true"
    >
      <div className="band">
        {seam.fall && renderFall(seam.fall, `${seam.id}-fall`)}
        <img
          src={seam.image}
          alt={seam.alt}
          referrerPolicy="no-referrer"
          decoding="async"
          draggable={false}
        />
      </div>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    const cleanup = initHollowmere();
    return cleanup;
  }, []);

  const titleLetters = 'HOLLOWMERE'.split('');

  return (
    <>
      <header className="nav">
        <div className="nav-left">
          <a href="#story">Our Story</a>
          <a href="#rites">The Rites</a>
          <a href="#night">Visitors</a>
        </div>

        <a href="#top" className="nav-logo" aria-label="Hollowmere home">
          <svg
            width="26"
            height="24"
            viewBox="0 0 26 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <polygon points="13,1 25,23 1,23" fill="#FFFFFF" />
            <circle cx="13" cy="15.2" r="3.4" fill="#110A2A" />
            <circle cx="14.4" cy="14.4" r="3" fill="#FFFFFF" />
          </svg>
        </a>

        <div className="nav-right">
          <a href="#finale">Gallery</a>
          <a href="#finale">Journal</a>
          <a href="#finale" className="nav-cta">
            Tickets
          </a>
        </div>
      </header>

      <main id="scroller">
        {/* Scene 1: Hero */}
        <section
          id="top"
          className="scene hero"
          style={{ '--focus': 50 } as CSSProperties}
        >
          <div className="art">
            <div
              className="bg"
              style={{ '--img': `url('${ASSETS.scene1}')` } as CSSProperties}
              role="img"
              aria-label="Moonlit canyon of gothic houses with a castle perched on the moon and a pale cyan ghost-light waterfall"
            />
            <div
              className="moonglow"
              style={{ left: '50.2%', top: '25.6%', width: '21%' }}
              aria-hidden="true"
            />
            {HERO_FALLS.map((f, i) => renderFall(f, `hero-fall-${i}`))}
            <div
              className="mist"
              style={{ left: '50%', top: '73%', width: '22%', height: '9%' }}
              aria-hidden="true"
            />
            {HERO_GLOWS.map((g, i) => renderGlow(g, `hero-glow-${i}`))}
            <canvas
              className="dust"
              data-kind="wisp"
              data-count="70"
              aria-hidden="true"
            />
            {HERO_GHOSTS.map((g, i) => renderGhost(g, `hero-ghost-${i}`))}
            {renderBats('hero', 4, 8, 34)}
          </div>

          <div className="hero-copy">
            <h1>
              {titleLetters.map((ch, i) => (
                <span key={i}>{ch}</span>
              ))}
            </h1>
            <p className="sub">A NIGHT OF LANTERNS</p>
          </div>
        </section>

        <SeamBand index={0} />

        {/* Scene 2: Our Story (Crypt Laboratory) */}
        <section
          id="story"
          className="scene"
          style={{ '--focus': 48 } as CSSProperties}
        >
          <div className="art">
            <div
              className="bg"
              style={{ '--img': `url('${ASSETS.scene2}')` } as CSSProperties}
              role="img"
              aria-label="Underground crypt laboratory with a glowing glass tower of captured ghosts and a crystal ball"
            />
            {STORY_FALLS.map((f, i) => renderFall(f, `story-fall-${i}`))}
            <div
              className="mist"
              style={{ left: '49%', top: '84%', width: '34%', height: '14%' }}
              aria-hidden="true"
            />
            {STORY_GLOWS.map((g, i) => renderGlow(g, `story-glow-${i}`))}
            <canvas
              className="dust"
              data-kind="mote"
              data-count="50"
              aria-hidden="true"
            />
            {STORY_GHOSTS.map((g, i) => renderGhost(g, `story-ghost-${i}`))}
          </div>

          <div
            className="copy"
            style={{ left: '6.5%', top: '26%', width: '31%' }}
          >
            <h2>
              <span className="ln">
                <span>Our Story</span>
              </span>
            </h2>
            <div className="rule" aria-hidden="true" />
            <div className="ln">
              <span>
                <p>
                  Every October the falls of Hollowmere run pale. For one night
                  the canyon lights its lanterns, the old houses open their
                  doors, and the ghosts come home to visit.
                </p>
              </span>
            </div>
            <div className="ln p-gap">
              <span>
                <p>
                  We have kept the night for two hundred years: a walk through
                  the crypts, the mill and the cauldron halls, ending at the
                  lake where the lanterns are set free.
                </p>
              </span>
            </div>
            <div className="ln btn-ln">
              <span>
                <a href="#rites" className="btn btn-standalone">
                  Read the legend
                </a>
              </span>
            </div>
          </div>
        </section>

        <SeamBand index={1} />

        {/* Scene 3: The Rites (Mill Wheel Chamber) */}
        <section
          id="rites"
          className="scene"
          style={{ '--focus': 40 } as CSSProperties}
        >
          <div className="art">
            <div
              className="bg"
              style={{ '--img': `url('${ASSETS.scene3}')` } as CSSProperties}
              role="img"
              aria-label="Subterranean mill chamber with a giant jack-o-lantern-studded wheel turned by the ghost-light falls"
            />
            {RITES_FALLS.map((f, i) => renderFall(f, `rites-fall-${i}`))}
            <div
              className="mist"
              style={{ left: '31%', top: '33%', width: '22%', height: '10%' }}
              aria-hidden="true"
            />
            {RITES_GLOWS.map((g, i) => renderGlow(g, `rites-glow-${i}`))}
            <canvas
              className="dust"
              data-kind="spray"
              data-count="60"
              data-x="20"
              data-w="20"
              data-y="30"
              data-h="18"
              aria-hidden="true"
            />
          </div>

          <div
            className="copy"
            style={{ left: '55%', top: '24%', width: '40%' }}
          >
            <h2>
              <span className="ln">
                <span>The Rites</span>
              </span>
            </h2>
            <div className="rule" aria-hidden="true" />
            <div className="ln">
              <span>
                <h3 className="first">The Lantern Walk.</h3>
              </span>
            </div>
            <div className="ln">
              <span>
                <p>
                  At dusk the procession leaves the castle gate and follows the
                  ghost-light falls down into the canyon. Bring a lantern, or
                  borrow one of ours at the gate.
                </p>
              </span>
            </div>
            <div className="ln p-gap">
              <span>
                <p>
                  Children lead, the old walk last, and nobody looks back until
                  the bells stop.
                </p>
              </span>
            </div>
            <div className="ln">
              <span>
                <h3>The Turning Wheel.</h3>
              </span>
            </div>
            <div className="ln">
              <span>
                <p>
                  Below the falls the old mill turns all night. Write a wish on
                  a paper lantern, pin it to a spoke, and let the wheel carry it
                  round to midnight.
                </p>
              </span>
            </div>
          </div>
        </section>

        <SeamBand index={2} />

        {/* Scene 4: Plan Your Night (Cauldron Foundry) */}
        <section
          id="night"
          className="scene"
          style={{ '--focus': 66 } as CSSProperties}
        >
          <div className="art">
            <div
              className="bg"
              style={{ '--img': `url('${ASSETS.scene4}')` } as CSSProperties}
              role="img"
              aria-label="Cauldron foundry pouring three streams of glowing orange potion under a ghost-light cascade"
            />
            {NIGHT_FALLS.map((f, i) => renderFall(f, `night-fall-${i}`))}
            {NIGHT_GLOWS.map((g, i) => renderGlow(g, `night-glow-${i}`))}
            <canvas
              className="dust"
              data-kind="bubble"
              data-count="22"
              data-x="60"
              data-w="24"
              data-y="8"
              data-h="28"
              aria-hidden="true"
            />
          </div>

          <div
            className="copy"
            style={{ left: '6.5%', top: '25%', width: '40%' }}
          >
            <h2>
              <span className="ln">
                <span>Plan Your Night</span>
              </span>
            </h2>
            <div className="rule" aria-hidden="true" />
            <div className="ln">
              <span>
                <h3 className="first">Gates at Six.</h3>
              </span>
            </div>
            <div className="ln">
              <span>
                <p>
                  The gates open at 18:00 on 31 October. The walk takes about
                  ninety minutes, and the cauldron halls stay open until three,
                  serving spiced cider, soul cakes and hot pumpkin broth.
                </p>
              </span>
            </div>
            <div className="ln">
              <span>
                <h3>Midnight at the Cauldron.</h3>
              </span>
            </div>
            <div className="ln">
              <span>
                <p>
                  At the twelfth bell the great cauldron is lit and every
                  lantern in Hollowmere is carried down to the lake. Stay for
                  it.
                </p>
              </span>
            </div>
          </div>
        </section>

        <SeamBand index={3} />

        {/* Scene 5: Finale (Lantern Lake) */}
        <section
          id="finale"
          className="scene"
          style={{ '--focus': 45 } as CSSProperties}
        >
          <div className="art">
            <div
              className="bg"
              style={{ '--img': `url('${ASSETS.scene5}')` } as CSSProperties}
              role="img"
              aria-label="Cave mouth opening onto a moonlit lake filled with floating paper lanterns"
            />
            <div
              className="moonglow"
              style={{ left: '39.1%', top: '56.6%', width: '19%' }}
              aria-hidden="true"
            />
            <canvas
              className="dust"
              data-kind="shimmer"
              data-count="90"
              data-x="34"
              data-w="10"
              data-y="69"
              data-h="22"
              aria-hidden="true"
            />
            {FINALE_GLOWS.map((g, i) => renderGlow(g, `finale-glow-${i}`))}
            {FINALE_GHOSTS.map((g, i) => renderGhost(g, `finale-ghost-${i}`))}
            {renderBats('finale', 3, 24, 40)}
          </div>

          <div className="copy finale-copy">
            <h2>
              <span className="ln">
                <span>See you at midnight.</span>
              </span>
            </h2>
            <div className="rule" aria-hidden="true" />
            <div className="ln">
              <span>
                <div className="btn-row">
                  <a href="#finale" className="btn">
                    Get tickets
                  </a>
                  <a href="#night" className="btn ghost">
                    Plan your visit
                  </a>
                </div>
              </span>
            </div>
          </div>
        </section>
      </main>

      <div className="lamp" aria-hidden="true" />
    </>
  );
}
