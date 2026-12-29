import { memo } from "react";

import { trackLandingCta } from "@/lib/landing-analytics";

import { GithubLink, SignInLink, StudioCta } from "./cta";
import { PROJECTS } from "./data";

/**
 * Static markup for the marketing home page.
 *
 * Class names and ids mirror the design reference because `home.css` and
 * `runtime.ts` both address them. The tree is memoised with no props: after
 * mount `runtime.ts` fills and updates parts of it directly, and React must
 * not re-render over that. Session-dependent links are their own components.
 */

function Icon({ name }: { name: string }) {
  return (
    <svg className="ic" aria-hidden="true">
      <use href={`#${name}`} />
    </svg>
  );
}

function Mark() {
  return (
    <svg aria-hidden="true">
      <use href="#mark" />
    </svg>
  );
}

function Symbols() {
  return (
    <svg style={{ display: "none" }} xmlns="http://www.w3.org/2000/svg">
      <symbol id="mark" viewBox="0 0 40 40">
        <g fill="currentColor">
          <rect
            x="3"
            y="9"
            width="9"
            height="27"
            rx="2"
            transform="rotate(-16 7 22)"
          />
          <rect x="15" y="5" width="9" height="29" rx="2" />
          <rect
            x="27"
            y="9"
            width="9"
            height="27"
            rx="2"
            transform="rotate(16 32 22)"
          />
        </g>
      </symbol>
      <symbol id="git" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          d="M12 .7a11.5 11.5 0 0 0-3.63 22.41c.58.11.79-.25.79-.56v-2.21c-3.21.7-3.89-1.36-3.89-1.36-.52-1.34-1.28-1.69-1.28-1.69-1.04-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.27 5.68.42.36.79 1.06.79 2.14v3.22c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .7"
        />
      </symbol>
      <symbol id="spark" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          d="M10 3Q11 12 20 13Q11 14 10 23Q9 14 0 13Q9 12 10 3M19 0Q19 5 24 5Q19 6 19 10Q18 6 14 5Q18 5 19 0"
        />
      </symbol>
      <symbol id="duplicate" viewBox="0 0 24 24">
        <rect x="8" y="8" width="13" height="13" rx="3" />
        <path d="M4 16q-1-1-1-3V6q0-3 3-3h7q2 0 3 1" />
      </symbol>
      <symbol id="tick" viewBox="0 0 24 24">
        <path d="m4 12 5 5L20 6" />
      </symbol>
      <symbol id="pen" viewBox="0 0 24 24">
        <path d="m4 16-1 5 5-1L21 7q1-2-4-4L4 16ZM14 6l4 4M3 16l5 4" />
      </symbol>
      <symbol id="sheet" viewBox="0 0 24 24">
        <path d="M7 2h7l5 5v13q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM13 2v6h6M9 12h6m-6 4h5" />
      </symbol>
      <symbol id="brush" viewBox="0 0 24 24">
        <path d="M3 6q0-3 3-3h3v18H6q-3 0-3-3V6ZM9 10l7-7 4 4-11 11m4-4h8v7H7M6 17v.5" />
      </symbol>
      <symbol id="screen" viewBox="0 0 24 24">
        <path d="M3 4h18v13H3zM12 17v4M8 21h8M9 8v5l5-2.5z" />
      </symbol>
      <symbol id="stats" viewBox="0 0 24 24">
        <path d="M4 3v17h17M9 15v-4m5 4V5m5 10V8" />
      </symbol>
      <symbol id="zip" viewBox="0 0 24 24">
        <path d="M3 6q0-2 2-2h6l2 3h6q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V6Z" />
        <path d="M10 12h4m-4 4h4" />
      </symbol>
      <symbol id="zoom" viewBox="0 0 24 24">
        <path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6" />
      </symbol>
    </svg>
  );
}

