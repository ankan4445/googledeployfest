import { FunctionDeclaration, SchemaType } from "@google-cloud/vertexai";

// Tool handler map — add real implementations once problem is known
export type ToolName = "search_web" | "analyze_data" | "generate_report";

export interface ToolResult {
  output: string;
}

// SWAP these stubs with real logic on the day
const toolHandlers: Record<ToolName, (args: Record<string, unknown>) => Promise<ToolResult>> = {
  search_web: async ({ query }) => {
    // TODO: Wire up Google Custom Search API or Vertex AI Search
    return { output: `[stub] Search results for: "${query}"` };
  },
  analyze_data: async ({ data, question }) => {
    // TODO: Parse and analyze data relevant to the problem
    return { output: `[stub] Analysis of data for question: "${question}" — data length: ${String(data).length} chars` };
  },
  generate_report: async ({ findings }) => {
    // TODO: Format final structured output
    return { output: `[stub] Report generated from findings: ${JSON.stringify(findings)}` };
  },
};

export async function executeTool(name: ToolName, args: Record<string, unknown>): Promise<ToolResult> {
  const handler = toolHandlers[name];
  if (!handler) throw new Error(`Unknown tool: ${name}`);
  return handler(args);
}

// Vertex AI function declarations — shown to the model
export const TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "search_web",
    description: "Search the web for up-to-date information on a topic",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        query: { type: SchemaType.STRING, description: "The search query" },
      },
      required: ["query"],
    },
  },
  {
    name: "analyze_data",
    description: "Analyze structured or unstructured data to answer a specific question",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        data: { type: SchemaType.STRING, description: "The raw data to analyze (JSON, CSV, or plain text)" },
        question: { type: SchemaType.STRING, description: "The specific question to answer about the data" },
      },
      required: ["data", "question"],
    },
  },
  {
    name: "generate_report",
    description: "Format collected findings into a structured final report",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        findings: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
          description: "List of findings to include in the report",
        },
      },
      required: ["findings"],
    },
  },
];
