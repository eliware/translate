async function loadCommandPrompt({ fsDep, pathDep, moduleDir }) {
  const promptPath = pathDep.join(moduleDir, "..", "prompt-commands.json");
  const raw = await fsDep.readFile(promptPath, "utf8");
  return JSON.parse(raw);
}

export default loadCommandPrompt;
