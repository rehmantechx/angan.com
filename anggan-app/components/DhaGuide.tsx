"use client";
// Shared DHA area guide pieces. Map cards show a fast preview
// thumbnail. Tapping a card opens the full readable map in an
// in-page zoom viewer: pinch, drag pan, zoom buttons, reset,
// download original, close. The high-resolution full map loads
// only on tap, so authority pages stay quick.
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { DhaAuthority, DhaMap } from "../lib/dha";

export const DHA_OFFICE_PHONE = "+92 3008523399";
export const DHA_TEL_HREF = "tel:+923008523399";
export const DHA_WA_HREF =
  "https://wa.me/923008523399?text=" +
  encodeURIComponent("Hi Anngan, please tell me today's DHA availability.");

export function DhaCta({ place }: { place: string }) {
  return (
    <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <p className="font-bold text-navy text-lg">Want a plot in {place}?</p>
      <p className="text-gray-600 text-sm mt-1">
        Prices and availability change. Call {DHA_OFFICE_PHONE} for today&apos;s availability.
      </p>
      <div className="flex gap-2 mt-3 flex-wrap">
        <a href={DHA_TEL_HREF} className="btn btn-navy">Call {DHA_OFFICE_PHONE}</a>
        <a href={DHA_WA_HREF} target="_blank" rel="noopener" className="btn btn-green">WhatsApp</a>
      </div>
    </div>
  );
}

function downloadHref(fullSrc: string): string {
  // Cloudinary attachment flag forces a file download instead of
  // opening the image in the browser.
  return fullSrc.replace("/image/upload/", "/image/upload/fl_attachment/");
}

