"""Check kiosk settings as the CLI and snap wrapper supply them."""

import logging
import sys
from pathlib import Path
from unittest.mock import patch

import pytest

from coreaoke.lib.args import parse_coreaoke_args
from coreaoke.lib.branding import get_logo_position


@pytest.mark.parametrize(
    ("setting", "option", "expected"),
    [
        (None, [], "center"),
        ("bottom-right", [], "bottom-right"),
        ("top-left", ["--logo-position", "center"], "center"),
        ("center", ["--logo-position", "top-center"], "top-center"),
        ("invalid", [], "center"),
    ],
)
def test_logo_position_precedence(
    monkeypatch: pytest.MonkeyPatch, setting: str | None, option: list[str], expected: str
) -> None:
    if setting is None:
        monkeypatch.delenv("COREAOKE_LOGO_POSITION", raising=False)
    else:
        monkeypatch.setenv("COREAOKE_LOGO_POSITION", setting)
    monkeypatch.setattr(sys, "argv", ["coreaoke", *option])
    assert parse_coreaoke_args().logo_position == expected
    assert get_logo_position() == expected


@pytest.mark.parametrize(
    ("option", "expected"),
    [
        ([], logging.INFO),
        (["--log-level", "DEBUG"], logging.DEBUG),
        (["--log-level", "warning"], logging.WARNING),
        (["-l", "40"], logging.ERROR),
        (["-l", "15"], 15),
    ],
)
def test_numeric_and_named_log_levels(
    monkeypatch: pytest.MonkeyPatch, option: list[str], expected: int
) -> None:
    monkeypatch.setattr(sys, "argv", ["coreaoke", *option])
    assert parse_coreaoke_args().log_level == expected


def test_invalid_log_level_rejected_at_startup(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.setattr(sys, "argv", ["coreaoke", "--log-level", "bogus"])
    with pytest.raises(SystemExit) as error:
        parse_coreaoke_args()
    assert error.value.code == 2
    assert "--log-level" in capsys.readouterr().err


@pytest.mark.parametrize("timeout", [None, 0, 600])
def test_screensaver_timeout_reaches_player(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path, timeout: int | None
) -> None:
    args = ["coreaoke", "--headless", "--download-path", str(tmp_path)]
    if timeout is not None:
        args.extend(["--screensaver-timeout", str(timeout)])
    monkeypatch.setattr(sys, "argv", args)
    # Importing the application normally patches the whole process for gevent.
    with patch("gevent.monkey.patch_all"):
        from coreaoke import app

    class StopBeforePlayback(Exception):
        pass

    with (
        patch.object(app, "is_ffmpeg_installed", return_value=True),
        patch.object(app, "has_js_runtime", return_value=True),
        patch.object(app.karaoke, "Karaoke", side_effect=StopBeforePlayback) as player,
        pytest.raises(StopBeforePlayback),
    ):
        app.main()
    assert player.call_args.kwargs["screensaver_timeout"] == timeout
