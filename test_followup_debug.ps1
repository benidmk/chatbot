# Test follow-up query specifically

$response = Invoke-RestMethod -Uri "http://localhost:3000/api/chat" -Method POST -ContentType "application/json" -Body '{"message":"laptop gaming 10 juta","sessionId":"follow-up-test-123"}'

Write-Host "=== FIRST QUERY ===" -ForegroundColor Cyan
Write-Host "Query: laptop gaming 10 juta" -ForegroundColor White
Write-Host "Intent: $($response.metadata.intent)" -ForegroundColor Yellow
Write-Host ""

Start-Sleep -Seconds 2

# Follow-up
$response2 = Invoke-RestMethod -Uri "http://localhost:3000/api/chat" -Method POST -ContentType "application/json" -Body '{"message":"yang core i7?","sessionId":"follow-up-test-123"}'

Write-Host "=== FOLLOW-UP QUERY ===" -ForegroundColor Cyan
Write-Host "Query: yang core i7?" -ForegroundColor White
Write-Host "Intent: $($response2.metadata.intent)" -ForegroundColor Yellow
Write-Host "Context Merged: $($response2.metadata.contextMerged)" -ForegroundColor $(if ($response2.metadata.contextMerged) { "Green" } else { "Red" })
Write-Host "Tool Used: $($response2.metadata.toolUsed)" -ForegroundColor Gray
Write-Host ""
Write-Host "Response preview:" -ForegroundColor White
Write-Host $response2.response.Substring(0, [Math]::Min(200, $response2.response.Length))

if ($response2.metadata.intent -eq "product_search" -and $response2.metadata.contextMerged) {
    Write-Host "`n✅ FOLLOW-UP WORKING!" -ForegroundColor Green
} else {
    Write-Host "`n❌ FOLLOW-UP FAILED!" -ForegroundColor Red
    Write-Host "Expected: intent=product_search, contextMerged=true" -ForegroundColor Yellow
    Write-Host "Got: intent=$($response2.metadata.intent), contextMerged=$($response2.metadata.contextMerged)" -ForegroundColor Yellow
}
