"""Hermes Mission Glass — agent half.

This plugin is a desktop theme only; everything lives in ``desktop/plugin.js``.
The agent half registers nothing, so the agent's tools and prompts are untouched.
"""


def register(ctx):  # noqa: ARG001 - nothing to register on the agent side
    return None


__all__ = ["register"]
