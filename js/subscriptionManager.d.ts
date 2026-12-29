// TypeScript type definitions for subscriptionManager.js
// Provides IntelliSense for the subscription management module.

/** Starts a new scoreboard subscription for the given game ID. */
export function startScoreboardSubscription(gameId: string): void;

/** Cleans up both scoreboard and template subscriptions (called on page hide/unload). */
export function cleanupScoreboardSubscription(): void;

/** Global browser export (equivalent to window.startScoreboardSubscription etc.) */
declare const window: any;
window.startScoreboardSubscription = startScoreboardSubscription;
window.cleanupScoreboardSubscription = cleanupScoreboardSubscription;

/** Node / test export */
declare module 'subscriptionManager.js' {
  export = { startScoreboardSubscription, cleanupScoreboardSubscription };
}
