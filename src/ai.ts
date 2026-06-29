import Cerebras from '@cerebras/cerebras_cloud_sdk';

const cerebras = new Cerebras();

export async function ask(system: string, prompt: string): Promise<string> {
  const stream = await cerebras.chat.completions.create({
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: prompt }
    ],
    model: 'gemma-4-31b',
    stream: true,
    max_completion_tokens: 32768,
    temperature: 0.2,
    top_p: 1
  });

  let result = '';
  for await (const chunk of stream) {
    result += chunk.choices[0]?.delta?.content || '';
  }
  return result;
}
