from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.apps.account.router import router as account_router
from app.apps.items.router import router as items_router
from app.core.config import get_settings


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    settings = get_settings()

    application = FastAPI(
        title=settings.APP_NAME,
        debug=settings.DEBUG,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @application.get("/health", tags=["health"])
    async def health_check() -> dict[str, str]:
        return {"status": "ok"}

    application.include_router(items_router, prefix="/api/v1")
    application.include_router(account_router, prefix="/api/v1")
    return application


app = create_app()
