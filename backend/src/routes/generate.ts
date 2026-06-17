import { Router, Request, Response } from "express";
import { generateCode, generateTests, explainCode, detectSecurityVulnerabilities } from "../services/nvidia";

const router = Router();

// POST /api/generate/tests
router.post("/tests", async (req: Request, res: Response) => {
  try {
    const { code, language = "typescript" } = req.body;
    if (!code) return res.status(400).json({ error: "code required" });

    const tests = await generateTests(code, language);
    res.json({ success: true, language, tests, model: "qwen3-coder-480b-a35b-instruct" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/generate/code
router.post("/code", async (req: Request, res: Response) => {
  try {
    const { prompt, language = "typescript", context = "" } = req.body;
    if (!prompt) return res.status(400).json({ error: "prompt required" });

    const code = await generateCode(prompt, language, context);
    res.json({ success: true, language, code, model: "qwen3-coder-480b-a35b-instruct" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/generate/explain
router.post("/explain", async (req: Request, res: Response) => {
  try {
    const { code, detailLevel = "detailed" } = req.body;
    if (!code) return res.status(400).json({ error: "code required" });

    const explanation = await explainCode(code, detailLevel as "brief" | "detailed");
    res.json({ success: true, explanation, detailLevel, model: "deepseek-v4-flash" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/security/scan
router.post("/security-scan", async (req: Request, res: Response) => {
  try {
    const { code, language = "typescript" } = req.body;
    if (!code) return res.status(400).json({ error: "code required" });

    const vulnerabilities = await detectSecurityVulnerabilities(code, language);
    res.json({ success: true, language, vulnerabilities, model: "nemotron-3-ultra-550b-a55b" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/generate/onboarding
router.post("/onboarding", async (req: Request, res: Response) => {
  try {
    const { repoName, codebase, teamSize } = req.body;
    const onboarding = await generateCode(
      `Generate a comprehensive new engineer onboarding guide for the ${repoName} codebase. Include: architecture overview, key files/modules, development workflow, testing approach, and the top 10 things every new engineer must know. Team size: ${teamSize ?? "unknown"}.`,
      "markdown",
      codebase ?? ""
    );
    res.json({ success: true, onboardingGuide: onboarding, model: "qwen3-coder-480b-a35b-instruct" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
