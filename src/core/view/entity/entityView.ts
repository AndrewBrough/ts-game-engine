import type { DeepPartial } from '../../types';
import { Screen } from '../../units';
import { deepMerge } from '../../utils/deepMerge';
import { addAnimations, addCollisions } from '../components';
import { addPhysics } from '../components/addPhysics';
import type { View } from '../types';
import { createView, type ViewInstance } from '../view';

export type EntityViewInstance = ViewInstance & {
  physics: ReturnType<typeof addPhysics>;
  collisions: ReturnType<typeof addCollisions>;
};

export const defaultEntityProps: DeepPartial<View> = {
  model: {
    speed: 50,
    maxSpeed: 50,
    maxHealth: 100,
    health: 100,
    collisionDamage: 10,
  },
  geometry: {
    shape: 'rect',
    width: Math.min(Screen.percent(7.5).w, 50),
    height: Math.min(Screen.percent(7.5).w, 50),
  },
  physics: {
    dampening: 0.7,
  },
};

export const createEntityView = (props: DeepPartial<View>) => {
  const mergedProps = deepMerge(defaultEntityProps, props);
  const view = createView({
    ...mergedProps,
    id: props.id ?? `entity-${crypto.randomUUID()}`,
  });

  view.addComponent('animations', addAnimations(view));
  view.addComponent('physics', addPhysics(view));
  view.addComponent('collisions', addCollisions(view));
  // view.addComponent('wallBounce', addWallBounce(view));
  // view.addComponent('collisionBounce', addCollisionBounce(view));
  // view.addComponent('collisionDamage', addCollisionDamage(view));

  return view;
};
