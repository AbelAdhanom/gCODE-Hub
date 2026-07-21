# Script to update to NestJS + Tailwind architecture

# 1. Frontend
New-Item -ItemType File -Force -Path 'frontend/tailwind.config.ts' | Out-Null
New-Item -ItemType Directory -Force -Path 'frontend/src/store' | Out-Null

# 2. Backend Config
if (Test-Path 'backend/src/config/database.ts') { git mv 'backend/src/config/database.ts' 'backend/src/config/database.config.ts' }
if (Test-Path 'backend/src/config/env.ts') { git mv 'backend/src/config/env.ts' 'backend/src/config/env.config.ts' }
if (Test-Path 'backend/src/config/logger.ts') { git mv 'backend/src/config/logger.ts' 'backend/src/config/logger.config.ts' }

# 3. Backend Middleware
New-Item -ItemType Directory -Force -Path 'backend/src/middleware' | Out-Null
if (Test-Path 'backend/src/common/middleware/authenticate.ts') { git mv 'backend/src/common/middleware/authenticate.ts' 'backend/src/middleware/authenticate.middleware.ts' }
if (Test-Path 'backend/src/common/middleware/authorize.ts') { git mv 'backend/src/common/middleware/authorize.ts' 'backend/src/middleware/authorize.middleware.ts' }
if (Test-Path 'backend/src/common/middleware/cors.ts') { git mv 'backend/src/common/middleware/cors.ts' 'backend/src/middleware/cors.middleware.ts' }
if (Test-Path 'backend/src/common/middleware/helmet.ts') { git mv 'backend/src/common/middleware/helmet.ts' 'backend/src/middleware/helmet.middleware.ts' }
if (Test-Path 'backend/src/common/middleware/rateLimiter.ts') { git mv 'backend/src/common/middleware/rateLimiter.ts' 'backend/src/middleware/rateLimiter.middleware.ts' }

# Remove old middleware directory from git and locally
git rm -r --ignore-unmatch backend/src/common/middleware
if (Test-Path 'backend/src/common/middleware') { Remove-Item -Recurse -Force 'backend/src/common/middleware' }

# 4. New Backend Folders & Root Files
$newDirs = @('backend/src/interceptors', 'backend/src/filters', 'backend/src/decorators', 'backend/src/database', 'backend/test')
foreach ($d in $newDirs) { New-Item -ItemType Directory -Force -Path $d | Out-Null }

New-Item -ItemType File -Force -Path 'backend/src/database/database.module.ts' | Out-Null
New-Item -ItemType File -Force -Path 'backend/src/database/database.service.ts' | Out-Null
New-Item -ItemType File -Force -Path 'backend/nest-cli.json' | Out-Null
New-Item -ItemType File -Force -Path 'backend/test/app.e2e-spec.ts' | Out-Null

if (Test-Path 'backend/src/app.ts') { git mv 'backend/src/app.ts' 'backend/src/app.module.ts' }
if (Test-Path 'backend/src/main.ts') { 
    # Do nothing, already renamed 
} elseif (Test-Path 'backend/src/server.ts') { 
    git mv 'backend/src/server.ts' 'backend/src/main.ts' 
}

git rm -r --ignore-unmatch backend/src/routes
if (Test-Path 'backend/src/routes') { Remove-Item -Recurse -Force 'backend/src/routes' }

git rm -r --ignore-unmatch backend/tests
if (Test-Path 'backend/tests') { Remove-Item -Recurse -Force 'backend/tests' }

# 5. NestJS Module Structure
$modules = @('auth', 'users', 'profiles', 'courses', 'services', 'consultancy', 'software-inquiry', 'development-programs', 'communication', 'jobs', 'tenders', 'events', 'resources', 'portfolio', 'partnerships', 'notifications', 'reviews', 'referrals', 'cms', 'recruitment', 'branches', 'roles', 'trainers', 'finance', 'payments', 'certificates', 'analytics', 'settings', 'audit-logs', 'integrations')

foreach ($mod in $modules) {
    $base = "backend/src/modules/$mod"
    $subdirs = @('dto', 'entities', 'interfaces', 'validators', 'tests')
    foreach ($sub in $subdirs) {
        New-Item -ItemType Directory -Force -Path "$base/$sub" | Out-Null
    }
    New-Item -ItemType File -Force -Path "$base/$mod.controller.ts" | Out-Null
    New-Item -ItemType File -Force -Path "$base/$mod.service.ts" | Out-Null
    New-Item -ItemType File -Force -Path "$base/$mod.repository.ts" | Out-Null
    New-Item -ItemType File -Force -Path "$base/$mod.module.ts" | Out-Null
    git rm --ignore-unmatch "$base/.gitkeep" 2>$null
}

# 6. Update gitkeep logic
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
git commit -m "Adopt NestJS + Tailwind architecture"
git push origin main
