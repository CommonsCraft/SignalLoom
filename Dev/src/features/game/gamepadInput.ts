// @module: signalloom.features.game.gamepadInput
// @purpose: Event-gated Web Gamepad API adapter mapping D-pad/stick and face buttons to board controls.
// @depends-on: none
// @exports: GamepadHandlers, attachGamepadControls

export interface GamepadHandlers {
  onMove: (dr: number, dc: number) => void;
  onRotate: () => void;
  onUndo: () => void;
  onReset: () => void;
  onContrast: () => void;
  isModalOpen: () => boolean;
}

export function attachGamepadControls(handlers: GamepadHandlers): () => void {
  if (typeof window === "undefined" || typeof navigator === "undefined" || !navigator.getGamepads) {
    return () => undefined;
  }

  let rafId = 0;
  let lastDirMs = 0;
  let prevButtons: boolean[] = [];

  const poll = (nowMs: number): void => {
    const pads = navigator.getGamepads();
    const pad = Array.from(pads).find((p) => p && p.connected);
    if (!pad) {
      rafId = 0;
      return;
    }

    if (!handlers.isModalOpen()) {
      const axX = pad.axes[0] ?? 0;
      const axY = pad.axes[1] ?? 0;
      const up = pad.buttons[12]?.pressed || axY < -0.6;
      const down = pad.buttons[13]?.pressed || axY > 0.6;
      const left = pad.buttons[14]?.pressed || axX < -0.6;
      const right = pad.buttons[15]?.pressed || axX > 0.6;

      if ((up || down || left || right) && nowMs - lastDirMs > 180) {
        lastDirMs = nowMs;
        if (up) handlers.onMove(-1, 0);
        else if (down) handlers.onMove(1, 0);
        else if (left) handlers.onMove(0, -1);
        else if (right) handlers.onMove(0, 1);
      }

      const pressedNow = [0, 1, 2, 3].map((i) => Boolean(pad.buttons[i]?.pressed));
      if (pressedNow[0] && !prevButtons[0]) handlers.onRotate();
      if (pressedNow[1] && !prevButtons[1]) handlers.onUndo();
      if (pressedNow[2] && !prevButtons[2]) handlers.onReset();
      if (pressedNow[3] && !prevButtons[3]) handlers.onContrast();
      prevButtons = pressedNow;
    }

    rafId = window.requestAnimationFrame(poll);
  };

  const onConnect = (): void => {
    if (!rafId) rafId = window.requestAnimationFrame(poll);
  };
  const onDisconnect = (): void => {
    const anyConnected = Array.from(navigator.getGamepads()).some((p) => p && p.connected);
    if (!anyConnected && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  window.addEventListener("gamepadconnected", onConnect);
  window.addEventListener("gamepaddisconnected", onDisconnect);

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener("gamepadconnected", onConnect);
    window.removeEventListener("gamepaddisconnected", onDisconnect);
  };
}
