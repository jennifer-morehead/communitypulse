import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import type {
  DecrementResponse,
  IncrementResponse,
  InitResponse,
  PulseDigest,
  PulseResponse,
} from '../../shared/api';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();

const mockPulse: Omit<PulseDigest, 'subreddit'> = {
  title: 'Community Pulse',
  windowLabel: 'Last 24 Hours',
  topics: [
    {
      title: 'Shotgun loadout shake-up',
      summary:
        'Players are swapping to tighter close-range builds after the latest recoil tuning update.',
      trend: 'rising',
    },
    {
      title: 'Ranked matchmaking delays',
      summary:
        'Queue-time complaints are increasing, with more posts calling out uneven skill lobbies.',
      trend: 'frustration',
    },
    {
      title: 'Hidden bunker puzzle route',
      summary:
        'A new path to the bunker easter egg is spreading, with users sharing cleaner solve steps.',
      trend: 'discovery',
    },
    {
      title: 'Objective defense setups',
      summary:
        'Defensive rotation guides are getting traction, especially around high-ground anchor points.',
      trend: 'rising',
    },
  ],
  moods: [
    { label: 'Competitive', value: 'Up' },
    { label: 'Frustration', value: 'Moderate' },
    { label: 'Discovery/Hype', value: 'Rising' },
  ],
  snippets: [
    '"We switched to two-support and our win rate jumped in ranked tonight."',
    '"Love the patch, but the queue times are rough after 9 PM."',
    '"No way, the third console in bunker actually opens a shortcut now."',
  ],
  footer: 'Generated from recent subreddit discussions.',
};

api.get('/init', async (c) => {
  const { postId } = context;

  if (!postId) {
    console.error('API Init Error: postId not found in devvit context');
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required but missing from context',
      },
      400
    );
  }

  try {
    const [count, username] = await Promise.all([
      redis.get('count'),
      reddit.getCurrentUsername(),
    ]);

    return c.json<InitResponse>({
      type: 'init',
      postId: postId,
      count: count ? parseInt(count) : 0,
      username: username ?? 'anonymous',
    });
  } catch (error) {
    console.error(`API Init Error for post ${postId}:`, error);
    let errorMessage = 'Unknown error during initialization';
    if (error instanceof Error) {
      errorMessage = `Initialization failed: ${error.message}`;
    }
    return c.json<ErrorResponse>(
      { status: 'error', message: errorMessage },
      400
    );
  }
});

api.get('/pulse', async (c) => {
  try {
    return c.json<PulseResponse>({
      type: 'pulse',
      digest: {
        ...mockPulse,
        subreddit: context.subredditName ?? 'r/gaming',
      },
    });
  } catch (error) {
    console.error('API Pulse Error:', error);
    let errorMessage = 'Unknown error during pulse generation';
    if (error instanceof Error) {
      errorMessage = `Pulse generation failed: ${error.message}`;
    }
    return c.json<ErrorResponse>(
      { status: 'error', message: errorMessage },
      400
    );
  }
});

api.post('/increment', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', 1);
  return c.json<IncrementResponse>({
    count,
    postId,
    type: 'increment',
  });
});

api.post('/decrement', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', -1);
  return c.json<DecrementResponse>({
    count,
    postId,
    type: 'decrement',
  });
});