function Header() {
  return (
    <div className="top">
      <header>
        <a className="brand" href="/">
          <Mark />
          Manatki
        </a>
        <nav id="primary" aria-label="Sections">
          <a href="#examples">Examples</a>
          <a href="#how">How it works</a>
          <div className="features">
            <button
              type="button"
              id="featureToggle"
              aria-controls="featureList"
              aria-expanded="false"
            >
              Product <i />
            </button>
            <div id="featureList" hidden>
              <a href="#check">
                <Icon name="brush" />
                Brand checks
              </a>
              <a href="#studio">
                <Icon name="pen" />
                Try the editor
              </a>
              <a href="#present">
                <Icon name="screen" />
                Presenter view
              </a>
              <a href="#insights">
                <Icon name="stats" />
                Slide analytics
              </a>
              <a href="#downloads">
                <Icon name="zip" />
                Sample downloads
              </a>
            </div>
          </div>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="actions">
          <GithubLink cta="github-header" className="github">
            <svg aria-hidden="true">
              <use href="#git" />
            </svg>
            GitHub
          </GithubLink>
          <SignInLink />
          <StudioCta cta="header-signup" className="btn small">
            Get started free
          </StudioCta>
        </div>
        <button
          type="button"
          id="menuToggle"
          aria-expanded="false"
          aria-label="Menu"
          aria-controls="primary"
        >
          <i />
          <i />
        </button>
      </header>
    </div>
  );
}

function Hero() {
  return (
    <section className="hero" id="examples" aria-label="Example presentations">
      <div className="campaign">
        <div className="lead">
          <div className="kicker">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path
                stroke="currentColor"
                strokeWidth="4"
                d="M16 0v32M0 16h32M5 5l22 22M5 27 27 5"
              />
            </svg>{" "}
            Open-source AI design studio
          </div>
          <h1>
            One prompt.
            <br />
            <em>
              A whole deck.
              <svg
                viewBox="0 0 440 32"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M5 25C143 0 326 0 432 15C370 10 234 12 158 24"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </em>
          </h1>
          <p>
            Manatki turns your notes into editable slides and social graphics
            that match your brand.
          </p>
          <div className="buttons">
            <StudioCta cta="hero-signup" className="btn">
              Create a deck for free
            </StudioCta>
            <button type="button" className="btn light" id="watch">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path
                  d="M5 3Q5 1 7 2L18 9Q19 10 18 11L7 18Q5 19 5 17Z"
                  fill="currentColor"
                />
              </svg>
              See how it works
            </button>
          </div>
        </div>
        <div className="showcase">
          <div className="registration" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <svg className="rays" viewBox="0 0 70 76" aria-hidden="true">
            <path
              d="M6 38Q9 18 12 5 M26 46Q39 29 51 18 M35 65Q51 57 65 56"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>
          <div className="stage">
            <button
              type="button"
              className="cover orange"
              data-position="0"
              aria-label="Show Pace running campaign"
            >
              <span>
                <i />
                PACE<sup>®</sup>
              </span>
              <strong>
                Built for
                <br />
                speed.
              </strong>
              <small>Running campaign &nbsp; / &nbsp; 2026</small>
            </button>
            <button
              type="button"
              className="cover purple"
              data-position="1"
              aria-label="Show Forma brand strategy"
            >
              <span>
                <i /> Forma
              </span>
              <strong>
                Brand
                <br />
                Strategy
              </strong>
              <small>Creative Direction &nbsp; / &nbsp; 2026</small>
            </button>
            <button
              type="button"
              className="cover forest"
              data-position="2"
              aria-label="Show Still architecture portfolio"
            >
              <span>STILL® &nbsp; &nbsp; STUDIO</span>
              <strong>
                Living with
                <br />
                <em>Nature</em>
              </strong>
              <small>Selected Works &nbsp; 2024–26</small>
            </button>
            <button
              type="button"
              className="cover yellow"
              data-position="3"
              aria-label="Show Zest launch"
            >
              <span>Freshly squeezed</span>
              <strong>Zest!</strong>
              <small>Summer launch</small>
            </button>
            <button
              type="button"
              className="cover blue"
              data-position="4"
              aria-label="Show Orbit investor deck"
            >
              <span>◉ Orbit</span>
              <strong>
                Beyond
                <br />
                the signal.
              </strong>
              <small>Investor Briefing</small>
            </button>
          </div>
          <div className="prompt">
            <svg aria-hidden="true">
              <use href="#spark" />
            </svg>
            <span aria-live="polite" id="copy">
              {PROJECTS[0].brief}
            </span>
            <button
              type="button"
              id="copyPrompt"
              aria-label="Copy prompt"
              title="Copy prompt"
            >
              <Icon name="duplicate" />
            </button>
            <span id="feedback" role="status" />
          </div>
          <button type="button" className="viewDeck" id="viewDeck">
            <Icon name="zoom" />
            View slides
          </button>
        </div>
      </div>
      <div className="examplesRail">
        <div className="dots" role="group" aria-label="Choose an example" />
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="block" id="how">
      <div className="label">How it works</div>
      <h2>
        Your rough notes, <em>ready to present.</em>
      </h2>
      <div className="workflow">
        <div id="steps" />
        <div className="sample" />
      </div>
    </section>
  );
}

