import Bubbles from "@/components/Bubbles";
import ContactForm from "@/components/ContactForm";
import EdgeColor from "@/components/EdgeColor";
import Nav from "@/components/Nav";
import Reveal from "@/components/Reveal";
import SmoothScroll from "@/components/SmoothScroll";
import { ideaShare, marquee, projects, site, steps } from "@/lib/content";

export default function Home() {
  return (
    <>
      {/* A hairline pinned to the top of the screen in the current edge colour.
          Newer iPhone Safari takes its bar colour from a full-width fixed
          element at the top edge, in preference to the page background. */}
      <div className="edge-strip" aria-hidden="true" />

      <div id="intro" aria-hidden="true">
        <div className="ball-shadow" />
        <div className="ball">
          <div className="skin" />
        </div>
      </div>

      <Nav />

      <header className="hero" id="top" data-edge="#ff7f11">
        <h1 className="wordmark" aria-label={site.name}>
          {site.name.split("").map((letter, i) => (
            <span key={i} aria-hidden="true" className={i === 1 ? "fruit" : undefined} style={{ "--i": i } as React.CSSProperties}>
              {letter}
            </span>
          ))}
        </h1>
      </header>

      <div className="marquee" aria-hidden="true">
        <div className="track">
          {[0, 1].map((copy) => (
            <div className="run" key={copy}>
              {marquee.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <main data-edge="#fff4e2">
        <section className="statement wrap">
          <p data-reveal>
            We build apps people{" "}
            <em>actually want to open</em>, for anyone with a project and anyone
            with an idea worth building.
          </p>
        </section>

        <section className="work wrap" id="work">
          <Bubbles projects={projects} />
        </section>

        <section className="ways wrap" id="ways">
          <h2 data-reveal>
            Two ways <em>in.</em>
          </h2>
          <div className="cards">
            <a className="card dark" href="#project" data-reveal>
              <small>Got a project?</small>
              <h3>Let&rsquo;s talk.</h3>
              <p>
                Tell us what you need and we&rsquo;ll work out
                the scope, the timeline and the cost together.
              </p>
              <span className="go">Start a conversation</span>
            </a>
            <a
              className="card orange"
              href="#idea"
              data-reveal
              style={{ "--rd": "90ms" } as React.CSSProperties}
            >
              <small>Got an idea?</small>
              <h3>Pitch it. Own a slice.</h3>
              <p>
                Send us the app you wish existed. If we build it, you keep{" "}
                {ideaShare} of what it becomes.
              </p>
              <span className="go">Pitch your idea</span>
            </a>
          </div>
        </section>

        <section className="how wrap" id="how">
          <h2 data-reveal>
            How it <em>goes.</em>
          </h2>
          <ol className="steps">
            {steps.map((s, i) => (
              <li
                key={s.title}
                data-reveal
                style={{ "--rd": `${i * 80}ms` } as React.CSSProperties}
              >
                <span className="num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="contact" id="contact" data-edge="#ff7f11">
          <div className="wrap split">
            <div data-reveal>
              <h2>Say hi.</h2>
              <p>
                A project that needs building, or an idea that deserves to
                exist. Either way, it starts with a message.
              </p>
            </div>
            <div className="formcol">
              {/* Link targets for "Let's talk" and "Pitch an idea". */}
              <span id="project" className="anchor" />
              <span id="idea" className="anchor" />
              <div data-reveal style={{ "--rd": "90ms" } as React.CSSProperties}>
                <ContactForm email={site.email} ideaShare={ideaShare} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer data-edge="#1b1410">
        <a className="big" href="#top" aria-label="Back to top">
          {site.name}
        </a>
        <div className="row">
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <span>
            © 2026 {site.name}
          </span>
        </div>
      </footer>

      <Reveal />
      <SmoothScroll />
      <EdgeColor />
    </>
  );
}
