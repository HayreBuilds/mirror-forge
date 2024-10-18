import { Router, Request, Response } from "express";
import { Octokit } from "@octokit/rest";
import { embedCode } from "../services/nvidia";

const router = Router();

interface RepoIndex {
  owner: string;
  repo: string;
  files: Array<{ path: string; content: string; language: string; embedding?: number[] }>;
  indexedAt: string;
}

const repoIndexes = new Map<string, RepoIndex>();

// POST /api/repo/connect
router.post("/connect", async (req: Request, res: Response) => {
  try {
    const { owner, repo } = req.body;
    if (!owner || !repo) return res.status(400).json({ error: "owner and repo required" });

    const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

    const repoData = await octokit.repos.get({ owner, repo });
    res.json({
      success: true,
      repo: { name: repoData.data.full_name, description: repoData.data.description, language: repoData.data.language, stars: repoData.data.stargazers_count, size: repoData.data.size },
      message: "Repository connected. Call /api/repo/index to start indexing.",
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/repo/index
router.post("/index", async (req: Request, res: Response) => {
  try {
    const { owner, repo, maxFiles = 100 } = req.body;
    if (!owner || !repo) return res.status(400).json({ error: "owner and repo required" });

    const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

    res.status(202).json({ message: "Indexing started. This may take a few minutes.", repoKey: `${owner}/${repo}` });

    // Async indexing
    (async () => {
      try {
        const tree = await octokit.git.getTree({ owner, repo, tree_sha: "HEAD", recursive: "1" });
        const codeFiles = tree.data.tree
          .filter(f => f.type === "blob" && /\.(ts|js|py|go|rs|java|cpp|c|rb|php)$/.test(f.path ?? ""))
          .slice(0, maxFiles);

        const files: RepoIndex["files"] = [];
        for (const file of codeFiles) {
          try {
            const content = await octokit.repos.getContent({ owner, repo, path: file.path! });
            if ("content" in content.data) {
              const decoded = Buffer.from((content.data as any).content, "base64").toString("utf8");
              const ext = file.path!.split(".").pop() ?? "txt";
              files.push({ path: file.path!, content: decoded, language: ext });
            }
          } catch { /* skip unreadable files */ }
        }

        // Embed all files
        const texts = files.map(f => `// ${f.path}\n${f.content}`);
        const chunks = [];
        for (let i = 0; i < texts.length; i += 10) chunks.push(texts.slice(i, i + 10));
        
        let allEmbeddings: number[][] = [];
        for (const chunk of chunks) {
          const embeddings = await embedCode(chunk);
          allEmbeddings = allEmbeddings.concat(embeddings);
        }

        files.forEach((f, i) => { f.embedding = allEmbeddings[i]; });
        repoIndexes.set(`${owner}/${repo}`, { owner, repo, files, indexedAt: new Date().toISOString() });
      } catch (e) { console.error("Indexing error:", e); }
    })();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/repo/:owner/:repo/status
router.get("/:owner/:repo/status", (req: Request, res: Response) => {
  const key = `${req.params.owner}/${req.params.repo}`;
  const index = repoIndexes.get(key);
  res.json({ indexed: !!index, fileCount: index?.files.length ?? 0, indexedAt: index?.indexedAt });
});

export default router;
