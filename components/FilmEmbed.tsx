"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { Picture } from "./Picture";
import { ArrowUpRight } from "./ui";

// "Fog of War" on the home page. The film is hosted on the company's YouTube channel.
// Nothing is requested from YouTube until the visitor presses play: the poster is our own file
// (written by scripts/make-film-poster.mjs), and the player loads from youtube-nocookie.com on
// that click. The privacy policy (app/privacy/page.tsx) says the same; change both together.

const PLAYER = "https://www.youtube-nocookie.com";
const poster = { avif: "/film/fog-of-war.avif", webp: "/film/fog-of-war.webp", src: "/film/fog-of-war.jpg" };

type PlayerMessage = { event?: string; info?: number | { playerState?: number } | null };

export function FilmEmbed() {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const { film } = site;

  const post = (message: object) => frame.current?.contentWindow?.postMessage(JSON.stringify(message), PLAYER);

  // The film's captions are drawn into the picture. YouTube also carries them as a subtitle track
  // and switches it on by default (seen December 2026 with a fresh browser profile), which prints
  // every line twice. So the player is told to keep its own captions off, when it is ready and as
  // playback starts. After those first seconds the viewer's CC button works as usual. If YouTube
  // ever stops honouring the message, the only effect is the doubled captions coming back.
  useEffect(() => {
    if (!playing) return;
    // Keyboard users pressed play on the poster; put them on the player that replaced it.
    frame.current?.focus();

    const captionsOff = () => post({ event: "command", func: "unloadModule", args: ["captions"] });
    const timers: number[] = [];
    let started = false;

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== PLAYER || e.source !== frame.current?.contentWindow || typeof e.data !== "string") return;
      let data: PlayerMessage;
      try {
        data = JSON.parse(e.data);
      } catch {
        return;
      }
      if (data.event === "onReady") captionsOff();
      const state = typeof data.info === "number" ? data.info : data.info?.playerState;
      if (!started && state === 1) {
        // 1 = playing. The caption module can arrive a moment after playback starts, so repeat.
        started = true;
        captionsOff();
        timers.push(window.setTimeout(captionsOff, 1000), window.setTimeout(captionsOff, 3000));
      }
    };

    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [playing]);

  // The player reports its state only to a page that says it is listening, and it ignores that
  // until its own script has started, so say it a few times after the frame loads.
  function listen() {
    const hello = () => post({ event: "listening", id: 1, channel: "widget" });
    hello();
    window.setTimeout(hello, 800);
    window.setTimeout(hello, 2500);
  }

  return (
    <figure>
      <div className="relative aspect-video overflow-hidden rounded-lg border border-line bg-surface">
        {playing ? (
          <iframe
            ref={frame}
            onLoad={listen}
            src={`${PLAYER}/embed/${film.youtubeId}?autoplay=1&rel=0&enablejsapi=1`}
            title={`${film.title}, a film by ${site.name}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${film.title} (${film.length})`}
            className="group absolute inset-0 block h-full w-full cursor-pointer"
          >
            <Picture sources={poster} width={1280} height={720} alt="" className="block h-auto w-full" />
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 flex h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-fg/30 bg-bg/70 backdrop-blur-sm transition-transform duration-200 group-hover:scale-105"
            >
              <svg viewBox="0 0 16 16" className="ml-0.5 h-5 w-5 text-fg" fill="currentColor">
                <path d="M4 2.5v11l9-5.5z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-4 flex flex-col gap-2 font-mono text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between">
        <span>
          Animated · {film.length} · Captions in the picture · Loads from YouTube when you press play
        </span>
        <a
          href={`https://youtu.be/${film.youtubeId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg"
        >
          Watch on YouTube
          <ArrowUpRight />
        </a>
      </figcaption>
    </figure>
  );
}
