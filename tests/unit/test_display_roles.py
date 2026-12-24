"""Only an eligible stage client can own playback and network mirrors are silent."""

from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from coreaoke.routes import socket_events as events


class Socket:
    def __init__(self):
        self.handlers = {}
        self.emit = MagicMock()

    def on(self, name):
        def register(handler):
            self.handlers[name] = handler
            return handler

        return register


@pytest.fixture
def display_sessions(monkeypatch):
    socket = Socket()
    request = SimpleNamespace(sid="")
    karaoke = MagicMock()
    monkeypatch.setattr(events, "request", request)
    monkeypatch.setattr(events, "get_karaoke_instance", lambda: karaoke)
    monkeypatch.setattr(events, "splash_connections", {})
    monkeypatch.setattr(events, "primary_candidates", set())
    monkeypatch.setattr(events, "master_splash_id", None)
    monkeypatch.setattr(events, "pending_master_timeout", None)
    monkeypatch.setattr(events.threading, "Timer", MagicMock())
    events.setup_socket_events(socket, MagicMock())

    def send(sid, action, *args):
        request.sid = sid
        return socket.handlers[action](*args)

    return socket, karaoke, send


def test_signage_and_mirror_never_own_audio(display_sessions):
    socket, _, send = display_sessions
    send("lobby", "register_splash", {"channel": "lobby"})
    send("queue", "register_splash", {"channel": "queue"})
    send("mirror", "register_splash", {"channel": "main", "role": "mirror"})
    assert events.master_splash_id is None
    send("stage", "register_splash", {"channel": "main", "role": "primary"})
    assert events.master_splash_id == "stage"
    send("stage", "register_splash", {"channel": "main", "role": "primary"})
    socket.emit.assert_called_with("splash_role", "master", room="stage")
    assert events.display_summary() == {"primary": 1, "mirrors": 1, "queue": 1, "lobby": 1}
    send("stage", "disconnect")
    assert events.master_splash_id is None
    send("replacement", "register_splash", {"channel": "main"})
    assert events.master_splash_id == "replacement"


def test_only_eligible_stage_promoted(display_sessions):
    socket, _, send = display_sessions
    send("stage", "register_splash", {"channel": "main"})
    send("mirror", "register_splash", {"channel": "main", "role": "mirror"})
    send("second", "register_splash", {"channel": "main"})
    send("stage", "disconnect")
    assert events.master_splash_id == "second"
    socket.emit.assert_called_with("splash_role", "master", room="second")


def test_mirror_cannot_start_end_or_set_song_position(display_sessions):
    _, karaoke, send = display_sessions
    send("stage", "register_splash", {"channel": "main"})
    send("mirror", "register_splash", {"channel": "main", "role": "mirror"})
    pc = karaoke.playback_controller
    pc.now_playing_position = 0
    send("mirror", "start_song")
    send("mirror", "end_song", "complete")
    send("mirror", "playback_position", 50)
    send("stage", "playback_position", float("nan"))
    assert pc.now_playing_position == 0
    pc.start_song.assert_not_called()
    pc.end_song.assert_not_called()
    send("stage", "start_song")
    send("stage", "playback_position", 5.5)
    send("stage", "end_song", "complete")
    assert pc.now_playing_position == 5.5
    pc.start_song.assert_called_once()
    pc.end_song.assert_called_once_with("complete")
