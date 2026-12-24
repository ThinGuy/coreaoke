"""The built-in costume choice must not change custom backgrounds or file ranges."""

from unittest.mock import patch

from coreaoke.lib import get_platform


def test_select_installed_costume(tmp_path):
    default = tmp_path / "bg-video.mp4"
    gaga = tmp_path / "bg-video-gaga.mp4"
    powers = tmp_path / "bg-video-powers.mp4"
    default.touch()
    gaga.touch()
    powers.touch()
    with patch.object(get_platform, "get_bg_video_path", return_value=str(default)):
        assert get_platform.select_intro(str(default), "gaga") == "gaga"
        assert get_platform.select_intro(str(default), "powers") == "powers"
        assert get_platform.intro_video_path(str(default), "powers") == str(powers)
        assert get_platform.select_intro(str(default), "stardust") in {"elvobis", "gaga", "powers"}
        assert get_platform.intro_video_path(str(default), "gaga") == str(gaga)
        assert get_platform.intro_video_path(str(default), "mercury") == str(default)
        assert get_platform.intro_video_path(str(default), "../../secret") == str(default)


def test_custom_background_is_untouched(tmp_path):
    default = tmp_path / "bg-video.mp4"
    custom = tmp_path / "my-event.mp4"
    default.touch()
    custom.touch()
    with patch.object(get_platform, "get_bg_video_path", return_value=str(default)):
        assert get_platform.select_intro(str(custom), "gaga") is None
        assert get_platform.intro_video_path(str(custom), "gaga") == str(custom)
        assert get_platform.select_intro(None) is None
        assert get_platform.intro_video_path(None, "gaga") is None
