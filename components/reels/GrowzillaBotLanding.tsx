"use client";

import { useState } from "react";
import { GrowzillaBot } from "./GrowzillaBot";

const whatsappUrl = "https://wa.me/message/2Y2ZWILEX3XRG1";

type MessageTone = "user" | "bot" | "system";

type ChatMessageProps = {
  tone: MessageTone;
  children: React.ReactNode;
  label?: string;
  className?: string;
};

export function ChatMessage({
  tone,
  children,
  label,
  className = "",
}: ChatMessageProps) {
  return (
    <div
      className={`growzilla-chat-message growzilla-chat-message-${tone} ${className}`}
    >
      {label && <span className="growzilla-chat-label">{label}</span>}
      <div className="growzilla-chat-bubble">{children}</div>
    </div>
  );
}

export function MascotSpeech({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`growzilla-mascot-speech ${className}`}>
      <span className="growzilla-mascot-speech-dot" />
      {children}
    </div>
  );
}

export function WhatsAppLink({
  children = "Text Growzilla on WhatsApp",
  className = "",
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      className={className}
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <span aria-hidden="true">↗</span>
    </a>
  );
}

const platforms = [
  "Instagram",
  "TikTok",
  "YouTube / Shorts",
  "LinkedIn",
  "X",
  "Facebook",
];
const demoSteps = [
  {
    tone: "user" as const,
    label: "YOU",
    content: (
      <>I recorded this yesterday but honestly it&apos;s kind of shit.</>
    ),
  },
  { tone: "bot" as const, label: "GROWZILLA", content: <>Send it.</> },
  {
    tone: "user" as const,
    label: "YOU",
    content: (
      <span className="growzilla-file">
        <span className="growzilla-file-icon">▶</span>
        <span>
          <strong>founder-rant.mov</strong>
          <small>04:31 · video</small>
        </span>
      </span>
    ),
  },
  {
    tone: "bot" as const,
    label: "GROWZILLA",
    content: (
      <>
        <strong>Found 7 usable moments.</strong>
        <br />3 are strong enough to post.
        <span className="growzilla-output-list">
          <span>✓ TikTok</span>
          <span>✓ Reel</span>
          <span>✓ Short</span>
          <span>✓ LinkedIn post</span>
        </span>
      </>
    ),
  },
  { tone: "user" as const, label: "YOU", content: <>Yeah, post them.</> },
  {
    tone: "bot" as const,
    label: "GROWZILLA",
    content: <>Done. Thursday, Friday and Sunday are covered.</>,
  },
];

function ChatDemo() {
  const [step, setStep] = useState(demoSteps.length);
  const next = () =>
    setStep((current) => (current >= demoSteps.length ? 2 : current + 1));
  const isComplete = step >= demoSteps.length;
  return (
    <div className="growzilla-demo-shell">
      <div className="growzilla-demo-topline">
        <span>DEMO CONVERSATION</span>
        <span className="growzilla-demo-preview">
          Product preview · illustrative conversation
        </span>
      </div>
      <div className="growzilla-demo-messages" aria-live="polite">
        {demoSteps.slice(0, step).map((message, index) => (
          <ChatMessage
            key={`${message.label}-${index}`}
            tone={message.tone}
            label={message.label}
          >
            {message.content}
          </ChatMessage>
        ))}
      </div>
      <div className="growzilla-demo-controls">
        <button type="button" onClick={next}>
          {isComplete
            ? "Replay conversation"
            : step === 2
              ? "Show me"
              : "Next message"}{" "}
          <span aria-hidden="true">{isComplete ? "↻" : "→"}</span>
        </button>
        <span>
          {isComplete
            ? "That’s the whole point."
            : `${Math.min(step, demoSteps.length)} / ${demoSteps.length}`}
        </span>
      </div>
    </div>
  );
}

function SectionRule({ children }: { children: React.ReactNode }) {
  return (
    <p className="growzilla-bot-kicker">
      <i />
      {children}
    </p>
  );
}

