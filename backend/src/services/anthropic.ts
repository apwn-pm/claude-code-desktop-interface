import Anthropic from "@anthropic-ai/sdk";
import { Readable } from "stream";

export interface AnthropicMessage {
  role: "user" | "assistant";
  content: string;
}

export class AnthropicClient {
  private client: Anthropic;
  private model: string;

  constructor(apiKey?: string) {
    const key = apiKey || process.env.ANTHROPIC_API_KEY;
    if (!key) {
      throw new Error(
        "ANTHROPIC_API_KEY environment variable is not set or not provided"
      );
    }

    this.client = new Anthropic({ apiKey: key });
    this.model = process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-20241022";
  }

  /**
   * Stream a message response from Claude API
   * Returns a readable stream that emits SSE-formatted events
   */
  streamMessage(
    messages: AnthropicMessage[],
    systemPrompt?: string
  ): Readable {
    const passThrough = new Readable({
      read() {},
    });

    this.performStreamRequest(messages, passThrough, systemPrompt).catch(
      (error) => {
        console.error("Stream error:", error);
        const errorResponse = {
          type: "error",
          error: error instanceof Error ? error.message : "Unknown error",
          code: "STREAM_ERROR",
        };
        passThrough.push(`data: ${JSON.stringify(errorResponse)}\n\n`);
        passThrough.push(null);
      }
    );

    return passThrough;
  }

  private async performStreamRequest(
    messages: AnthropicMessage[],
    passThrough: Readable,
    systemPrompt?: string
  ): Promise<void> {
    try {
      const stream = await this.client.messages.stream({
        model: this.model,
        max_tokens: 4096,
        system: systemPrompt,
        messages: messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
      });

      let totalInputTokens = 0;
      let totalOutputTokens = 0;

      for await (const event of stream) {
        // Handle different event types from the Anthropic SDK
        if (event.type === "content_block_start") {
          const sseEvent = {
            type: "content_block_start",
            content_block: event.content_block,
          };
          passThrough.push(`data: ${JSON.stringify(sseEvent)}\n\n`);
        } else if (event.type === "content_block_delta") {
          const sseEvent = {
            type: "content_block_delta",
            delta: event.delta,
          };
          passThrough.push(`data: ${JSON.stringify(sseEvent)}\n\n`);
        } else if (event.type === "message_start") {
          // Extract message metadata
          if (event.message) {
            const metadata = {
              type: "message_start",
              message: {
                id: event.message.id,
                model: event.message.model,
                stop_reason: event.message.stop_reason,
              },
            };
            passThrough.push(`data: ${JSON.stringify(metadata)}\n\n`);
          }
        } else if (event.type === "message_delta") {
          // Capture final token counts
          if (event.usage) {
            totalOutputTokens = event.usage.output_tokens;
          }
          const deltaEvent = {
            type: "message_delta",
            delta: event.delta,
            usage: event.usage,
          };
          passThrough.push(`data: ${JSON.stringify(deltaEvent)}\n\n`);
        } else if (event.type === "message_stop") {
          passThrough.push(`data: ${JSON.stringify({ type: "message_stop" })}\n\n`);
        }
      }

      // Get final message for complete usage stats
      const finalMessage = await stream.finalMessage();
      if (finalMessage.usage) {
        totalInputTokens = finalMessage.usage.input_tokens;
        totalOutputTokens = finalMessage.usage.output_tokens;
      }

      // Send final usage information
      const usageEvent = {
        type: "usage",
        input_tokens: totalInputTokens,
        output_tokens: totalOutputTokens,
        model: this.model,
      };
      passThrough.push(`data: ${JSON.stringify(usageEvent)}\n\n`);

      // Close the stream
      passThrough.push(null);
    } catch (error) {
      console.error("Error during streaming:", error);
      const errorResponse = {
        type: "error",
        error: error instanceof Error ? error.message : "Unknown error",
        code: "API_ERROR",
      };
      passThrough.push(`data: ${JSON.stringify(errorResponse)}\n\n`);
      passThrough.push(null);
    }
  }
}
