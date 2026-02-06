# Simple test for ASUS brand query
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/chat" -Method POST -ContentType "application/json" -Body '{"message":"apa kelebihan laptop asus?","sessionId":"asus-test"}'

Write-Host "=== RESPONSE ===" -ForegroundColor Cyan
$response.response

Write-Host "`n=== METADATA ===" -ForegroundColor Yellow
Write-Host "Intent: $($response.metadata.intent)"
Write-Host "Tool: $($response.metadata.toolUsed)"
Write-Host "Citations: $($response.metadata.citationCount)"
