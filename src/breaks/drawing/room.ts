import type { Space } from './space';

export interface Room {
  draw(v: Space): void;
  /** Try to break the room. Returns seconds until the answer is clear. */
  test?(v: Space): number;
  resize?(v: Space): void;
}
