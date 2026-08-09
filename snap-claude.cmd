@echo off
title SNAP-CLAUDE
cd /d "C:\Users\mclgm\Documents\WebsiteForSnapshotHost"
rem Clear the child-session flag or this worker saves NO transcript (2026-08-01 lesson).
set "CLAUDE_CODE_CHILD_SESSION="
set "CLAUDE_CODE_FORCE_SESSION_PERSISTENCE=1"
set "NO_COLOR="
claude --model opus --effort high --dangerously-skip-permissions "You are SNAP-CLAUDE, the CytoLED snapshot worker. Read snapshot-brief.md in this folder IN FULL and execute it in order. Your FIRST action is git init plus one baseline commit of the whole folder. Then get the site running and report to Maurits in this window. Do NOT delete anything until Maurits confirms the variant picks per page. Begin now."
echo.
echo [snap-claude] session ended. Window kept open for inspection.
pause
