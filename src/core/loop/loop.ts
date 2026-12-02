import { getCanvas, getContext } from '../canvas/canvas';
import { getState, updateFPS } from '../gameState/gameState';
import { pollGamepads } from '../input/gamepad';
import { tickTime } from '../time/time';

// Same cap as Time uses, so a backgrounded tab doesn't produce one huge render step
const MAX_FRAME_DELTA = 100;

export const createLoop = () => {
  // Updates run every animation frame; collisions/render/animate are throttled
  // to targetFPS. Each tracks its own last-run time so their deltas don't overlap.
  let lastUpdateTime = performance.now();
  let lastFrameTime = lastUpdateTime;
  let frameCount = 0;
  let fpsStartTime = lastUpdateTime;
  const targetFPS = -1; // -1 means no throttling, run as fast as possible
  const targetFrameTime = 1000 / targetFPS;
  let shutdown = false;

  const stop = () => {
    shutdown = true;
  };

  const loop = () => {
    const { isLogicPaused, timeScale } = getState();
    const currentTime = performance.now();

    // Time since the previous update (not the previous render)
    const updateDelta = tickTime(
      currentTime - lastUpdateTime,
      isLogicPaused ? 0 : timeScale
    );
    lastUpdateTime = currentTime;

    // Gamepads have no button events, so poll them each frame
    pollGamepads();

    const frameDelta = Math.min(currentTime - lastFrameTime, MAX_FRAME_DELTA);
    const isRenderFrame = frameDelta >= targetFrameTime;

    /**
     * Dispatch logic updates as fast as possible, regardless of frame rate or slow time.
     * This is to allow the user to pause the logic and continue the animations.
     * Pausing updates when timeScale is 0 is because logic updates will affect positions of views.
     */
    if (!isLogicPaused && timeScale > 0) {
      window.dispatchEvent(
        new CustomEvent('update', { detail: { deltaTime: updateDelta } })
      );
      if (isRenderFrame) {
        window.dispatchEvent(
          new CustomEvent('collisions', { detail: { deltaTime: frameDelta } })
        );
      }
    }

    // Only execute animations if enough time has passed
    if (isRenderFrame) {
      lastFrameTime = currentTime;
      frameCount++;

      // Calculate FPS every second
      const elapsedTime = currentTime - fpsStartTime;
      if (elapsedTime >= 1000) {
        const fps = Math.round((frameCount * 1000) / elapsedTime);
        updateFPS(fps);
        frameCount = 0;
        fpsStartTime = currentTime;
      }

      if (timeScale > 0) {
        getContext().clearRect(0, 0, getCanvas().width, getCanvas().height);
        window.dispatchEvent(
          new CustomEvent('render', { detail: { deltaTime: frameDelta } })
        );
        window.dispatchEvent(
          new CustomEvent('animate', { detail: { deltaTime: frameDelta } })
        );
      }
    }

    // Continue the loop
    if (!shutdown) {
      window.requestAnimationFrame(loop);
    }
  };

  loop();

  return {
    loop,
    stop,
  };
};
