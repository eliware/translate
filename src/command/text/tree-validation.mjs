import isRecord from "../../record.mjs";
import collectLocalizationIssues from "./localizations.mjs";
import validateText from "./values.mjs";

function collectCommandTextIssues(command, path, issues, isChatInput) {
  if (!isRecord(command)) return;
  validateText(command.name, `${path}.name`, 32, issues, isChatInput);
  collectLocalizationIssues(
    command.name_localizations,
    `${path}.name_localizations`,
    32,
    issues,
    isChatInput,
  );
  if (Object.hasOwn(command, "description")) {
    validateText(command.description, `${path}.description`, 100, issues);
  }
  collectLocalizationIssues(
    command.description_localizations,
    `${path}.description_localizations`,
    100,
    issues,
  );
  if (Array.isArray(command.options)) {
    command.options.forEach((option, index) =>
      collectCommandTextIssues(option, `${path}.options[${index}]`, issues, isChatInput),
    );
  }
}

function validateCommandTextTree(command) {
  const issues = [];
  collectCommandTextIssues(command, "command", issues, isRecord(command) && command.type === 1);
  return issues;
}

export default validateCommandTextTree;
