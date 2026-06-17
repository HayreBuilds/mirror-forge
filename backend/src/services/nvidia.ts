import fetch from "node-fetch";

const BASE_URL = "https://integrate.api.nvidia.com/v1";

function getKey(): string {
  const k = process.env.NVIDIA_API_KEY;
  if (!k) throw new Error("NVIDIA_API_KEY not set");
  return k;
}

async function chat(model: string, messages: { role: string; content: string }[], maxTokens = 8192): Promise<string> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, max_tokens: maxTokens }),
  });
  if (!res.ok) throw new Error(`NVIDIA API ${res.status}: ${await res.text()}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

export async function embedCode(texts: string[]): Promise<number[][]> {
  const res = await fetch(`${BASE_URL}/embeddings`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "nvidia/nv-embedcode-7b-v1", input: texts, input_type: "query" }),
  });
  if (!res.ok) throw new Error(`Code embedding ${res.status}`);
  const d = (await res.json()) as any;
  return d.data.map((x: any) => x.embedding);
}

export async function generateCode(prompt: string, language: string, context: string): Promise<string> {
  return chat("qwen/qwen3-coder-480b-a35b-instruct", [
    { role: "system", content: `You are an expert ${language} engineer. Write clean, production-quality code with comprehensive error handling. Always add JSDoc/docstring comments.` },
    { role: "user", content: `Context:\n${context}\n\n---\n\n${prompt}` },
  ]);
}

export async function analyzeCodebase(code: string, question: string): Promise<string> {
  return chat("nvidia/nemotron-3-ultra-550b-a55b", [
    { role: "system", content: "You are a senior software architect who deeply understands large codebases. Provide precise technical analysis with code examples." },
    { role: "user", content: `Codebase:\n\`\`\`\n${code}\n\`\`\`\n\nQuestion: ${question}` },
  ]);
}

export async function generateTests(code: string, language: string): Promise<string> {
  return chat("qwen/qwen3-coder-480b-a35b-instruct", [
    { role: "system", content: `Generate comprehensive ${language} unit tests with edge cases, mocks, and >90% coverage.` },
    { role: "user", content: `Generate unit tests for:\n\`\`\`${language}\n${code}\n\`\`\`` },
  ]);
}

export async function explainCode(code: string, detailLevel: "brief" | "detailed" = "detailed"): Promise<string> {
  return chat("deepseek-ai/deepseek-v4-flash", [
    { role: "user", content: `Explain this code ${detailLevel === "detailed" ? "in comprehensive detail including design patterns, potential issues, and improvements" : "briefly"}:\n\`\`\`\n${code}\n\`\`\`` },
  ]);
}

export async function detectSecurityVulnerabilities(code: string, language: string): Promise<string> {
  return chat("nvidia/nemotron-3-ultra-550b-a55b", [
    { role: "system", content: "You are an expert security researcher. Identify all OWASP vulnerabilities, injection risks, authentication flaws, and security misconfigurations." },
    { role: "user", content: `Perform a comprehensive security audit of this ${language} code:\n\`\`\`${language}\n${code}\n\`\`\`\n\nReturn findings as JSON: { vulnerabilities: [{severity, type, line, description, remediation}] }` },
  ]);
}

export async function redactSecrets(code: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/nvidia/gliner-pii`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ input: code }),
  });
  if (!res.ok) throw new Error(`GLiNER ${res.status}`);
  return (await res.json()) as string;
}
