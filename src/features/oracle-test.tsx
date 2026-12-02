import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { oracleText } from "@/i18n/oracle";
import ora from "@/assets/ora_mystical_idle.png.asset.json";
import motion from "@/assets/ora_celestial_motion.mp4.asset.json";
import "./oracle-test.css";

type Topic = "greeting" | "chartText" | "loveText" | "wealthText" | "spark";

export function OracleTest() {
  const { lang } = useLanguage();
  const c = oracleText(lang);
  const [topic, setTopic] = useState<Topic>("greeting");
  const [playing, setPlaying] = useState(false);
  const [reacting, setReacting] = useState(false);
  const [failed, setFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const player = video.current;
    if (player && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void player.play().catch(() => setPlaying(false));
    }
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, []);

  const react = (next: Topic) => {
    setTopic(next);
    if (timer.current) clearTimeout(timer.current);
    setReacting(true);
    timer.current = setTimeout(() => setReacting(false), 900);
  };
  const toggle = () => {
    const player = video.current;
    if (!player) return;
    if (player.paused) void player.play().catch(() => setFailed(true));
    else player.pause();
  };
  const restart = () => {
    const player = video.current;
    if (!player) return;
    player.currentTime = 0;
    setFailed(false);
    void player.play().catch(() => setFailed(true));
  };

  return (
    <section className="oracle-test">
      <header className="oracle-test-header">
        <p>{c.eyebrow}</p><h1>{c.title}</h1><p className="oracle-subtitle">{c.motionSubtitle}</p>
      </header>
      <div className="oracle-room">
        <div className="oracle-visual">
          <div className="oracle-stage" data-reacting={reacting}>
            <video ref={video} className="oracle-motion" src={motion.url} poster={ora.url}
              width={1280} height={720} muted loop playsInline preload="auto" aria-label={c.alt}
              onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} />
            <Button variant="ghost" className="oracle-ball" aria-label={c.touch} title={c.touch} onClick={() => react("spark")} />
          </div>
          <div className="oracle-playback">
            <Button variant="secondary" onClick={toggle} aria-label={playing ? c.pauseMotion : c.playMotion} title={playing ? c.pauseMotion : c.playMotion}>
              {playing ? <Pause size={18} /> : <Play size={18} />}{playing ? c.pauseMotion : c.playMotion}
            </Button>
            <Button variant="secondary" onClick={restart} aria-label={c.replay} title={c.replay}><RotateCcw size={18} /></Button>
          </div>
          {failed && <p className="oracle-notice" role="alert">{c.motionFailed}</p>}
        </div>
        <div className="oracle-conversation">
          <p className="oracle-status" role="status"><Sparkles size={16} />{c.ready}</p>
          <p className="oracle-dialogue" aria-live="polite">{c[topic]}</p>
          <div className="oracle-topics">
            {([['chartText', c.chart], ['loveText', c.love], ['wealthText', c.wealth]] as const).map(([key, label]) =>
              <Button key={key} variant="secondary" aria-pressed={topic === key} onClick={() => react(key)}>{label}</Button>)}
          </div>
        </div>
      </div>
    </section>
  );
}
