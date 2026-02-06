# Test Conversation History Feature
# Test for follow-up questions that depend on previous context

$baseUrl = "http://localhost:3000/api"
$sessionId = "test-session-$(Get-Date -Format 'yyyyMMddHHmmss')"

Write-Host "`n=== TESTING CONVERSATION HISTORY FEATURE ===" -ForegroundColor Cyan
Write-Host "Session ID: $sessionId`n" -ForegroundColor Yellow

# Test 1: Dosen's scenario
Write-Host "TEST 1: Dosen's Follow-up Scenario" -ForegroundColor Green
Write-Host "--------------------------------------" -ForegroundColor Gray

# First query
Write-Host "`n[User]: rekomendasi laptop 10 juta?" -ForegroundColor White
$response1 = Invoke-RestMethod -Uri "$baseUrl/chat" `
  -Method POST `
  -ContentType "application/json" `
  -Body (@{
    message = "rekomendasi laptop 10 juta?"
    sessionId = $sessionId
  } | ConvertTo-Json)

Write-Host "[Bot]: $($response1.response.Substring(0, [Math]::Min(200, $response1.response.Length)))..." -ForegroundColor Cyan
Write-Host "Metadata: intent=$($response1.metadata.intent), toolUsed=$($response1.metadata.toolUsed), contextMerged=$($response1.metadata.contextMerged)" -ForegroundColor Gray

Start-Sleep -Seconds 2

# Follow-up query (the one that previously failed)
Write-Host "`n[User]: laptop 10 juta core i7?" -ForegroundColor White
$response2 = Invoke-RestMethod -Uri "$baseUrl/chat" `
  -Method POST `
  -ContentType "application/json" `
  -Body (@{
    message = "laptop 10 juta core i7?"
    sessionId = $sessionId
  } | ConvertTo-Json)

Write-Host "[Bot]: $($response2.response.Substring(0, [Math]::Min(200, $response2.response.Length)))..." -ForegroundColor Cyan
Write-Host "Metadata: intent=$($response2.metadata.intent), toolUsed=$($response2.metadata.toolUsed), contextMerged=$($response2.metadata.contextMerged)" -ForegroundColor Gray

if ($response2.metadata.contextMerged) {
  Write-Host "`n✅ SUCCESS: Context was merged from history!" -ForegroundColor Green
} else {
  Write-Host "`n❌ FAILED: Context was NOT merged" -ForegroundColor Red
}

# Test 2: Vague follow-up
Write-Host "`n`nTEST 2: Vague Follow-up Query" -ForegroundColor Green
Write-Host "--------------------------------------" -ForegroundColor Gray

$sessionId2 = "test-session-2-$(Get-Date -Format 'yyyyMMddHHmmss')"

Write-Host "`n[User]: laptop gaming?" -ForegroundColor White
$response3 = Invoke-RestMethod -Uri "$baseUrl/chat" `
  -Method POST `
  -ContentType "application/json" `
  -Body (@{
    message = "laptop gaming?"
    sessionId = $sessionId2
  } | ConvertTo-Json)

Write-Host "[Bot]: First 200 chars..." -ForegroundColor Cyan

Start-Sleep -Seconds 2

Write-Host "`n[User]: yang dibawah 15 juta" -ForegroundColor White
$response4 = Invoke-RestMethod -Uri "$baseUrl/chat" `
  -Method POST `
  -ContentType "application/json" `
  -Body (@{
    message = "yang dibawah 15 juta"
    sessionId = $sessionId2
  } | ConvertTo-Json)

Write-Host "[Bot]: $($response4.response.Substring(0, [Math]::Min(200, $response4.response.Length)))..." -ForegroundColor Cyan
Write-Host "Metadata: contextMerged=$($response4.metadata.contextMerged)" -ForegroundColor Gray

if ($response4.metadata.contextMerged) {
  Write-Host "`n✅ SUCCESS: Follow-up context merged!" -ForegroundColor Green
} else {
  Write-Host "`n⚠️  WARNING: Context not merged (might be OK if query was complete)" -ForegroundColor Yellow
}

# Test 3: Non-follow-up (should not merge)
Write-Host "`n`nTEST 3: New Topic (should NOT merge context)" -ForegroundColor Green
Write-Host "--------------------------------------" -ForegroundColor Gray

Write-Host "`n[User]: monitor LED murah?" -ForegroundColor White
$response5 = Invoke-RestMethod -Uri "$baseUrl/chat" `
  -Method POST `
  -ContentType "application/json" `
  -Body (@{
    message = "monitor LED murah?"
    sessionId = $sessionId2
  } | ConvertTo-Json)

Write-Host "[Bot]: First 150 chars..." -ForegroundColor Cyan
Write-Host "Metadata: contextMerged=$($response5.metadata.contextMerged)" -ForegroundColor Gray

if (-not $response5.metadata.contextMerged) {
  Write-Host "`n✅ SUCCESS: New topic correctly detected (no context merge)" -ForegroundColor Green
} else {
  Write-Host "`n⚠️  WARNING: Context was merged for new topic (might be incorrect)" -ForegroundColor Yellow
}

Write-Host "`n`n=== TEST COMPLETE ===" -ForegroundColor Cyan
Write-Host "Check the results above. The follow-up queries should have contextMerged=True" -ForegroundColor White
