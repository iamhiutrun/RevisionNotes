# Git Workflow Guide

## 📚 Repository Structure

This is a **monorepo** containing three applications:
- `/` - Admin CMS (React + TypeScript)
- `/student-app/` - Student Portal (React + TypeScript)
- `/backend/` - API Server (Node.js + Express + MongoDB)

All three applications are tracked in a single Git repository for easier version control and deployment.

## 🎯 Initial Setup (Already Done)

```bash
# Initialize repository
git init

# Add all files
git add -A

# Create initial commit
git commit -m "Initial commit: CS Revision Notes Platform"
```

## 🔧 Configure Git User

Set your Git identity (recommended):

```bash
# Set your name
git config --global user.name "Your Name"

# Set your email
git config --global user.email "your.email@example.com"

# Verify configuration
git config --global --list
```

## 🌿 Branching Strategy

### Main Branches
- `main` - Production-ready code
- `develop` - Integration branch for features

### Feature Branches
Create a new branch for each feature:

```bash
# Create and switch to a new feature branch
git checkout -b feature/your-feature-name

# Examples:
git checkout -b feature/add-quiz-functionality
git checkout -b feature/improve-dashboard-ui
git checkout -b bugfix/fix-login-error
```

### Branch Naming Conventions
- `feature/` - New features
- `bugfix/` - Bug fixes
- `hotfix/` - Urgent production fixes
- `refactor/` - Code refactoring
- `docs/` - Documentation updates

## 📝 Commit Messages

### Good Commit Message Format
```
<type>: <subject>

<optional body>
```

### Types
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

### Examples
```bash
git commit -m "feat: add flashcard review mode to student portal"
git commit -m "fix: resolve course listing pagination bug"
git commit -m "docs: update API documentation for auth endpoints"
git commit -m "refactor: optimize course loading performance"
```

## 🔄 Daily Workflow

### 1. Start Working
```bash
# Update your local repository
git pull origin main

# Create feature branch
git checkout -b feature/your-feature
```

### 2. Make Changes
```bash
# Check what files changed
git status

# View changes
git diff

# Stage specific files
git add src/pages/admin/Dashboard.tsx
git add backend/src/routes/courses.js

# Or stage all changes
git add -A

# Commit with message
git commit -m "feat: add search functionality to dashboard"
```

### 3. Push to Remote
```bash
# Push feature branch to remote
git push origin feature/your-feature

# First time pushing a new branch
git push -u origin feature/your-feature
```

### 4. Merge Back to Main
```bash
# Switch to main
git checkout main

# Pull latest changes
git pull origin main

# Merge your feature
git merge feature/your-feature

# Push to remote
git push origin main

# Delete local feature branch (optional)
git branch -d feature/your-feature
```

## 🚀 Common Git Commands

### Viewing History
```bash
# View commit history
git log

# View compact history
git log --oneline

# View last 5 commits
git log -5

# View file changes in commits
git log -p
```

### Undoing Changes
```bash
# Discard changes in working directory
git checkout -- <file>

# Unstage a file
git reset HEAD <file>

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes)
git reset --hard HEAD~1

# Amend last commit message
git commit --amend -m "new message"
```

### Stashing
```bash
# Save changes temporarily
git stash

# List stashes
git stash list

# Apply most recent stash
git stash apply

# Apply and remove stash
git stash pop

# Clear all stashes
git stash clear
```

### Branches
```bash
# List all branches
git branch

# List remote branches
git branch -r

# Delete local branch
git branch -d feature/old-feature

# Delete remote branch
git push origin --delete feature/old-feature

# Rename current branch
git branch -m new-branch-name
```

## 🔗 Working with Remote Repository

### Add Remote (GitHub/GitLab/Bitbucket)
```bash
# Add remote repository
git remote add origin https://github.com/username/RevisionNotes.git

# Verify remote
git remote -v

# Push to remote for first time
git push -u origin main
```

### Update from Remote
```bash
# Fetch changes from remote
git fetch origin

# Pull and merge changes
git pull origin main

# Pull with rebase
git pull --rebase origin main
```

## 📦 Typical Development Scenarios

