# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal finance management app ("每日记账") with a pink/cute design theme. The app allows users to track income/expenses with categorization, statistics, and budget alerts.

## Repository Structure

```
├── 个人财务管理系统/
│   ├── index.html          # Main app (standalone HTML, no build required)
│   ├── package.json         # Vue project dependencies (for Vue version)
│   └── src/                # Vue project source (optional alternative)
│       ├── views/           # Vue components for pages
│       ├── stores/         # Pinia state management
│       └── utils/          # Storage utilities
└── 001.产品PRD(产品经理)/
    └── 每日记账-产品需求文档.md  # Product Requirements Document
```

## Key Files

- **Primary App**: `个人财务管理系统/index.html` - Single-file HTML app (mobile-first, pink theme)
- **PRD**: `001.产品PRD(产品Manager)/每日记账-产品需求文档.md` - Product specification

## Development Commands

```bash
cd 个人财务管理系统

# Standalone HTML (no build needed - just open index.html in browser)

# Vue version (if using Vue project)
npm install
npm run dev      # Start dev server
npm run build    # Production build
npm run preview  # Preview production build
```

## Architecture Notes

### Single HTML App (Primary)
- Pure HTML/CSS/JS with ECharts for charts
- LocalStorage for data persistence
- Multi-user support with SHA-256 password hashing
- Data isolation per user (records, budget stored by userId)

### Vue Version (Alternative)
- Vue 3 + Vite + Pinia + Vant 4 + Vue Router
- Same pink design theme via `src/assets/styles.css`
- ECharts for visualizations
- Component-based architecture in `src/views/`

### Color System (Pink Theme)
```
--pink-sakura: #FFB7C5    # Primary buttons
--coral-pink: #FF8FA3    # Expense amounts
--lavender: #C9B1FF      # Income amounts
--mint-green: #7DD3C0    # Positive balance
--rose-pink: #E84A5F     # Warnings/delete
```

### Data Model
- **Users**: localStorage key `daily_accounting_users` (SHA-256 hashed passwords)
- **Records**: Per-user key `daily_accounting_records_{userId}`
- **Budget**: Per-user key `daily_accounting_budget_{userId}`
- **Session**: `daily_accounting_session` (current logged-in user)

## Skills Available

Local skills in `~/.claude/skills/`:
- `algorithmic-art` - Algorithm art generation
- `canvas-design` - Canvas design with 50+ fonts
- `docx`, `pptx`, `xlsx` - Microsoft Office file handling
