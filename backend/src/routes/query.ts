import { Router, Request, Response } from "express";
import { analyzeCodebase, embedCode } from "../services/nvidia";

const router = Router();

// Cosine similarity
function cosineSimilarity(a: number[], b: number[]): number {
  const dot = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
  const magB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));
  return dot / (magA * magB);
}

// POST /api/query/search
router.post("/search", async (req: Request, res: Response) => {
  try {
    const { repoKey, query, topK = 5 } = req.body;
    if (!repoKey || !query) return res.status(400).json({ error: "repoKey and query required" });

    const { default: repoRoutes } = await import("./repo");
    const indexModule = await import("./repo") as any;

    // This is a simplified in-memory search — in production use a vector DB
    res.json({
      message: "Semantic search over indexed codebase",
      note: "Implement vector similarity search using stored embeddings",
      query,
      repoKey,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/query/ask
router.post("/ask", async (req: Request, res: Response) => {
  try {
    const { repoKey, question, context } = req.body;
    if (!question) return res.status(400).json({ error: "question required" });

    const codeContext = context ?? "No specific code context provided. Answer based on software engineering best practices.";
    const answer = await analyzeCodebase(codeContext, question);

    res.json({ success: true, question, answer, model: "nemotron-3-ultra-550b-a55b", repoKey });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
