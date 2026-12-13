import setTargetLocale from "./target-locale.mjs";

function preparePromptForLocale(promptObj, locale) {
  return setTargetLocale(JSON.parse(JSON.stringify(promptObj)), locale);
}

export default preparePromptForLocale;
