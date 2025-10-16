#!/bin/bash

# export http_proxy=<YOUR_PROXY>
# export https_proxy=<YOUR_PROXY>

uv run uvicorn app.main:app --reload
