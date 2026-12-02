"""Tests for configuration settings validation."""

import pytest

from app.core.settings import Settings


def test_settings_default_values() -> None:
    """Verify default setting values and helpers."""
    settings = Settings(
        env="local",
        run_mode="all",
        log_level="INFO",
    )
    assert settings.is_local is True
    assert settings.is_production is False
    assert settings.is_test is False
    assert settings.redis_key_prefix == "dm:"
    assert "http://localhost:3000" in settings.cors_origins


def test_settings_cors_origins_parsing() -> None:
    """Verify comma-separated cors string parses into a list."""
    settings = Settings(
        env="production",
        cors_origins="https://devmind.warishlabs.in, https://app.devmind.warishlabs.in",  # type: ignore[arg-type]
    )
    assert settings.is_production is True
    assert settings.cors_origins == [
        "https://devmind.warishlabs.in",
        "https://app.devmind.warishlabs.in",
    ]


def test_settings_environment_modes() -> None:
    """Verify environment checks for staging and test."""
    staging = Settings(env="staging")
    assert staging.env == "staging"
    assert staging.is_production is False

    test = Settings(env="test")
    assert test.is_test is True


def test_settings_redis_url_empty_alias_fallthrough(monkeypatch: pytest.MonkeyPatch) -> None:
    """Empty DEVMIND_REDIS_URL should fall through to REDIS_URL before defaulting to localhost."""
    monkeypatch.setenv("DEVMIND_REDIS_URL", "")
    monkeypatch.setenv("REDIS_URL", "rediss://default:secret@example.upstash.io:6379")
    monkeypatch.delenv("UPSTASH_REDIS_URL", raising=False)

    settings = Settings(env="production")
    assert settings.redis_url == "rediss://default:secret@example.upstash.io:6379"


def test_settings_redis_url_strips_quotes(monkeypatch: pytest.MonkeyPatch) -> None:
    """Surrounding quotes in DEVMIND_REDIS_URL should be stripped."""
    monkeypatch.setenv("DEVMIND_REDIS_URL", '"rediss://default:secret@example.upstash.io:6379"')

    settings = Settings(env="production")
    assert settings.redis_url == "rediss://default:secret@example.upstash.io:6379"


def test_settings_redis_url_rejects_http_rest_url() -> None:
    """HTTP/HTTPS Upstash REST URLs should be rejected with a clear error."""
    with pytest.raises(ValueError, match="standard Redis protocol"):
        Settings(env="production", redis_url="https://example.upstash.io")
