Write-Host "`n========== TF-IDF RAG FINAL TEST ==========" -ForegroundColor Magenta

$testQueries = @(
    "Tips agar baterai laptop awet",
    "Bedanya SSD dan HDD",
    "RAM untuk mahasiswa informatika"
)

foreach ($query in $testQueries) {
    Write-Host "`nQuery: $query" -ForegroundColor Cyan
    
    $body = @{ message = $query } | ConvertTo-Json -Compress
    
    try {
        $response = Invoke-RestMethod `
            -Uri "http://localhost:3000/api/chat" `
            -Method Post `
            -Headers @{"Content-Type"="application/json"} `
            -Body $body
        
        $ragDocs = $response.metadata.retrievedDocs
        
        if ($ragDocs -and $ragDocs -gt 0) {
            Write-Host "SUCCESS - Retrieved: $ragDocs docs" -ForegroundColor Green
            
            # Show citations
            if ($response.metadata.citations) {
                Write-Host "Sources:" -ForegroundColor Gray
                $response.metadata.citations | ForEach-Object {
                    Write-Host "  - $($_.title) ($($_.relevance)%)" -ForegroundColor DarkGray
                }
            }
        } else {
            Write-Host "FAILED - 0 docs" -ForegroundColor Red
        }
        
    } catch {
        Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Start-Sleep -Milliseconds 800
}

Write-Host "`n==========================================`n" -ForegroundColor Magenta
