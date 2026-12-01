import { SceneAnalysisResult } from '../types/cutscene';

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
