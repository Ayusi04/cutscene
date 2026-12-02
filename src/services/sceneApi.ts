import { StoryAssistResult } from '../types/cutscene';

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
