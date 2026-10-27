
import { Link } from "react-router-dom";
import { api } from "../services/api.js";

const activities = [
  {
    number: "01",
    title: "Competitive Programming",
    description:
      "Build problem-solving skills through deliberate practice, contests, and discussion.",
  },
  {
    number: "02",
    title: "Team Contests",
    description:
      "Train together, sharpen collaboration, and prepare for ICPC-style competition.",
  },
  {
    number: "03",
    title: "Learn & Share",
    description:
      "Exchange ideas, discuss approaches, and help grow competitive programming culture at NSUT.",
  },
];

export default function Home() {
  return (
    <main>
      <section className="hero section-wrap">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> NSUT · COMPETITIVE PROGRAMMING</p>

          <h1>
            Think beyond.
            <br />
            <span>Code without</span>
            <br />
            limits<span className="green">.</span>
          </h1>

          <p className="hero-description">
            A community built around algorithms, problem solving,
            and the pursuit of something greater. From the first
            accepted solution to the ICPC World Finals.
          </p>

          <div className="hero-actions">
          <Link
            to="/apply"
            className="button button-primary"
            onClick={() => {
              api.trackEvent("join_click", "/").catch(() => {});
            }}
          >
            Become a member <span>↗</span>
          </Link>

          <Link to="/members" className="button button-secondary">
            Meet the team
          </Link>
        </div>

          <div className="hero-footnote">
            <span className="hero-line" />
            NEVER SETTLE FOR ZERO
          </div>
        </div>

        <div className="hero-art" aria-label="Zero symbol graphic">
          <div className="art-grid" />
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="zero-symbol">0</div>
          <div className="art-label art-label-top">LOGIC / PRECISION</div>
          <div className="art-label art-label-bottom">EST. NSUT</div>
          <span className="art-cross cross-one">+</span>
          <span className="art-cross cross-two">+</span>
        </div>
      </section>

      <section className="ticker" aria-label="Society values">
        <div className="ticker-track">
          {Array.from({ length: 2 }, (_, index) => (
            <span key={index}>
              ALGORITHMS <b>✳</b> PRECISION <b>✳</b> TEAMWORK <b>✳</b>
              PROBLEM SOLVING <b>✳</b> NEVER SETTLE FOR ZERO <b>✳</b>
            </span>
          ))}
        </div>
      </section>

      <section className="section-wrap mission-section">
        <div className="section-heading">
          <p className="eyebrow">01 / THE MISSION</p>
          <h2>
            Not just solving
            <br />
            problems. <span className="muted">Solving them better.</span>
          </h2>
        </div>

        <div className="mission-copy">
          <p>
            !zero exists to build a serious competitive programming
            culture at NSUT: one that values consistency, curiosity,
            strong fundamentals, and learning together.
          </p>
          <p>
            Our ambition is to prepare teams to compete at the highest
            level, with the ICPC World Finals as the long-term goal.
          </p>
        </div>
      </section>

      <section className="activities-section">
        <div className="section-wrap">
          <div className="section-heading section-heading-row">
            <div>
              <p className="eyebrow">02 / WHAT WE DO</p>
              <h2>Built through practice.</h2>
            </div>
            <span className="section-aside">THE PROCESS MATTERS.</span>
          </div>

          <div className="activity-grid">
            {activities.map((activity) => (
              <article className="activity-card" key={activity.number}>
                <span className="activity-number">{activity.number}</span>
                <div>
                  <h3>{activity.title}</h3>
                  <p>{activity.description}</p>
                </div>
                <span className="activity-arrow">↗</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="join-banner section-wrap">
        <p className="eyebrow">03 / YOUR NEXT STEP</p>
        <h2>
          Your next idea
          <br />
          could change <span className="green">everything.</span>
        </h2>
        <p>Come build the culture. Come chase the hard problems.</p>
        <Link
        to="/apply"
        className="button button-primary"
        onClick={() => {
          api.trackEvent("join_click", "/").catch(() => {});
        }}
      >
        Apply to !zero <span>↗</span>
      </Link>
      </section>
    </main>
  );
}
