// HTTP wrapper for Cloud Run deployment
// POST /analyze  { "problemStatement": "...", "teamSize": 4, "buildHours": 7 }
import "dotenv/config";
import http from "node:http";
import { analyzeHackathonFlow } from "./flows/analyzeFlow.js";

const PORT = parseInt(process.env.PORT || "8080", 10);

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }

  if (req.method !== "POST" || req.url !== "/analyze") {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  let body = "";
  req.on("data", (chunk) => (body += chunk));
  req.on("end", async () => {
    try {
      const payload = JSON.parse(body);
      if (!payload.problemStatement) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "problemStatement is required" }));
        return;
      }

      const result = await analyzeHackathonFlow({
        problemStatement: payload.problemStatement,
        teamSize: payload.teamSize ?? 4,
        buildHours: payload.buildHours ?? 7,
      });

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(result, null, 2));
    } catch (err) {
      console.error(err);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: String(err) }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`Analyzer service running on port ${PORT}`);
});
