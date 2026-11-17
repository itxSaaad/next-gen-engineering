// A teaching state machine. Real workflows persist transitions and participant outcomes.
export function nextState(state, event) {
  const transitions = {
    new: { reserved: 'reserved' },
    reserved: { shipped: 'completed', shipmentFailed: 'releasing', shipmentUnknown: 'review' },
    releasing: { released: 'failed', releaseFailed: 'review' },
    review: { confirmedShipped: 'completed', confirmedNotShipped: 'releasing' }
  };
  const next = transitions[state]?.[event];
  if (!next) throw new Error('invalid transition');
  return next;
}

