$headers = @{ "Content-Type" = "application/json" }
$url = "http://localhost:3000/api/chat"

$query = "Tips agar baterai laptop tidak cepat kembung?"

Write-Host "`nTesting RAG with query: $query`n" -ForegroundColor Yellow

try {
    $body = @{ message = $query } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $body -ErrorAction Stop
    
    Write-Host "✅ Response received!`n" -ForegroundColor Green
    Write-Host "Intent: $($response.metadata.intent)"
    Write-Host "RAG Docs Retrieved: $($response.metadata.retrievedDocs)"
    Write-Host "Citations Count: $($response.metadata.citations.Count)"
    Write-Host "`nFull Response:"
    Write-Host $response.response
    
    Write-Host "`n`nMetadata:" -ForegroundColor Cyan
    $response.metadata | ConvertTo-Json -Depth 3
    
} catch {
    Write-Host "❌ ERROR: $_" -ForegroundColor Red
    Write-Host $_.Exception.Message
}
