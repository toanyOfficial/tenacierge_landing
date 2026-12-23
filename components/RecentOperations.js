"use client";

import { useEffect, useRef, useState } from "react";
import { motionMs } from "../lib/motion.js";

// The API deliberately exposes room aliases, not private room IDs. Match on all
// available stable fields and disambiguate same-room/day occurrences separately.
function keyOperations(operations) {
  const occurrences = new Map();
  return operations.map((operation) => {
    const base = JSON.stringify([
      operation.roomAlias,
      operation.workDate,
      operation.checkinTime,
      operation.checkoutTime,
    ]);
    const occurrence = occurrences.get(base) ?? 0;
    occurrences.set(base, occurrence + 1);
    return {
      key: `${base}:${occurrence}`,
      operation,
      state: "open",
      fresh: false,
    };
  });
}

function Record({ entry, clone }) {
  const { operation, state, fresh } = entry;
  const statusClass =
    operation.status === "검수 완료"
      ? "is-supervised"
      : operation.status === "청소 완료"
        ? "is-cleaned"
        : "is-progress";
  return (
    <li
      className={`t-row record-row ${clone ? "is-clone" : ""}`}
      data-record-key={clone ? undefined : entry.key}
      data-state={state}
      data-new={!clone && fresh ? "" : undefined}
      aria-hidden={clone || state === "closed" || undefined}
    >
      <div className="t-row-clip">
        <div className={`t-row-inner record-operation ${statusClass}`}>
          <span className="record-check" aria-hidden="true">
            {operation.status === "업무 진행 중" ? "◷" : "✓"}
          </span>
          <div className="record-room">
            <strong>{operation.roomAlias}</strong>
            <span>
              {operation.workDate && (
                <time dateTime={operation.workDate}>{operation.workDate}</time>
              )}
              {operation.checkoutTime &&
                ` · 체크아웃 ${operation.checkoutTime}`}
              {operation.completedTime && ` · 완료 ${operation.completedTime}`}
            </span>
          </div>
          <span className="record-operation-status">{operation.status}</span>
        </div>
      </div>
    </li>
  );
}

