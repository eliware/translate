import validateText from "../../../src/command/text/values.mjs";

describe("collectTextIssues", () => {
  it("checks text type, empty values, and maximum length", () => {
    const issues = [];
    validateText(3, "command.name", 32, issues);
    validateText("", "command.description", 100, issues);
    validateText("x".repeat(33), "command.name_localizations.fr", 32, issues);
    expect(issues).toEqual([
      "command.name must be text.",
      "command.description must not be empty.",
      "command.name_localizations.fr must have no more than 32 characters.",
    ]);
  });
});

describe("collectCommandNameIssues", () => {
  it("checks Discord chat input name characters and lowercase forms", () => {
    const issues = [];
    validateText("Hello world!", "command.name", 32, issues, true);
    expect(issues).toEqual([
      "command.name contains characters that Discord does not allow in chat input names.",
      "command.name must use lowercase letters when lowercase forms exist.",
    ]);
  });

  it("allows valid lowercase names in supported scripts", () => {
    const issues = [];
    validateText("hello-नमस्ते", "command.name", 32, issues, true);
    validateText("こんにちは", "command.name", 32, issues, true);
    expect(issues).toEqual([]);
  });
});