function BrandCheck() {
  return (
    <section className="checkArea" id="check">
      <div className="block checkLayout">
        <div className="proof">
          <div className="paperMeta">
            <strong id="proofName">Forma</strong>
            <span id="proofState" aria-live="polite" />
          </div>
          <div className="mockup" id="proofArt">
            <div className="checkArt" />
            <span className="byline" />
            <strong id="checkTitle" />
            <small>Design collection &nbsp; / &nbsp; 2026</small>
          </div>
          <div className="rules">
            <span>Brand kit</span>
            <div id="brandColors" />
            <span id="brandFont" />
          </div>
        </div>
        <div className="checkInfo">
          <div className="label">Brand checks</div>
          <h2>
            Every slide, <em>on brand.</em>
          </h2>
          <p>
            Manatki learns your colors and type from a website or brand guide.
            Try fixing the three details it flagged on this sample.
          </p>
          <div id="fixes" aria-label="Example brand check" />
          <button type="button" className="btn small" id="repair">
            Apply all fixes
          </button>
        </div>
      </div>
    </section>
  );
}

function Studio() {
  return (
    <section id="studio" className="block">
      <div className="intro">
        <div className="label">Try the editor</div>
        <h2>
          Make it <em>yours.</em>
        </h2>
        <p>
          Pick an example and make it yours. Your edits carry through to the
          presentation, social post, and story.
        </p>
      </div>
      <div className="presets" role="group" aria-label="Example designs" />
      <div className="editor">
        <div className="bar">
          <span>
            <Mark /> <span id="editorName">Design playground</span>
          </span>
          <div className="editActions">
            <button type="button" id="undo">
              Undo
            </button>
            <button type="button" id="redo">
              Redo
            </button>
            <button type="button" id="reset">
              Reset
            </button>
          </div>
        </div>
        <div className="desk">
          <div className="tools">
            <label htmlFor="headline">Headline</label>
            <input
              id="headline"
              maxLength={48}
              defaultValue={PROJECTS[0].title}
              placeholder="Your headline"
            />
            <div className="field">Artwork</div>
            <div className="choices" id="images" />
            <div className="field">Palette</div>
            <div className="choices" id="palette" />
            <div className="field">Typography</div>
            <div className="choices" id="fonts" />
          </div>
          <div className="workspace">
            <div className="switch" id="sizes" />
            <div className="paper">
              <canvas
                id="design"
                role="img"
                aria-label="Custom design preview"
              />
            </div>
            <div className="bottom">
              <span id="dimensions" />
              <button type="button" className="btn small" id="save">
                Download PNG
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="underEditor">
        <span>
          <Icon name="tick" />
          Edits stay in this tab
        </span>
        <a href="#downloads">Get all three formats</a>
      </div>
    </section>
  );
}

