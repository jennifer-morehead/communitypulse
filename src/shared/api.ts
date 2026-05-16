export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};

export type PulseTrend = 'rising' | 'frustration' | 'discovery';

export type PulseTopic = {
  title: string;
  summary: string;
  trend: PulseTrend;
};

export type PulseMood = {
  label: string;
  value: string;
};

export type PulseDigest = {
  title: string;
  subreddit: string;
  windowLabel: string;
  topics: PulseTopic[];
  moods: PulseMood[];
  snippets: string[];
  footer: string;
};

export type PulseResponse = {
  type: 'pulse';
  digest: PulseDigest;
};