### Scenario 1: Adding a New Feature
```bash
# 1. Create feature branch
git checkout -b feature/add-analytics-page

# 2. Make changes to files
# ... edit src/pages/admin/Analytics.tsx

# 3. Stage and commit
git add src/pages/admin/Analytics.tsx
git commit -m "feat: add analytics page with course statistics"

# 4. Push to remote
git push origin feature/add-analytics-page

# 5. Create Pull Request on GitHub/GitLab
# 6. After approval, merge to main
```

### Scenario 2: Fixing a Bug
```bash
# 1. Create bugfix branch
git checkout -b bugfix/fix-course-save-error

# 2. Fix the bug
# ... edit backend/src/routes/courses.js

# 3. Commit with descriptive message
git add backend/src/routes/courses.js
git commit -m "fix: resolve validation error when saving courses

- Add proper enum validation for program field
- Handle missing examBoard gracefully
- Add error messages for better debugging"

# 4. Push and create PR
git push origin bugfix/fix-course-save-error
```

### Scenario 3: Working Across Multiple Apps
```bash
# Changes across admin, student, and backend
git add src/services/api.ts
git add student-app/src/services/api.ts
git add backend/src/routes/auth.js

git commit -m "feat: implement session refresh token mechanism

- Add refresh token endpoint in backend
- Update API services in both frontends
- Implement automatic token renewal"

git push origin feature/refresh-tokens
```

## 🎨 .gitignore Patterns

Already configured to ignore:
- `node_modules/` - Dependencies
- `.env` files - Environment variables
- `dist/` and `build/` - Build outputs
- Editor files (`.vscode/`, `.idea/`)
- Log files
- OS files (`.DS_Store`, `Thumbs.db`)

## 🔐 Best Practices

### DO:
✅ Commit frequently with meaningful messages
✅ Pull before pushing
✅ Use branches for features
✅ Review changes before committing (`git diff`)
✅ Keep commits focused on single changes
✅ Write descriptive commit messages

### DON'T:
❌ Commit sensitive data (API keys, passwords)
❌ Commit `node_modules/` or build files
❌ Make huge commits with many unrelated changes
❌ Force push to main branch (`git push --force`)
❌ Commit broken code to main
❌ Forget to pull before starting work

## 📊 Checking Repository Status

```bash
# Quick status check
git status

# See what branch you're on
git branch --show-current

# See uncommitted changes
git diff

# See staged changes
git diff --staged

# Check remote URL
git remote -v
```

## 🆘 Emergency Commands

### Accidentally committed to wrong branch
```bash
# Undo commit but keep changes
git reset --soft HEAD~1

# Switch to correct branch
git checkout correct-branch

# Commit again
git add -A
git commit -m "your message"
```

### Need to discard all local changes
```bash
# WARNING: This will delete all uncommitted changes
git reset --hard HEAD
git clean -fd
```

### Accidentally committed secrets
```bash
# Remove file from last commit but keep locally
git rm --cached .env
git commit --amend --no-edit

# Update .gitignore
echo ".env" >> .gitignore
git add .gitignore
git commit -m "chore: add .env to gitignore"
```

## 🌐 Connecting to GitHub

### Create Repository on GitHub
1. Go to https://github.com/new
2. Name: `RevisionNotes` or `CS-Revision-Platform`
3. Don't initialize with README (already have one)
4. Create repository

### Push to GitHub
```bash
# Add GitHub as remote
git remote add origin https://github.com/YOUR_USERNAME/RevisionNotes.git

# Verify remote was added
git remote -v

# Push to GitHub
git push -u origin main

# Future pushes
git push
```

## 📱 Quick Reference

| Command | Description |
|---------|-------------|
| `git status` | Check working tree status |
| `git add <file>` | Stage file for commit |
| `git add -A` | Stage all changes |
| `git commit -m "msg"` | Commit staged changes |
| `git push` | Push commits to remote |
| `git pull` | Pull changes from remote |
| `git checkout -b <branch>` | Create and switch to branch |
| `git branch` | List branches |
| `git merge <branch>` | Merge branch into current |
| `git log` | View commit history |
| `git diff` | View unstaged changes |
| `git stash` | Temporarily save changes |

---

**Tip**: Run `git status` frequently to see what's happening in your repository!
