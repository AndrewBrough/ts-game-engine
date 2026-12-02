import { Time } from '../../../time/time';
import type { ViewInstance } from '../../view';
import type { PhysicsComponent } from '../addPhysics';

export const addForwardMovement = (view: ViewInstance) => {
  const physics = view.getComponent<PhysicsComponent>('physics');
  if (!physics) {
    throw new Error('Physics component not found');
  }

  // kick off in a random direction
  const randomForce = {
    x: Math.random() * view.model.speed,
    y: Math.random() * view.model.speed,
  };
  physics?.applyForce(randomForce);

  view.events.addEvent('update', e => {
    const currentForce = physics.getCurrentForce();
    const direction = {
      x: currentForce.x / Math.sqrt(currentForce.x * currentForce.x),
      y: currentForce.y / Math.sqrt(currentForce.y * currentForce.y),
    };

    const forceToAdd = {
      x: direction.x * view.model.speed * Time.deltaTime,
      y: direction.y * view.model.speed * Time.deltaTime,
    };

    physics.applyForce({
      x: currentForce.x + forceToAdd.x,
      y: currentForce.y + forceToAdd.y,
    });
  });

  return {};
};
