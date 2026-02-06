# Test specific query: "apa kelebihan laptop asus?"

$baseUrl = "http://localhost:3000/api"

Write-Host "`n=== TESTING: Apa kelebihan laptop ASUS? ===" -ForegroundColor Cyan

$body = @{
    message = "apa kelebihan laptop asus?"
    sessionId = "brand-test"
} | ConvertTo-Json

Write-Host "`n[User]: apa kelebihan laptop asus?" -ForegroundColor White
$response = Invoke-RestMethod -Uri "$baseUrl/chat" -Method POST -ContentType "application/json" -Body $body

Write-Host "[Bot]: $($response.response)" -ForegroundColor Cyan

Write-Host "`n`n--- Metadata ---" -ForegroundColor Yellow
Write-Host "Intent: $($response.metadata.intent)" -ForegroundColor Gray
Write-Host "Tool Used: $($response.metadata.toolUsed)" -ForegroundColor Gray
Write-Host "Citations: $($response.metadata.citationCount)" -ForegroundColor Gray

if ($response.metadata.intent -eq "product_info" -or $response.metadata.intent -eq "faq_policy") {
    Write-Host "`n✅ Intent recognized correctly" -ForegroundColor Green
} else {
    Write-Host "`n⚠️  Intent might be wrong: $($response.metadata.intent)" -ForegroundColor Yellow
}

if ($response.metadata.citationCount -gt 0) {
    Write-Host "✅ Found relevant knowledge base docs" -ForegroundColor Green
} else {
    Write-Host "❌ No knowledge base docs found - need to add content!" -ForegroundColor Red
}
