import { useEffect, useRef, useState } from "react";
import { Volume2, Square, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { oracleText } from "@/i18n/oracle";
import ora from "@/assets/ora_mystical_idle.png.asset.json";
import "./oracle-test.css";

type Topic = "greeting" | "chartText" | "loveText" | "wealthText" | "spark";
type Notice = "unavailable" | "failed" | "noVietnamese";

export function OracleTest() {
  const { lang } = useLanguage();
  const c = oracleText(lang);
  const [topic, setTopic] = useState<Topic>("greeting");
  const [speaking, setSpeaking] = useState(false);
  const [reacting, setReacting] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceId, setVoiceId] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [available, setAvailable] = useState(false);
  const request = useRef(0);
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const portrait = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!("speechSynthesis" in window)) { setNotice("unavailable"); return; }
    setAvailable(true);
    const synth = window.speechSynthesis;
    const refresh = () => setVoices(synth.getVoices());
    refresh();
    synth.addEventListener("voiceschanged", refresh);
    return () => {
      request.current += 1;
      synth.cancel();
      synth.removeEventListener("voiceschanged", refresh);
      if (reactionTimer.current) clearTimeout(reactionTimer.current);
    };
  }, []);

  useEffect(() => {
    request.current += 1;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
    setVoiceId("");
    setNotice(null);
  }, [lang]);

  const stop = () => {
    request.current += 1;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  };
  const speak = (next: Topic) => {
    stop();
    setTopic(next);
    setNotice(null);
    if (!("speechSynthesis" in window)) { setNotice("unavailable"); return; }
    const synth = window.speechSynthesis;
    const matching = synth.getVoices().filter(v => v.lang.toLowerCase().startsWith(lang));
    const voice = matching.find(v => v.voiceURI === voiceId) ?? matching[0];
    if (lang === "vi" && !voice) { setNotice("noVietnamese"); return; }
    const utterance = new SpeechSynthesisUtterance(c[next]);
    utterance.lang = lang === "vi" ? "vi-VN" : "en-US";
    if (voice) utterance.voice = voice;
    utterance.rate = 0.92;
    const id = request.current;
    utterance.onstart = () => { if (id === request.current) setSpeaking(true); };
    utterance.onend = () => { if (id === request.current) setSpeaking(false); };
    utterance.onerror = (event) => {
      if (id !== request.current) return;
      setSpeaking(false);
      if (event.error !== "canceled" && event.error !== "interrupted") setNotice("failed");
    };
    synth.speak(utterance);
  };
  const react = () => {
    if (reactionTimer.current) clearTimeout(reactionTimer.current);
    setReacting(true);
    reactionTimer.current = setTimeout(() => setReacting(false), 750);
    speak("spark");
  };
  const choices = voices.filter(v => v.lang.toLowerCase().startsWith(lang));
  return (
    <section className="oracle-test">
      <header className="oracle-test-header">
        <p>{c.eyebrow}</p><h1>{c.title}</h1><p className="oracle-subtitle">{c.subtitle}</p>
      </header>
      <div className="oracle-room">
        <div className="oracle-stage" data-speaking={speaking} data-reacting={reacting}
          onPointerMove={event => {
            if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            const bounds = event.currentTarget.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            portrait.current?.animate([{ transform: `rotateY(${x * 10}deg) rotateX(${-y * 8}deg)` }], { duration: 250, fill: "forwards" });
          }}
          onPointerLeave={() => portrait.current?.animate([{ transform: "rotateY(0deg) rotateX(0deg)" }], { duration: 350, fill: "forwards" })}>
          <div ref={portrait} className="oracle-portrait"><div className="oracle-character"><img src={ora.url} alt={c.alt} width={1920} height={1920} fetchPriority="high" /></div></div>
          <Button variant="ghost" className="oracle-ball" aria-label={c.touch} title={c.touch} onClick={react} />
        </div>
        <div className="oracle-conversation">
          <p className="oracle-status" role="status"><Sparkles size={16} />{speaking ? c.speaking : c.ready}</p>
          <p className="oracle-dialogue" aria-live="polite">{c[topic]}</p>
          <div className="oracle-actions">
            <Button onClick={() => speak(topic)}><Volume2 size={18} />{c.hello}</Button>
            <Button variant="secondary" onClick={stop} disabled={!speaking}><Square size={16} />{c.stop}</Button>
          </div>
          <div className="oracle-topics">
            {([['chartText', c.chart], ['loveText', c.love], ['wealthText', c.wealth]] as const).map(([key, label]) =>
              <Button key={key} variant="secondary" aria-pressed={topic === key} onClick={() => speak(key)}>{label}</Button>)}
          </div>
          <label className="oracle-voice-label">{c.voice}
            <select value={voiceId} disabled={!available} onChange={event => { stop(); setVoiceId(event.target.value); }}>
              <option value="">{c.device}</option>
              {choices.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
            </select>
          </label>
          {notice && <p className="oracle-notice" role="alert">{c[notice]}</p>}
        </div>
      </div>
      <p className="oracle-prototype">{c.prototype}</p>
    </section>
  );
}