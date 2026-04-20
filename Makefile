NODE ?= node
TARGET_REPO ?= .
SERVICES ?= claude,cursor,vscode
REPORT ?= docs/frontend-agent-bootstrap-report.md
FORCE ?= 0
SYNC_UI_UX ?= 1

BOOTSTRAP_ARGS := --target "$(TARGET_REPO)" --services "$(SERVICES)" --report "$(REPORT)"

ifeq ($(FORCE),1)
BOOTSTRAP_ARGS += --force
endif

ifeq ($(SYNC_UI_UX),1)
BOOTSTRAP_ARGS += --sync-ui-ux-pro-max
endif

.PHONY: help bootstrap audit inventory remove-git \
	bootstrap-both bootstrap-full bootstrap-claude bootstrap-cursor bootstrap-vscode \
	audit-both audit-full audit-claude audit-cursor audit-vscode \
	setup-beads-hyperpowers setup-beads-hyperpowers-windows

help:
	@echo "Targets:"
	@echo "  make bootstrap TARGET_REPO=<repo> SERVICES=claude,cursor,vscode"
	@echo "  make bootstrap-both    # claude + cursor rules parity pack"
	@echo "  make bootstrap-full    # claude + cursor + vscode"
	@echo "  make bootstrap-claude  # claude only"
	@echo "  make bootstrap-cursor  # cursor rules only"
	@echo "  make bootstrap-vscode  # vscode only"
	@echo "  make audit TARGET_REPO=<repo> SERVICES=claude,cursor,vscode"
	@echo "  make audit-both|audit-full|audit-claude|audit-cursor|audit-vscode"
	@echo "  make inventory TARGET_REPO=<repo>"
	@echo "  make remove-git TARGET_REPO=<repo>"
	@echo "  make setup-beads-hyperpowers TARGET_REPO=<repo>          # macOS/Linux/WSL"
	@echo "  make setup-beads-hyperpowers-windows TARGET_REPO=<repo>  # native Windows PowerShell"
	@echo ""
	@echo "Options:"
	@echo "  FORCE=1        overwrite existing files"
	@echo "  SYNC_UI_UX=1   copy ui-ux-pro-max skill if missing (claude service)"

bootstrap:
	$(NODE) tools/bootstrap-agent-stack.mjs $(BOOTSTRAP_ARGS)

bootstrap-both:
	$(MAKE) bootstrap TARGET_REPO="$(TARGET_REPO)" SERVICES="claude,cursor" REPORT="$(REPORT)" FORCE="$(FORCE)" SYNC_UI_UX="$(SYNC_UI_UX)"

bootstrap-full:
	$(MAKE) bootstrap TARGET_REPO="$(TARGET_REPO)" SERVICES="claude,cursor,vscode" REPORT="$(REPORT)" FORCE="$(FORCE)" SYNC_UI_UX="$(SYNC_UI_UX)"

bootstrap-claude:
	$(MAKE) bootstrap TARGET_REPO="$(TARGET_REPO)" SERVICES="claude" REPORT="$(REPORT)" FORCE="$(FORCE)" SYNC_UI_UX="$(SYNC_UI_UX)"

bootstrap-cursor:
	$(MAKE) bootstrap TARGET_REPO="$(TARGET_REPO)" SERVICES="cursor" REPORT="$(REPORT)" FORCE="$(FORCE)" SYNC_UI_UX="$(SYNC_UI_UX)"

bootstrap-vscode:
	$(MAKE) bootstrap TARGET_REPO="$(TARGET_REPO)" SERVICES="vscode" REPORT="$(REPORT)" FORCE="$(FORCE)" SYNC_UI_UX="$(SYNC_UI_UX)"

audit:
	$(NODE) tools/bootstrap-agent-stack.mjs $(BOOTSTRAP_ARGS) --audit-only

audit-both:
	$(MAKE) audit TARGET_REPO="$(TARGET_REPO)" SERVICES="claude,cursor" REPORT="$(REPORT)" FORCE="$(FORCE)" SYNC_UI_UX="$(SYNC_UI_UX)"

audit-full:
	$(MAKE) audit TARGET_REPO="$(TARGET_REPO)" SERVICES="claude,cursor,vscode" REPORT="$(REPORT)" FORCE="$(FORCE)" SYNC_UI_UX="$(SYNC_UI_UX)"

audit-claude:
	$(MAKE) audit TARGET_REPO="$(TARGET_REPO)" SERVICES="claude" REPORT="$(REPORT)" FORCE="$(FORCE)" SYNC_UI_UX="$(SYNC_UI_UX)"

audit-cursor:
	$(MAKE) audit TARGET_REPO="$(TARGET_REPO)" SERVICES="cursor" REPORT="$(REPORT)" FORCE="$(FORCE)" SYNC_UI_UX="$(SYNC_UI_UX)"

audit-vscode:
	$(MAKE) audit TARGET_REPO="$(TARGET_REPO)" SERVICES="vscode" REPORT="$(REPORT)" FORCE="$(FORCE)" SYNC_UI_UX="$(SYNC_UI_UX)"

inventory:
	$(NODE) tools/bootstrap-agent-stack.mjs --target "$(TARGET_REPO)" --services "claude" --report "$(REPORT)" --audit-only

remove-git:
	$(NODE) tools/remove-git-metadata.mjs --target "$(TARGET_REPO)"

setup-beads-hyperpowers:
	bash tools/setup-beads-hyperpowers.sh "$(TARGET_REPO)"

setup-beads-hyperpowers-windows:
	powershell -ExecutionPolicy Bypass -File "tools/setup-beads-hyperpowers.ps1" -ProjectPath "$(TARGET_REPO)"
