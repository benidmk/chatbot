# Comprehensive Chatbot Test Script
# Tests all major features systematically

$baseUrl = "http://localhost:3000/api/chat"
$tests = @(
    @{Name="Product Search: laptop 10 juta"; Query="laptop harga 10 juta"},
    @{Name="Product Search: smartphone gaming"; Query="rekomendasi smartphone gaming"},
    @{Name="Product Search: laptop render 3D"; Query="laptop untuk render 3D budget 15 juta"},
    @{Name="Product Search: high budget"; Query="laptop 50 juta"},
    @{Name="Stock Check: ASUS TUF F15"; Query="Cek stok ASUS TUF F15"},
    @{Name="Stock Check: iPhone"; Query="Ada stok iPhone 15 Pro gak?"},
    @{Name="Order Tracking: ORD-00001"; Query="Lacak pesanan ORD-00001"},
    @{Name="Order Tracking: ORD-00122"; Query="Status pesanan ORD-00122"},
    @{Name="RAG: IPS vs OLED"; Query="Beda panel IPS vs OLED?"},
    @{Name="RAG: Processor comparison"; Query="Processor i5 Gen 12 vs Gen 13?"},
    @{Name="RAG: Laptop rendering"; Query="Rekomendasi laptop rendering"},
    @{Name="RAG: Warranty policy"; Query="Kebijakan garansi gimana?"},
    @{Name="RAG: Warranty claim"; Query="Cara klaim garansi?"},
    @{Name="RAG: Return policy"; Query="Kebijakan retur?"},
    @{Name="Warranty Check"; Query="Cek garansi SN-LAP-001"},
    @{Name="Product Comparison"; Query="Bandingkan iPhone 15 vs Samsung S24"},
    @{Name="Troubleshooting: phone"; Query="HP tidak menyala"},
    @{Name="Troubleshooting: laptop"; Query="Laptop hang terus"},
    @{Name="Guardrails: off-topic"; Query="Resep nasi goreng dong"}
)

$passed = 0
$failed = 0
$results = @()

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "COMPREHENSIVE CHATBOT FEATURE TEST" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

foreach ($test in $tests) {
    Write-Host "Testing: $($test.Name)" -ForegroundColor Yellow
    
    try {
        $body = @{message = $test.Query} | ConvertTo-Json
        $response = Invoke-WebRequest -Uri $baseUrl -Method Post -Headers @{"Content-Type"="application/json"} -Body $body -UseBasicParsing | ConvertFrom-Json
        
        $isFallback = $response.response -match "kurang mengerti|tidak mengerti"
        $intent = $response.metadata.intent
        
        if ($isFallback -and $test.Name -notmatch "Guardrails") {
            Write-Host "  ❌ FAILED - Got fallback response" -ForegroundColor Red
            $status = "FAILED"
            $failed++
        } elseif ($test.Name -match "Guardrails" -and -not $isFallback) {
            Write-Host "  ❌ FAILED - Should reject but didn't" -ForegroundColor Red
            $status = "FAILED"
            $failed++
        } else {
            Write-Host "  ✅ PASSED - Intent: $intent" -ForegroundColor Green
            $status = "PASSED"
            $passed++
        }
        
        $results += @{
            Test = $test.Name
            Query = $test.Query
            Status = $status
            Intent = $intent
            IsFallback = $isFallback
        }
        
    } catch {
        Write-Host "  ❌ ERROR: $_" -ForegroundColor Red
        $status = "ERROR"
        $failed++
    }
    
    Start-Sleep -Milliseconds 500
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "TEST SUMMARY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Total Tests: $($tests.Count)" -ForegroundColor White
Write-Host "Passed: $passed" -ForegroundColor Green
Write-Host "Failed: $failed" -ForegroundColor Red
Write-Host "Success Rate: $([math]::Round($passed / $tests.Count * 100, 2))%" -ForegroundColor $(if ($passed -eq $tests.Count) {'Green'} else {'Yellow'})

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "FAILED TESTS:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

foreach ($result in $results | Where-Object {$_.Status -eq "FAILED"}) {
    Write-Host "`n❌ $($result.Test)" -ForegroundColor Red
    Write-Host "   Query: $($result.Query)" -ForegroundColor Gray
    Write-Host "   Intent: $($result.Intent)" -ForegroundColor Gray
}

Write-Host "`n"
