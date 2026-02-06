# Test consistency of Groq responses

$baseUrl = "http://localhost:3000/api"

Write-Host "`n=== TESTING GROQ RESPONSE CONSISTENCY ===" -ForegroundColor Cyan
Write-Host "Asking same question 3 times...`n" -ForegroundColor Yellow

# Test same query 3 times
for ($i=1; $i -le 3; $i++) {
    Write-Host "Test $i/3: Halo!" -ForegroundColor Green
    
    $body = @{
        message = "Halo!"
        sessionId = "consistency-test-$i"
    } | ConvertTo-Json
    
    $response = Invoke-RestMethod -Uri "$baseUrl/chat" -Method POST -ContentType "application/json" -Body $body
    
    Write-Host $response.response -ForegroundColor White
    Write-Host "`n---`n" -ForegroundColor Gray
    
    Start-Sleep -Seconds 1
}

Write-Host "✅ Notice: Responses sedikit berbeda tapi tetap relevan" -ForegroundColor Yellow
Write-Host "Ini normal untuk AI generative (bukan bug!)" -ForegroundColor Cyan
