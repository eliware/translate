# [![eliware.org](https://eliware.org/logos/brand.png)](https://discord.gg/M6aTR9eTwN)

## @eliware/translate [![npm](https://img.shields.io/npm/v/@eliware/translate)](https://www.npmjs.com/package/@eliware/translate) [![License](https://img.shields.io/github/license/eliware/translate)](https://github.com/eliware/translate/blob/main/LICENSE) [![CI](https://github.com/eliware/translate/actions/workflows/ci.yaml/badge.svg)](https://github.com/eliware/translate/actions/workflows/ci.yaml)

Translates locale JSON files and Discord command manifests with OpenAI through a Node.js command-line tool.

## Table of Contents

- [Features](#features)
- [Requirements](#requirements)
- [Setup](#setup)
- [Usage](#usage)
- [Development](#development)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Security](#security)
- [Configuration](#configuration)
- [Commands](#commands)
- [Exit codes](#exit-codes)
- [Support](#support)
- [Links](#links)
- [License](#license)

## Features

Translate locale JSON files and Discord application command manifests with OpenAI. Preview target files before a write run.

## Requirements

Use Node.js 26 or later. Create an OpenAI API key before a write run.

## Setup

Install the package with `npm install -g @eliware/translate`. For a write run, create `.env` in the installed package root and set `OPENAI_API_KEY`. Read the [user guide](docs/user-guide.md) for global and local install paths.

## Usage

From the target repository root, run `translate --dry-run` to list target files. Run `translate --yes` to send requests and write translations.
Use `translate --file path/to/commands.json --yes` to translate one command manifest. Read the [user guide](docs/user-guide.md) and [release notes](RELEASE_NOTES.md).

## Development

Read [AGENTS.md](AGENTS.md), [the documentation index](docs/README.md), and [the specifications index](specs/README.md) before you change files.
Keep locale and command prompts in the repository root. Write generated translations in the target repository.

## Testing

Run `npm test` before handoff. It runs repository checks through `eliware-test`.

## Troubleshooting

If the CLI reports a missing API key, set `OPENAI_API_KEY` in `.env`.
If a manifest fails validation, check the command fields and localization keys against Discord rules.

## Security

The CLI sends source JSON and prompt text to OpenAI. Send only data that you can share with OpenAI.
Keep API keys and private locale data out of Git.

## Configuration

Set `OPENAI_API_KEY` in `.env`. The value has no default and is required for write runs.
Preview runs do not require an API key. Write runs require `.env` in the package root. The process environment can supply the key.

## Commands

| Command                         | Purpose                                                                   |
| ------------------------------- | ------------------------------------------------------------------------- |
| `translate`                     | Show usage without reading configuration or calling OpenAI.               |
| `translate --help`              | Show usage without reading configuration or calling OpenAI.               |
| `translate --version`           | Show the package version without reading configuration or calling OpenAI. |
| `translate --dry-run`           | List target files without API calls or writes.                            |
| `translate --yes`               | Translate detected locale files or command manifests and write results.   |
| `translate --file <path> --yes` | Translate one command manifest.                                           |
| `translate --debug`             | Show details for translation errors.                                      |

Add `--yes` before a write run. The CLI reports invalid arguments and exits with code `1`.

## Exit codes

The CLI exits with code `0` when it completes or shows help and version information. It exits with code `1` when configuration or translation fails.

## Support

For help, questions, or to chat with the author and community, visit:

[![Discord](https://eliware.org/logos/discord_96.png)](https://discord.gg/M6aTR9eTwN)[![eliware.org](https://eliware.org/logos/eliware_96.png)](https://discord.gg/M6aTR9eTwN)

**[eliware.org on Discord](https://discord.gg/M6aTR9eTwN)**

## Links

- [Home Page](https://eliware.org)
- [GitHub Org](https://github.com/eliware)
- [GitHub Repo](https://github.com/eliware/translate)
- [Bug Reports](https://github.com/eliware/translate/issues)
- [npm](https://www.npmjs.com/package/@eliware/translate)
- [Discord](https://discord.gg/M6aTR9eTwN)

## License

[MIT © Eliware](LICENSE)
