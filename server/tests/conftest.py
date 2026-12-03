"""pytest configuration.

Each test run uses an isolated temporary SQLite database, so tests are
repeatable and never pollute the development database.
"""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

# app.db.base creates the SQLAlchemy engine at import time, so the database
# URL must be overridden before any app module is imported.
_TEST_DB_DIR = Path(tempfile.mkdtemp(prefix="ai-health-test-"))
os.environ["DATABASE_URL"] = f"sqlite:///{_TEST_DB_DIR / 'test.db'}"
os.environ["WECHAT_DEV_LOGIN_ENABLED"] = "true"

from app.db.base import engine  # noqa: E402
from app.models import Base  # noqa: E402

# Tests use TestClient without a context manager, so the app lifespan that
# normally creates tables does not run. Create the schema explicitly.
Base.metadata.create_all(bind=engine)
