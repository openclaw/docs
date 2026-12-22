"""Validate explicit workflow inputs before argparse turns empty paths into Path('.')."""

import argparse
import sys


def parse_cli_args(parser: argparse.ArgumentParser) -> argparse.Namespace:
    args = sys.argv[1:]
    for index, token in enumerate(args):
        name, separator, value = token.partition("=")
        if name.startswith("--") and separator and not value.strip():
            parser.error(f"{name} requires a non-empty value")
        if not token.strip():
            option = args[index - 1] if index else "argument"
            parser.error(f"{option} requires a non-empty value")
    return parser.parse_args(args)
