export type Persona = 'jekyll' | 'hyde' | 'split' | 'spectrum';

export interface SplitResponse {
  jekyll: string;
  hyde: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'jekyll' | 'hyde' | 'split' | 'spectrum' | 'system';
  text: string;
  splitResponses?: SplitResponse;
  spectrumRatio?: number; // 0 = 100% Jekyll, 100 = 100% Hyde
  timestamp: number;
  personaAtSend?: Persona;
}

export interface PersonalityEvolution {
  jekyllHydeAgreementCount: number;
  totalExchanges: number;
  hydeSincerityUnlocked: boolean;
  jekyllToughnessUnlocked: boolean;
}

export interface DilemmaPrompt {
  id: string;
  title: string;
  category: 'Relationships' | 'Career' | 'Bad Habits' | 'Money' | 'Impulses';
  prompt: string;
}
