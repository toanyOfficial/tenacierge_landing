"use client";

import { useEffect, useRef, useState } from "react";
import { motionMs } from "../lib/motion.js";

export default function AnimatedStatNumber({ value, reduced }) {
  const ref = useRef(null);
  const current = useRef(0);
  const initialStart = useRef(null);
  const finished = useRef(false);
  const previous = useRef(value);
  const [visible, setVisible] = useState(false);
  const [display, setDisplay] = useState(0);
  const [complete, setComplete] = useState(false);
  const [swap, setSwap] = useState(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced) {
      finished.current = true;
      setComplete(true);
      current.current = value;
      previous.current = value;
      setDisplay(value);
      setSwap(null);
      return;
    }
    if (!visible) return;
    if (finished.current) {
      if (previous.current !== value) {
        setSwap({ old: previous.current, next: value });
        previous.current = value;
      }
      current.current = value;
      setDisplay(value);
      return;
    }
    let frame;
    initialStart.current ??= performance.now();
    const start = performance.now();
    const duration = Math.max(
      0,
      motionMs("--motion-count-up") - (start - initialStart.current),
    );
    const from = current.current;
    function tick(now) {
      const progress =
        duration === 0 ? 1 : Math.min((now - start) / duration, 1);
      current.current = Math.round(
        from + (value - from) * (1 - (1 - progress) ** 3),
      );
      setDisplay(current.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else {
        finished.current = true;
        setComplete(true);
        previous.current = value;
      }
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, visible, reduced]);

  const text = display.toLocaleString("ko-KR");
  const old = swap?.old.toLocaleString("ko-KR");
  return (
    <strong
      ref={ref}
      className="stat-number"
      data-value={display}
      data-count-state={
        complete ? "complete" : visible ? "counting" : "waiting"
      }
    >
      {/* Reserve the final width while the count rises, including comma positions. */}
      <span className="stat-number-spacer">
        {value.toLocaleString("ko-KR")}
      </span>
      <span className="stat-number-value">
        {text.split("").map((char, index) => {
          const oldChar = old?.length === text.length ? old[index] : null;
          return !reduced && swap && oldChar && oldChar !== char ? (
            <span
              key={`${swap.next}-${index}`}
              className="t-subtle-number is-animating"
              style={{ "--subtle-dir": swap.next >= swap.old ? 1 : -1 }}
            >
              <span className="t-subtle-slot">
                <span className="t-subtle-old">{oldChar}</span>
                <span className="t-subtle-new">{char}</span>
              </span>
            </span>
          ) : (
            <span key={index}>{char}</span>
          );
        })}
      </span>
    </strong>
  );
}
