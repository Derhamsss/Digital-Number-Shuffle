 "use client";

import { useEffect, useRef, useState } from "react";

const GROUPS = ["G1", "G2", "G3", "G4", "G5"];

export default function Home() {
  const [remaining, setRemaining] = useState<string[]>(GROUPS);
  const [selected, setSelected] = useState<string[]>([]);
  const [current, setCurrent] = useState("G?");
  const [isRunning, setIsRunning] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remainingRef = useRef(remaining);
  const runningRef = useRef(isRunning);

  useEffect(() => { remainingRef.current = remaining; }, [remaining]);
  useEffect(() => { runningRef.current = isRunning; }, [isRunning]);

  function clearTimers() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    intervalRef.current = null;
    timeoutRef.current = null;
  }

  function finishShuffle() {
    if (!runningRef.current) return;
    clearTimers();

    const pool = remainingRef.current;
    if (pool.length === 0) {
      setIsRunning(false);
      return;
    }

    // Pick the winner at the moment STOP is pressed (or the timer expires).
    const winner = pool[Math.floor(Math.random() * pool.length)];
    const nextSelected = [...selected, winner];
    const nextRemaining = pool.filter((group) => group !== winner);

    setCurrent(winner);
    setSelected(nextSelected);
    setRemaining(nextRemaining);
    remainingRef.current = nextRemaining;
    setIsRunning(false);
    runningRef.current = false;
    setShowResult(true);

    if (nextRemaining.length === 0) setHasCompleted(true);
  }

  function startShuffle() {
    if (isRunning || remaining.length === 0) return;

    setShowResult(false);
    setHasCompleted(false);
    setIsRunning(true);
    runningRef.current = true;

    intervalRef.current = setInterval(() => {
      const pool = remainingRef.current;
      if (pool.length) {
        setCurrent(pool[Math.floor(Math.random() * pool.length)]);
      }
    }, 90);

    timeoutRef.current = setTimeout(finishShuffle, 4000);
  }

  function resetAll() {
    clearTimers();
    setRemaining(GROUPS);
    remainingRef.current = GROUPS;
    setSelected([]);
    setCurrent("G?");
    setIsRunning(false);
    runningRef.current = false;
    setShowResult(false);
    setHasCompleted(false);
  }

  useEffect(() => () => clearTimers(), []);

  const labels = ["1st · First Presenter", "2nd · Second Presenter", "3rd · Third Presenter", "4th · Fourth Presenter", "5th · Last Presenter"];

  return (
    <main className="page-shell">
      <section className="main-card">
        <div className="eyebrow">RANDOM GROUP SELECTOR</div>
        <h1>DIGITAL NUMBER SHUFFLE</h1>
        <p className="tagline">No Repetition · Random Presentation Order</p>

        <div className={`display ${isRunning ? "is-spinning" : ""}`} aria-live="polite">
          <div className="display-label">
            {hasCompleted ? "ALL GROUPS COMPLETED" : isRunning ? "SHUFFLING..." : showResult ? "SELECTED GROUP" : "READY TO SHUFFLE"}
          </div>
          <div className="current-number">{current}</div>
        </div>

        <div className="group-grid" aria-label="Group selection status">
          {GROUPS.map((group) => {
            const done = selected.includes(group);
            const active = isRunning && current === group;
            return (
              <div key={group} className={`group-tile ${done ? "done" : ""} ${active ? "active" : ""}`}>
                <strong>{group}</strong>
                <span>{done ? "DONE" : "WAITING"}</span>
              </div>
            );
          })}
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${selected.length * 20}%` }} />
        </div>
        <div className="progress-label">{selected.length} / 5 GROUPS SELECTED</div>

        <div className="controls">
          <button className="btn btn-shuffle" onClick={startShuffle} disabled={isRunning || remaining.length === 0}>
            ▶ SHUFFLE
          </button>
          <button className="btn btn-stop" onClick={finishShuffle} disabled={!isRunning}>
            ■ STOP
          </button>
          <button className="btn btn-reset" onClick={resetAll}>
            ↻ RESET
          </button>
        </div>

        <p className="status" aria-live="polite">
          {hasCompleted
            ? "All 5 groups have been selected. The final presentation order is ready below."
            : isRunning
              ? "Selecting randomly from groups that have not been selected. Press STOP or wait 4 seconds."
              : showResult
                ? `${remaining.length} group(s) remaining. Press SHUFFLE for the next selection.`
                : "Press SHUFFLE to randomly select the first presenting group."}
        </p>

        {showResult && (
          <div className="winner-panel">
            <div className="winner-caption">🎉 SELECTED GROUP</div>
            <div className="winner-name">GROUP {current}</div>
            <p>Presentation position: {selected.length} of 5</p>
          </div>
        )}
      </section>

      {hasCompleted && (
        <section className="order-card" aria-live="polite">
          <div className="completed-banner">🏆 ALL GROUPS COMPLETED!</div>
          <div className="order-heading">
            <h2>FINAL PRESENTATION ORDER</h2>
            <p>Official order of presentation · First to Last</p>
          </div>
          <div className="order-list">
            {selected.map((group, index) => (
              <div className="order-row" key={group}>
                <div className={`rank ${index === 0 ? "first" : index === 4 ? "last" : ""}`}>{index + 1}</div>
                <div className="order-details">
                  <strong>GROUP {group}</strong>
                  <span>{labels[index]}</span>
                </div>
                <span className="order-tag">{index === 0 ? "FIRST" : index === 4 ? "LAST" : "DONE"}</span>
              </div>
            ))}
          </div>
          <p className="order-footnote">All groups have been selected exactly once. No repetition.</p>
        </section>
      )}

      <footer>5 GROUPS · RANDOM SELECTION · NO REPETITION</footer>
    </main>
  );
}
