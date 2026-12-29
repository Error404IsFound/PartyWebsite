# Shelly, the AI Assistant

Shelly is a small AI assistant that runs on your own computer. It is a React app built with Vite that talks to a local language model through LM Studio, so your chats stay on your machine and you don't need a cloud API key.

## What Shelly can currently do

- Chat with a local language model, with replies shown as they are generated
- Remember the conversation so you can pick up where you left off
- Run fully offline once your model is downloaded

## Built with

- [React](https://react.dev/) for the interface
- [LM Studio](https://lmstudio.ai/) to run the model locally through its OpenAI-compatible server
- ESLint and Prettier for code style
- [gemma-4-26b-a4b-qat](https://huggingface.co/google/gemma-4-26B-A4B-it-qat-q4_0-unquantized) is used as the LLM for Shelly. It is a 26B "mixture of experts" model that only activates about 4B parameters per token, so it runs faster than a dense model of the same size., and this was used due to hardware constrictions.

## Project structure

```
ShellyTheAiAssistant/
├── public/          Static files served as-is
├── scripts/         Helper scripts for the project
├── src/             The React app (components, logic, styles)
├── index.html       App entry point
├── vite.config.js   Vite settings
├── eslint.config.js ESLint rules
└── package.json     Dependencies and npm scripts
```

## Future Work

Shelly will keep growing. Here is what's planned next:

- [ ] Finalize the frontend design
- [ ] Add reminders that notify the user
- [ ] Add voice assistance
- [ ] Add a notes feature

## Contributing

Ideas and bug reports are welcome. Open an issue, or fork the repo and send a pull request. Please run `npm run lint` before you submit.
