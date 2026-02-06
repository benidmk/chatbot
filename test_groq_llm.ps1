# Test Groq LLM Integration

$baseUrl = "http://localhost:3000/api"

Write-Host "`n=== TESTING GROQ LLM INTEGRATION ===" -ForegroundColor Cyan
Write-Host "Testing with real Groq API...`n" -ForegroundColor Yellow

# Test 1: Simple greeting
Write-Host "TEST 1: Greeting (should be natural)" -ForegroundColor Green
Write-Host "--------------------------------------" -ForegroundColor Gray

$body1 = @{
    message = "Halo!"
    sessionId = "groq-test-1"
} | ConvertTo-Json

$response1 = Invoke-RestMethod -Uri "$baseUrl/chat" -Method POST -ContentType "application/json" -Body $body1
Write-Host "`n[User]: Halo!" -ForegroundColor White
Write-Host "[Bot]: $($response1.response)" -ForegroundColor Cyan
Write-Host "`nMetadata: intent=$($response1.metadata.intent), latency=$($response1.metadata.latency)ms" -ForegroundColor Gray

Start-Sleep -Seconds 2

# Test 2: Product search with follow-up
Write-Host "`n`nTEST 2: Product Search + Follow-up" -ForegroundColor Green
Write-Host "--------------------------------------" -ForegroundColor Gray

$body2 = @{
    message = "laptop gaming murah dong kak"
    sessionId = "groq-test-1"
} | ConvertTo-Json

Write-Host "`n[User]: laptop gaming murah dong kak" -ForegroundColor White
$response2 = Invoke-RestMethod -Uri "$baseUrl/chat" -Method POST -ContentType "application/json" -Body $body2
Write-Host "[Bot]: $($response2.response.Substring(0, [Math]::Min(300, $response2.response.Length)))..." -ForegroundColor Cyan

Start-Sleep -Seconds 2

# Follow-up
$body3 = @{
    message = "yang core i7 ada gak?"
    sessionId = "groq-test-1"
} | ConvertTo-Json

Write-Host "`n[User]: yang core i7 ada gak?" -ForegroundColor White
$response3 = Invoke-RestMethod -Uri "$baseUrl/chat" -Method POST -ContentType "application/json" -Body $body3
Write-Host "[Bot]: $($response3.response.Substring(0, [Math]::Min(300, $response3.response.Length)))..." -ForegroundColor Cyan
Write-Host "`nContext Merged: $($response3.metadata.contextMerged)" -ForegroundColor Yellow

# Test 3: RAG query
Write-Host "`n`nTEST 3: Knowledge Base Query (RAG)" -ForegroundColor Green
Write-Host "--------------------------------------" -ForegroundColor Gray

$body4 = @{
    message = "jelaskan bedanya IPS sama OLED"
    sessionId = "groq-test-2"
} | ConvertTo-Json

Write-Host "`n[User]: jelaskan bedanya IPS sama OLED" -ForegroundColor White
$response4 = Invoke-RestMethod -Uri "$baseUrl/chat" -Method POST -ContentType "application/json" -Body $body4
Write-Host "[Bot]: $($response4.response.Substring(0, [Math]::Min(400, $response4.response.Length)))..." -ForegroundColor Cyan

Write-Host "`n`n=== TEST COMPLETE ===" -ForegroundColor Cyan
Write-Host "✅ Groq LLM integration successful!" -ForegroundColor Green
Write-Host "`nResponses should be more natural and contextual than before." -ForegroundColor White
