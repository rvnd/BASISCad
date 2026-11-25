import { BoxGeometry } from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import type { GravityInput, GravityRequest, GravityResponse } from '../app/gravity';
import * as gravityWorld from './gravityWorld';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('starts with the latest gravity setting chosen while the engine loads', async () => {
  await gravityWorld.initializeGravity();
  let finishInitializing!: () => void;
  const initializing = new Promise<void>((resolve) => {
    finishInitializing = resolve;
  });
  vi.spyOn(gravityWorld, 'initializeGravity').mockReturnValue(initializing);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });

  const responses: GravityResponse[] = [];
  const worker: {
    postMessage: (response: GravityResponse) => void;
    onmessage?: (event: { data: GravityRequest }) => Promise<void>;
  } = { postMessage: (response) => responses.push(response) };
  vi.stubGlobal('self', worker);
  await import('./gravity.worker');

  const geometry = new BoxGeometry(20, 20, 20).toNonIndexed();
  const positionsMm = new Float32Array(geometry.getAttribute('position').array);
  geometry.dispose();
  const input: GravityInput = {
    acceleration: 9.81,
    connections: [],
    shapes: [{ id: 'cube', name: 'Cube', steel: false, positionsMm }],
    pieces: [
      {
        id: 'cube',
        shapeId: 'cube',
        originMm: { x: 0, y: 300, z: 0 },
        rotation: { x: 0, y: 0, z: 0, w: 1 },
      },
    ],
  };
  const send = (data: GravityRequest) => worker.onmessage!({ data });
  const start = send({ type: 'start', input });
  await send({ type: 'gravity', acceleration: 1.62 });
  await send({ type: 'gravity', acceleration: 0 });
  finishInitializing();
  await start;
  await vi.advanceTimersByTimeAsync(500);
  await send({ type: 'pause' });

  const paused = responses.at(-1);
  if (paused?.type !== 'paused') throw new Error('Expected a paused gravity frame.');
  expect(paused.frame.seconds).toBeGreaterThan(0.4);
  expect(paused.frame.poses[1]).toBe(300);
});
