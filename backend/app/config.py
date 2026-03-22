from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "sqlite+aiosqlite:///./restaurant.db"
    cors_origins: list[str] = ["http://localhost:3000", "http://localhost:5173"]
    no_show_timeout_min: int = 15
    default_reservation_duration_min: int = 90


settings = Settings()
