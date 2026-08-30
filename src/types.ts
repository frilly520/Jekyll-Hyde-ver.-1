export type Persona = 'jekyll' | 'hyde' | 'split' | 'spectrum';

export interface SplitResponse {
  jekyll: string;
  hyde: string;
}

export interface AttachedImage {
  url: string; // base64 data url or image url
  mimeType: string;
  name?: string;
}

export interface GeneratedImageInfo {
  url: string;
  prompt: string;
  style?: 'trash-polka' | 'victorian' | 'split' | 'custom';
  aspectRatio?: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
  authorPersona?: 'jekyll' | 'hyde' | 'split' | 'user';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'jekyll' | 'hyde' | 'split' | 'spectrum' | 'system';
  text: string;
  image?: AttachedImage;
  generatedImage?: GeneratedImageInfo;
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