function DhaMapViewer({
  authority,
  map,
  onClose,
}: {
  authority: DhaAuthority;
  map: DhaMap;
  onClose: () => void;
}) {
  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchStart = useRef<{ dist: number; scale: number } | null>(null);
  const dragStart = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);

  const reset = useCallback(() => {
    setScale(1);
    setTx(0);
    setTy(0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "+" || e.key === "=") setScale((s) => Math.min(8, s * 1.4));
      if (e.key === "-") setScale((s) => Math.max(1, s / 1.4));
      if (e.key === "0") reset();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, reset]);

  const clampPan = (x: number, y: number, s: number) => {
    const stage = stageRef.current;
    if (!stage) return { x, y };
    const maxX = (stage.clientWidth * (s - 1)) / 2 + 80;
    const maxY = (stage.clientHeight * (s - 1)) / 2 + 80;
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values());
      pinchStart.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale };
      dragStart.current = null;
    } else {
      dragStart.current = { x: e.clientX, y: e.clientY, tx, ty };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinchStart.current) {
      const [a, b] = Array.from(pointers.current.values());
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const next = Math.max(1, Math.min(8, (pinchStart.current.scale * dist) / pinchStart.current.dist));
      setScale(next);
      const p = clampPan(tx, ty, next);
      setTx(p.x);
      setTy(p.y);
    } else if (dragStart.current && scale > 1) {
      const p = clampPan(
        dragStart.current.tx + (e.clientX - dragStart.current.x),
        dragStart.current.ty + (e.clientY - dragStart.current.y),
        scale
      );
      setTx(p.x);
      setTy(p.y);
    }
  };

  const endPointer = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;
    if (pointers.current.size === 0) dragStart.current = null;
  };

  const onWheel = (e: React.WheelEvent) => {
    const next = Math.max(1, Math.min(8, scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
    setScale(next);
    const p = clampPan(tx, ty, next);
    setTx(p.x);
    setTy(p.y);
  };

  const zoomBtn =
    "min-w-9 h-11 shrink-0 px-2 sm:min-w-11 sm:px-3 rounded-lg border border-gray-300 bg-white text-navy font-bold text-lg leading-none hover:border-navy focus:outline-none focus:ring-2 focus:ring-anngan";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${authority.name} ${map.label} full map`}
      className="fixed inset-0 z-[90] flex flex-col bg-white"
    >
      <div className="flex items-start gap-3 border-b border-gray-200 bg-white px-4 py-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-black leading-tight text-navy sm:text-2xl">
            {authority.name}: {map.label}
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Map: {authority.sourceName}.{" "}
            <a href={authority.sourceUrl} target="_blank" rel="noopener" className="underline">
              Source
            </a>{" "}
            · Full map {map.fullW} x {map.fullH}. Pinch or drag to read plot numbers.
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close map" className={zoomBtn}>
          ✕
        </button>
      </div>

      <div
        ref={stageRef}
        data-testid="dha-map-stage"
        className="relative flex-1 overflow-hidden bg-gray-50"
        style={{ touchAction: "none", cursor: scale > 1 ? "grab" : "zoom-in" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onWheel={onWheel}
        onDoubleClick={() => (scale > 1 ? reset() : setScale(2.5))}
      >
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ transform: `translate(${tx}px, ${ty}px) scale(${scale})` }}
        >
          {/* Preview shows instantly while the full map loads. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={map.src}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="max-h-full max-w-full select-none object-contain"
            style={{ opacity: loaded ? 0 : 1, position: loaded ? "absolute" : "static" }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={map.fullSrc}
            alt={`${authority.name} ${map.label} full map`}
            width={map.fullW}
            height={map.fullH}
            draggable={false}
            onLoad={() => setLoaded(true)}
            className="max-h-full max-w-full select-none object-contain"
            style={{ opacity: loaded ? 1 : 0, position: loaded ? "static" : "absolute" }}
          />
        </div>
        {!loaded ? (
          <p className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-navy shadow">
            Loading full readable map…
          </p>
        ) : null}
      </div>

      <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto border-t sm:gap-2 border-gray-200 bg-white px-3 py-3 sm:px-4">
        <button type="button" aria-label="Zoom out" className={zoomBtn} onClick={() => setScale((s) => Math.max(1, s / 1.4))}>
          −
        </button>
        <span className="min-w-11 text-center text-sm font-bold text-navy sm:min-w-14" aria-live="polite">
          {Math.round(scale * 100)}%
        </span>
        <button type="button" aria-label="Zoom in" className={zoomBtn} onClick={() => setScale((s) => Math.min(8, s * 1.4))}>
          +
        </button>
        <button type="button" className={zoomBtn + " text-sm"} onClick={reset}>
          Reset
        </button>
        <a
          href={downloadHref(map.fullSrc)}
          className="ml-auto inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-lg bg-anngan px-3 text-sm font-bold text-white hover:bg-annganDark focus:outline-none focus:ring-2 focus:ring-anngan sm:px-4"
        >
          Download map
        </a>
        <button type="button" className={zoomBtn + " text-sm"} onClick={onClose}>
          Close
        </button>
      </div>
    </div>,
    document.body
  );
}

export function DhaMapCard({ authority, map }: { authority: DhaAuthority; map: DhaMap }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="card flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open readable map: ${authority.name} ${map.label}`}
        className="block bg-white text-left focus:outline-none focus:ring-2 focus:ring-anngan"
      >
        <Image
          src={map.src}
          alt={`${authority.name} ${map.label} map preview`}
          width={map.w}
          height={map.h}
          className="h-44 w-full bg-white object-contain sm:h-52"
          loading="lazy"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </button>
      <div className="flex flex-1 flex-col p-3">
        <h3 className="font-semibold text-navy">{map.label}</h3>
        <p className="mt-0.5 text-xs text-gray-500">
          Map: {authority.sourceName}.{" "}
          <a href={authority.sourceUrl} target="_blank" rel="noopener" className="underline">
            Source
          </a>
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-3">
          <button type="button" onClick={() => setOpen(true)} className="btn btn-outline-navy text-sm">
            Open readable map
          </button>
          <a href={downloadHref(map.fullSrc)} className="btn btn-outline-navy text-sm">
            Download
          </a>
        </div>
      </div>
      {open ? <DhaMapViewer authority={authority} map={map} onClose={() => setOpen(false)} /> : null}
    </article>
  );
}
