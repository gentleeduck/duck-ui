/** Which way a part is moving as one replaces another: in from a side, or out to one. */
export type MotionAttribute = 'from-start' | 'from-end' | 'to-start' | 'to-end'

/** Moving forward, the newcomer comes in from the end and the one it replaces leaves to the start; back, the reverse. */
export function enteringFrom(forward: boolean): MotionAttribute {
  return forward ? 'from-end' : 'from-start'
}

export function leavingTo(forward: boolean): MotionAttribute {
  return forward ? 'to-start' : 'to-end'
}
