# Test query: "laptop 10 juta yang core i5?"

$body = @{
    message = "laptop 10 juta yang core i5?"
    sessionId = "test-i5-query"
} | ConvertTo-Json

Write-Host "Testing query: 'laptop 10 juta yang core i5?'" -ForegroundColor Cyan
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/chat" -Method POST -ContentType "application/json" -Body $body

Write-Host "`nResponse:" -ForegroundColor Green
Write-Host $response.response -ForegroundColor White

Write-Host "`n`nMetadata:" -ForegroundColor Yellow
Write-Host "Intent: $($response.metadata.intent)" -ForegroundColor Gray
Write-Host "Tool Used: $($response.metadata.toolUsed)" -ForegroundColor Gray
Write-Host "Context Merged: $($response.metadata.contextMerged)" -ForegroundColor Gray
