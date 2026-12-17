import loadCommandPrompt from "../../../src/prompts/command/prompt.mjs";

describe("loadCommandPrompt", () => {
  it("reads and parses the command prompt file", async () => {
    const fsDep = { readFile: async () => '{"messages":[]}' };
    const pathDep = { join: (...parts) => parts.join("/") };
    await expect(loadCommandPrompt({ fsDep, pathDep, moduleDir: "/package/src" })).resolves.toEqual(
      { messages: [] },
    );
  });

  it("propagates prompt read and parse errors", async () => {
    const pathDep = { join: (...parts) => parts.join("/") };
    await expect(
      loadCommandPrompt({
        fsDep: {
          readFile: async () => {
            throw Error("read failed");
          },
        },
        pathDep,
        moduleDir: "/package/src",
      }),
    ).rejects.toThrow("read failed");
    await expect(
      loadCommandPrompt({
        fsDep: { readFile: async () => "not JSON" },
        pathDep,
        moduleDir: "/package/src",
      }),
    ).rejects.toThrow();
  });
});
