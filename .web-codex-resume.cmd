@echo off
title WEB-CODEX
cd /d "C:\Users\mclgm\Documents\WJRDirectedWebsite\variant-a-text-2026-07-29"
rem Resume the newest Codex session recorded for THIS folder rather than hard-coding a
rem uuid that goes stale. Codex rollouts persist across reboots (Claude worker
rem transcripts do not, see .web-claude-resume.cmd), so this is the durable half of the
rem website worker pair. Created 2026-08-01 after the 00:27 reboot.
rem WJ's tool environment sets NO_COLOR=1; anything spawned from a WJ shell inherits it and
rem comes up monochrome. Clear it so the worker window has colour (observed 2026-08-01).
set "NO_COLOR="
set "WJRPY=C:\Users\mclgm\Documents\WillJuniorRefactored2\.venv\Scripts\python.exe"
set "SID="
for /f "usebackq delims=" %%i in (`"%WJRPY%" "C:\Users\mclgm\Documents\WillJuniorRefactored2\scripts\wjr_codex_last_session.py" "C:\Users\mclgm\Documents\WJRDirectedWebsite\variant-a-text-2026-07-29"`) do set "SID=%%i"
if defined SID (
  echo [web-codex] resuming session %SID%
  codex resume %SID%
) else (
  echo [web-codex] no prior session found for this folder, starting fresh
  codex -m gpt-5.6-sol -c model_reasoning_effort=max -s workspace-write -a never
)
echo.
echo [web-codex] session ended. Window kept open for inspection.
pause
