 "use client";
import { useEffect, useRef, useState } from "react";

const GROUPS = [
  { code: "G1", company: "POH KONG HOLDINGS BERHAD" },
  { code: "G2", company: "AME ELITE CONSORTIUM BERHAD" },
  { code: "G3", company: "MN HOLDINGS BERHAD" },
  { code: "G4", company: "DIALOG GROUP BERHAD" },
  { code: "G5", company: "FRONTKEN CORPORATION BHD" },
];
const CODES = GROUPS.map(g => g.code);
const companyFor = (code: string) => GROUPS.find(g => g.code === code)?.company ?? "";

export default function Home() {
  const [remaining, setRemaining] = useState<string[]>(CODES);
  const [selected, setSelected] = useState<string[]>([]);
  const [current, setCurrent] = useState("G?");
  const [isRunning, setIsRunning] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const audioContextRef = useRef<AudioContext | null>(null);\n  const drumAudioRef = useRef<HTMLAudioElement | null>(null);
  const soundTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remainingRef = useRef(remaining);
  const runningRef = useRef(isRunning);
  const selectedRef = useRef(selected);

  useEffect(() => { remainingRef.current = remaining; }, [remaining]);
  useEffect(() => { runningRef.current = isRunning; }, [isRunning]);
  useEffect(() => { selectedRef.current = selected; }, [selected]);


  function playTone(frequency: number, duration = 0.16, type: OscillatorType = "sine", volume = 0.13, delay = 0, force = false) {
	if ((!soundOn && !force) || typeof window === "undefined") return;
	try {
	const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
	if (!AudioContextClass) return;
	const ctx = audioContextRef.current ?? new AudioContextClass();
	audioContextRef.current = ctx;
	if (ctx.state === "suspended") void ctx.resume();
	const oscillator = ctx.createOscillator();
	const gain = ctx.createGain();
	const startAt = ctx.currentTime + delay;
	oscillator.type = type;
	oscillator.frequency.setValueAtTime(frequency, startAt);
	gain.gain.setValueAtTime(0.0001, startAt);
	gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.02);
	gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
	oscillator.connect(gain);
	gain.connect(ctx.destination);
	oscillator.start(startAt);
	oscillator.stop(startAt + duration + 0.03);
	} catch {
	// Audio is optional. The shuffle still works if browser audio is unavailable.
	}
  }

  function playTestSound() {
	playTone(660, 0.22, "sine", 0.16, 0, true);
	playTone(880, 0.28, "sine", 0.16, 0.2, true);
  }


  function playDrumRoll(force = false) {
	if ((!soundOn && !force) || typeof window === "undefined") return;
	try {
	const audio = drumAudioRef.current ?? new Audio("/suspense-drumroll.wav");
	drumAudioRef.current = audio;
	audio.pause();
	audio.currentTime = 0;
	audio.volume = 1;
	void audio.play().catch(() => {
	// Browser audio may require another user interaction; shuffle still works.
	});
	} catch {
	// Audio is optional; the shuffle continues if playback is unavailable.
	}
  }

  function stopDrumRoll() {
	const audio = drumAudioRef.current;
	if (audio) {
	audio.pause();
	audio.currentTime = 0;
	}
  }

