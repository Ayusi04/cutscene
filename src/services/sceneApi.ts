import { SceneAnalysisResult, StoryAssistResult } from '../types/cutscene';

export async function analyzeSceneWithAI(params: {
  imageBase64?: string;
  mimeType?: string;
  moodNotes?: string;
}): Promise<SceneAnalysisResult> {
  const response = await fetch('/api/analyze-scene', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.error || 'Unable to analyze this scene right now.');
  }
  return payload as SceneAnalysisResult;
}

export async function fetchFrameStoryAssist(params: {
  frameName: string;
  occasion: string;
  aesthetic: string;
  customNotes?: string;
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
    throw new Error(payload?.error || 'Unable to generate story suggestions right now.');
  }
  return payload as StoryAssistResult;
}
