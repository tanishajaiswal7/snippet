$ErrorActionPreference = 'Stop'

# Wait up to 30s for server port 8000 to be open
$timeout = 30
$start = Get-Date
Write-Output "Waiting for backend on http://localhost:8000 ..."
while (-not (Test-NetConnection -ComputerName 'localhost' -Port 8000 -InformationLevel Quiet)) {
    if ((Get-Date) - $start -gt (New-TimeSpan -Seconds $timeout)) {
        Write-Output "Timeout waiting for backend on port 8000"
        exit 1
    }
    Start-Sleep -Seconds 1
}
Write-Output "Backend is responding on port 8000"

# Helper to pretty print JSON file if exists
function Show-JsonFile($path) {
    if (Test-Path $path) { Get-Content $path | Out-String | Write-Output }
}

# Register
Write-Output "--- Registering user ---"
$regStatus = curl.exe -s -w "%{http_code}" -o reg.json -X POST http://localhost:8000/api/v1/register -H "Content-Type: application/json" -d '{"name":"Smoke User","email":"smoke+ai@test.com","password":"password123"}'
Write-Output "Register HTTP status: $regStatus"
Show-JsonFile reg.json

# Login (save cookies)
Write-Output "--- Logging in ---"
$loginStatus = curl.exe -s -c cookie.txt -w "%{http_code}" -o login.json -X POST http://localhost:8000/api/v1/login -H "Content-Type: application/json" -d '{"email":"smoke+ai@test.com","password":"password123"}'
Write-Output "Login HTTP status: $loginStatus"
Show-JsonFile login.json

# Create tag
Write-Output "--- Creating tag ---"
$tagStatus = curl.exe -s -b cookie.txt -w "%{http_code}" -o tag.json -X POST http://localhost:8000/api/v1/create-tag -H "Content-Type: application/json" -d '{"name":"smoke-tag"}'
Write-Output "Create tag HTTP status: $tagStatus"
Show-JsonFile tag.json

try {
    $tagObj = Get-Content tag.json | ConvertFrom-Json
    $tagId = $tagObj._id
    Write-Output "Tag id: $tagId"
} catch {
    Write-Output "No tag id returned"
    $tagId = $null
}

# Create snippet (requires tagId)
if ($tagId) {
    Write-Output "--- Creating snippet ---"
    $body = @{ title = 'Smoke Snippet'; description = 'Smoke test snippet'; code = 'console.log("smoke")'; language = 'javascript'; tags = @($tagId); isPublic = $true } | ConvertTo-Json -Depth 10
    $snipStatus = curl.exe -s -b cookie.txt -w "%{http_code}" -o snip.json -X POST http://localhost:8000/api/v1/create-snippet -H "Content-Type: application/json" -d $body
    Write-Output "Create snippet HTTP status: $snipStatus"
    Show-JsonFile snip.json
} else {
    Write-Output "Skipping snippet creation because tag id missing"
}

# Fetch public snippets
Write-Output "--- Fetching public snippets ---"
curl.exe -s -o public.json http://localhost:8000/api/v1/snippets/public
Show-JsonFile public.json

Write-Output "Smoke test finished"
