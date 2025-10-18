declare module 'prompt' {
  interface PromptSchema {
    name: string;
    description?: string;
    type?: string;
    required?: boolean;
    default?: string | boolean | number;
    before?: (value: any) => any;
    pattern?: RegExp;
    message?: string;
  }

  interface PromptResult {
    [key: string]: any;
  }

  interface PromptStatic {
    start(): void;
    get(schema: PromptSchema[], callback?: (err: any, result: PromptResult) => void): Promise<PromptResult>;
    message: string;
    delimiter: string;
  }

  const prompt: PromptStatic;
  export default prompt;
}

