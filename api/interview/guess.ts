import { extractApiError, processInterviewGuess } from '../../src/server/interviewHandlers.ts';

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  status: (code: number) => { json: (payload: unknown) => void };
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const result = await processInterviewGuess(req.body);
    res.status(result.status).json(result.data);
  } catch (error) {
    const { status, message } = extractApiError(error);
    res.status(status).json({ error: message });
  }
}
