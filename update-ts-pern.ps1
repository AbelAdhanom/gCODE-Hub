# Rename files from JS to TS
$renames = @(
    @("frontend/src/App.jsx", "frontend/src/App.tsx"),
    @("frontend/src/main.jsx", "frontend/src/main.tsx"),
    @("frontend/vite.config.js", "frontend/vite.config.ts"),
    @("backend/src/app.js", "backend/src/app.ts"),
    @("backend/src/server.js", "backend/src/server.ts"),
    @("backend/prisma/seed.js", "backend/prisma/seed.ts"),
    @("backend/src/config/database.js", "backend/src/config/database.ts"),
    @("backend/src/config/env.js", "backend/src/config/env.ts"),
    @("backend/src/config/logger.js", "backend/src/config/logger.ts"),
    @("backend/src/common/middleware/authenticate.js", "backend/src/common/middleware/authenticate.ts"),
    @("backend/src/common/middleware/authorize.js", "backend/src/common/middleware/authorize.ts"),
    @("backend/src/common/middleware/cors.js", "backend/src/common/middleware/cors.ts"),
    @("backend/src/common/middleware/helmet.js", "backend/src/common/middleware/helmet.ts"),
    @("backend/src/common/middleware/rateLimiter.js", "backend/src/common/middleware/rateLimiter.ts")
)

foreach ($rename in $renames) {
    if (Test-Path $rename[0]) {
        git mv $rename[0] $rename[1]
    }
}

# Clean up old uploads folders we don't want anymore
$oldUploads = @("profiles", "cvs", "consultancy", "software-inquiries", "tenders", "resources", "portfolio", "partnerships", "certificates")
foreach ($old in $oldUploads) {
    if (Test-Path "backend/uploads/$old") {
        git rm -r -f "backend/uploads/$old"
    }
}

# New Directories
$newDirs = @(
    ".husky",
    "frontend/tests/unit",
    "frontend/tests/e2e",
    "backend/src/common/storage",
    "backend/src/routes/v1",
    "backend/tests/unit",
    "backend/tests/integration",
    "backend/uploads/temp"
)

foreach ($dir in $newDirs) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
    }
}

# New Files
$newFiles = @(
    ".github/workflows/deploy.yml",
    ".husky/pre-commit",
    ".husky/commit-msg",
    "frontend/tsconfig.json",
    "frontend/.eslintrc.cjs",
    "frontend/.prettierrc",
    "frontend/Dockerfile",
    "backend/tsconfig.json",
    "backend/.eslintrc.cjs",
    "backend/.prettierrc",
    "backend/Dockerfile",
    "backend/src/common/storage/storage.interface.ts",
    "backend/src/common/storage/s3.adapter.ts",
    "backend/src/common/storage/local.adapter.ts",
    "backend/src/common/storage/index.ts",
    "backend/src/routes/v1/index.ts",
    "backend/src/routes/index.ts",
    "docker-compose.override.yml"
)

foreach ($file in $newFiles) {
    if (-not (Test-Path $file)) {
        New-Item -ItemType File -Force -Path $file | Out-Null
    }
}

# Update gitkeep logic
$dirs = Get-ChildItem -Path . -Recurse -Directory
foreach ($dir in $dirs) {
    if ($dir.FullName -notmatch '\\\.git(\\|$)') {
        $files = Get-ChildItem -Path $dir.FullName -File
        if ($files.Count -eq 0) {
            New-Item -ItemType File -Force -Path "$($dir.FullName)\.gitkeep" | Out-Null
        }
    }
}

git add .
git commit -m "Update to robust TypeScript PERN architecture"
git push origin main
