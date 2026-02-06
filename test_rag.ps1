$headers = @{ "Content-Type" = "application/json" }
$url = "http://localhost:3000/api/chat"

function Test-RAG ($name, $msg) {
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "TEST: $name" -ForegroundColor Yellow
    Write-Host "Query: $msg" -ForegroundColor White
    Write-Host "========================================" -ForegroundColor Cyan
    try {
        $body = @{ message = $msg } | ConvertTo-Json
        $response = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $body -ErrorAction Stop
        Write-Host "`nRESPONSE:" -ForegroundColor Green
        Write-Host $response.response
        Write-Host "`nMetadata:" -ForegroundColor DarkGray
        Write-Host "- Intent: $($response.metadata.intent)" -ForegroundColor DarkGray
        Write-Host "- RAG Docs Retrieved: $($response.metadata.retrievedDocs)" -ForegroundColor DarkGray
        Write-Host "- Latency: $($response.metadata.latency)ms" -ForegroundColor DarkGray
    } catch {
        Write-Host "FAILED: $_" -ForegroundColor Red
    }
}

Write-Host "`n🧪 TESTING RAG RETRIEVAL FOR NEW KNOWLEDGE BASE`n" -ForegroundColor Magenta

# Test 1: Laptop Care
Test-RAG "Laptop Care" "Tips agar baterai laptop tidak cepat kembung?"

# Test 2: Storage Comparison
Test-RAG "Storage Comparison" "Apa bedanya SSD dan HDD?"

# Test 3: RAM Guide
Test-RAG "RAM Guide" "Berapa RAM yang dibutuhkan untuk mahasiswa informatika?"

# Test 4: Student Laptop Recommendation
Test-RAG "Student Laptop" "Rekomendasi laptop untuk mahasiswa desain budget 15 juta?"

# Test 5: Maintenance
Test-RAG "Laptop Overheat" "Cara mengatasi laptop overheat?"

Write-Host "`n✅ Testing Complete!" -ForegroundColor Green
