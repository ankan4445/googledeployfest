import { VertexAI, Content, Part } from "@google-cloud/vertexai";
import { SYSTEM_PROMPT } from "./prompts";
import { TOOL_DECLARATIONS, executeTool, ToolName } from "./tools";

const vertexAI = new VertexAI({
  project: process.env.GCP_PROJECT_ID!,
  location: process.env.GCP_LOCATION || "us-central1",
});

const model = vertexAI.getGenerativeModel({
  model: process.env.GEMINI_MODEL || "gemini-1.5-pro",
  systemInstruction: { role: "system", parts: [{ text: SYSTEM_PROMPT }] },
  tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
  generationConfig: { temperature: 0.4, maxOutputTokens: 4096 },
});

export interface ChatMessage {
  role: "user" | "model";
  content: string;
}

export interface AgentStep {
  type: "tool_call" | "tool_result" | "response";
  toolName?: string;
  toolArgs?: Record<string, unknown>;
  content: string;
}

export interface AgentResponse {
  answer: string;
  steps: AgentStep[];
}

export async function runAgent(messages: ChatMessage[]): Promise<AgentResponse> {
  const history: Content[] = messages.slice(0, -1).map((m) => ({
    role: m.role,
    parts: [{ text: m.content }],
  }));

  const userMessage = messages[messages.length - 1].content;
  const steps: AgentStep[] = [];

  const chat = model.startChat({ history });

  // Agentic loop — up to 5 iterations to prevent runaway calls
  const MAX_ITERATIONS = 5;
  let currentMessage: Part[] = [{ text: userMessage }];

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const result = await chat.sendMessage(currentMessage);
    const response = result.response;
    const candidate = response.candidates?.[0];

    if (!candidate) throw new Error("No candidate returned from model");

    const parts = candidate.content.parts;
    const functionCalls = parts.filter((p) => p.functionCall);
    const textParts = parts.filter((p) => p.text);

    // No tool calls — final answer
    if (functionCalls.length === 0) {
      const answer = textParts.map((p) => p.text).join("\n");
      steps.push({ type: "response", content: answer });
      return { answer, steps };
    }

    // Execute all tool calls in parallel
    const toolResults = await Promise.all(
      functionCalls.map(async (part) => {
        const { name, args } = part.functionCall!;
        const typedArgs = (args ?? {}) as Record<string, unknown>;

        steps.push({ type: "tool_call", toolName: name, toolArgs: typedArgs, content: JSON.stringify(typedArgs) });

        const result = await executeTool(name as ToolName, typedArgs);

        steps.push({ type: "tool_result", toolName: name, content: result.output });

        return {
          functionResponse: {
            name,
            response: { output: result.output },
          },
        } as Part;
      })
    );

    // Feed results back to continue the loop
    currentMessage = toolResults;
  }

  // Fallback if max iterations hit
  const fallback = "I reached the maximum reasoning steps. Please try a more specific question.";
  steps.push({ type: "response", content: fallback });
  return { answer: fallback, steps };
}
