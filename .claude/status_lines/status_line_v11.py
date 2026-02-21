#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = [
#     "python-dotenv",
# ]
# ///

"""
Status Line v11 - Context Window Usage + Real Costs from JSONL
Display: [Model] # [###---] | 42.5% used | ~115k left | $0.23 | session_id
Adds real cost tracking from Claude's JSONL session logs
"""

import json
import sys
import os
from pathlib import Path

try:
    from dotenv import load_dotenv

    load_dotenv()
except ImportError:
    pass  # dotenv is optional


# ANSI color codes
CYAN = "\033[36m"
GREEN = "\033[32m"
YELLOW = "\033[33m"
RED = "\033[31m"
BRIGHT_WHITE = "\033[97m"
DIM = "\033[90m"
BLUE = "\033[34m"
MAGENTA = "\033[35m"
RESET = "\033[0m"

# API pricing per million tokens (as of 2026) - input/output costs
PRICING = {
    "claude-opus-4-6": {"input": 15.0, "output": 75.0},
    "claude-opus-4-5": {"input": 15.0, "output": 75.0},
    "claude-opus": {"input": 15.0, "output": 75.0},
    "claude-sonnet-4-6": {"input": 3.0, "output": 15.0},
    "claude-sonnet-4-5-20250929": {"input": 3.0, "output": 15.0},
    "claude-sonnet": {"input": 3.0, "output": 15.0},
    "claude-haiku-4-5-20251001": {"input": 0.80, "output": 4.0},
    "claude-3-5-haiku-20241022": {"input": 0.80, "output": 4.0},
    "claude-haiku": {"input": 0.80, "output": 4.0},
}


def get_model_key(model_name):
    """Get the pricing key for a model name."""
    model_lower = model_name.lower()

    # Try exact match first
    if model_lower in PRICING:
        return model_lower

    # Try partial matches
    for key in PRICING.keys():
        if key in model_lower or model_lower in key:
            return key

    # Default to Haiku
    return "claude-haiku-4-5-20251001"


def calculate_token_cost(model_key, input_tokens, output_tokens, cache_read_tokens, cache_creation_tokens):
    """Calculate cost including cache tokens with their reduced rates."""
    pricing = PRICING.get(model_key, PRICING["claude-haiku-4-5-20251001"])

    # Standard tokens
    input_cost = (input_tokens / 1_000_000) * pricing["input"]
    output_cost = (output_tokens / 1_000_000) * pricing["output"]

    # Cache tokens cost 10% of input tokens
    cache_read_cost = (cache_read_tokens / 1_000_000) * (pricing["input"] * 0.1)

    # Cache creation tokens cost 25% of input tokens
    cache_creation_cost = (cache_creation_tokens / 1_000_000) * (pricing["input"] * 0.25)

    return input_cost + output_cost + cache_read_cost + cache_creation_cost


def load_costs_from_jsonl_session(session_id, current_cwd=None):
    """Load costs from JSONL logs - real data from Anthropic's API responses."""
    try:
        # Determine project directory
        workspace = Path.home() / ".claude" / "projects"

        # Try to find the session JSONL file
        if not workspace.exists():
            return None, None

        # Convert current working directory to Claude project slug format
        # Claude uses format: -Users-adm-Documents-Code-TAC-claude-code-hooks-mastery
        current_project_slug = None
        if current_cwd:
            # Claude format: prepend dash and replace slashes with dashes
            slug = '-' + current_cwd.lstrip('/').replace('/', '-')
            # Look for exact match
            for project_dir in workspace.iterdir():
                if project_dir.name == slug:
                    current_project_slug = project_dir.name
                    break
            # If no exact match, try substring match (fallback)
            if not current_project_slug:
                for project_dir in workspace.iterdir():
                    if slug.replace('-', '') in project_dir.name.replace('-', ''):
                        current_project_slug = project_dir.name
                        break

        # Look for JSONL file containing this session ID
        session_cost = 0.0
        project_cost = 0.0

        for project_dir in workspace.iterdir():
            if not project_dir.is_dir():
                continue

            # Only scan current project for "project cost"
            is_current_project = (current_project_slug and project_dir.name == current_project_slug)

            for jsonl_file in project_dir.glob("*.jsonl"):
                try:
                    with open(jsonl_file, 'r', encoding='utf-8') as f:
                        for line in f:
                            try:
                                entry = json.loads(line)

                                # Look for assistant entries (API responses) with usage info
                                if entry.get('type') in ('assistant', 'message') and 'message' in entry:
                                    msg = entry.get('message', {})
                                    usage = msg.get('usage', {})

                                    if usage and (usage.get('input_tokens') or usage.get('output_tokens')):
                                        model_id = msg.get('model', 'claude-haiku-4-5-20251001')
                                        model_key = get_model_key(model_id)

                                        # Extract exact token counts from API response
                                        input_tokens = usage.get('input_tokens', 0)
                                        output_tokens = usage.get('output_tokens', 0)
                                        cache_read_tokens = usage.get('cache_read_input_tokens', 0)
                                        cache_creation_tokens = usage.get('cache_creation_input_tokens', 0)

                                        # Calculate cost from real token data
                                        cost = calculate_token_cost(
                                            model_key,
                                            input_tokens,
                                            output_tokens,
                                            cache_read_tokens,
                                            cache_creation_tokens
                                        )

                                        # Add to current project total
                                        if is_current_project:
                                            project_cost += cost

                                        # If this is the current session, add to session cost
                                        if entry.get('sessionId') == session_id:
                                            session_cost += cost

                            except (json.JSONDecodeError, KeyError):
                                continue
                except (IOError, OSError):
                    continue

        # Return both session and project costs based on real data
        return (session_cost if session_cost > 0 else None), (project_cost if project_cost > 0 else None)

    except Exception:
        pass

    return None, None


