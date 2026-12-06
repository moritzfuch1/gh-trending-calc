#!/usr/bin/env bun
import { BOARDS, estimateVelocity, type MilestoneGoal } from "./calc";

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

const TOOLS = [
  {
    name: "estimate_trending_threshold",
    description:
      "Estimate GitHub Trending daily/weekly star velocity floors, matched fork counts, and 5,000-star OSS compute grant pacing by language board.",
    inputSchema: {
      type: "object",
      properties: {
        lang: { type: "string", enum: ["python", "typescript", "rust", "go", "ai-mcp", "cli"] },
        stars: { type: "number", minimum: 0 },
        forks: { type: "number", minimum: 0 },
        days: { type: "number", minimum: 3, maximum: 30 },
        goal: { type: "string", enum: ["trending_daily", "trending_weekly", "cold_start", "authority", "grant"] },
      },
      required: ["lang"],
    },
  },
  {
    name: "audit_fork_ratio",
    description:
      "Check whether a public GitHub repository star-to-fork ratio falls below the 6% developer baseline and compute balanced fork targets.",
    inputSchema: {
      type: "object",
      properties: {
        stars: { type: "number", minimum: 0 },
        forks: { type: "number", minimum: 0 },
        lang: { type: "string", enum: ["python", "typescript", "rust", "go", "ai-mcp", "cli"] },
      },
      required: ["stars", "forks"],
    },
  },
];

function handleRpc(req: JsonRpcRequest): Record<string, unknown> | null {
  if (req.method === "notifications/initialized") return null;
  if (req.method === "initialize") {
    return {
      jsonrpc: "2.0",
      id: req.id ?? null,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "gh-trending-calc", version: "0.1.0" },
      },
    };
  }
  if (req.method === "tools/list") {
    return { jsonrpc: "2.0", id: req.id ?? null, result: { tools: TOOLS } };
  }
  if (req.method === "tools/call") {
    const name = String(req.params?.name || "");
    const toolArgs = (req.params?.arguments || {}) as Record<string, unknown>;
    if (name === "estimate_trending_threshold") {
      const est = estimateVelocity({
        lang: String(toolArgs.lang || "python"),
        stars: Number(toolArgs.stars || 0),
        forks: Number(toolArgs.forks || 0),
        days: Number(toolArgs.days || 7),
        goal: (String(toolArgs.goal || "trending_daily") as MilestoneGoal),
      });
      return {
        jsonrpc: "2.0",
        id: req.id ?? null,
        result: { content: [{ type: "text", text: JSON.stringify(est, null, 2) }] },
      };
    }
    if (name === "audit_fork_ratio") {
      const stars = Math.max(0, Number(toolArgs.stars || 0));
      const forks = Math.max(0, Number(toolArgs.forks || 0));
      const lang = String(toolArgs.lang || "python").toLowerCase();
      const board = BOARDS.find((b) => b.slug === lang) || BOARDS[0];
      const ratioPct = stars > 0 ? Number(((forks / stars) * 100).toFixed(2)) : 0;
      const healthy = stars < 30 || ratioPct >= 6;
      const targetForks = Math.ceil(stars * (board.recommendedForkPct / 100));
      return {
        jsonrpc: "2.0",
        id: req.id ?? null,
        result: {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  stars,
                  forks,
                  ratioPct,
                  healthy,
                  recommendedForkPct: board.recommendedForkPct,
                  additionalForksSuggested: Math.max(0, targetForks - forks),
                  reference: "https://gitstar.dev/tools/trending-calculator",
                },
                null,
                2
              ),
            },
          ],
        },
      };
    }
    return {
      jsonrpc: "2.0",
      id: req.id ?? null,
      error: { code: -32601, message: `Unknown tool: ${name}` },
    };
  }
  return {
    jsonrpc: "2.0",
    id: req.id ?? null,
    error: { code: -32601, message: `Method not found: ${req.method}` },
  };
}

let buffer = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk: string) => {
  buffer += chunk;
  const lines = buffer.split("\n");
  buffer = lines.pop() || "";
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const parsed = JSON.parse(trimmed) as JsonRpcRequest;
      const resp = handleRpc(parsed);
      if (resp) process.stdout.write(`${JSON.stringify(resp)}\n`);
    } catch {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } })}\n`
      );
    }
  }
});
