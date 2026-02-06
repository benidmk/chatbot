$headers = @{ "Content-Type" = "application/json" }
$url = "http://localhost:3000/api/chat"
$query = "Tips baterai laptop"

Write-Host "`nTesting: $query`n" -ForegroundColor Yellow

try {
    $body = @{ message = $query } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $body -ErrorAction Stop
    Write-Host "Response received. Check server console for DEBUG output." -ForegroundColor Cyan
    Write-Host "RAG Docs: $($response.metadata.retrievedDocs)" -ForegroundColor $(if ($response.metadata.retrievedDocs -gt 0) { "Green" } else { "Red" })
} catch {
    Write-Host "ERROR: $_" -ForegroundColor Red
}