def get_usage_color(percentage):
    """Get color based on usage percentage."""
    if percentage < 50:
        return GREEN
    elif percentage < 75:
        return YELLOW
    elif percentage < 90:
        return RED
    else:
        return "\033[91m"  # Bright red for critical


def create_progress_bar(percentage, width=15):
    """Create a visual progress bar."""
    filled = int((percentage / 100) * width)
    empty = width - filled

    color = get_usage_color(percentage)

    # Use block characters for the bar
    bar = f"{color}{'#' * filled}{DIM}{'-' * empty}{RESET}"
    return f"[{bar}]"


def format_tokens(tokens):
    """Format token count in human-readable format."""
    if tokens is None:
        return "0"
    if tokens < 1000:
        return str(int(tokens))
    elif tokens < 1000000:
        return f"{tokens / 1000:.1f}k"
    else:
        return f"{tokens / 1000000:.2f}M"


def format_cost(amount):
    """Format cost amount to 2 decimal places."""
    if amount is None or amount == 0:
        return "$0.00"
    if amount < 0.01:
        return "$0.00"
    return f"${amount:.2f}"


def get_costs(input_data):
    """Get costs from JSONL session logs."""
    # Get session and project info
    session_id = input_data.get("session_id", "")
    current_dir = None
    workspace = input_data.get("workspace", {})
    if workspace:
        current_dir = workspace.get("current_dir", "")

    if session_id:
        session_cost, project_cost = load_costs_from_jsonl_session(session_id, current_dir)
        if session_cost is not None or project_cost is not None:
            return session_cost, project_cost

    return None, None


def generate_status_line(input_data):
    """Generate the context window usage status line with costs."""
    # Get model name
    model_info = input_data.get("model", {})
    model_name = model_info.get("display_name", "Claude")

    # Get session ID
    session_id = input_data.get("session_id", "") or "--------"

    # Get context window data
    context_data = input_data.get("context_window", {})
    used_percentage = context_data.get("used_percentage", 0) or 0
    context_window_size = context_data.get("context_window_size", 200000) or 200000

    # Calculate remaining tokens from used percentage
    remaining_tokens = int(context_window_size * ((100 - used_percentage) / 100))

    # Get color for percentage display
    usage_color = get_usage_color(used_percentage)

    # Get costs (session and project)
    session_cost, project_cost = get_costs(input_data)

    # Build status line
    parts = []

    # Model name in cyan
    parts.append(f"{CYAN}[{model_name}]{RESET}")

    # Progress bar with hash indicator
    progress_bar = create_progress_bar(used_percentage)
    parts.append(f"{MAGENTA}#{RESET} {progress_bar}")

    # Used percentage
    parts.append(f"{usage_color}{used_percentage:.1f}%{RESET} used")

    # Tokens left
    tokens_left_str = format_tokens(remaining_tokens)
    parts.append(f"{BLUE}~{tokens_left_str} left{RESET}")

    # Costs (if available) - format as session/project
    if session_cost is not None or project_cost is not None:
        session_str = format_cost(session_cost)
        project_str = format_cost(project_cost)
        parts.append(f"{YELLOW}{session_str} / {project_str}{RESET}")

    # Session ID (rightmost)
    parts.append(f"{DIM}{session_id}{RESET}")

    return " | ".join(parts)


def main():
    try:
        # Read JSON input from stdin
        input_data = json.loads(sys.stdin.read())

        # Generate status line
        status_line = generate_status_line(input_data)

        # Output the status line
        print(status_line)

        # Success
        sys.exit(0)

    except json.JSONDecodeError:
        # Handle JSON decode errors gracefully
        print(f"{RED}[Claude] # Error: Invalid JSON{RESET}")
        sys.exit(0)
    except Exception as e:
        # Handle any other errors gracefully
        print(f"{RED}[Claude] # Error: {str(e)}{RESET}")
        sys.exit(0)


if __name__ == "__main__":
    main()
