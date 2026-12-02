import { Screen } from '../../core/units';
import { getCollideEventId } from '../../core/view/collision';
import { addCollisionDamage } from '../../core/view/components/events/addCollisionDamage';
import { addCollisionBounce } from '../../core/view/components/movement';
import { createEnemyView } from '../../core/view/entity/enemyView';
import boltSvg from '../assets/bolt.svg';

const PADDLE_IDS = ['player-1', 'player-2'];

// Ball speed follows its health: back walls damage it (slower), paddles heal it (faster)
const MIN_SPEED_HEALTH = 5;
const MAX_SPEED_HEALTH = 10;
const SPEED_PER_HEALTH = 2;
const START_HEALTH = 5;

const speedFromHealth = (health: number) =>
  Math.max(Math.min(health, MAX_SPEED_HEALTH), MIN_SPEED_HEALTH) *
  SPEED_PER_HEALTH;

export const ballView = () => {
  const view = createEnemyView({
    model: {
      health: START_HEALTH,
      speed: speedFromHealth(START_HEALTH),
      collisionDamage: 0, // ball does not damage anything
    },
    imageUrl: boltSvg,
    geometry: {
      shape: 'image',
      x: Screen.center.x - Screen.percent(5).w / 2,
      y: Screen.center.y - Screen.percent(5).w / 2,
      width: Screen.percent(5).w,
      height: Screen.percent(5).w,
      style: {
        fill: {
          color: 'cornflowerblue',
          opacity: 1,
        },
        stroke: {
          color: 'white',
          opacity: 1,
        },
      },
    },
  });
  // Walls: perfectly elastic bounce
  view.addComponent(
    'collisionBounce',
    addCollisionBounce(view, { ignoreViewIds: PADDLE_IDS })
  );
  // Paddles: a little extra kick on each hit. Dampening returns the ball to
  // its cruising speed afterwards; the lasting speed-up comes from healing.
  view.addComponent(
    'paddleBounce',
    addCollisionBounce(view, { viewIds: PADDLE_IDS, restitution: 1.2 })
  );
  view.addComponent('collisionDamage', addCollisionDamage(view));

  // Registered after collisionDamage so it reads the health after this hit
  view.events.addEvent(getCollideEventId(view), () => {
    view.model.speed = speedFromHealth(view.model.health);
  });

  return view;
};
