# Simple test for follow-up question
$body1 = @{
    message = "rekomendasi laptop 10 juta?"
    sessionId = "simple-test-1"
} | ConvertTo-Json

Write-Host "Test 1: First query" -ForegroundColor Cyan
$response1 = Invoke-RestMethod -Uri "http://localhost:3000/api/chat" -Method POST -ContentType "application/json" -Body $body1
Write-Host "Response: $($response1.response.Substring(0, 150))..." -ForegroundColor White
Write-Host "Context Merged: $($response1.metadata.contextMerged)" -ForegroundColor Yellow
Write-Host ""

Start-Sleep -Seconds 2

$body2 = @{
    message = "laptop 10 juta core i7?"
    sessionId = "simple-test-1"
} | ConvertTo-Json

Write-Host "Test 2: Follow-up query (should merge context)" -ForegroundColor Cyan  
$response2 = Invoke-RestMethod -Uri "http://localhost:3000/api/chat" -Method POST -ContentType "application/json" -Body $body2
Write-Host "Response: $($response2.response.Substring(0, 150))..." -ForegroundColor White
Write-Host "Context Merged: $($response2.metadata.contextMerged)" -ForegroundColor Yellow

if ($response2.metadata.contextMerged) {
    Write-Host "`n✅ SUCCESS! Context was merged" -ForegroundColor Green
} else {
    Write-Host "`n❌ FAILED! Context was NOT merged" -ForegroundColor Red
}
