export enum Sender {
  USER = 'user',
  AI = 'ai'
}

export interface Message {
  id: string;
  sender: Sender;
  text: string;
  timestamp: number;
}

export interface GenAIResponse {
  mermaid: string;
  code: string;
  latex: string;
  explanation: string;
}

export interface AppState {
  mermaidCode: string;
  generatedCode: string;
  mathFormula: string;
  isProcessing: boolean;
  messages: Message[];
}
