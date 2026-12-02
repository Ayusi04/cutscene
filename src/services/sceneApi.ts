import { BackgroundTrack, StoryAssistResult } from '../types/cutscene';

export async function fetchFrameStoryAssist(params: {
  frameName: string;
  category: string;
  aesthetic: string;
  description?: string;
}): Promise<StoryAssistResult> {
  const response = await fetch('/api/frame-story-assist', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(
      payload?.error || 'Unable to generate captions and song pairings right now.'
    );
  }
  return payload as StoryAssistResult;
}

export async function fetchBackgroundTracks(): Promise<BackgroundTrack[]> {
  const response = await fetch('/api/background-tracks');
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.error || 'Unable to load background tracks.');
  }
  return (payload?.tracks || []) as BackgroundTrack[];
}

