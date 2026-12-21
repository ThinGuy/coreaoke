"""Make sure the booth works independently of the stage and cannot receive photos."""

from pathlib import Path

import pytest
from flask import Flask

from coreaoke.lib.branding import get_branding
from coreaoke.routes.booth import booth_bp


@pytest.fixture()
def client(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.delenv("COREAOKE_LOCKDOWN", raising=False)
    monkeypatch.setenv("COREAOKE_APP_NAME", "Sprint <Live>")
    root = Path(__file__).resolve().parents[2] / "coreaoke"
    app = Flask(__name__, root_path=str(root))
    app.context_processor(get_branding)
    app.register_blueprint(booth_bp)
    return app.test_client()


def test_standalone_booth(client) -> None:
    response = client.get("/booth")
    assert response.status_code == 200
    assert b"Sprint &lt;Live&gt;" in response.data
    assert b"socket.io" not in response.data
    assert b'capture="user"' in response.data
    assert "connect-src 'none'" in response.headers["Content-Security-Policy"]
    assert "microphone=()" in response.headers["Permissions-Policy"]
    assert client.post("/booth", data=b"photo").status_code == 405


def test_booth_respects_lockdown(client, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("COREAOKE_LOCKDOWN", "true")
    assert client.get("/booth").status_code == 403
