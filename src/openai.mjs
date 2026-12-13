import preparePromptForLocale from "./prompts/prepare-target-locale.mjs";
import OpenAI from "openai";

async function callOpenAI({ promptObj, targetLocale, apiKey, OpenAIDep = OpenAI } = {}) {
  const { messages } = preparePromptForLocale(promptObj, targetLocale);
  const client = new OpenAIDep({ apiKey });
  const response = await client.responses.create({
    model: promptObj.model,
    input: messages.map(({ role, content }) => ({
      role,
      content: content.map(({ text }) => ({ type: "input_text", text })),
    })),
    text: promptObj.response_format ? { format: promptObj.response_format } : undefined,
    temperature: promptObj.temperature,
    max_output_tokens: promptObj.max_completion_tokens,
    top_p: promptObj.top_p,
    frequency_penalty: promptObj.frequency_penalty,
    presence_penalty: promptObj.presence_penalty,
  });
  return response.output_text;
}

export default callOpenAI;
