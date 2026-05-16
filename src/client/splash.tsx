import './index.css';

import { context } from '@devvit/web/client';
import { StrictMode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { PulseResponse, PulseTrend } from '../shared/api';

type FetchState = {
  loading: boolean;
  error: string | null;
  data: PulseResponse['digest'] | null;
};

const trendLabel: Record<PulseTrend, string> = {
  rising: '🔥 Rising',
  frustration: '⚠️ Frustration',
  discovery: '🧟 Discovery',
};

const trendClass: Record<PulseTrend, string> = {
  rising: 'pulse-trend-rising',
  frustration: 'pulse-trend-frustration',
  discovery: 'pulse-trend-discovery',
};

export const Splash = () => {
  const [state, setState] = useState<FetchState>({
    loading: true,
    error: null,
    data: null,
  });

  useEffect(() => {
    const loadPulse = async () => {
      try {
        const response = await fetch('/api/pulse');
        if (!response.ok) {
          throw new Error(
            `Pulse request failed with status ${response.status}`
          );
        }

        const payload = (await response.json()) as PulseResponse;
        if (payload.type !== 'pulse') {
          throw new Error('Unexpected pulse response format');
        }

        setState({ loading: false, error: null, data: payload.digest });
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to load community pulse right now.';
        setState({
          loading: false,
          error: message,
          data: null,
        });
      }
    };

    void loadPulse();
  }, []);

  const digest = useMemo(() => {
    if (!state.data) {
      return null;
    }

    return {
      ...state.data,
      subreddit: state.data.subreddit || context.subredditName || 'r/gaming',
    };
  }, [state.data]);

  return (
    <div className="pulse-shell flex min-h-screen items-start justify-center px-3 py-4 sm:px-4 sm:py-6">
      <article className="pulse-card w-full max-w-xl rounded-2xl p-4 sm:p-5">
        <header className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="pulse-heading text-xl font-semibold tracking-tight">
              {digest?.title ?? 'Community Pulse'}
            </h1>
            <p className="pulse-muted text-sm">
              {digest?.subreddit ?? context.subredditName ?? 'r/gaming'}
            </p>
          </div>
          <p className="pulse-muted text-xs font-medium uppercase tracking-wide">
            {digest?.windowLabel ?? 'Last 24 Hours'}
          </p>
        </header>

        <section className="mt-4">
          <h2 className="pulse-heading text-sm font-semibold">
            Trending Topics
          </h2>
          {state.loading && (
            <p className="pulse-muted mt-2 text-sm">
              Loading community pulse...
            </p>
          )}
          {state.error && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-300">
              {state.error}
            </p>
          )}

          {digest && (
            <div className="mt-2 space-y-2">
              {digest.topics.slice(0, 5).map((topic) => (
                <div key={topic.title} className="pulse-topic rounded-xl p-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="pulse-heading text-sm font-semibold leading-5">
                      {topic.title}
                    </h3>
                    <span
                      className={`pulse-chip ${trendClass[topic.trend]} shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold`}
                    >
                      {trendLabel[topic.trend]}
                    </span>
                  </div>
                  <p className="pulse-muted mt-1 text-sm leading-5">
                    {topic.summary}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {digest && (
          <>
            <div className="pulse-divider mt-4 pt-4">
              <h2 className="pulse-heading text-sm font-semibold">
                Community Mood
              </h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {digest.moods.map((mood) => (
                  <span
                    key={mood.label}
                    className="pulse-chip rounded-full px-2.5 py-1 text-xs font-medium"
                  >
                    {mood.label} {mood.value}
                  </span>
                ))}
              </div>
            </div>

            <div className="pulse-divider mt-4 pt-4">
              <h2 className="pulse-heading text-sm font-semibold">
                Representative Discussions
              </h2>
              <ul className="mt-2 space-y-2">
                {digest.snippets.map((snippet) => (
                  <li
                    key={snippet}
                    className="pulse-muted rounded-lg bg-black/2 px-2.5 py-2 text-sm leading-5 dark:bg-white/5"
                  >
                    {snippet}
                  </li>
                ))}
              </ul>
            </div>

            <footer className="pulse-divider pulse-muted mt-4 pt-3 text-xs">
              {digest.footer}
            </footer>
          </>
        )}
      </article>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
