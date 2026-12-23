"use client";

import { useEffect, useRef, useState } from "react";
import { motionMs, useReducedMotion } from "../lib/motion.js";
import AnimatedStatNumber from "./AnimatedStatNumber.js";
import RecentOperations from "./RecentOperations.js";

const SYSTEM_START_DATE = "2026-07-21";
const imageSizes = {
  "dashboard.jpg": [1868, 665],
  "butler-tasks.jpg": [957, 836],
  "cleaner-report.jpg": [497, 455],
  "settlement.jpg": [973, 545],
};

export function ShowcaseModalImage({ src, title }) {
  const dialogRef = useRef(null);
  const openerRef = useRef(null);
  const lockRef = useRef(null);
  const timerRef = useRef(null);
  const frameRef = useRef(null);
  const phaseRef = useRef("closed");
  const [phase, setPhase] = useState("closed");
  const [zoomed, setZoomed] = useState(false);
  const [width, height] = imageSizes[src.split("/").pop()] ?? [1200, 800];

  function changePhase(next) {
    phaseRef.current = next;
    setPhase(next);
  }
  function restorePage() {
    if (lockRef.current !== null) {
      document.body.style.overflow = lockRef.current;
      lockRef.current = null;
    }
    openerRef.current?.focus({ preventScroll: true });
    changePhase("closed");
  }
  function openDialog(event) {
    if (dialogRef.current.open) return;
    clearTimeout(timerRef.current);
    openerRef.current = event.currentTarget;
    lockRef.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setZoomed(false);
    changePhase("opening");
    dialogRef.current.showModal();
    // The closed frame must paint before targeting the open state.
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = requestAnimationFrame(() => changePhase("open"));
    });
  }
  function closeDialog() {
    if (["closed", "closing"].includes(phaseRef.current)) return;
    cancelAnimationFrame(frameRef.current);
    changePhase("closing");
    timerRef.current = setTimeout(
      () => dialogRef.current?.close(),
      motionMs("--motion-overlay-exit"),
    );
  }
  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
      cancelAnimationFrame(frameRef.current);
      if (lockRef.current !== null)
        document.body.style.overflow = lockRef.current;
    },
    [],
  );

  return (
    <>
      <button
        className="showcase-media"
        type="button"
        onClick={openDialog}
        aria-label={`${title} 전체 화면 보기`}
        aria-haspopup="dialog"
      >
        <img
          className="showcase-image"
          src={src}
          alt={`${title} 화면 예시`}
          width={width}
          height={height}
          loading="lazy"
        />
        <span className="showcase-expand" aria-hidden="true">
          크게 보기 <span>↗</span>
        </span>
      </button>
      <dialog
        className="showcase-dialog"
        ref={dialogRef}
        data-phase={phase}
        aria-label={`${title} 전체 화면`}
        onClose={restorePage}
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
      >
        <div className="showcase-dialog-content">
          <div className="showcase-dialog-bar">
            <span>{title}</span>
            <div className="showcase-dialog-actions">
              <button
                className="showcase-dialog-zoom t-press"
                type="button"
                aria-pressed={zoomed}
                onClick={() => setZoomed((current) => !current)}
              >
                {zoomed ? "화면에 맞추기" : "원본 크기로 확대"}
              </button>
              <button
                autoFocus
                className="showcase-dialog-close t-press"
                type="button"
                onClick={closeDialog}
                aria-label="확대 이미지 닫기"
              >
                닫기 <span aria-hidden="true">×</span>
              </button>
            </div>
          </div>
          <div
            className="showcase-dialog-viewport"
            data-zoomed={zoomed}
            tabIndex={0}
            role="region"
            aria-label={`${title}. 원본 크기로 확대하면 스크롤하여 세부 내용을 확인할 수 있습니다.`}
          >
            <img
              className="showcase-dialog-image"
              src={src}
              alt={`${title} 전체 화면 예시`}
              width={width}
              height={height}
            />
          </div>
        </div>
      </dialog>
    </>
  );
}

export function CleaningCounter() {
  const [state, setState] = useState({ status: "loading", data: null });
  const reduced = useReducedMotion();

  useEffect(() => {
    let active = true;
    let inFlight = false;
    let intervalId;
    const controller = new AbortController();
    async function loadRecords() {
      if (inFlight) return;
      inFlight = true;
      try {
        const res = await fetch("/api/data", {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload = await res.json();
        if (!res.ok || !payload.ok)
          throw new Error(payload.message || "집계 실패");
        if (active) setState({ status: "ready", data: payload });
      } catch {
        if (active)
          setState((current) =>
            current.data ? current : { status: "error", data: null },
          );
      } finally {
        inFlight = false;
      }
    }
    function startPolling() {
      clearInterval(intervalId);
      if (document.visibilityState !== "visible") return;
      loadRecords();
      intervalId = setInterval(loadRecords, 60_000);
    }
    startPolling();
    document.addEventListener("visibilitychange", startPolling);
    return () => {
      active = false;
      controller.abort();
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", startPolling);
    };
  }, []);

  const isReady = state.status === "ready" && state.data;
  const recordCount = state.data?.recordCount;
  const total = Number(recordCount?.total ?? state.data?.totalCount ?? 0);
  const recentOperations = Array.isArray(state.data?.recentOperations)
    ? state.data.recentOperations
    : (state.data?.items ?? []);
  return (
    <div className="records-stats" data-system-start-date={SYSTEM_START_DATE}>
      <div className="record-summary">
        <p className="section-label">CARE, IN NUMBERS</p>
        <h2>
          매일의 정성이
          <br />
          쌓여 만든 기록.
        </h2>
        <p className="record-caption">
          누적 업무 기록{" "}
          <span className="live-label">
            <i /> 실시간 반영
          </span>
        </p>
        <div className="record-total" aria-hidden="true">
          {isReady ? (
            <AnimatedStatNumber value={total} reduced={reduced} />
          ) : (
            <strong className="record-loading">
              {state.status === "error" ? "—" : "집계 중"}
            </strong>
          )}
          <span className="stat-unit">건</span>
        </div>
        <div className="record-meta">
          <span>
            {recordCount
              ? `시스템 도입 이전 기록 ${Number(recordCount.preSystem).toLocaleString("ko-KR")}건 포함`
              : "시스템 도입 이전 기록 포함"}
          </span>
          {state.data?.asOfDate && (
            <time dateTime={state.data.asOfDate}>
              {state.data.asOfDate} 기준
            </time>
          )}
        </div>
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {isReady
            ? `누적 업무 기록 ${total.toLocaleString("ko-KR")}건`
            : state.status === "error"
              ? "운영 기록을 불러오지 못했습니다."
              : "누적 업무 기록 집계 중"}
        </p>
      </div>
      <div className="record-activity">
        {isReady ? (
          <RecentOperations operations={recentOperations} reduced={reduced} />
        ) : (
          <>
            <div className="record-activity-header">
              <h3>최근 반영된 객실 기록</h3>
              <span aria-hidden="true">↗</span>
            </div>
            <div className="record-empty">
              <span aria-hidden="true">◇</span>
              <p>
                {state.status === "error"
                  ? "최근 운영 기록을 불러오지 못했습니다."
                  : isReady
                    ? "표시할 최근 업무가 없습니다."
                    : "객실의 운영 기록을 확인하고 있습니다."}
              </p>
              <small>
                {state.status === "error"
                  ? "잠시 후 자동으로 다시 확인합니다."
                  : "일정부터 완료까지, 한 객실의 기록으로."}
              </small>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
