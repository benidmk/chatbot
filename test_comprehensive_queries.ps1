# Comprehensive Test untuk Query Improvements

$baseUrl = "http://localhost:3000/api"

Write-Host "`n======================================" -ForegroundColor Cyan
Write-Host "   COMPREHENSIVE QUERY TEST" -ForegroundColor Cyan
Write-Host "======================================`n" -ForegroundColor Cyan

$tests = @(
    @{ query = "apa kelebihan laptop asus?"; expected_intent = "product_info" },
    @{ query = "kenapa harus pilih lenovo?"; expected_intent = "product_info" },
    @{ query = "laptop gaming murah"; expected_intent = "product_search" },
    @{ query = "beda IPS sama OLED"; expected_intent = "product_info" },
    @{ query = "laptop 10 juta yang bagus"; expected_intent = "product_search" },
    @{ query = "merk laptop terbaik untuk mahasiswa"; expected_intent = "product_info" }
)

$passed = 0
$failed = 0

foreach ($test in $tests) {
    Write-Host "Testing: $($test.query)" -ForegroundColor Yellow
    
    $body = @{
        message = $test.query
        sessionId = "comprehensive-test-" + (Get-Random)
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/chat" -Method POST -ContentType "application/json" -Body $body
        
        $detected_intent = $response.metadata.intent
        $has_citations = $response.metadata.citationCount -gt 0
        
        Write-Host "  Intent: $detected_intent" -ForegroundColor Gray
        
        if ($detected_intent -eq $test.expected_intent) {
            Write-Host "  âœ… Intent CORRECT" -ForegroundColor Green
            $passed++
        } else {
            Write-Host "  ❌ Intent WRONG (expected: $($test.expected_intent))" -ForegroundColor Red
            $failed++
        }
        
        if ($has_citations) {
            Write-Host "  âœ… Has citations ($($response.metadata.citationCount))" -ForegroundColor Green
        } else {
            Write-Host "  ⚠️  No citations" -ForegroundColor Yellow
        }
        
        Write-Host "  Response preview: $($response.response.Substring(0, [Math]::Min(100, $response.response.Length)))..." -ForegroundColor White
        Write-Host ""
        
    } catch {
        Write-Host "  ❌ ERROR: $($_.Exception.Message)" -ForegroundColor Red
        $failed++
    }
    
    Start-Sleep -Seconds 1
}

Write-Host "`n======================================" -ForegroundColor Cyan
Write-Host "RESULTS: âœ… $passed passed | ❌ $failed failed" -ForegroundColor $(if ($failed -eq 0) { "Green" } else { "Yellow" })
Write-Host "======================================`n" -ForegroundColor Cyan
