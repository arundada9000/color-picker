"use client";

/** Sheets, alerts, menus and toasts, built like the ones on an iPhone. All of
 *  them are real dialogs, so focus, Escape and screen readers behave. */

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { feel } from "@/lib/feel";
import { useUi, type Alert, type Menu } from "@/lib/store";
import { Icon } from "./Icon";
import { Blob } from "./Pan";

export function useModal(onClosed: () => void, wait = 230) {
  const ref = useRef<HTMLDialogElement>(null);
  const done = useRef(onClosed);
  const leaving = useRef(false);
  useEffect(() => {
    done.current = onClosed;
  });
  // Before paint, so that whatever is inside can measure itself.
  useLayoutEffect(() => {
    const d = ref.current!;
    const from = document.activeElement as HTMLElement | null;
    if (!d.open) d.showModal();
    leaving.current = false;
    return () => {
      d.close();
      if (from?.isConnected) from.focus({ preventScroll: true });
    };
  }, []);
  const close = useCallback((then?: () => void) => {
    if (leaving.current) return;
    leaving.current = true;
    ref.current?.classList.add("going");
    window.setTimeout(() => {
      done.current();
      then?.();
    }, wait);
  }, [wait]);
  const props = {
    ref,
    onCancel: (e: React.SyntheticEvent) => {
      e.preventDefault();
      e.stopPropagation();
      close();
    },
    onPointerDown: (e: PointerEvent) => e.target === e.currentTarget && close(),
  };
  return { props, close, ref };
}

