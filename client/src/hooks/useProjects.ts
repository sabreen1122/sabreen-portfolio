import { useCallback, useEffect, useState } from 'react';
import { ApiError, fetchProjects } from '../lib/api';
import type { Project } from '../types';

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; projects: Project[] };

export function useProjects(): State & { retry: () => void } {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchProjects(ctrl.signal)
      .then((projects) => setState({ status: 'ready', projects }))
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        const message = err instanceof ApiError ? err.message : 'Projects failed to load.';
        setState({ status: 'error', message });
      });
    return () => ctrl.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry };
}
