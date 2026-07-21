# Remove old database folder
if (Test-Path "database") {
    git rm -r database
    Remove-Item -Recurse -Force database
}

# New directories to create
$newDirs = @(
    ".github/workflows",
    "frontend/src/assets/icons",
    "frontend/src/assets/images",
    "frontend/src/assets/logos",
    "frontend/src/assets/styles",
    "frontend/src/components/common",
    "frontend/src/components/forms",
    "frontend/src/components/layout",
    "frontend/src/components/navigation",
    "frontend/src/components/ui",
    "frontend/src/pages/profile",
    "frontend/src/pages/admin",
    "frontend/src/features/profile",
    "frontend/src/features/analytics",
    "frontend/src/features/settings",
    "frontend/src/routes",
    "backend/prisma/migrations",
    "backend/uploads/profiles",
    "backend/uploads/cvs",
    "backend/uploads/consultancy",
    "backend/uploads/software-inquiries",
    "backend/uploads/tenders",
    "backend/uploads/resources",
    "backend/uploads/portfolio",
    "backend/uploads/partnerships",
    "backend/uploads/certificates",
    "backend/uploads/temp"
)

foreach ($dir in $newDirs) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
    }
}

# New empty files to create
$newFiles = @(
    ".github/workflows/ci.yml",
    "docs/README.md",
    "frontend/vite.config.js",
    "backend/prisma/schema.prisma",
    "backend/prisma/seed.js",
    "backend/src/config/database.js",
    "backend/src/config/env.js",
    "backend/src/config/logger.js",
    "backend/src/common/middleware/authenticate.js",
    "backend/src/common/middleware/authorize.js",
    "backend/src/common/middleware/cors.js",
    "backend/src/common/middleware/helmet.js",
    "backend/src/common/middleware/rateLimiter.js",
    "LICENSE"
)

foreach ($file in $newFiles) {
    if (-not (Test-Path $file)) {
        New-Item -ItemType File -Force -Path $file | Out-Null
    }
}

# Create .gitignore in backend/uploads
$uploadGitignore = "*`n!.gitignore"
Set-Content -Path "backend/uploads/.gitignore" -Value $uploadGitignore

# Create .gitkeep in all empty directories to track them
$dirs = Get-ChildItem -Path . -Recurse -Directory
foreach ($dir in $dirs) {
    if ($dir.FullName -notmatch '\\\.git(\\|$)') {
        $files = Get-ChildItem -Path $dir.FullName -File
        if ($files.Count -eq 0) {
            New-Item -ItemType File -Force -Path "$($dir.FullName)\.gitkeep" | Out-Null
        }
    }
}

# Add, commit, and push
git add .
git commit -m "Adopt final PERN stack folder structure"
git push origin main
