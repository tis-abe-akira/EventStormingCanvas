# Backend Setup Guide

This guide describes how to set up the backend environment for the Event Stormer application.

## Prerequisites

- Python 3.11 or later
- uv (package manager) - already installed

## Setup Steps

1. Create backend directory and navigate to it:
```bash
mkdir backend
cd backend
```

2. Initialize the project using uv:
```bash
uv init
```
This will create a `pyproject.toml` file with basic project configuration.

3. If you're behind a corporate proxy, create a `set-proxy.sh` script:
```bash
touch set-proxy.sh
```

4. Add the following content to `set-proxy.sh`:
```bash
#!/bin/bash

export http_proxy=<YOUR_PROXY>
export https_proxy=<YOUR_PROXY>
```

5. Make the script executable and set the proxy environment variables:
```bash
chmod +x set-proxy.sh
source ./set-proxy.sh
```

6. Create a `.gitignore` file:
```bash
cat << EOF > .gitignore
# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
.env
.venv/
venv/
ENV/

# IDE
.idea/
.vscode/
*.swp
*.swo

# Project specific
.env
.env.local
.env.*.local

# Logs
*.log
EOF
```

7. Install dependencies using uv add:
```bash
uv add fastapi "uvicorn[standard]" langgraph langchain langchain-openai python-dotenv
```


8. run server

```console
./run-server.sh

```
