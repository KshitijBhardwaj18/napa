import { readFileSync } from 'node:fs';

export const fallbackPrompts = {
  getChatAgentPrompt: () => {
    const chatAgentPrompt = readFileSync(`src/chat/prompts/chat-agent.md`, 'utf8');
    return chatAgentPrompt;
  },
};
