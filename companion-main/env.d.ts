declare namespace NodeJS {
  interface ProcessEnv {
    SUPABASE_SERVICE_ROLE_KEY: string;
    NEXT_PUBLIC_SUPABASE_URL: string;
    NEXT_PUBLIC_SUPABASE_ANON_KEY: string;

    GROQ_API_KEY: string;       // <-- add this
    GROQ_CHAT_MODEL: string;    // <-- add this
    HF_API_KEY: string;         // <-- add this
    HF_EMBED_URL: string;       // <-- add this
    HF_EMBED_MODEL: string;     // <-- add this
    HF_API_TOKEN: string;       // <-- add this
    HF_EMOTION_MODEL?: string;  // <-- add this
  }
}
