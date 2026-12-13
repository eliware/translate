import validateCommandTextTree from "./text/tree-validation.mjs";

function validateCommandText(command) {
  return validateCommandTextTree(command);
}

export default validateCommandText;
