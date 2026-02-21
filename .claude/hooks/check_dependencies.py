#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///

"""
Dependency checker hook that verifies project dependencies are installed.
Fires on SessionStart to check if essential tools are available.
Provides helpful context about missing dependencies.
"""

import json
import subprocess
import sys
from pathlib import Path


def check_command_available(cmd: str) -> tuple[bool, str]:
    """Check if a command is available and get its version."""
    try:
        result = subprocess.run(
            [cmd, '--version'],
            capture_output=True,
            text=True,
            timeout=5
        )
        if result.returncode == 0:
            version = result.stdout.strip().split('\n')[0]
            return True, version
        return False, ""
    except (FileNotFoundError, subprocess.TimeoutExpired, Exception):
        return False, ""


def check_file_exists(path: str) -> bool:
    """Check if a file exists in the project."""
    return Path(path).exists()


def check_dependencies() -> dict:
    """Check all dependencies and return status."""
    status = {
        'essential': {},
        'optional': {},
        'project_files': {},
        'missing_critical': [],
        'warnings': []
    }

    # Essential tools
    essential_tools = {
        'Python': 'python3',
        'UV': 'uv',
        'Git': 'git',
    }

    for name, cmd in essential_tools.items():
        available, version = check_command_available(cmd)
        status['essential'][name] = {
            'available': available,
            'version': version if available else 'NOT INSTALLED'
        }
        if not available:
            status['missing_critical'].append(name)

    # Optional tools
    optional_tools = {
        'Node.js': 'node',
        'npm': 'npm',
    }

    for name, cmd in optional_tools.items():
        available, version = check_command_available(cmd)
        status['optional'][name] = {
            'available': available,
            'version': version if available else 'NOT INSTALLED'
        }

    # Project configuration files
    project_files = {
        'package.json': False,
        'pyproject.toml': False,
        'requirements.txt': False,
        '.env': False,
        '.env.example': False,
        '.claude/settings.json': False,
    }

    for filename in project_files:
        status['project_files'][filename] = check_file_exists(filename)

    # Check for .claude hooks
    hooks_dir = Path('.claude/hooks')
    if hooks_dir.exists():
        hook_files = list(hooks_dir.glob('*.py'))
        status['project_files']['.claude/hooks'] = len(hook_files) > 0
        if len(hook_files) < 5:
            status['warnings'].append(
                f"Only {len(hook_files)} hook files found in .claude/hooks/ "
                "(expected ~10)"
            )

    # Specific checks
    if status['project_files'].get('package.json') and not status['optional']['Node.js']['available']:
        status['warnings'].append(
            "Node.js not found but package.json exists. "
            "Install Node.js to use the task-manager app"
        )

    if not status['project_files'].get('.env'):
        status['warnings'].append(
            ".env file not found. Copy .env.example if available, "
            "or create one with your API keys (ELEVENLABS_API_KEY, etc.)"
        )

    return status


def format_context(status: dict) -> str:
    """Format dependency status as human-readable context."""
    lines = []

    lines.append("🔍 Dependency Check\n")

    # Essential tools
    lines.append("Essential Tools:")
    for name, info in status['essential'].items():
        icon = "✅" if info['available'] else "❌"
        version = info['version'] if info['available'] else "NOT INSTALLED"
        lines.append(f"  {icon} {name}: {version}")

    # Optional tools
    lines.append("\nOptional Tools:")
    for name, info in status['optional'].items():
        icon = "✅" if info['available'] else "⚠️"
        version = info['version'] if info['available'] else "NOT INSTALLED"
        lines.append(f"  {icon} {name}: {version}")

    # Project structure
    lines.append("\nProject Structure:")
    if status['project_files'].get('package.json'):
        lines.append("  ✅ Node.js project (package.json)")
    if status['project_files'].get('pyproject.toml'):
        lines.append("  ✅ Python project (pyproject.toml)")
    if status['project_files'].get('.claude/hooks'):
        lines.append("  ✅ Claude Code hooks configured")
    if status['project_files'].get('.env'):
        lines.append("  ✅ Environment file (.env)")
    else:
        lines.append("  ⚠️ Environment file (.env) missing")

    # Critical issues
    if status['missing_critical']:
        lines.append(f"\n⚠️ Critical Missing: {', '.join(status['missing_critical'])}")
        lines.append("   Run: /setup to install missing dependencies")

    # Warnings
    if status['warnings']:
        lines.append("\n📋 Notices:")
        for warning in status['warnings']:
            lines.append(f"  • {warning}")

    # Helpful tip
    lines.append("\n💡 Tip: Run `/setup` command to verify and install all dependencies")

    return "\n".join(lines)


def main():
    try:
        # Read input from stdin
        input_data = json.loads(sys.stdin.read())

        # Check dependencies
        status = check_dependencies()

        # Format context
        context = format_context(status)

        # Only add context if there are critical issues or warnings
        if status['missing_critical'] or status['warnings']:
            output = {
                "hookSpecificOutput": {
                    "hookEventName": "SessionStart",
                    "additionalContext": context
                }
            }
            print(json.dumps(output))

        sys.exit(0)

    except json.JSONDecodeError:
        sys.exit(0)
    except Exception:
        sys.exit(0)


if __name__ == '__main__':
    main()
