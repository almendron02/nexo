"use client";

import { useMemo, useSyncExternalStore } from "react";

type RandomSource = () => number;

/**
 * Return a shuffled copy without changing the authored response array.
 * Accepting a random source keeps the Fisher-Yates implementation testable.
 */
export function randomizeResponses<T>(responses: readonly T[], random: RandomSource = Math.random): T[] {
  const randomized = [...responses];

  for (let index = randomized.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [randomized[index], randomized[swapIndex]] = [randomized[swapIndex], randomized[index]];
  }

  return randomized;
}

/**
 * Shuffle once when a response set appears on the client. The server snapshot
 * keeps hydration stable; the client snapshot then remains fixed for the life
 * of that mounted exercise, so choices never move while a learner is answering.
 */
export function useRandomizedResponses<T>(responses: readonly T[], responseSetId: string): readonly T[] {
  const store = useMemo(() => {
    let clientSnapshot: { id: string; responses: readonly T[] } | undefined;

    return {
      subscribe: () => () => undefined,
      getSnapshot: () => {
        clientSnapshot ??= { id: responseSetId, responses: randomizeResponses(responses) };
        return clientSnapshot.responses;
      },
      getServerSnapshot: () => responses,
    };
  }, [responseSetId, responses]);

  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}
