// Worker logic for translation
// Accepts callOpenAI as dependency for testability
async function translateLocale({ locale, promptObj, apiKey, callOpenAIDep } = {}) {
  const callOpenAIImpl = callOpenAIDep || (await import("./openai.mjs")).default;
  const response = await callOpenAIImpl({
    promptObj,
    targetLocale: locale,
    apiKey,
  });
  return response;
}

export default translateLocale;
