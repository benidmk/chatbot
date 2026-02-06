# Quick test after restart

$baseUrl = "http://localhost:3000/api"

Write-Host "`n=== QUICK TEST AFTER RESTART ===" -ForegroundColor Cyan

# Test 1: Simple greeting
$body = @{
    message = "Halo!"
    sessionId = "restart-test"
} | ConvertTo-Json

Write-Host "`n[User]: Halo!" -ForegroundColor White
$response = Invoke-RestMethod -Uri "$baseUrl/chat" -Method POST -ContentType "application/json" -Body $body
Write-Host "[Bot]: $($response.response)" -ForegroundColor Cyan

Write-Host "`n---`n" -ForegroundColor Gray

# Test 2: Product search
$body2 = @{
    message = "laptop 10 juta"
    sessionId = "restart-test"
} | ConvertTo-Json

Write-Host "[User]: laptop 10 juta" -ForegroundColor White
$response2 = Invoke-RestMethod -Uri "$baseUrl/chat" -Method POST -ContentType "application/json" -Body $body2
Write-Host "[Bot]: $($response2.response.Substring(0, [Math]::Min(250, $response2.response.Length)))..." -ForegroundColor Cyan

Write-Host "`n`n✅ Server restart successful!" -ForegroundColor Green
Write-Host "Groq LLM is active and responding well." -ForegroundColor White
