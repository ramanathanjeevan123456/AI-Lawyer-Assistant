from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    ai_service_port: int = 8000
    internal_service_hmac_secret: str = "dev-hmac-secret-change-in-production-64chars"

    # Configurable providers (OpenAI default; mock supported for offline/Phase 1 tests)
    llm_provider: str = "openai"
    llm_model: str = "gpt-4o-mini"
    llm_temperature: float = 0.2
    openai_api_key: str = ""
    gemini_api_key: str = ""
    anthropic_api_key: str = ""

    embedding_provider: str = "openai"
    embedding_model: str = "text-embedding-3-small"

    vector_provider: str = "qdrant"
    qdrant_url: str = "http://localhost:6333"


settings = Settings()
