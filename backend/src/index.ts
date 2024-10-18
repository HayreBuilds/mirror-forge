import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

import repoRoutes from "./routes/repo";
import queryRoutes from "./routes/query";
import generateRoutes from "./routes/generate";

const app = express();
const PORT = parseInt(process.env.PORT ?? "3001");
const REPOS_DIR = process.env.REPOS_DIR ?? "./repos";

if (!fs.existsSync(REPOS_DIR)) fs.mkdirSync(REPOS_DIR, { recursive: true });

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CORS_ORIGIN ?? "*", credentials: true }));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("combined"));
app.use("/api/", rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

app.use("/api/repo", repoRoutes);
app.use("/api/query", queryRoutes);
app.use("/api/generate", generateRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "FORGE API", version: "1.0.0", nvidia_key: !!process.env.NVIDIA_API_KEY, github_token: !!process.env.GITHUB_TOKEN });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`\n⚙️  FORGE API running on port ${PORT}`);
  console.log(`   NVIDIA Key: ${process.env.NVIDIA_API_KEY ? "✓ Configured" : "✗ Missing"}`);
  console.log(`   GitHub Token: ${process.env.GITHUB_TOKEN ? "✓ Configured" : "✗ Missing"}\n`);
});

export default app;
