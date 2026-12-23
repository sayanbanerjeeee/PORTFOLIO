"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { SnapIntro, animateSnap, impact } from "./SnapIntro";
import Skills from "./Skills";
import { skills } from "@/content/skills";
import { site } from "@/content/site";
import { store, type SkyMode } from "@/lib/store";
import { Chars, Lines, Arrow, Logo, Cursor } from "./bits";
import { playClick, setMusic } from "@/lib/sound";

const Stage = dynamic(() => import("./Stage"), { ssr: false });

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const [menu, setMenu] = useState(false);
  const [sound, setSound] = useState(false);
  const [mode, setMode] = useState<SkyMode>(0);
  const selectSky = useRef<(mode: SkyMode) => void>(() => {});
  const [review, setReview] = useState(0);
  const [skillIndex, setSkillIndex] = useState(0);
  const lenisRef = useRef<Lenis | null>(null);
  const contactRef = useRef<HTMLDialogElement>(null);
  const [clock, setClock] = useState("");
  const [year, setYear] = useState("");
  const [light, setLight] = useState(false);
  const countRef = useRef<HTMLSpanElement>(null);
  const preRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);

  // live local time in the footer
  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: site.timezone });
    const tick = () => {
      const now = new Date();
      setClock(formatter.format(now));
      setYear(String(now.getFullYear()));
    };
    const first = requestAnimationFrame(tick);
    const id = setInterval(tick, 15000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    store.sound = sound;
    setMusic(sound);
  }, [sound]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
    lenis.stop();
    // Chrome pays a one-time cost on a page's first scroll; spend it behind the preloader
    requestAnimationFrame(() => {
      window.scrollTo(0, 40);
      requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, 0)));
    });
    lenis.on("scroll", (l: Lenis) => {
      store.scroll = l.animatedScroll;
      ScrollTrigger.update();
    });
    lenisRef.current = lenis;
    // in-page links glide with Lenis instead of jumping, and land where the section's content is visible
    const LAND: Record<string, number> = { hero: 0, why: 0.3, dev: 0.4, work: 0.45, services: 0.55, process: 0.055 };
    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      setMenu(false);
      const y = id === "contact"
        ? document.documentElement.scrollHeight - window.innerHeight
        : el.offsetTop + (LAND[id] ?? 0) * Math.max(0, el.offsetHeight - window.innerHeight);
      const dist = Math.abs(y - window.scrollY);
      lenis.scrollTo(y, { duration: Math.min(3.2, 1.1 + dist / 9000), easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
    };
    document.addEventListener("click", onAnchor);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const onMove = (e: PointerEvent) => {
      store.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      store.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove);

    let cancelled = false;
    const handArt = new Image();
    handArt.src = "/marble-hands.png";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    store.intro = 0;
    store.loaded = false;
    const sky = store.heroSky;
    sky.sunset = sky.night = 0;
    const cycle = gsap.timeline({ paused: true, repeat: -1 });
    const startSky = (first: SkyMode, manual: boolean) => {
      cycle.pause().clear();
      gsap.killTweensOf(sky);
      const slot = 20 / 3;
      setMode(first);
      if (manual) {
        gsap.to(sky, { sunset: +(first === 1), night: +(first === 2), duration: 1, ease: "sine.inOut" });
      }
      for (let i = 1; i <= 3; i++) {
        const next = ((first + i) % 3) as SkyMode;
        cycle.to(sky, {
          sunset: +(next === 1), night: +(next === 2),
          duration: 2.8, ease: "sine.inOut",
        }, i * slot - 2.8);
        cycle.call(() => setMode(next), [], i * slot - 1.4);
      }
      cycle.restart();
    };
    selectSky.current = (next) => startSky(next, true);
    const ctx = gsap.context(() => {
      const scrub = (id: string) =>
        gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: id, start: "top top", end: "bottom bottom", scrub: true } }); // Lenis already smooths; a second lag made text trail the 3D
      const seal = (tl: gsap.core.Timeline) => tl.set({}, {}, 1);

      // ---------- preloader + intro ----------
      gsap.set(".hero-title .mask > span", { yPercent: 110 });
      gsap.set([".hero-note", ".hero-intro", ".modes", ".hdr"], { opacity: 0 });
      const counter = { v: 0 };
      const intro = gsap.timeline({ paused: true });
      if (!reduced) animateSnap(intro);
      intro
        .to(counter, {
          v: 100,
          duration: 2.6,
          ease: "power2.inOut",
          onUpdate: () => {
            const label = String(Math.round(counter.v)).padStart(3, "0");
            if (countRef.current && countRef.current.textContent !== label) countRef.current.textContent = label;
          },
        }, 0)
        .to(store, { intro: 1, duration: 1.36, ease: "none" }, impact)
        .to(preRef.current, { opacity: 0, duration: 0.5 }, 2.7)
        .to(".hdr", { opacity: 1, duration: 0.8 }, 3.4)
        .to(".hero-title .mask > span", { yPercent: 0, duration: 1.1, stagger: 0.12, ease: "expo.out" }, 3.5)
        .to([".hero-note", ".hero-intro", ".modes"], { opacity: 1, duration: 0.8, stagger: 0.1 }, 3.9)
        .add(() => {
          store.loaded = true;
          startSky(0, false);
          lenis.start();
        }, 3.6);
      // Don't let a slow PNG hold the rest of the page hostage.
      const ready = Promise.race([
        handArt.decode().then(() => true, () => false),
        new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 2400)),
      ]);
      void ready.then((decoded) => {
        if (cancelled) return;
        if (reduced || !decoded) intro.progress(1);
        else {
          const deadline = performance.now() + 3500;
          // Let the initial texture uploads finish before starting the timeline.
          let previous = 0;
          let stable = 0;
          function start(now: number) {
            if (cancelled) return;
            stable = store.stageReady && now - previous < 24 ? stable + 1 : 0;
            previous = now;
            if (stable >= 3 || now >= deadline) intro.play();
            else requestAnimationFrame(start);
          }
          requestAnimationFrame(start);
        }
      });

      // ---------- hero ----------
      const hero = scrub("#hero");
      hero
        .to(".hero-title", { yPercent: -60, opacity: 0, duration: 0.1 }, 0.05)
        .to([".hero-note", ".hero-intro", ".modes"], { opacity: 0, duration: 0.06 }, 0.05)
        .to(".name-type .ch", { opacity: 1, duration: 0.01, stagger: 0.017 }, 0.4)
        .to(".name-type", { opacity: 0, yPercent: -30, duration: 0.05 }, 0.66)
        .to(".simple", { opacity: 1, duration: 0.05 }, 0.72)
        .to(".simple", { opacity: 0, duration: 0.04 }, 0.82);
      const curl = { d: 0 };
      hero.to(
        curl,
        {
          d: 1,
          duration: 0.14,
          onUpdate: () => {
            const W = window.innerWidth;
            const H = window.innerHeight;
            const L = curl.d * (W + H) * 1.12;
            const page = `polygon(${W}px ${H - L}px, ${W}px ${H}px, ${W - L}px ${H}px)`;
            const flap = `polygon(${W}px ${H - L}px, ${W - L}px ${H}px, ${W - L * 0.98}px ${H - L * 0.98}px)`;
            gsap.set(".curl .page", { clipPath: page });
            gsap.set(".curl .flap", { clipPath: flap, opacity: curl.d > 0.97 ? 0 : 1 });
          },
        },
        0.86
      );
      seal(hero);

      // ---------- why ----------
      gsap.from("#why .why-title .mask > span", {
        yPercent: 110, duration: 1.1, stagger: 0.1, ease: "expo.out",
        scrollTrigger: { trigger: "#why", start: "top 30%" },
      });
      const reveal = (targets: string | string[], trigger: string, vars: gsap.TweenVars = {}, start = "top 55%") =>
        gsap.from(targets, { opacity: 0, y: 30, duration: 1, stagger: 0.08, ease: "expo.out", ...vars, scrollTrigger: { trigger, start, toggleActions: "play none none reverse" } });
      reveal([".why-note", ".reviews", ".why-body"], "#why", {}, "top 25%");
      const why = scrub("#why");
      why
        .to(["#why .why-title", ".why-note", ".reviews", ".why-body"], { y: () => -window.innerHeight * .055, opacity: 0, duration: .18 }, .62);
      seal(why);

      // ---------- creative developer ----------
      const dev = scrub("#dev");
      reveal(".dev-word .mask > span", "#dev", { yPercent: 105, y: 0, opacity: 1, duration: .9, stagger: 0.1 }, "top 9%");
      reveal([".dev-lead", ".dev-offers", ".dev-tags"], "#dev", {}, "top 9%");
      dev
        .to([".dev-lead", ".dev-word", ".dev-offers", ".dev-tags"], { y: () => -window.innerHeight * 0.45, duration: 0.25 }, 0.78)
        .to([".dev-lead", ".dev-offers", ".dev-tags"], { opacity: 0, duration: 0.1 }, 0.9);
      seal(dev);

      // ---------- work ----------
      const work = scrub("#work");
      reveal(".work-title .mask > span", "#work", { yPercent: 105, y: 0, opacity: 1, duration: .85 }, "top 12%");
      work
        .to(".work-title", { y: () => -window.innerHeight, duration: 0.2 }, 0.82);
      seal(work);

      // ---------- brand / laptop dive ----------
      const brand = scrub("#brand");
      reveal(".brand-lead .mask > span", "#brand", { yPercent: 105, y: 0, opacity: 1, duration: 1.2 }, "top 45%");
      brand
        .to(".brand-lead", { opacity: 0, y: -40, duration: 0.1 }, 0.72)
        .to("#brand .bg", { opacity: 0, duration: 0.12 }, 0.82);
      seal(brand);

      // ---------- company / aurora ----------
      const co = scrub("#company");
      co.from([".co-head", ".rows"], { opacity: 0, y: 40, duration: 0.06, stagger: 0.02 }, 0)
        .to([".co-head", ".rows"], { opacity: 0, y: -120, duration: 0.08 }, 0.3)
        .to(".from-to", { opacity: 1, duration: 0.03 }, 0.38)
        .to(".from-to .ch", { opacity: 1, duration: 0.01, stagger: 0.009 }, 0.42)
        .to(".oops", { opacity: 1, duration: 0.04 }, 0.72)
        .to([".from-to", ".oops"], { opacity: 0, duration: 0.06 }, 0.86);
      seal(co);
      ScrollTrigger.create({
        trigger: "#brand",
        start: "85% top",
        endTrigger: "#company",
        end: "bottom top",
        onToggle: (s) => setLight(s.isActive),
      });

      // ---------- services ----------
      const svc = scrub("#services");
      svc
        .from(".svc-title .mask > span", { yPercent: 105, duration: 0.08 }, 0.24)
        .from([".svc-grid > div", ".svc-cta", ".svc-body"], { opacity: 0, y: 24, duration: 0.06, stagger: 0.015 }, 0.3)
        .to([".svc-title", ".svc-grid", ".svc-cta", ".svc-body"], { y: () => -window.innerHeight * 0.6, opacity: 0, duration: 0.18 }, 0.8);
      seal(svc);

      // ---------- craft ----------
      const craft = scrub("#craft");
      reveal(".craft-a", "#craft", { y: 0, xPercent: -20, duration: 1.4 }, "top 45%");
      reveal(".craft-b", "#craft", { y: 0, xPercent: 20, duration: 1.4 }, "top 30%");
      craft
        .to([".craft-a", ".craft-b"], { color: "#111", duration: 0.2 }, 0.12)
        .to(".craft-body", { color: "#111", duration: 0.2 }, 0.14)
        .to([".craft-a", ".craft-b", ".craft-body"], { opacity: 0, duration: 0.12 }, 0.6)
        .to(".craft-fade", { opacity: 1, duration: 0.1 }, 0.88);
      seal(craft);

      ScrollTrigger.create({
        trigger: "#process",
        start: "top 40%",
        toggleClass: "keys-visible",
        once: true,
      });
      ScrollTrigger.create({
        trigger: "#process",
        start: "top top",
        end: "bottom bottom",
        onUpdate: ({ progress }) => setSkillIndex(Math.min(skills.length - 1, Math.floor(progress * skills.length))),
      });
      // ---------- footer ----------
      gsap.from(".f-top h2 .mask > span", {
        yPercent: 110, duration: 1.2, stagger: 0.08, ease: "expo.out",
        scrollTrigger: { trigger: "#contact", start: "top 71%" },
      });
      gsap.from(".f-hello", {
        yPercent: 20, opacity: 0, duration: 1.6, ease: "expo.out",
        scrollTrigger: { trigger: "#contact", start: "top 71%" },
      });
    });

    // marquee rows: constant drift plus a push from scroll speed.
    // Row widths are measured once (and on resize): reading layout every frame is expensive.
    let mq = 0;
    let lastScroll = 0;
    let rowX = [0, 0, 0];
    let rowW: number[] = [];
    const company = document.getElementById("company");
    const measureRows = () => {
      const rows = rowsRef.current?.children;
      rowW = rows ? Array.from(rows).map((r) => (r as HTMLElement).scrollWidth / 2) : [];
    };
    measureRows();
    window.addEventListener("resize", measureRows);
    const rowTick = () => {
      mq = requestAnimationFrame(rowTick);
      const v = store.scroll - lastScroll;
      lastScroll = store.scroll;
      const rows = rowsRef.current?.children;
      if (!rows || !company) return;
      const top = company.offsetTop - window.innerHeight;
      const bottom = company.offsetTop + company.offsetHeight;
      if (store.scroll < top || store.scroll > bottom) return; // off screen
      rowX = rowX.map((x, i) => {
        const dir = i % 2 ? 1 : -1;
        let nx = x + dir * (0.6 + Math.abs(v) * 0.15);
        const w = rowW[i] || 1;
        if (nx < -w) nx += w;
        if (nx > 0) nx -= w;
        (rows[i] as HTMLElement).style.transform = `translate3d(${nx}px,0,0)`;
        return nx;
      });
    };
    rowX = [0, -300, -150];
    mq = requestAnimationFrame(rowTick);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      cancelled = true;
      cycle.kill();
      gsap.killTweensOf(sky);
      cancelAnimationFrame(mq);
      window.removeEventListener("resize", measureRows);
      document.removeEventListener("click", onAnchor);
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("load", refresh);
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setReview((r) => (r + 1) % site.why.reviews.length), 6000);
    return () => clearInterval(id);
  }, []);

  const click = () => store.sound && playClick();
  const openContact = () => {
    click();
    setMenu(false);
    lenisRef.current?.stop();
    contactRef.current?.showModal();
  };
  const r = site.why.reviews[review];
  const logos = [...site.clients.logos, ...site.clients.logos];
  const modeLabels = ["Day", "Sunset", "Night"];

  return (
    <>
      <Stage />
      <SnapIntro />
      <Cursor />
      <dialog ref={contactRef} className="contact-dialog" aria-labelledby="contact-heading"
        onClose={() => lenisRef.current?.start()}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}>
        <div className="contact-sheet">
          <button className="contact-close" aria-label="Close contact details" onClick={() => contactRef.current?.close()}>×</button>
          <h2 id="contact-heading">Get in touch</h2>
          <a href={`tel:+91${site.phone}`}><span>Phone</span>{site.phone}</a>
          <a href={`mailto:${site.email}`}><span>Email</span>{site.email}</a>
        </div>
      </dialog>

      {/* header */}
      <header className={`hdr ${light ? "is-light" : ""}`}>
        <a href="#hero" aria-label="Home" onClick={click}><Logo className="logo" /></a>
        <div className="brand">{site.brand}</div>
        <div className="right">
          <button className={`sound mono ${sound ? "on" : ""}`} onClick={() => { setSound((s) => !s); playClick(); }} aria-pressed={sound}>
            Sound <span className="bars"><span /><span /><span /><span /></span>
          </button>
          <button className={`menu-btn ${menu ? "open" : ""}`} onClick={() => { setMenu((m) => !m); click(); }} aria-expanded={menu}>
            {menu ? "CLOSE" : "MENU"}
          </button>
        </div>
      </header>
      <div className={`menu-panel ${menu ? "open" : ""}`} inert={!menu}>
        <div className="mb"><Logo style={{ width: 16, height: 16 }} /> {site.brand}</div>
        <nav>
          {site.footer.pages.map(([l, h], i) => (
            <a key={l} href={h} className={i === 0 ? "active" : ""} style={{ transitionDelay: `${menu ? 0.15 + i * 0.05 : 0}s` }} onClick={() => { setMenu(false); click(); }}>
              {l}
            </a>
          ))}
          <button aria-haspopup="dialog" onClick={openContact}>Contact</button>
        </nav>
        <div className="foot">
          {site.email && <u>{site.email}</u>}
          <div className="soc">{site.footer.social.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noreferrer">{l}</a>)}<span style={{ marginLeft: "auto" }}>say hi</span></div>
        </div>
      </div>

      {/* preloader */}
      <div className="pre" ref={preRef}>
        <div className="lbl mono">{site.name} · {site.role}</div>
        <span className="count" ref={countRef}>000</span>
      </div>

      <main>
        {/* HERO */}
        <section id="hero" className="pin">
          <div className="sticky-frame">
            <h1 className="hero-title">
              <Lines lines={site.hero.titleLines} />
            </h1>
            <div className="hero-note">
              <Arrow />
              <span>{site.hero.note[0]}<br />{site.hero.note[1]}</span>
            </div>
            <p className="hero-intro">{site.hero.intro}</p>
            <div className="modes">
              <div className="sky-options" role="group" aria-label="Sky mode">
                {modeLabels.map((l, i) => (
                  <button key={l} aria-pressed={mode === i} className={`mono ${mode === i ? "on" : ""}`} onClick={() => { selectSky.current(i as SkyMode); click(); }}>
                    <span className="ic"><ModeIcon i={i} /></span>
                    {l}
                  </button>
                ))}
              </div>
              <div className="track"><i className="dot" style={{ left: `${(mode + 0.5) * 100 / 3}%` }} /></div>
            </div>
            <div className="name-type"><Chars text={site.name.toUpperCase()} /></div>
            <div className="simple">{site.hero.simple}</div>
            <div className="curl"><div className="flap" /><div className="page" /></div>
          </div>
        </section>

        {/* WHY / TESTIMONIALS */}
        <section id="why" className="pin">
          <div className="sticky-frame col-lines">
            <h2 className="why-title"><Lines lines={site.why.title} /></h2>
            <div className="why-note"><span>{site.why.note[0]}<br />{site.why.note[1]}</span></div>
            <div className="reviews">
              <div className="hd mono"><span>{site.why.label}</span></div>
              <div className="bar"><i style={{ width: `${((review + 1) / site.why.reviews.length) * 100}%` }} /></div>
              <div className="hd">
                <div className="nav">
                  <button aria-label="Previous review" onClick={() => { setReview((x) => (x - 1 + site.why.reviews.length) % site.why.reviews.length); click(); }}>←</button>
                  <button aria-label="Next review" onClick={() => { setReview((x) => (x + 1) % site.why.reviews.length); click(); }}>→</button>
                </div>
                <span className="mono" style={{ color: "#999" }}>{String(review + 1).padStart(2, "0")}/{String(site.why.reviews.length).padStart(2, "0")}</span>
              </div>
              <blockquote key={review} className="fade-in">“{r.quote}”</blockquote>
              <div className="who"><b>{r.name}</b><small className="mono">{r.meta}</small></div>
            </div>
            <p className="why-body">{site.why.body}</p>
          </div>
        </section>

        {/* CREATIVE DEVELOPER */}
        <section id="dev" className="pin">
          <div className="sticky-frame col-lines">
            <p className="dev-lead">{site.craftIntro.lead}</p>
            <div className="dev-word">
              <span className="mask"><span>{site.craftIntro.word[0]}&nbsp;</span></span>
              <span className="mask"><span>{site.craftIntro.word[1]}</span></span>
            </div>
            <div className="dev-offers">
              {site.craftIntro.offers.map(([a, b]) => <div key={a}>{a}<br />{b}</div>)}
            </div>
            <div className="dev-tags mono">{site.craftIntro.tags.map((t) => <span key={t}>{t}</span>)}</div>
          </div>
        </section>

        {/* WORK */}
        <section id="work" className="pin">
          <div className="sticky-frame col-lines">
            <h2 className="work-title"><span className="mask"><span>{site.work.title}</span></span></h2>
            <nav className="project-links" aria-label="Project websites">
              {site.work.projects.map(({ name, url, note }) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                  {name} {note && ("(" + note + ")")} ↗
                </a>
              ))}
            </nav>
          </div>
        </section>

        {/* BRAND / LAPTOP */}
        <section id="brand" className="pin">
          <div className="sticky-frame">
            <div className="bg col-lines" />
            <h2 className="brand-lead"><Lines lines={site.clients.lead} /></h2>
          </div>
        </section>

        {/* COMPANY / AURORA */}
        <section id="company" className="pin">
          <div className="sticky-frame">
            <div className="co-head">
              <h2>{site.clients.title}</h2>
              <p>{site.clients.body}</p>
            </div>
            <div className="rows" ref={rowsRef}>
              {[0, 1, 2].map((k) => (
                <div className="row" key={k}>
                  {[...logos, ...logos].map((l, i) => <span key={i}>{logos[(i + k * 3) % logos.length]}</span>)}
                </div>
              ))}
            </div>
            <div className="from-to"><Chars text={`${site.clients.from} ${site.clients.to}`} /></div>
            <div className="oops"><Arrow flip /><span>{site.clients.oops}</span></div>
          </div>
        </section>

        {/* SERVICES */}
        <section id="services" className="pin">
          <div className="sticky-frame col-lines">
            <h2 className="svc-title"><span className="mask"><span>{site.services.title}</span></span></h2>
            <div className="svc-grid">
              {site.services.items.map(([a, b]) => (
                <div key={a}><h3>{a}</h3><p className="mono">{b}</p></div>
              ))}
            </div>
            <div className="svc-cta">
              <a className="btn-pill" href="#dev" onClick={click}>{site.services.cta} <i>↗</i></a>
              <a className="btn-pill resume-link" href="/resume.pdf" target="_blank" rel="noopener noreferrer" onClick={click}>Resume</a>
            </div>
            <p className="svc-body">{site.services.body}</p>
          </div>
        </section>

        {/* CRAFT */}
        <section id="craft" className="pin">
          <div className="sticky-frame col-lines">
            <div className="craft-a">{site.craft.a}</div>
            <div className="craft-b">{site.craft.b}</div>
            <p className="craft-body">{site.craft.body}</p>
            <div className="craft-fade" />
          </div>
        </section>

        <Skills index={skillIndex} select={(i) => {
          click();
          const section = document.getElementById("process")!;
          const range = section.offsetHeight - window.innerHeight;
          lenisRef.current?.scrollTo(section.offsetTop + range * (i + 0.5) / skills.length, { immediate: true });
        }} />
        {/* FOOTER */}
        <footer id="contact">
          <div className="f-card layer-top">
            <div className="f-hello" aria-hidden>Hello</div>
            <div className="f-top">
              <div>
                <small>{site.footer.kicker}</small>
                <h2><Lines lines={site.footer.title} /></h2>
              </div>
              {site.email && (
                <div className="f-mail">
                  <small>Email me</small>
                  <span className="mask"><a href={`mailto:${site.email}`}>{site.email}</a></span>
                  <small>{site.footer.reply}</small>
                </div>
              )}
            </div>
            <div className="f-grid">
              <div>
                <h4>Pages</h4>
                <div className="two">
                  {site.footer.pages.map(([p, h]) => <a key={p} href={h}>{p}</a>)}
                  <button aria-haspopup="dialog" onClick={openContact}>Contact</button>
                </div>
              </div>
              {site.footer.social.length > 0 && (
                <div>
                  <h4>Social</h4>
                  {site.footer.social.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noreferrer">{l}</a>)}
                </div>
              )}
              <div>
                <h4>Local time</h4>
                <div>{clock} in {site.location}</div>
                <div style={{ color: "#8a8a8a", marginTop: 4 }}>{site.tzLabel}</div>
              </div>
              <div>
                <h4>{site.footer.statusLabel}</h4>
                <div><span className="dot" />{site.footer.status}</div>
              </div>
            </div>
            <div className="f-bot">
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}><Logo style={{ width: 22, height: 22, color: "#fff" }} /> © {year} {site.name}</span>
              <a href="#hero" onClick={click}>Back to top ↑</a>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}

function ModeIcon({ i }: { i: number }) {
  if (i === 0)
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="4" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1="12" y1="2" x2="12" y2="5" transform={`rotate(${a} 12 12)`} />)}</svg>
    );
  if (i === 1)
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 17h16M7 17a5 5 0 0 1 10 0" /><path d="M12 6v3M5 10l2 1.5M19 10l-2 1.5" /></svg>
    );
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>;
}
