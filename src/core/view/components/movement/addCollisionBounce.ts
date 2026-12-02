import { getCollisionEventId } from '../../collision';
import type { ViewInstance } from '../../view';
import type { PhysicsComponent } from '../addPhysics';

export type CollisionBounceProps = {
  /**
   * How much of the speed into the surface is kept after the bounce.
   * 1 = perfectly elastic (same speed out as in), 0 = no bounce, >1 = gains speed.
   */
  restitution?: number;
  viewIds?: string[]; // if specified, only bounce if the collision view is in the list
  ignoreViewIds?: string[]; // if specified, never bounce off these views
};

/**
 * Bounces a view off whatever it collides with by reflecting its velocity
 * around the collision normal: v' = v - (1 + restitution)(v·n)n
 *
 * Only the part of the velocity heading into the surface is flipped, so the
 * angle is kept, and the result does not depend on frame rate.
 */
export const addCollisionBounce = (
  view: ViewInstance,
  { restitution = 1, viewIds = [], ignoreViewIds = [] }: CollisionBounceProps = {}
) => {
  const event = getCollisionEventId(view);

  view.events.addEvent(event, e => {
    const collision = e.detail.collision;
    const otherId = collision.view2.id;
    if (viewIds.length > 0 && !viewIds.includes(otherId)) return;
    if (ignoreViewIds.includes(otherId)) return;

    const physics = view.getComponent<PhysicsComponent>('physics');
    if (!physics) return;

    const velocity = physics.getCurrentForce();
    // The surface lies in the +normal direction, so a positive dot product
    // means the view is moving into it
    const normal = collision.normal;
    const intoSurface = velocity.x * normal.x + velocity.y * normal.y;

    // Already moving away (e.g. another bounce handled this collision): do
    // nothing, so we never double-bounce or get stuck flipping inside a surface
    if (intoSurface <= 0) return;

    physics.setForce({
      x: velocity.x - (1 + restitution) * intoSurface * normal.x,
      y: velocity.y - (1 + restitution) * intoSurface * normal.y,
    });
  });

  return {};
};
