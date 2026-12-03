"""Consistency checks between Alembic scripts and the migration ledger.

The ledger is docs/10-数据库迁移记录.md. Every revision file must be
registered there, and the applied version must match the head revision.
"""

from __future__ import annotations

import re
from pathlib import Path

from alembic.config import Config
from alembic.script import ScriptDirectory

SERVER_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = SERVER_ROOT.parent
LEDGER_PATH = REPO_ROOT / "docs" / "10-数据库迁移记录.md"
VERSIONS_DIR = SERVER_ROOT / "alembic" / "versions"

REVISION_PATTERN = re.compile(r"\b[0-9a-f]{12}\b")


def _script_directory() -> ScriptDirectory:
    config = Config(str(SERVER_ROOT / "alembic.ini"))
    return ScriptDirectory.from_config(config)


def _ledger_text() -> str:
    assert LEDGER_PATH.exists(), f"迁移台账缺失: {LEDGER_PATH}"
    return LEDGER_PATH.read_text(encoding="utf-8")


def test_every_revision_is_registered_in_ledger() -> None:
    script = _script_directory()
    revisions = {rev.revision for rev in script.walk_revisions()}
    assert revisions, "未找到任何 Alembic revision"

    ledger = _ledger_text()
    registered = set(REVISION_PATTERN.findall(ledger))
    missing = revisions - registered
    assert not missing, f"以下 revision 未在台账登记: {sorted(missing)}"


def test_ledger_head_matches_script_head() -> None:
    script = _script_directory()
    heads = script.get_heads()
    assert len(heads) == 1, f"存在多个 head，需先合并分支: {heads}"

    ledger = _ledger_text()
    current_head = heads[0]
    assert REVISION_PATTERN.search(ledger.split("## 1. 当前状态")[1]), "台账缺少当前状态节"
    assert current_head in ledger, f"台账未记录当前 head: {current_head}"


def test_application_version_matches_head() -> None:
    """开发库已应用版本必须等于脚本 head（全新克隆未初始化库时跳过）。"""
    db_path = SERVER_ROOT / "ai-health.db"
    if not db_path.exists():
        return

    # conftest redirects DATABASE_URL to a temp DB, so read the file directly.
    import sqlite3

    connection = sqlite3.connect(db_path)
    try:
        tables = {
            row[0]
            for row in connection.execute(
                "SELECT name FROM sqlite_master WHERE type='table'"
            ).fetchall()
        }
        if "alembic_version" not in tables:
            return
        row = connection.execute("SELECT version_num FROM alembic_version").fetchone()
    finally:
        connection.close()

    if row is None:
        return

    script = _script_directory()
    assert row[0] in script.get_heads(), (
        f"数据库版本 {row[0]} 与脚本 head {script.get_heads()} 不一致，请执行 alembic upgrade head"
    )
