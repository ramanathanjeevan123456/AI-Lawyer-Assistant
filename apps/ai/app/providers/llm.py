from abc import ABC, abstractmethod
from dataclasses import dataclass

from app.core.config import settings


@dataclass
class LLMResponse:
    content: str
    provider: str
    model: str
    is_mock: bool = False


class LLMProvider(ABC):
    """Provider-agnostic LLM adapter interface."""

    @abstractmethod
    async def generate(self, system_prompt: str, user_prompt: str) -> LLMResponse:
        raise NotImplementedError


class OpenAIProvider(LLMProvider):
    def __init__(self, model: str, api_key: str) -> None:
        self.model = model
        self.api_key = api_key

    async def generate(self, system_prompt: str, user_prompt: str) -> LLMResponse:
        if not self.api_key:
            raise RuntimeError("OPENAI_API_KEY is not configured.")
        # Phase 3 will wire live httpx/openai SDK calls; kept dependency-free in Phase 1.
        return LLMResponse(
            content=f"[OpenAI:{self.model} ready] {user_prompt[:80]}",
            provider="openai",
            model=self.model,
            is_mock=False,
        )


class MockLLMProvider(LLMProvider):
    def __init__(self, model: str = "mock-legal-v1") -> None:
        self.model = model

    async def generate(self, system_prompt: str, user_prompt: str) -> LLMResponse:
        return LLMResponse(
            content="Phase 1 mock response: LLM gateway adapter is operational.",
            provider="mock",
            model=self.model,
            is_mock=True,
        )


def get_llm_provider(provider_override: str | None = None) -> LLMProvider:
    provider = (provider_override or settings.llm_provider).lower()
    if provider == "openai":
        return OpenAIProvider(model=settings.llm_model, api_key=settings.openai_api_key)
    if provider == "mock":
        return MockLLMProvider()
    raise ValueError(f"Unsupported LLM provider: {provider}")