export function Sheet({ title, wide, onClose, children }: { title: string; wide?: boolean; onClose: () => void; children: ReactNode | ((close: (then?: () => void) => void) => ReactNode) }) {
  const { props, close } = useModal(onClose);
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; t: number } | null>(null);
  useEffect(() => {
    feel.lid(true);
    return () => feel.lid(false);
  }, []);
  const move = (e: PointerEvent) => {
    if (drag.current) panel.current!.style.transform = `translateY(${Math.max(0, e.clientY - drag.current.y)}px)`;
  };
  const drop = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const by = e.clientY - d.y;
    const el = panel.current!;
    if (by > 120 || (by > 24 && by / (e.timeStamp - d.t) > 0.5)) {
      el.animate([{ transform: `translateY(${by}px)` }, { transform: "translateY(105%)" }], { duration: 200, easing: "ease-in", fill: "forwards" });
      close();
    } else {
      el.style.transform = "";
      el.animate([{ transform: `translateY(${Math.max(0, by)}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.9,.3,1.1)" });
    }
  };
  return (
    <dialog {...props} aria-label={title}>
      <div ref={panel} className={`sheet ${wide ? "wide" : ""}`} tabIndex={-1} autoFocus>
        <div
          className="sheet-top"
          onPointerDown={(e) => {
            if (innerWidth >= 720 || (e.target as Element).closest("button")) return;
            panel.current!.style.animation = "none";
            drag.current = { y: e.clientY, t: e.timeStamp };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={move}
          onPointerUp={drop}
          onPointerCancel={drop}
        >
          <h2>{title}</h2>
          <button type="button" className="x" aria-label="Close" onClick={() => close()}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="sheet-body scroll">{typeof children === "function" ? children(close) : children}</div>
      </div>
    </dialog>
  );
}

function AlertBox({ alert }: { alert: Alert }) {
  const ask = useUi((s) => s.ask);
  const { props, close } = useModal(() => useUi.getState().alert === alert && ask(null), 150);
  const [value, setValue] = useState(alert.field?.value ?? "");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.select(), []);
  const main = alert.actions.find((a) => a.kind === "go");
  const act = (a: Alert["actions"][number]) => {
    if (alert.field && a.kind === "go" && !value.trim()) return input.current?.focus();
    feel.tap();
    close(() => a.run?.(value.trim()));
  };
  return (
    <dialog {...props} onPointerDown={undefined} role="alertdialog" aria-labelledby="al-t" aria-describedby={alert.body ? "al-b" : undefined}>
      <form className="alert" onSubmit={(e) => { e.preventDefault(); if (main) act(main); }}>
        <h2 id="al-t">{alert.title}</h2>
        {alert.body && <p id="al-b">{alert.body}</p>}
        {alert.field && <input ref={input} className="field" aria-label={alert.field.label} value={value} maxLength={alert.field.max ?? 40} onChange={(e) => setValue(e.target.value)} autoComplete="off" />}
        <div className={`alert-acts ${alert.actions.length > 2 ? "tall" : ""}`}>
          {alert.actions.map((a) => (
            <button key={a.label} type={a === main ? "submit" : "button"} className={a.kind} onClick={a === main ? undefined : () => act(a)}>
              {a.label}
            </button>
          ))}
        </div>
      </form>
    </dialog>
  );
}

function MenuBox({ menu }: { menu: Menu }) {
  const show = useUi((s) => s.show);
  const { props, close } = useModal(() => useUi.getState().menu === menu && show(null), 130);
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current!;
    const { offsetWidth: w, offsetHeight: h } = el;
    const x = menu.x + w + 10 > innerWidth ? Math.max(10, menu.x - w) : menu.x;
    const y = menu.y + h + 10 > innerHeight ? Math.max(10, innerHeight - h - 12) : menu.y;
    el.style.left = `${Math.min(x, innerWidth - w - 10)}px`;
    el.style.top = `${y}px`;
    el.style.transformOrigin = `${menu.x - x}px ${menu.y - y}px`;
  }, [menu]);
  const onKey = (e: React.KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const all = [...box.current!.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
    all[(all.indexOf(document.activeElement as HTMLButtonElement) + by + all.length) % all.length]?.focus();
  };
  return (
    <dialog {...props} className="menu-d" aria-label={menu.title ?? "Menu"} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); close(); }}>
      <div ref={box} className="menu" role="menu" onKeyDown={onKey}>
        {menu.title && (
          <div className="menu-head">
            {menu.hex && <Blob hex={menu.hex} size="2.4rem" />}
            <span>{menu.title}</span>
          </div>
        )}
        {menu.items.map((it, i) =>
          it === "line" ? (
            <hr key={i} />
          ) : (
            <button key={it.label} type="button" role="menuitem" disabled={it.off} className={it.danger ? "danger" : undefined} onClick={() => { feel.tap(); close(it.run); }}>
              {it.label}
              {it.hint && <small>{it.hint}</small>}
            </button>
          )
        )}
      </div>
    </dialog>
  );
}

function Toasts() {
  const toasts = useUi((s) => s.toasts);
  const dismiss = useUi((s) => s.dismiss);
  // Anything outside an open dialog cannot be pressed, so move in with it.
  const home = typeof document === "undefined" ? null : ([...document.querySelectorAll("dialog[open]:not(.going)")].at(-1) ?? document.body);
  if (!home || !toasts.length) return null;
  return createPortal(
    <div className="toasts">
      {toasts.map((t) => (
        <div key={t.id} className="toast" onPointerUp={(e) => e.pointerType === "touch" && !(e.target as Element).closest("button") && dismiss(t.id)}>
          <span className="mark">{t.hex ? <Blob hex={t.hex} size="1.9rem" /> : <Icon name={t.kind === "ok" ? "tick" : t.kind === "warn" ? "warn" : "help"} />}</span>
          <span>{t.text}</span>
          {t.action && (
            <button type="button" onClick={() => { t.action!.run(); dismiss(t.id); feel.tap(); }}>
              {t.action.label}
            </button>
          )}
        </div>
      ))}
    </div>,
    home
  );
}

export function Layers() {
  const alert = useUi((s) => s.alert);
  const menu = useUi((s) => s.menu);
  const toasts = useUi((s) => s.toasts);
  return (
    <>
      {menu && <MenuBox key={`${menu.x},${menu.y},${menu.title}`} menu={menu} />}
      {alert && <AlertBox key={alert.title} alert={alert} />}
      <Toasts />
      <div className="sr" role="status" aria-live="polite">{toasts.at(-1)?.text}</div>
    </>
  );
}
