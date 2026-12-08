export interface Attachment {
  name: string;
  mimeType: string;
  /** R2 object key (preferred: survives reloads). */
  key?: string;
  /** Base64 bytes, used when the file could not be stored. */
  data?: string;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
  attachments?: Attachment[];
}

export type ModelId = "auto" | "gemini-2.5-flash" | "gemini-2.5-pro" | "gpt-oss-120b";
export type HarnessMode = "auto" | "plan" | "manual";
