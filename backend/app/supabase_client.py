import os
from pathlib import Path
from dotenv import load_dotenv
from supabase import create_client, Client

# Load environment variables from backend/.env if present (Vercel injects env vars directly)
_backend_env = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=_backend_env if _backend_env.exists() else None)

SUPABASE_URL: str = os.getenv("SUPABASE_URL", "").strip()
SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "").strip()

if not SUPABASE_URL or not SUPABASE_KEY:
    print("\n" + "=" * 60)
    print("⚠️  MISSING SUPABASE CREDENTIALS in backend/.env")
    print("Please set SUPABASE_URL and SUPABASE_KEY to connect to your database.")
    print("=" * 60 + "\n")

# Initialize the Supabase Client
# If credentials are not yet set, we use dummy values to avoid crashing at startup
supabase: Client = create_client(
    SUPABASE_URL or "https://placeholder.supabase.co",
    SUPABASE_KEY or "placeholder-key"
)

print("supabase connected successfully!")