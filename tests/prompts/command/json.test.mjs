import injectCommandJson from "../../../src/prompts/command/json.mjs";

describe("injectCommandJson", () => {
  it("replaces the first marker", () => {
    const prompt = { messages: [{ content: [{ type: "text", text: "{json}" }] }] };
    expect(injectCommandJson(prompt, "data")).toBe(true);
    expect(prompt.messages[0].content[0].text).toBe("data");
  });

  it("appends JSON when the prompt has no marker", () => {
    const prompt = { messages: [{ content: [{ text: "Rules" }] }] };
    expect(injectCommandJson(prompt, "data")).toBe(true);
    expect(prompt.messages[0].content[0].text).toBe("Rules\n\ndata");
  });

  it("rejects prompts without a usable message", () => {
    expect(injectCommandJson(null, "data")).toBe(false);
    expect(injectCommandJson({ messages: [{}] }, "data")).toBe(false);
  });
});
