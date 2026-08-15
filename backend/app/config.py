import os
from pathlib import Path

def _load_env_file():
    base_dir = Path(__file__).resolve().parent.parent
    env_paths = [
        base_dir / ".env",
        base_dir.parent / ".env"
    ]
    for env_path in env_paths:
        if env_path.exists():
            try:
                with open(env_path, "r", encoding="utf-8") as f:
                    for line in f:
                        line = line.strip()
                        if line and not line.startswith("#") and "=" in line:
                            k, v = line.split("=", 1)
                            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))
            except Exception:
                pass

_load_env_file()

class Settings:
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "https://wjmzujdbjbzrfsxtlujw.supabase.co")
    SUPABASE_SERVICE_ROLE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
    NVIDIA_API_KEY: str = os.getenv("NVIDIA_API_KEY", "")
    NVIDIA_MODEL: str = os.getenv("NVIDIA_MODEL", "nvidia/nemotron-3-nano-30b-a3b")
    NVIDIA_BASE_URL: str = "https://integrate.api.nvidia.com/v1"

settings = Settings()
