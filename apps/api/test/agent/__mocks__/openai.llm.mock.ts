export function createOpenAIMock(sequence: Array<{ toolCalls?: unknown[]; content?: string }>) {
  let call = 0;
  return {
    chat: {
      completions: {
        create: async () => {
          const step = sequence[Math.min(call, sequence.length - 1)];
          call += 1;
          return {
            choices: [
              {
                message: {
                  content: step.content ?? null,
                  tool_calls: step.toolCalls ?? null,
                },
              },
            ],
          };
        },
      },
    },
  };
}
