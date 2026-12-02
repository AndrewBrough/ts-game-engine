// Button indices for the W3C "standard" gamepad mapping (Xbox naming)
export const GamepadButtons = {
  A: 0,
  B: 1,
  X: 2,
  Y: 3,
  LB: 4,
  RB: 5,
  LT: 6,
  RT: 7,
  Select: 8,
  Start: 9,
  LeftStick: 10,
  RightStick: 11,
  Up: 12,
  Down: 13,
  Left: 14,
  Right: 15,
  Home: 16,
} as const;
export type GamepadButtonName = keyof typeof GamepadButtons;

export const GamepadAxes = {
  LeftX: 0,
  LeftY: 1,
  RightX: 2,
  RightY: 3,
} as const;
export type GamepadAxisName = keyof typeof GamepadAxes;

const DEADZONE = 0.2;

// Pressed state from the previous poll, per gamepad index
const previousButtons = new Map<number, boolean[]>();

const buttonNameFromIndex = (index: number) =>
  (Object.keys(GamepadButtons) as GamepadButtonName[]).find(
    name => GamepadButtons[name] === index
  );

const getPads = () =>
  (navigator.getGamepads?.() ?? []).filter((p): p is Gamepad => !!p);

/**
 * The Gamepad API has no button events, so this must be called once per frame
 * (the game loop does this). It diffs button state and dispatches
 * 'gamepadbuttondown' / 'gamepadbuttonup' CustomEvents on window.
 */
export const pollGamepads = () => {
  for (const pad of getPads()) {
    const previous = previousButtons.get(pad.index) ?? [];
    const current = pad.buttons.map(b => b.pressed);

    current.forEach((pressed, buttonIndex) => {
      if (pressed === !!previous[buttonIndex]) return;
      window.dispatchEvent(
        new CustomEvent(pressed ? 'gamepadbuttondown' : 'gamepadbuttonup', {
          detail: {
            gamepadIndex: pad.index,
            buttonIndex,
            button: buttonNameFromIndex(buttonIndex),
          },
        })
      );
    });

    previousButtons.set(pad.index, current);
  }
};

// Check if a button is held on a specific gamepad, or on any gamepad if no index is given
export const isButtonHeld = (
  button: GamepadButtonName,
  gamepadIndex?: number
): boolean => {
  const buttonIndex = GamepadButtons[button];
  return getPads().some(
    pad =>
      (gamepadIndex === undefined || pad.index === gamepadIndex) &&
      !!pad.buttons[buttonIndex]?.pressed
  );
};

// Get an axis value in [-1, 1] with a deadzone applied (first connected gamepad by default)
export const getAxis = (axis: GamepadAxisName, gamepadIndex?: number) => {
  const pad =
    gamepadIndex === undefined
      ? getPads()[0]
      : getPads().find(p => p.index === gamepadIndex);
  const value = pad?.axes[GamepadAxes[axis]] ?? 0;
  return Math.abs(value) < DEADZONE ? 0 : value;
};

const handleDisconnected = (e: GamepadEvent) => {
  previousButtons.delete(e.gamepad.index);
};

export const bindGamepad = () => {
  window.addEventListener('gamepaddisconnected', handleDisconnected);
};

export const unbindGamepad = () => {
  window.removeEventListener('gamepaddisconnected', handleDisconnected);
  previousButtons.clear();
};
