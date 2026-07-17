import "@testing-library/jest-dom";

// Mock environment variables
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-key";
process.env.ANTHROPIC_API_KEY = "test-anthropic-key";
process.env.OPENAI_API_KEY = "test-openai-key";
process.env.RESEND_API_KEY = "test-resend-key";
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
process.env.APP_SECRET = "test-secret-min-32-chars-long-enough";
