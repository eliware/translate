import runLocaleMode from "../../src/locale/mode.mjs";

function setup({
  source = '{"en":"Hello"}',
  prompt = '{"messages":[{"content":[{"type":"text","text":"{json} {target_locale}"}]}]}',
} = {}) {
  const files = new Map([
    ["en-US.json", source],
    ["prompt.json", prompt],
  ]);
  const writes = [];
  const errors = [];
  const updates = [];
  const deps = {
    fsDep: {
      readFile: async (path) => {
        const value = files.get(String(path).split("/").at(-1));
        if (value === undefined) throw Error("read failed");
        return value;
      },
      writeFile: async (file, content) => {
        const target = file.replace(/\.[0-9a-f-]+\.tmp$/, "");
        const args = [target, content];
        if (target.endsWith(".json") && target.includes("one.json")) args.push("utf8");
        writes.push(args);
      },
      rename: async () => {},
      unlink: async () => {},
    },
    pathDep: { join: (...parts) => parts.join("/") },
    processDep: { stdout: {} },
    cwd: "/target",
    moduleDir: "/package/src",
    apiKey: "key",
    locales: ["fr"],
    translateLocaleDep: async () => '{"en":"Hello"}',
    createProgressBarDep: () => ({ update: (locale) => updates.push(locale) }),
    writeError: (message) => errors.push(message),
  };
  return { deps, files, writes, errors, updates };
}

describe("runLocaleMode", () => {
  it("preserves locale markers inside source JSON", async () => {
    const source = '{"en":"{target_locale}"}';
    const state = setup({
      source,
      prompt: '{"messages":[{"content":[{"type":"text","text":"{json} to {target_locale}"}]}]}',
    });
    state.deps.translateLocaleDep = async ({ promptObj }) => {
      expect(promptObj.messages[0].content[0].text).toBe(`${source} to fr`);
      return source;
    };
    await expect(runLocaleMode(state.deps)).resolves.toBe(0);
  });

  it("translates locales and preserves the English source", async () => {
    const state = setup({
      prompt:
        '{"messages":[{"content":[{"type":"text","text":"Translate {json} to {target_locale}"}]}]}',
    });
    state.deps.locales = ["fr", "en-US"];
    await expect(runLocaleMode(state.deps)).resolves.toBe(0);
    expect(state.writes).toEqual(expect.arrayContaining([["/target/fr.json", '{"en":"Hello"}']]));
    expect(state.updates).toEqual(expect.arrayContaining(["fr", "en-US"]));
  });

  it("lists locale targets without API calls or file writes in dry-run mode", async () => {
    const state = setup();
    const messages = [];
    state.deps.dryRun = true;
    state.deps.locales = ["fr", "en-US"];
    state.deps.writeInfo = (message) => messages.push(message);
    let translateCalls = 0;
    state.deps.translateLocaleDep = async () => {
      translateCalls += 1;
      return '{"en":"Hello"}';
    };
    await expect(runLocaleMode(state.deps)).resolves.toBe(0);
    expect(translateCalls).toBe(0);
    expect(state.writes).toEqual([]);
    expect(messages).toEqual(["Target file: fr.json\n"]);
  });

  it("accepts the default output handler in dry-run mode", async () => {
    const state = setup();
    state.deps.dryRun = true;
    await expect(runLocaleMode(state.deps)).resolves.toBe(0);
    expect(state.writes).toEqual([]);
  });

  it("reports source and prompt read or parse errors", async () => {
    const sourceFail = setup();
    sourceFail.deps.debug = true;
    sourceFail.deps.fsDep.readFile = async () => {
      throw Error("read failed");
    };
    await expect(runLocaleMode(sourceFail.deps)).resolves.toBe(1);

    const promptRead = setup();
    promptRead.deps.fsDep.readFile = async (path) => {
      if (String(path).endsWith("prompt.json")) throw Error("missing prompt");
      return '{"en":"Hello"}';
    };
    await expect(runLocaleMode(promptRead.deps)).resolves.toBe(1);
    expect(promptRead.errors).toContain("Failed to read prompt.json\n");

    const promptParse = setup({ prompt: "not json" });
    await expect(runLocaleMode(promptParse.deps)).resolves.toBe(1);
    expect(promptParse.errors).toContain("Failed to parse prompt.json\n");

    const sourceParse = setup({ source: "not JSON" });
    await expect(runLocaleMode(sourceParse.deps)).resolves.toBe(1);
    expect(sourceParse.errors).toContain("Failed to parse en-US.json\n");
  });

  it("rejects prompts without a usable content part", async () => {
    const state = setup({ prompt: '{"messages":[]}' });
    await expect(runLocaleMode(state.deps)).resolves.toBe(1);
    expect(state.errors).toContain("Invalid prompt.json structure\n");
  });

  it("reports a failed locale translation", async () => {
    const state = setup();
    state.deps.locales = ["fr"];
    state.deps.translateLocaleDep = async () => {
      throw Error("translation failed");
    };
    await expect(runLocaleMode(state.deps)).resolves.toBe(1);
    expect(state.errors).toContain("Failed to translate fr\n");
    expect(state.updates).toContain("fr");
  });

  it("never writes the English source", async () => {
    const state = setup();
    state.deps.locales = ["en-US"];
    await expect(runLocaleMode(state.deps)).resolves.toBe(0);
    expect(state.writes).toEqual([]);
    expect(state.updates).toContain("en-US");
  });

  it("rejects non-object source JSON before preview or translation", async () => {
    for (const source of ["null", "[]", '"text"', "42"]) {
      for (const dryRun of [true, false]) {
        const state = setup({ source });
        state.deps.dryRun = dryRun;
        let calls = 0;
        state.deps.translateLocaleDep = async () => {
          calls += 1;
        };
        await expect(runLocaleMode(state.deps)).resolves.toBe(1);
        expect(state.errors).toContain("en-US.json must contain a JSON object\n");
        expect(state.writes).toEqual([]);
        expect(calls).toBe(0);
      }
    }
  });

  it("rejects non-JSON model responses without writing a locale file", async () => {
    const state = setup();
    state.deps.translateLocaleDep = async () => "plain output";
    await expect(runLocaleMode(state.deps)).resolves.toBe(1);
    expect(state.writes).toEqual([]);
    expect(state.errors).toContain("Invalid locale JSON response for fr\n");
  });

  it("rejects locale responses with a different JSON structure", async () => {
    const state = setup();
    state.deps.translateLocaleDep = async () => '{"other":"Bonjour"}';
    await expect(runLocaleMode(state.deps)).resolves.toBe(1);
    expect(state.writes).toEqual([]);
    expect(state.errors).toContain("Invalid locale JSON response for fr\n");
  });

  it("updates progress when a locale file cannot be written", async () => {
    const state = setup();
    state.deps.fsDep.writeFile = async () => {
      throw Error("write failed");
    };
    await expect(runLocaleMode(state.deps)).resolves.toBe(1);
    expect(state.errors).toContain("Failed to translate fr\n");
    expect(state.updates).toContain("fr");
  });

  it("limits concurrent locale translations to five", async () => {
    const state = setup();
    state.deps.locales = ["a", "b", "c", "d", "e", "f", "g"];
    let active = 0;
    let maximum = 0;
    state.deps.translateLocaleDep = async () => {
      active += 1;
      maximum = Math.max(maximum, active);
      await Promise.resolve();
      active -= 1;
      return '{"en":"Hello"}';
    };
    await expect(runLocaleMode(state.deps)).resolves.toBe(0);
    expect(maximum).toBe(5);
  });
});
