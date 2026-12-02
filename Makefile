SLUG := 014cd88954f76861afb6

.PHONY: help setup dev build preview typecheck format format-check check hooks pre-commit deploy

help: ## List commands
	@grep -E '^[a-z-]+:.*##' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  %-14s %s\n", $$1, $$2}'

setup: ## Install locked dependencies and git hooks
	pnpm install --frozen-lockfile
	uvx pre-commit install

dev: ## Run the Vite dev server
	pnpm dev

build: ## Type-check and build to dist/
	pnpm build

preview: build ## Serve the production build locally
	pnpm preview

typecheck: ## Run TypeScript checks
	pnpm typecheck

format: ## Format with Prettier
	pnpm format

format-check: ## Check formatting
	pnpm format:check

check: format-check typecheck build ## Format check, type check and build

hooks: ## Install pre-commit hooks
	uvx pre-commit install

pre-commit: ## Run every hook on all files
	uvx pre-commit run --all-files

deploy: check ## Build and update the live page at the same URL
	deploy-page --slug $(SLUG) .
