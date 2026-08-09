@echo off
title CYTOLED-AUDIT-V11 (single window - all child consoles attach HERE)
rem ============================================================================
rem Launches the v11 overnight audit through codex CLI in THIS ONE terminal.
rem OPTIONAL CLI FALLBACK. The default is Codex Desktop as always (the prompt's
rem SHELL RATION prevents the 2026-08-02 window storm there). Use this launcher
rem only if desktop misbehaves: one terminal, children inherit its console
rem (verified: 20+ sandboxed spawns, zero new windows).
rem ============================================================================
cd /d "C:\Users\mclgm\Documents\WJRDirectedWebsite\variant-a-text-2026-07-29"
set "LOG=audit-v11-run-%date:~-4%%date:~3,2%%date:~0,2%-%time:~0,2%%time:~3,2%.log"
set "LOG=%LOG: =0%"
echo Audit log: %LOG%
call "%APPDATA%\npm\codex.cmd" exec --skip-git-repo-check ^
  "Read the file codex-audit-prompt-overnight-v11-2026-08-02.md in the current directory and execute it as your instructions, following its ENVIRONMENT ADDENDUM strictly (the shell ration applies here too)." ^
  > "%LOG%" 2>&1
echo.
echo [audit] finished with exit code %errorlevel%. Log: %LOG%
pause
