#!/bin/sh
# Runs before the app starts inside Docker.
set -e
exec "$@"
