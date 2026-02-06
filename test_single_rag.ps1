$headers = @{ "Content-Type" = "application/json" }
$url = "http://localhost:3000/api/chat"

Write-Host "`n🧪 SINGLE RAG TEST`n" -ForegroundColor Magenta

$testQueries = @(
    "Tips agar baterai laptop tidak cepat kembung?",
    "Apa bedanya SSD dan HDD?",
    "Berapa RAM yang cocok untuk mahasiswa?",
    "Rekomendasi laptop mahasiswa teknik?"
)

foreach ($query in $testQueries) {
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "Query: $query" -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Cyan
    
    try {
        $body = @{ message = $query } | ConvertTo-Json
        $response = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $body -ErrorAction Stop
        
        Write-Host "`nIntent: $($response.metadata.intent)" -ForegroundColor Green
        Write-Host "RAG Docs: $($response.metadata.retrievedDocs)" -ForegroundColor Yellow
        Write-Host "Citations: $($response.metadata.citations.Count)" -ForegroundColor Cyan
        
        if ($response.metadata.retrievedDocs -gt 0) {
            Write-Host "`n✅ RAG WORKING!" -ForegroundColor Green
            # Show first 500 chars of response
            $preview = $response.response.Substring(0, [Math]::Min(500, $response.response.Length))
            Write-Host "`nResponse Preview:" -ForegroundColor White
            Write-Host $preview -ForegroundColor Gray
        } else {
            Write-Host "`n❌ RAG NOT RETRIEVING (0 docs)" -ForegroundColor Red
        }
        
        Start-Sleep -Seconds 1
    } catch {
        Write-Host "ERROR: $_" -ForegroundColor Red
    }
}

Write-Host "`n✅ Test Complete!`n" -ForegroundColor Green
