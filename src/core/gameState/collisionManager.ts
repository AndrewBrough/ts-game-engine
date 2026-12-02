import { createEvents } from '../events/events';
import {
  getCollideEventId,
  getCollision,
  getMinOverlap,
  getOverlap
} from '../view/collision';
import type { Position } from '../view/types';
import type { ViewInstance } from '../view/view';
import { COLLISION_MATRIX } from './collisionLayers';
import { getAllCollidableViews, getCollisionLayerViews } from './gameState';

export type Collision = {
  id: string;
  view1: ViewInstance;
  view2: ViewInstance;
  contactPoint: Position;
  normal: Position; // Normalized collision direction
};

export type CollisionEvent = CustomEvent<{ collision: Collision }>;

export type CollisionManager = ReturnType<typeof collisionManager>;

export const collisionManager = () => {
  const events = createEvents();
  const collisions: Collision[] = [];

  events.addEvent('collisions', () => {
    // Get all views across all layers
    const allViews = getAllCollidableViews();
    for (const view of allViews) {
      checkCollisions(view);
    }
  });

  const checkCollisions = (view: ViewInstance) => {
    if (view.geometry) {
      // Only check for collisions for views on layers that are in the collision matrix
      const viewsOnMatrixLayers = getCollisionLayerViews(view.layer);
      for (const v of viewsOnMatrixLayers) {
        if (v.geometry && v.id !== view.id) {
          const boundsOverlap = getOverlap(view.geometry, v.geometry);
          const { normal } = getMinOverlap(view, v);
          const collision = getCollision(
            view,
            v,
            normal,
            boundsOverlap
          );
          const hasCol = hasCollision(collision.id);
          if (boundsOverlap) {
            if (!hasCol) {
              // console.log('registering collision', collision);
              registerCollision(collision);
            }
          } else if (hasCol) {
            // console.log('unregistering collision', collision);
            unregisterCollision(collision);
          }
        }
      }
    }
  };

  const hasCollision = (id: string) => {
    const c = collisions.find(c => c.id === id);
    return c !== undefined;
  };

  const registerCollision = (collision: Collision) => {
    if (collisions.includes(collision)) {
      // already registered
      return;
    }
    collisions.push(collision);

    // dispatch collision event for first view
    if (
      COLLISION_MATRIX[collision.view1.layer].includes(collision.view2.layer)
    ) {
      const event = getCollideEventId(collision.view1); // must match handleCollision.collideEvent
      dispatchCollisionEvent(event, collision);
    }
  };

  const dispatchCollisionEvent = (event: string, collision: Collision) => {
    if (
      COLLISION_MATRIX[collision.view1.layer].includes(collision.view2.layer)
    ) {
      window.dispatchEvent(
        new CustomEvent(event, {
          detail: { collision },
        })
      );
    }
  };

  const unregisterCollision = (collision: Collision) => {
    collisions.splice(collisions.indexOf(collision), 1);
  };

  return {
    events,
  };
};
