import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Compass,
  Files,
  Gauge,
  History,
  LayoutGrid,
  Lightbulb,
  MessagesSquare,
  Play,
  Settings,
  Sparkles,
  Terminal,
} from "lucide-react";
import styles from "./guide.module.css";

export const metadata: Metadata = {
  title: "Getting Started · Anything",
  description:
    "A two-minute tour of Anything: the Command Deck, the tool catalog, chat, models, and where everything lives.",
};

/**
 * Newcomer guide (owner's order 2026-12-08): a short, friendly, one-page
 * Getting Started for people opening Anything cold. Static server component —
 * every feature named here was verified against the live app the day it was
 * written (deck catalog + capability map, /api/config, right-dock registry,
 * Trajectory tab, Token Lab).
 */
export default function GuidePage() {
  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <Link href="/" className={styles.backLink}>
          <ArrowLeft size={14} /> Back to the Command Deck
        </Link>

        <header className={styles.hero}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/anything-mark.png" alt="Anything" className={styles.logo} />
          <div className={styles.eyebrow}>Getting started</div>
          <h1 className={styles.title}>
            New here? <span className={styles.signal}>Start here.</span>
          </h1>
          <p className={styles.sub}>
            Two minutes, no manual, no homework. By the end of this page you
            will know what Anything is, where the buttons live, and how to make
            it do something useful.
          </p>
          <div className={styles.chips}>
            <span className={styles.chip}>16 capability apps</span>
            <span className={styles.chip}>655 tools</span>
            <span className={styles.chip}>1 chat that can use all of them</span>
          </div>
        </header>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>
            <Compass size={17} className={styles.cardIcon} /> So… what is this
            thing?
          </h2>
          <p>
            Anything is one front door for a whole workshop. Behind it sit{" "}
            <strong>16 capability apps</strong> — toolboxes, each one good at a
            kind of job: searching the web, reading documents, taking software
            apart to see how it works, driving the desktop, and more. Together
            they hold <strong>655 tools</strong>. You can run any tool yourself
            from the catalog, or just ask the chat and let it pick the tools
            for you.
          </p>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>
            <LayoutGrid size={17} className={styles.cardIcon} /> The Command
            Deck — your home base
          </h2>
          <p>
            The page you landed on is the <strong>Command Deck</strong>. The
            big grid on it is the catalog: every card is one capability app,
            and every button on a card is one of its tools. Click a tool and a
            panel opens showing, in plain terms, what it does and what it
            needs from you. That panel has three buttons:
          </p>
          <ul className={styles.list}>
            <li>
              <span className={styles.btnPrimary}>
                <Play size={12} /> Run tool
              </span>{" "}
              — do it right now, with the settings in the panel.
            </li>
            <li>
              <span className={styles.btnGhost}>
                <Terminal size={12} /> Load in Runner
              </span>{" "}
              — park it in the code runner up top, where you can tweak the
              call and run it again.
            </li>
            <li>
              <span className={styles.btnGhost}>
                <Sparkles size={12} /> Open in AI
              </span>{" "}
              — hand it to the chat, with the tool already on the table.
            </li>
          </ul>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>
            <MessagesSquare size={17} className={styles.cardIcon} /> Just want
            to chat?
          </h2>
          <p>
            Hit <strong>Open in AI</strong> on any tool — or start a fresh
            chat — and simply type what you want in plain words. The picker at
            the top of the chat chooses <em>who answers</em>:
          </p>
          <ul className={styles.list}>
            <li>
              <strong>qwen4-max</strong> — the house default. Fast, strong,
              the everyday pick. If you touch nothing, this is who you are
              talking to.
            </li>
            <li>
              <strong>Ternary 27B</strong> — runs right here on this machine.
              No internet needed; its first reply takes a little while to
              warm up, then it settles in.
            </li>
            <li>
              <strong>Big Pickle &amp; friends</strong> — free models reached
              through OpenCode. Great for trying things out.
            </li>
          </ul>
          <p>
            There are dozens more in the picker. If one ever refuses or
            errors out, it is usually that model&apos;s account needing
            credit — pick another and carry on.
          </p>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>
            <Files size={17} className={styles.cardIcon} /> The right-hand
            dock, in chat
          </h2>
          <p>
            Inside the chat, the strip of buttons on the right edge opens the
            workshop drawers:
          </p>
          <ul className={styles.list}>
            <li>
              <strong>Workspace files</strong> — the files this session is
              working with.
            </li>
            <li>
              <strong>New terminal</strong> — a real shell, for when you want
              to type commands yourself.
            </li>
            <li>
              <strong>Timeline / Session log</strong> — everything the
              session did, in the order it happened.
            </li>
            <li>
              <strong>More tools</strong> — the rest of the drawers, plus
              plugins.
            </li>
          </ul>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>
            <History size={17} className={styles.cardIcon} /> Trajectory — the
            replay tab
          </h2>
          <p>
            At the top of every chat there are two tabs: <strong>Chat</strong>{" "}
            and <strong>Trajectory</strong>. Trajectory is the replay — every
            step the session took, every tool it called, laid out so you can
            check its work instead of taking its word for it. (It only shows
            while Developer Tools is switched on in Settings.)
          </p>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>
            <Gauge size={17} className={styles.cardIcon} /> Token Lab — the
            speedometer
          </h2>
          <p>
            Curious which model is actually fastest? Token Lab shows the live
            token count and speed of every reply, keeps a history per model,
            and can run the same test prompt several times in a row — a{" "}
            <em>bench</em> — so you can compare models on numbers instead of
            vibes.
          </p>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>
            <Settings size={17} className={styles.cardIcon} /> Settings —
            where the wires plug in
          </h2>
          <p>
            Model connections live in <strong>Settings</strong>: that is
            where providers, endpoints, and keys are managed. The card on the
            Command Deck can also connect the chat to a model tunnel — DeepAI
            Code, Ollama, or any OpenAI-compatible address. Day to day, you
            can ignore all of it; it matters when you are adding a new model.
          </p>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>
            <Lightbulb size={17} className={styles.cardIcon} /> Totally normal
            if…
          </h2>
          <ul className={styles.list}>
            <li>
              <strong>A tool asks for a target.</strong> A scanner needs
              something to scan, a file reader needs a file, a phone tool
              needs a phone plugged in. A tool with nothing to work on is
              not broken — it is waiting for its ingredient.
            </li>
            <li>
              <strong>A search comes back empty.</strong> Sometimes the honest
              answer is “nothing matched.” That is a result, not an error.
            </li>
            <li>
              <strong>The local model&apos;s first reply is slow.</strong>{" "}
              It warms up once per session. The second reply is the real
              pace.
            </li>
            <li>
              <strong>A model says no.</strong> A few models need an account
              with credit behind them. Switch models in the picker and keep
              going.
            </li>
          </ul>
        </section>

        <footer className={styles.footer}>
          <p>That is the whole tour. Go press some buttons.</p>
          <Link href="/" className={styles.btnPrimaryLg}>
            <LayoutGrid size={15} /> Back to the Command Deck
          </Link>
        </footer>
      </div>
    </div>
  );
}