function Presenter() {
  return (
    <section className="night" id="present">
      <div className="block">
        <div className="label">Presenter view</div>
        <h2>
          Own the <em>room.</em>
        </h2>
        <p>
          See what’s coming while you present. Pick a thumbnail or use the left
          and right arrow keys to move through your deck.
        </p>
        <div
          className="theater"
          tabIndex={0}
          role="region"
          aria-label="Sample presentation, use arrow keys to navigate"
        >
          <div className="bar">
            <span id="presentName" />
            <button type="button" id="expand">
              <Icon name="zoom" />
              <span>Focus mode</span>
            </button>
          </div>
          <div className="screens">
            <div>
              <div className="meta">Current slide</div>
              <div id="current" />
            </div>
            <div>
              <div className="meta" id="upcoming">
                Up next
              </div>
              <div id="future" />
            </div>
          </div>
          <div id="slidestrip" aria-label="Jump to slide" />
          <div className="transport">
            <button type="button" id="prev" aria-label="Previous slide">
              Previous
            </button>
            <span id="count" aria-live="polite" />
            <button type="button" id="advance">
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Insights() {
  return (
    <section className="block engagement" id="insights">
      <div>
        <div className="label">Share &amp; measure</div>
        <h2>
          Which slides <em>held attention?</em>
        </h2>
        <p>
          Share a link and see how many people opened it, which slides they
          viewed, and where they spent the most time.
        </p>
        <p className="hint">Select a slide to explore the sample data.</p>
      </div>
      <div className="report">
        <div className="bar">
          <b id="reportName">Link activity</b> <span>Sample data</span>
        </div>
        <div className="metrics">
          <div>
            Views<b>128</b>
          </div>
          <div>
            Unique viewers<b>94</b>
          </div>
          <div>
            Avg. visit<b>1m 26s</b>
          </div>
        </div>
        <div className="chartTitle">Average time per slide</div>
        <div id="chart" />
        <div id="insight" aria-live="polite" />
      </div>
    </section>
  );
}

function Downloads() {
  return (
    <section id="downloads">
      <div className="block exports">
        <div className="exportInfo">
          <div className="label">Sample downloads</div>
          <h2>
            Take your work <em>with you.</em>
          </h2>
          <p>
            Download your five slides as a PDF or get the cover, post, and story
            as PNG files. Both include your edits from the playground.
          </p>
          <div id="fileOptions">
            <button type="button" data-file="pdf" aria-pressed="true">
              <Icon name="sheet" />
              <span>
                Presentation<small>5 slides · PDF</small>
              </span>
              <i />
            </button>
            <button type="button" data-file="zip" aria-pressed="false">
              <Icon name="zip" />
              <span>
                Campaign images<small>3 PNGs · ZIP</small>
              </span>
              <i />
            </button>
          </div>
          <div className="exportActions">
            <button type="button" className="btn" id="download">
              Download PDF
            </button>
            <a href="#studio">Edit design</a>
          </div>
          <div role="status" id="downloadState" />
        </div>
        <div className="package">
          <div className="spread" />
          <div className="packageNote" />
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="block" id="faq">
      <div>
        <div className="label">FAQ</div>
        <h2>
          Good to <em>know.</em>
        </h2>
      </div>
      <div>
        <details>
          <summary>Is Manatki free?</summary>
          Manatki is free and open source. Bring your own AI API key. Your
          provider may charge for model usage.
        </details>
        <details>
          <summary>How do I keep slides on brand?</summary>
          Start with your website, brand guidelines, or code. Manatki builds a
          reusable design system and flags colors and fonts that fall outside
          it.
        </details>
        <details>
          <summary>Can I edit my deck in PowerPoint or Google Slides?</summary>
          Yes. Export an editable PowerPoint file, then open it in PowerPoint or
          import it into Google Slides. You can also export to PDF or HTML.
        </details>
        <details>
          <summary>What else can I make?</summary>
          Create social posts, stories, banners, and thumbnails in different
          sizes. Export individual images or download the set as a ZIP.
        </details>
        <details>
          <summary>Can I present and track engagement?</summary>
          Use presenter view to see your current and upcoming slides. Share a
          link to see views, unique viewers, and time spent on each slide.
        </details>
        <details>
          <summary>Can I self-host Manatki?</summary>
          Yes. The source code and setup instructions are available on{" "}
          <GithubLink cta="github-faq">GitHub</GithubLink>, and the{" "}
          <a href="/self-host" onClick={() => trackLandingCta("self-host")}>
            self-host guide
          </a>{" "}
          walks through deployment.
        </details>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="end">
      <div className="endart" aria-hidden="true" />
      <h2>
        What will you <em>make?</em>
      </h2>
      <p>
        Free and open source. Bring your own AI key. Your AI provider may charge
        for usage.
      </p>
      <StudioCta cta="final-band-signup" className="btn light">
        Get started free
      </StudioCta>
    </section>
  );
}

function Footer() {
  return (
    <>
      <footer>
        <div className="bottomBrand">
          <a href="/" className="brand">
            <Mark />
            Manatki
          </a>
          <p>Open-source presentations and social graphics.</p>
          <p>
            Built by <a href="https://letdawid.work">Dawid Nawrocki</a>
          </p>
        </div>
        <div>
          <b>Explore</b>
          <a href="#examples">Deck examples</a>
          <a href="#how">How it works</a>
          <a href="#studio">Design playground</a>
          <a href="/presentations">Presentations</a>
        </div>
        <div>
          <b>Product</b>
          <a href="#check">Brand checks</a>
          <a href="#present">Presenter view</a>
          <a href="#insights">Analytics</a>
          <a href="/social-assets">Social assets</a>
        </div>
        <div>
          <b>Resources</b>
          <a href="#downloads">Sample downloads</a>
          <a href="#faq">FAQ</a>
          <GithubLink cta="github-footer">Source on GitHub</GithubLink>
          <a href="/privacy">Privacy</a>
        </div>
      </footer>
      <div className="signoff" aria-hidden="true">
        <Mark />
        Manatki
      </div>
    </>
  );
}

function Dialogs() {
  return (
    <>
      <dialog className="mk-walkthrough" aria-labelledby="modalTitle">
        <button type="button" id="close" aria-label="Close">
          ×
        </button>
        <div className="label">Interactive walkthrough</div>
        <h3 id="modalTitle" />
        <div className="sample" />
        <p />
        <div className="modalNav">
          <button type="button" id="back">
            Back
          </button>
          <button type="button" id="next" className="btn" />
        </div>
      </dialog>
      <dialog id="reader" aria-label="Sample presentation">
        <div className="readerBar">
          <b id="readerName" />
          <button type="button" aria-label="Close preview" id="readerClose">
            ×
          </button>
        </div>
        <div className="readerPaper" />
        <div className="readerControls">
          <div>
            <button type="button" id="readerPrev">
              Previous
            </button>
            <span id="readerCount" aria-live="polite" />
            <button type="button" id="readerNext">
              Next
            </button>
          </div>
          <a className="btn small" href="#studio" id="readerEdit">
            <Icon name="pen" />
            Edit this design
          </a>
        </div>
      </dialog>
    </>
  );
}

export const HomeMarkup = memo(function HomeMarkup() {
  return (
    <>
      <Symbols />
      <a className="mk-skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <HowItWorks />
        <BrandCheck />
        <Studio />
        <Presenter />
        <Insights />
        <Downloads />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <Dialogs />
    </>
  );
});
