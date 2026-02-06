Write-Host "`n========================================" -ForegroundColor Magenta
Write-Host "   TF-IDF RAG VERIFICATION TEST" -ForegroundColor Magenta
Write-Host "========================================`n" -ForegroundColor Magenta

$headers = @{ "Content-Type" = "application/json" }
$url = "http://localhost:3000/api/chat"

$tests = @(
    @{ name = "Laptop Care - Battery"; query = "Tips agar baterai laptop tidak cepat kembung?" },
    @{ name = "Storage Comparison"; query = "Apa bedanya SSD dan HDD?" },
    @{ name = "RAM Guide"; query = "Berapa RAM yang dibutuhkan untuk mahasiswa informatika?" },
    @{ name = "Student Laptop"; query = "Rekomendasi laptop untuk mahasiswa desain?" },
    @{ name = "Laptop Overheat"; query = "Cara mengatasi laptop overheat?" }
)

$successCount = 0

foreach ($test in $tests) {
    Write-Host "`n[$($test.name)]" -ForegroundColor Cyan
    Write-Host "Q: $($test.query)" -ForegroundColor White
    
    try {
        $body = @{ message = $test.query } | ConvertTo-Json
        $response = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $body -ErrorAction Stop
        
        $ragDocs = $response.metadata.retrievedDocs
        $citations = $response.metadata.citations
        
        if ($ragDocs -gt 0) {
            Write-Host "SUCCESS! RAG Retrieved: $ragDocs docs" -ForegroundColor Green
            Write-Host "   Citations: $($citations.Count)" -ForegroundColor Green
            if ($citations.Count -gt 0) {
                Write-Host "   Source: $($citations[0].title)" -ForegroundColor Gray
            }
            $successCount++
        } else {
            Write-Host "FAILED - 0 docs retrieved" -ForegroundColor Red
        }
        
        Start-Sleep -Milliseconds 500
    } catch {
        Write-Host "ERROR: $_" -ForegroundColor Red
    }
}

Write-Host "`n========================================" -ForegroundColor Magenta
$color = if ($successCount -eq $tests.Count) { "Green" } else { "Yellow" }
Write-Host "RESULTS: $successCount / $($tests.Count) tests passed" -ForegroundColor $color
Write-Host "========================================`n" -ForegroundColor Magenta
