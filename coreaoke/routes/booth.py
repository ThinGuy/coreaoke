"""Serve the self-contained camera page without joining a playback session."""

from flask import Blueprint, Response, abort, make_response, render_template

from coreaoke.lib.branding import get_lockdown

booth_bp = Blueprint("booth", __name__)


@booth_bp.get("/booth")
def booth() -> Response:
    """Keep capture on the device, with no upload, socket or microphone access."""
    if get_lockdown():
        abort(403)
    response = make_response(render_template("booth.html"))
    response.headers["Permissions-Policy"] = "camera=(self), microphone=(), geolocation=()"
    response.headers["Content-Security-Policy"] = (
        "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; "
        "img-src 'self' blob:; media-src blob: 'self'; connect-src 'none'; "
        "base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
    )
    response.headers["Cache-Control"] = "no-store"
    return response
