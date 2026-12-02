import { isKeyHeld } from '../../../input/keyboard';
import { Time } from '../../../time/time';
import type { DeepRequired } from '../../../types';
import type { Position } from '../../types';
import type { ViewInstance } from '../../view';
import type { PhysicsComponent } from '../addPhysics';

export type ControlProps = {
  up?: string;
  down?: string;
  left?: string;
  right?: string;
};

export const addPlayerInput = (
  view: ViewInstance,
  controlProps: DeepRequired<ControlProps> = {
    up: 'w',
    down: 's',
    left: 'a',
    right: 'd',
  }
) => {
  view.events.addEvent('update', e => {
    const movement: Position = {
      x: 0,
      y: 0,
    };

    const speed = view.model.speed;

    if (isKeyHeld(controlProps.left!)) {
      movement.x = -speed;
    }
    if (isKeyHeld(controlProps.right!)) {
      movement.x = speed;
    }
    if (isKeyHeld(controlProps.up ?? '')) {
      movement.y = -speed;
    }
    if (isKeyHeld(controlProps.down ?? '')) {
      movement.y = speed;
    }

    move(movement);
  });

  const move = (vector: Position) => {
    const physics = view.getComponent<PhysicsComponent>('physics');
    physics?.applyForce({
      x: vector.x * Time.deltaTime,
      y: vector.y * Time.deltaTime,
    });
  };

  return {
    move,
  };
};
