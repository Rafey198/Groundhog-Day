import OpenAI from "openai";
import type { z } from "zod";

export type StructuredProviderRequest<T> = {
  model: string;
  system: string;
  prompt: string;
  schema: z.ZodType<T>;
};

export interface StructuredAIProvider {
  name: string;
  generateStructured<T>(request: StructuredProviderRequest<T>): Promise<T>;
}

export class MockStructuredProvider implements StructuredAIProvider {
  name = "mock";

  async generateStructured<T>(request: StructuredProviderRequest<T>): Promise<T> {
    const parsed = JSON.parse(request.prompt) as unknown;
    return request.schema.parse(parsed);
  }
}

export class OpenAIResponsesProvider implements StructuredAIProvider {
  name = "openai";
  private readonly client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async generateStructured<T>(request: StructuredProviderRequest<T>): Promise<T> {
    const response = await this.client.responses.create({
      model: request.model,
      input: [
        {
          role: "system",
          content: request.system
        },
        {
          role: "user",
          content: `${request.prompt}\n\nReturn only JSON matching the requested schema.`
        }
      ]
    });

    const text = response.output_text;
    return request.schema.parse(JSON.parse(text));
  }
}

export function createProviderFromEnv(env: NodeJS.ProcessEnv = process.env): StructuredAIProvider {
  if (env.OPENAI_API_KEY) {
    return new OpenAIResponsesProvider(env.OPENAI_API_KEY);
  }

  return new MockStructuredProvider();
}
