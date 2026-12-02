// Longest step a single update may take. Stops huge jumps on the first frame
// or after the tab was in the background (rAF pauses while hidden).
const MAX_DELTA_MS = 100;

const state = {
  /** Seconds since the previous update, scaled by timeScale */
  deltaTime: 0,
  /** Seconds since the previous update, ignoring timeScale */
  unscaledDeltaTime: 0,
  /** Total scaled seconds the game has run */
  time: 0,
  /** Total unscaled seconds the game has run */
  unscaledTime: 0,
};

/**
 * Global, read-only frame timing. The game loop updates it before each
 * 'update' event, so reading it anywhere always gives the current frame's values.
 *
 * @example
 * import { Time } from '../time/time';
 * position.x += speedPerSecond * Time.deltaTime;
 */
export const Time: Readonly<typeof state> = state;

/** Called by the game loop once per update. Returns the clamped delta in ms. */
export const tickTime = (deltaMs: number, timeScale: number) => {
  const clampedMs = Math.min(Math.max(deltaMs, 0), MAX_DELTA_MS);
  state.unscaledDeltaTime = clampedMs / 1000;
  state.deltaTime = state.unscaledDeltaTime * timeScale;
  state.unscaledTime += state.unscaledDeltaTime;
  state.time += state.deltaTime;
  return clampedMs;
};

export const resetTime = () => {
  state.deltaTime = 0;
  state.unscaledDeltaTime = 0;
  state.time = 0;
  state.unscaledTime = 0;
};