export default function GrowzillaBotLanding() {
  return (
    <div className="growzilla-bot-page">
      <header className="growzilla-bot-nav">
        <a
          className="growzilla-bot-wordmark"
          href="#top"
          aria-label="GrowzillaBot home"
        >
          <GrowzillaBot
            pose="head"
            className="growzilla-bot-nav-head"
            alt=""
            sizes="34px"
          />
          <span>GrowzillaBot</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#magic">The magic</a>
          <a href="#loop">How it works</a>
          <a href="#consistency">Consistency</a>
        </nav>
        <WhatsAppLink className="growzilla-bot-nav-cta">Text me</WhatsAppLink>
      </header>

      <main id="top">
        <section className="growzilla-bot-hero" aria-labelledby="hero-title">
          <div className="growzilla-bot-hero-copy">
            <SectionRule>HI, I&apos;M GROWZILLABOT</SectionRule>
            <h1 id="hero-title">Staying consistent is the hardest part.</h1>
            <p className="growzilla-bot-lede">
              You probably don&apos;t have a content problem. You have a posting
              problem.
            </p>
            <p className="growzilla-bot-hero-detail">
              Send me the videos, drafts and ideas already sitting on your
              phone. I&apos;ll turn them into posts, help you show up
              everywhere, and keep the conversation moving.
            </p>
            <MascotSpeech>
              You&apos;ve probably got something I can use already. Send it to
              me.
            </MascotSpeech>
            <div className="growzilla-bot-hero-actions">
              <WhatsAppLink className="growzilla-bot-primary">
                Text Growzilla on WhatsApp
              </WhatsAppLink>
              <a className="growzilla-bot-secondary" href="#pain">
                See the problem <span aria-hidden="true">↓</span>
              </a>
            </div>
            <p className="growzilla-bot-microcopy">
              No setup call. No content calendar. Just send me something.
            </p>
          </div>
          <div className="growzilla-bot-hero-visual">
            <GrowzillaBot
              pose="front"
              className="growzilla-bot-hero-image"
              priority
              alt="GrowzillaBot, a small green dinosaur content sidekick"
              sizes="(max-width: 760px) 180px, (max-width: 960px) 260px, 360px"
            />
            <span className="growzilla-hero-orbit orbit-one" />
            <span className="growzilla-hero-orbit orbit-two" />
          </div>
        </section>

        <section
          className="growzilla-bot-section growzilla-pain"
          id="pain"
          aria-labelledby="pain-title"
        >
          <div className="growzilla-section-intro">
            <SectionRule>THE REAL BOTTLENECK</SectionRule>
            <h2 id="pain-title">Your camera roll isn&apos;t the problem.</h2>
            <p>
              You already have enough to say. The gap is between having
              something and shipping it.
            </p>
          </div>
          <div
            className="growzilla-inventory"
            aria-label="A typical neglected content inventory"
          >
            <div>
              <strong>47</strong>
              <span>drafts</span>
            </div>
            <div>
              <strong>12</strong>
              <span>recordings</span>
            </div>
            <div>
              <strong>6</strong>
              <span>unfinished posts</span>
            </div>
            <div>
              <strong>3 weeks</strong>
              <span>since last post</span>
            </div>
          </div>
          <div className="growzilla-pain-loop">
            <p>You record something.</p>
            <p>It doesn&apos;t feel good enough.</p>
            <p>You&apos;ll edit it tomorrow.</p>
            <p>Tomorrow becomes three weeks.</p>
            <p>Your personal brand disappears again.</p>
          </div>
          <div className="growzilla-punchline">
            <p>
              You don&apos;t have a content problem.
              <br />
              <strong>You have a shipping problem.</strong>
            </p>
            <MascotSpeech>Yeah. Thought so.</MascotSpeech>
          </div>
        </section>

        <section
          className="growzilla-bot-section growzilla-magic"
          id="magic"
          aria-labelledby="magic-title"
        >
          <div className="growzilla-section-intro growzilla-section-intro-wide">
            <SectionRule>THE MAGIC</SectionRule>
            <h2 id="magic-title">
              Send me the thing you&apos;re afraid to post.
            </h2>
            <p>
              No brief. No cleanup. Give me the messy version and I&apos;ll find
              the signal.
            </p>
          </div>
          <ChatDemo />
          <div className="growzilla-context-cta">
            <span>Have an old video hiding on your phone?</span>
            <WhatsAppLink>Try it with an old video</WhatsAppLink>
          </div>
          <p className="growzilla-status-note">
            Publishing, proactive check-ins and performance learning are being
            connected. This preview shows the intended flow and product
            direction.
          </p>
        </section>

        <section
          className="growzilla-bot-section growzilla-loop"
          id="loop"
          aria-labelledby="loop-title"
        >
          <div className="growzilla-section-intro">
            <SectionRule>THE CORE LOOP</SectionRule>
            <h2 id="loop-title">
              I don&apos;t just make content. I keep you moving.
            </h2>
          </div>
          <div className="growzilla-loop-grid">
            <article>
              <span className="growzilla-step-number">01</span>
              <h3>Give me anything.</h3>
              <p>Video. Voice note. Draft. Idea. Podcast. Old content.</p>
              <MascotSpeech>Messy is fine.</MascotSpeech>
            </article>
            <article>
              <span className="growzilla-step-number">02</span>
              <h3>I turn it into content.</h3>
              <p>
                I find the strongest moments, clip them, write hooks, and adapt
                the idea to each platform.
              </p>
            </article>
            <article>
              <span className="growzilla-step-number">03</span>
              <h3>I keep it shipping.</h3>
              <p>
                I help you schedule, distribute, watch what lands, and come back
                when you&apos;re falling behind.
              </p>
            </article>
          </div>
          <div className="growzilla-loop-foot">
            <span>Most tools stop at</span>
            <strong>“Content generated.”</strong>
            <span>Growzilla owns</span>
            <strong className="growzilla-green">“Content published.”</strong>
          </div>
        </section>

        <section
          className="growzilla-bot-section growzilla-accountability"
          id="consistency"
          aria-labelledby="consistency-title"
        >
          <div className="growzilla-section-intro">
            <SectionRule>THE FOLLOW-THROUGH</SectionRule>
            <h2 id="consistency-title">
              Making content isn&apos;t the hard part. Doing it for 60 days is.
            </h2>
            <p>
              Less work gets you started. Accountability keeps you in motion.
            </p>
          </div>
          <div
            className="growzilla-timeline"
            aria-label="Illustrative accountability timeline"
          >
            <div className="growzilla-timeline-row">
              <span>MONDAY</span>
              <ChatMessage tone="bot">
                You have nothing scheduled Thursday. Give me 30 seconds on why
                you started your company.
              </ChatMessage>
            </div>
            <div className="growzilla-timeline-row">
              <span>WEDNESDAY</span>
              <ChatMessage tone="bot">
                Got it. Found 3 clips. Thursday is covered.
              </ChatMessage>
            </div>
            <div className="growzilla-timeline-row">
              <span>SUNDAY</span>
              <ChatMessage tone="bot">
                7 days. 5 of 5 posts shipped.
              </ChatMessage>
            </div>
            <div className="growzilla-timeline-row">
              <span>DAY 30</span>
              <ChatMessage tone="bot">
                30-day streak. Founder stories are outperforming tutorials by
                2.3×. Let&apos;s make another tomorrow.
              </ChatMessage>
            </div>
          </div>
          <p className="growzilla-example-note">
            Illustrative product examples, not live reminders or analytics.
          </p>
        </section>

        <section
          className="growzilla-bot-section growzilla-distribution"
          aria-labelledby="distribution-title"
        >
          <div className="growzilla-section-intro">
            <SectionRule>DISTRIBUTION</SectionRule>
            <h2 id="distribution-title">Record once. Show up everywhere.</h2>
            <p>
              Don&apos;t manually resize, rewrite, upload and schedule the same
              idea six times. Send it once. I handle the rest.
            </p>
          </div>
          <div className="growzilla-platform-strip">
            {platforms.map((platform) => (
              <span key={platform}>{platform}</span>
            ))}
          </div>
          <div className="growzilla-distribution-note">
            <MascotSpeech>You&apos;ve got better things to do.</MascotSpeech>
            <div className="growzilla-context-cta">
              <span>One idea. Every channel.</span>
              <WhatsAppLink>Let me handle this</WhatsAppLink>
            </div>
          </div>
        </section>

        <section
          className="growzilla-bot-section growzilla-learning"
          aria-labelledby="learning-title"
        >
          <div className="growzilla-section-intro">
            <SectionRule>PERFORMANCE</SectionRule>
            <h2 id="learning-title">
              And I learn what actually works for you.
            </h2>
            <p>
              Growzilla gets sharper about your voice, your audience, and the
              topics worth making next.
            </p>
          </div>
          <div className="growzilla-insights">
            <p>
              <span>01</span>Your founder stories average 4.7× more comments
              than tutorials.
            </p>
            <p>
              <span>02</span>Your strongest hooks start with personal mistakes.
            </p>
            <p>
              <span>03</span>Your LinkedIn audience responds better in the
              morning.
            </p>
            <p className="growzilla-insight-final">
              <span>→</span>I&apos;ve changed next week&apos;s plan.
            </p>
          </div>
          <p className="growzilla-example-note">
            Illustrative insights show the intended learning loop; current
            analytics are not live on this page.
          </p>
        </section>

        <section
          className="growzilla-bot-section growzilla-compound"
          aria-labelledby="compound-title"
        >
          <div className="growzilla-section-intro">
            <SectionRule>THE PAYOFF</SectionRule>
            <h2 id="compound-title">Consistency compounds.</h2>
            <p>
              The outcome isn&apos;t just more views. It&apos;s more chances to
              be recognized by the right people.
            </p>
          </div>
          <div className="growzilla-compound-path">
            <span>Views</span>
            <i>→</i>
            <span>Followers</span>
            <i>→</i>
            <span>Recognition</span>
            <i>→</i>
            <span>Relationships</span>
            <i>→</i>
            <strong>Customers &amp; opportunities</strong>
          </div>
          <div className="growzilla-days">
            <div>
              <span>DAY 1</span>
              <strong>184 drafts.</strong>
              <small>Nothing scheduled.</small>
            </div>
            <div>
              <span>DAY 7</span>
              <strong>5 posts shipped.</strong>
              <small>The habit is visible.</small>
            </div>
            <div>
              <span>DAY 14</span>
              <strong>“Bro saw your posts.”</strong>
              <small>Recognition starts small.</small>
            </div>
            <div>
              <span>DAY 21</span>
              <strong>“Free for a call?”</strong>
              <small>Relationships follow.</small>
            </div>
            <div>
              <span>DAY 30</span>
              <strong>30-day streak.</strong>
              <small>Keep going.</small>
            </div>
          </div>
          <p className="growzilla-example-note">
            Illustrative progression, not customer testimonials or guaranteed outcomes.
          </p>
        </section>

        <section
          className="growzilla-bot-section growzilla-no-dashboard"
          aria-labelledby="dashboard-title"
        >
          <div className="growzilla-no-dashboard-copy">
            <SectionRule>THE INTERFACE</SectionRule>
            <h2 id="dashboard-title">You don&apos;t need another dashboard.</h2>
            <p>
              Growzilla lives where you already are — your phone. Text a
              question, send a file, or tell me you&apos;ve got nothing.
              We&apos;ll take it from there.
            </p>
            <p className="growzilla-onboarding-copy">
              I introduce myself, ask a few useful questions, guide the secure
              connection to your channels when supported, then ask for your
              first piece of content. After that, the chat stays open.
            </p>
            <WhatsAppLink className="growzilla-secondary-link">
              Text Growzilla
            </WhatsAppLink>
          </div>
          <div
            className="growzilla-command-list"
            aria-label="Example messages to Growzilla"
          >
            <ChatMessage tone="user">What should I post today?</ChatMessage>
            <ChatMessage tone="user">Turn this into clips.</ChatMessage>
            <ChatMessage tone="user">Post this tomorrow.</ChatMessage>
            <ChatMessage tone="user">How did we do this week?</ChatMessage>
            <ChatMessage tone="user">I have nothing to post.</ChatMessage>
            <ChatMessage tone="user">Pause everything this week.</ChatMessage>
          </div>
        </section>

        <section className="growzilla-bot-final" aria-labelledby="final-title">
          <div className="growzilla-final-mascot">
            <GrowzillaBot
              pose="sitting"
              className="growzilla-bot-final-image"
              alt=""
              sizes="(max-width: 760px) 150px, 220px"
            />
            <MascotSpeech>
              Send me the worst draft in your camera roll.
            </MascotSpeech>
          </div>
          <div>
            <SectionRule>START WITH A TEXT</SectionRule>
            <h2 id="final-title">
              You&apos;ve already got something worth posting.
            </h2>
            <p>
              Send me one old video. I&apos;ll show you what I can do with it.
            </p>
            <WhatsAppLink className="growzilla-bot-primary">
              Text Growzilla on WhatsApp
            </WhatsAppLink>
          </div>
        </section>
      </main>
      <footer className="growzilla-bot-footer">
        <span>GrowzillaBot</span>
        <div>
          <a href="/reels">Reel maker</a>
          <a
            href="https://discord.gg/dFgyfdW8"
            target="_blank"
            rel="noopener noreferrer"
          >
            Community
          </a>
        </div>
        <span>© {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}
