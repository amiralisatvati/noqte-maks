type StopFn = () => void;

const stoppers = new Map<string, StopFn>();

export function registerRecitationStopper(id: string, stopFn: StopFn): () => void {
  stoppers.set(id, stopFn);
  return () => {
    if (stoppers.get(id) === stopFn) {
      stoppers.delete(id);
    }
  };
}

export function stopOtherRecitations(activeId: string): void {
  for (const [id, stop] of stoppers.entries()) {
    if (id !== activeId) {
      try {
        stop();
      } catch {
        // ignore stopper error
      }
    }
  }
}

export function stopAllRecitations(): void {
  for (const stop of stoppers.values()) {
    try {
      stop();
    } catch {
      // ignore stopper error
    }
  }
}
