"""Verify that only real player screens can drive song progression."""

from types import SimpleNamespace
from unittest.mock import Mock

import pytest
from flask import Flask
from flask_socketio import SocketIO, SocketIOTestClient

from coreaoke.routes import socket_events


@pytest.fixture
def stage(monkeypatch: pytest.MonkeyPatch) -> SimpleNamespace:
    app = Flask(__name__)
    app.config.update(TESTING=True, SECRET_KEY="test", KARAOKE_INSTANCE=Mock())
    server = SocketIO(app, async_mode="threading")
    timer = Mock()
    monkeypatch.setattr(socket_events, "threading", SimpleNamespace(Timer=timer))
    monkeypatch.setattr(socket_events, "splash_connections", {})
    monkeypatch.setattr(socket_events, "master_splash_id", None)
    monkeypatch.setattr(socket_events, "pending_master_timeout", None)
    monkeypatch.setattr(socket_events, "_app", None)
    socket_events.setup_socket_events(server, app)

    def connect(channel: str | None = "main") -> SocketIOTestClient:
        client = server.test_client(app)
        if channel is None:
            client.emit("register_splash")
        else:
            client.emit("register_splash", {"channel": channel})
        return client

    return SimpleNamespace(
        connect=connect, timer=timer, playback=app.config["KARAOKE_INSTANCE"].playback_controller
    )


def roles(client: SocketIOTestClient) -> list[str]:
    return [m["args"][0] for m in client.get_received() if m["name"] == "splash_role"]


def test_signage_cannot_become_master_or_control_playback(stage: SimpleNamespace) -> None:
    queue = stage.connect("queue")
    lobby = stage.connect("lobby")
    player = stage.connect()
    second = stage.connect()
    assert roles(player) == ["master"]
    assert roles(second) == ["slave"]
    for client in (queue, lobby, second):
        client.emit("start_song")
        client.emit("end_song", "complete")
    stage.playback.start_song.assert_not_called()
    stage.playback.end_song.assert_not_called()
    player.emit("start_song")
    stage.playback.start_song.assert_called_once_with()
    player.disconnect()
    assert roles(second) == ["master"]
    assert not roles(queue) and not roles(lobby)
    stage.timer.assert_not_called()
    second.emit("end_song", "complete")
    stage.playback.end_song.assert_called_once_with("complete")


def test_signage_does_not_cancel_player_reconnection_window(stage: SimpleNamespace) -> None:
    player = stage.connect()
    stage.connect("lobby")
    player.disconnect()
    stage.timer.return_value.start.assert_called_once_with()
    stage.connect("queue")
    stage.timer.return_value.cancel.assert_not_called()
    replacement = stage.connect()
    assert roles(replacement) == ["master"]
    stage.timer.return_value.cancel.assert_called_once_with()
    stage.playback.end_song.assert_not_called()


def test_signage_alone_does_not_keep_song_running(stage: SimpleNamespace) -> None:
    player = stage.connect()
    stage.connect("queue")
    player.disconnect()
    seconds, expire = stage.timer.call_args.args
    assert seconds == 5
    expire()
    stage.playback.end_song.assert_called_once_with("splash screen closed")


def test_legacy_and_repeated_registration_keep_current_role(stage: SimpleNamespace) -> None:
    player = stage.connect(None)
    assert roles(player) == ["master"]
    player.emit("register_splash", {"channel": "main"})
    assert roles(player) == ["master"]
    assert len(socket_events.splash_connections) == 1
