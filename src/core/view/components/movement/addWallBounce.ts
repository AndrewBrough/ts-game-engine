import { Screen } from '../../../units';
import type { ViewInstance } from '../../view';
import type { PhysicsComponent } from '../addPhysics';

export type WallBounceProps = {
  /**
   * How much of the speed into the wall is kept after the bounce.
   * 1 = perfectly elastic (same speed out as in), 0 = no bounce, >1 = gains speed.
   */
  restitution?: number;
};

/**
 * Bounces a view off the screen edges by reflecting its velocity: the
 * component heading into the edge is flipped (and scaled by restitution),
 * the other component is kept. Frame-rate independent.
 */
export const addWallBounce = (
  view: ViewInstance,
  { restitution = 1 }: WallBounceProps = {}
) => {
  view.events.addEvent('update', () => {
    const physics = view.getComponent<PhysicsComponent>('physics');
    if (!physics) return;

    // Read each update so bounds follow window resizes
    const xMax = Screen.w - view.geometry.width;
    const yMax = Screen.h - view.geometry.height;
    const { x, y } = view.geometry;

    const velocity = physics.getCurrentForce();
    let bounced = false;

    // Only flip when moving into the edge, so a view already heading back
    // inside isn't flipped again on the next update and stuck to the wall
    if ((x <= 0 && velocity.x < 0) || (x >= xMax && velocity.x > 0)) {
      velocity.x = -velocity.x * restitution;
      bounced = true;
    }
    if ((y <= 0 && velocity.y < 0) || (y >= yMax && velocity.y > 0)) {
      velocity.y = -velocity.y * restitution;
      bounced = true;
    }

    // No position correction needed: view.updatePosition already clamps to the screen
    if (bounced) physics.setForce(velocity);
  });

  return {};
};