export default function RecentOperations({ operations, reduced }) {
  const [entries, setEntries] = useState(() => keyOperations(operations));
  const [settling, setSettling] = useState(false);
  const [paused, setPaused] = useState(false);
  const [list, setList] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const groupRef = useRef(null);
  const trackRef = useRef(null);
  const offset = useRef(0);
  const signature = JSON.stringify(operations);
  const previous = useRef(signature);

  useEffect(() => {
    if (previous.current === signature && !reduced) return;
    const previousKeys = new Set(
      keyOperations(JSON.parse(previous.current)).map((entry) => entry.key),
    );
    previous.current = signature;
    const incoming = keyOperations(JSON.parse(signature));
    if (reduced) {
      setEntries(incoming);
      setSettling(false);
      return;
    }
    const incomingKeys = new Set(incoming.map((entry) => entry.key));
    if (
      incomingKeys.size === previousKeys.size &&
      [...incomingKeys].every((key) => previousKeys.has(key))
    ) {
      setEntries(incoming);
      setSettling(false);
      return;
    }
    setSettling(true);
    setEntries((current) => {
      const existing = new Set(current.map((entry) => entry.key));
      const next = incoming.map((entry) => ({
        ...entry,
        state: existing.has(entry.key) ? "open" : "closed",
        fresh: !existing.has(entry.key),
      }));
      // Retain removed records long enough to fade, then fold their slots.
      current.forEach((entry, index) => {
        if (!incomingKeys.has(entry.key))
          next.splice(Math.min(index, next.length), 0, {
            ...entry,
            state: "closed",
            fresh: false,
          });
      });
      return next;
    });
    let secondFrame;
    const frame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() =>
        setEntries((current) =>
          current.map((entry) =>
            incomingKeys.has(entry.key) ? { ...entry, state: "open" } : entry,
          ),
        ),
      );
    });
    const timer = setTimeout(
      () => {
        setEntries((current) =>
          incoming.map((entry) => ({
            ...entry,
            fresh:
              current.find((item) => item.key === entry.key)?.fresh ?? false,
          })),
        );
        setSettling(false);
      },
      Math.max(
        motionMs("--motion-list-enter"),
        motionMs("--motion-list-exit") + motionMs("--motion-list-collapse"),
      ) + 60,
    );
    const flashTimer = setTimeout(
      () =>
        setEntries((current) =>
          current.map((entry) => ({ ...entry, fresh: false })),
        ),
      motionMs("--rows-flash-dur") + motionMs("--motion-list-enter"),
    );
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(secondFrame);
      clearTimeout(timer);
      clearTimeout(flashTimer);
    };
  }, [signature, reduced]);

  const stopped =
    paused ||
    reduced ||
    list ||
    hovered ||
    focused ||
    settling ||
    operations.length < 2;
  useEffect(() => {
    if (reduced || list) {
      trackRef.current.style.transform = "none";
      return;
    }
    let height = groupRef.current.getBoundingClientRect().height;
    const observer = new ResizeObserver(([entry]) => {
      height = entry.target.getBoundingClientRect().height;
    });
    observer.observe(groupRef.current);
    if (stopped) {
      trackRef.current.style.transform = `translate3d(0, ${-offset.current}px, 0)`;
      observer.disconnect();
      return;
    }
    let frame;
    let last;
    const speed =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--records-speed",
        ),
      ) || 18;
    function tick(now) {
      if (
        last !== undefined &&
        !stopped &&
        document.visibilityState === "visible" &&
        height > 0
      ) {
        // Pixel-based progress survives poll updates and exact mirrored group
        // heights make the wrap visually identical at either side of the seam.
        offset.current =
          (offset.current + (speed * Math.min(now - last, 64)) / 1000) % height;
      }
      trackRef.current.style.transform = `translate3d(0, ${-offset.current}px, 0)`;
      last = now;
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [stopped, reduced, list]);

  // Enough identical content to fill the viewport before the second group.
  const repeats = Math.max(1, Math.ceil(4 / Math.max(entries.length, 1)));
  const manual = list || reduced || operations.length < 2;
  return (
    <>
      <div className="record-activity-header">
        <h3>최근 반영된 객실 기록</h3>
        <span className="live-label">
          <i /> LIVE
        </span>
      </div>
      <div className="record-controls">
        <button
          className="record-control t-press"
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-pressed={paused}
          disabled={manual}
        >
          {paused ? "▶ 자동 스크롤 재개" : "Ⅱ 자동 스크롤 일시정지"}
        </button>
        <button
          className="record-control t-press"
          type="button"
          onClick={() => setList((value) => !value)}
          aria-pressed={list}
          disabled={reduced || operations.length < 2}
        >
          {manual ? "자동 보기" : "목록으로 보기"}
        </button>
      </div>
      <div
        className="record-conveyor"
        data-manual={manual}
        data-paused={stopped}
        tabIndex={0}
        role="region"
        aria-label="최근 업무 기록. 전체 기록은 목록으로 보기 버튼으로 확인하세요."
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setFocused(false);
        }}
      >
        <div className="record-conveyor-track" ref={trackRef}>
          <ul className="record-conveyor-list" ref={groupRef}>
            {Array.from({ length: manual ? 1 : repeats }, (_, repeat) =>
              entries.map((entry) => (
                <Record
                  key={`${repeat}-${entry.key}`}
                  entry={entry}
                  clone={repeat > 0}
                />
              )),
            )}
          </ul>
          {!manual && (
            <ul
              className="record-conveyor-list record-mirror"
              aria-hidden="true"
              inert
            >
              {Array.from({ length: repeats }, (_, repeat) =>
                entries.map((entry) => (
                  <Record key={`${repeat}-${entry.key}`} entry={entry} clone />
                )),
              )}
            </ul>
          )}
        </div>
        {entries.length === 0 && (
          <div className="record-empty">
            <span aria-hidden="true">◇</span>
            <p>표시할 최근 업무가 없습니다.</p>
          </div>
        )}
      </div>
      <p className="record-help">
        {reduced
          ? "모션 감소 설정에 따라 자동 스크롤이 꺼져 있습니다."
          : "마우스를 올리면 잠시 멈춥니다. 목록 보기에서는 직접 스크롤할 수 있습니다."}
      </p>
    </>
  );
}
