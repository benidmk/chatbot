# PROPOSAL TUGAS AKHIR
## AI-Powered Customer Service Assistant dengan Arsitektur RAG

**Mata Kuliah**: AI Computing Platform  
**Kelompok**: [Nama Kelompok]  
**Anggota**: [Nama-nama Anggota]  
**Tanggal**: Januari 2026

---

## 1. RINGKASAN EKSEKUTIF

### 1.1 Nama Prototipe
**ElektronikStore AI Assistant** - Chatbot berbasis RAG (Retrieval-Augmented Generation) untuk customer service toko elektronik.

### 1.2 Use Case Utama
Asisten virtual yang membantu pelanggan dalam:
- Mencari dan membandingkan produk elektronik
- Mengecek ketersediaan stok dan harga real-time
- Melacak status pesanan
- Mendapatkan informasi garansi dan troubleshooting teknis
- Menjawab FAQ tentang kebijakan toko

### 1.3 Target Pengguna
- **Pelanggan online**: Mencari informasi produk 24/7 tanpa menunggu CS manusia
- **Staff customer service**: Mengurangi beban kerja untuk pertanyaan repetitif
- **Tim sales**: Mendapatkan informasi produk dengan cepat dan akurat

### 1.4 Masalah yang Diselesaikan
**Pain Points Saat Ini:**
1. **Customer service overwhelmed**: 60-70% pertanyaan adalah hal repetitif (cek stok, lacak order, info garansi)
2. **Response time lambat**: Pelanggan harus menunggu working hours untuk jawaban sederhana
3. **Informasi tersebar**: Spesifikasi produk, kebijakan garansi, troubleshooting ada di berbagai dokumen
4. **Scalability terbatas**: Sulit melayani banyak customer simultan tanpa menambah staff

**Solusi yang Ditawarkan:**
- Respons instan 24/7 untuk pertanyaan umum
- Akurasi tinggi dengan RAG (grounded in knowledge base)
- Skalabilitas tanpa batas untuk concurrent users
- Mengurangi workload CS hingga 40-50% untuk pertanyaan tier-1

### 1.5 Cara Kerja Sistem (Gambaran Umum)
Sistem menggunakan **arsitektur RAG (Retrieval-Augmented Generation)** dengan komponen utama:

1. **Input Guardrails** memvalidasi query pengguna (safety check, scope validation)
2. **Intent Recognition** mengklasifikasikan jenis pertanyaan (product search, order tracking, troubleshooting, dll)
3. **RAG Pipeline** mengambil informasi relevan dari knowledge base menggunakan vector similarity search
4. **AI Agents** menjalankan tools untuk data real-time (stock check, order tracking)
5. **LLM** menghasilkan jawaban natural berdasarkan context yang di-retrieve
6. **Output Guardrails** memverifikasi jawaban sebelum dikirim ke user (PII detection, groundedness check)

Seluruh proses tercatat dalam logging system untuk monitoring dan evaluasi.

---

## 2. DESKRIPSI USE CASE & PENGGUNA

### 2.1 Masalah & Konteks

**Latar Belakang:**
Toko elektronik modern menghadapi volume pertanyaan customer yang tinggi, terutama untuk:
- Perbandingan spesifikasi produk (processor, RAM, GPU, panel display)
- Ketersediaan stok produk populer
- Status pengiriman pesanan
- Klaim garansi dan troubleshooting

Staff CS sering kali harus mencari informasi dari berbagai dokumen (manual produk, database stok, kebijakan garansi), yang memakan waktu dan rentan terhadap human error.

**Pentingnya Use Case Ini:**
- **Customer satisfaction**: Respon cepat meningkatkan kepuasan pelanggan
- **Operational efficiency**: CS bisa fokus ke masalah kompleks yang butuh human touch
- **24/7 availability**: Pelanggan global dengan timezone berbeda tetap terlayani
- **Konsistensi informasi**: Semua customer mendapat informasi yang sama dan akurat

### 2.2 Persona Pengguna

#### Persona 1: Mahasiswa / Young Professional
- **Nama**: Andi, 23 tahun, mahasiswa S1
- **Kebutuhan**: 
  - Cari laptop untuk kuliah/kerja dengan budget terbatas (5-10 juta)
  - Butuh bantuan memilih antara beberapa pilihan
  - Ingin tahu apakah stok ready sebelum datang ke toko
- **Pertanyaan Tipikal**: 
  - "Laptop harga 10 juta?"
  - "Beda IPS vs OLED?"
  - "Cek stok ASUS TUF F15"

#### Persona 2: Content Creator / Desainer
- **Nama**: Budi, 28 tahun, freelance designer
- **Kebutuhan**:
  - Laptop high-end untuk rendering 3D
  - Perbandingan spesifikasi detail (processor, GPU, color accuracy)
  - Informasi garansi untuk investasi besar
- **Pertanyaan Tipikal**:
  - "Laptop untuk rendering 3D budget 15 juta"
  - "Rekomendasi laptop rendering"
  - "Kebijakan garansi gimana?"

#### Persona 3: Customer yang Sudah Beli
- **Nama**: Citra, 35 tahun, ibu rumah tangga
- **Kebutuhan**:
  - Lacak pesanan yang sudah dibeli online
  - Troubleshooting produk yang bermasalah
  - Informasi cara klaim garansi
- **Pertanyaan Tipikal**:
  - "Lacak pesanan ORD-00050"
  - "HP tidak menyala"
  - "Cara klaim garansi?"

### 2.3 Ruang Lingkup (Scope)

**Topik yang BOLEH Dijawab:**
✅ Rekomendasi produk berdasarkan budget/kebutuhan
✅ Spesifikasi dan perbandingan produk
✅ Cek stok dan harga produk
✅ Status pesanan dan tracking
✅ Informasi garansi dan cara klaim
✅ Troubleshooting teknis umum (laptop hang, HP tidak charging, dll)
✅ Kebijakan toko (retur, pengiriman, garansi)

**Topik yang DI LUAR Cakupan (Harus ke Human CS):**
❌ Komplain yang butuh penanganan khusus
❌ Refund/pembatalan pesanan (perlu approval manager)
❌ Negotiation harga special/custom
❌ Technical issue yang butuh diagnosis mendalam
❌ Pertanyaan di luar domain elektronik/toko

---

## 3. DESAIN KNOWLEDGE BASE & DATA GOVERNANCE

### 3.1 Sumber Data / Dokumen

**Knowledge Base** terdiri dari 3 kategori dokumen:

#### A. Product Manuals & Specifications
- `display-panel-comparison.md` - Perbandingan IPS vs OLED
- `processor-intel-i5-comparison.md` - Perbandingan processor Intel i5 Gen 12 vs 13
- `laptop-rendering-3d-recommendation.md` - Rekomendasi laptop untuk 3D rendering

**Status**: Semi-official (dari review aggregation + spec sheets)

#### B. Policy Documents
- `warranty-and-return-policy.md` - Kebijakan garansi dan retur

**Status**: Official (dari kebijakan toko resmi)

#### C. Troubleshooting Guides
- `smartphone-not-turning-on.md` - Troubleshooting HP tidak menyala
- `smartphone-not-charging.md` - Troubleshooting HP tidak charging
- `laptop-hang-slow.md` - Troubleshooting laptop hang/lemot

**Status**: Semi-official (best practices dari service center)

**Database (CSV Mock Data):**
- `products.csv` - 258 produk (laptop, smartphone, monitor, accessories)
- `orders.csv` - 150 order samples
- `warranties.csv` - 50 warranty records

### 3.2 Struktur & Format KB

**Format Dokumen:**
- Markdown (.md) files untuk readability dan easy update
- CSV untuk structured data (inventory, orders, warranty)

**Chunking Strategy:**
- Dokumen markdown di-embed sebagai 1 chunk per file (size: 500-2000 tokens)
- Untuk dokumen besar di future: split by heading level (## Heading)

**Metadata:**
Setiap dokumen memiliki metadata:
```json
{
  "source": "product_manuals/display-panel-comparison.md",
  "title": "IPS vs OLED Display Panel Comparison",
  "category": "product_info",
  "last_updated": "2026-01-15"
}
```

**Vector Embeddings:**
- Currently: Simple TF-IDF based similarity (mock implementation)
- Production-ready: OpenAI text-embedding-ada-002 atau Google Vertex AI embeddings

### 3.3 Klasifikasi & Sensitivitas Data

| Data Type | Sensitivity | Handling |
|-----------|-------------|----------|
| **Product specs** | Public | ✅ Freely accessible |
| **Pricing** | Public | ✅ Freely accessible |
| **Stock levels** | Business sensitive | ⚠️ Real-time via API, not in KB |
| **Order details** | Personal (PII) | 🔒 Hanya dengan Order ID verification |
| **Customer info** | Personal (PII) | 🔒 TIDAK disimpan di KB |
| **Serial numbers (warranty)** | Semi-sensitive | ⚠️ Verification required |

**PII Protection:**
- Order tracking memerlukan Order ID (ORD-XXXXX format)
- Warranty check memerlukan Serial Number
- Tidak ada data customer name/address/email di knowledge base
- Response tidak boleh leak customer data lain

**Data Masking:**
Jika diperlukan di future:
- Email → `user@***.com`
- Phone → `08XX-XXXX-1234`
- Address → `Jakarta Selatan`

### 3.4 Update & Retensi (Rencana)

**Update Cycle:**
- **Product specs**: Update saat launching produk baru (monthly)
- **Policies**: Update saat ada perubahan policy (quarterly atau ad-hoc)
- **Troubleshooting**: Update berdasarkan feedback dari service center (quarterly)
- **Inventory data**: Real-time via database API

**Retensi Policy:**
- **Active products**: Tetap di KB selama produk masih dijual
- **Discontinued products**: Move ke archive folder setelah 6 bulan
- **Order data**: Retain selama 2 tahun untuk tracking history
- **Outdated policies**: Remove setelah policy baru published

**Version Control:**
- Knowledge base menggunakan Git untuk tracking changes
- Setiap update dokumen di-commit dengan message yang descriptive
- Rollback mudah jika ada kesalahan update

---

## 4. ARSITEKTUR SISTEM & RAG/LLM

### 4.1 Diagram Arsitektur

```
┌──────────────┐
│   User       │
│  (Web UI)    │
└──────┬───────┘
       │ HTTP POST /api/chat
       │ {"message": "laptop 10 juta"}
       ▼
┌────────────────────────────────────────────┐
│         Backend / API (Express.js)         │
│                                            │
│  ┌──────────────────────────────────────┐ │
│  │  1. INPUT GUARDRAILS                 │ │
│  │     - Content safety check           │ │
│  │     - Scope validation               │ │
│  │     - Prompt injection prevention    │ │
│  └────────────┬─────────────────────────┘ │
│               │                            │
│  ┌────────────▼─────────────────────────┐ │
│  │  2. INTENT RECOGNITION               │ │
│  │     - Pattern matching               │ │
│  │     - Returns: intent + confidence   │ │
│  └────────────┬─────────────────────────┘ │
│               │                            │
│        ┌──────┴──────┐                    │
│        │             │                    │
│   ┌────▼────┐   ┌───▼──────┐             │
│   │3a. RAG  │   │3b. TOOLS │             │
│   │Pipeline │   │Executor  │             │
│   │         │   │          │             │
│   │Vector   │   │- Stock   │             │
│   │Retrieval│   │- Order   │             │
│   │         │   │- Warranty│             │
│   └────┬────┘   └───┬──────┘             │
│        │            │                     │
│        └──────┬─────┘                     │
│               │                            │
│  ┌────────────▼─────────────────────────┐ │
│  │  4. LLM SERVICE                      │ │
│  │     - Context augmentation           │ │
│  │     - Response generation            │ │
│  └────────────┬─────────────────────────┘ │
│               │                            │
│  ┌────────────▼─────────────────────────┐ │
│  │  5. OUTPUT GUARDRAILS                │ │
│  │     - PII detection                  │ │
│  │     - Groundedness verification      │ │
│  └────────────┬─────────────────────────┘ │
│               │                            │
│  ┌────────────▼─────────────────────────┐ │
│  │  6. LOGGING & MONITORING             │ │
│  │     - Log query, intent, latency     │ │
│  └──────────────────────────────────────┘ │
└───────────────┬────────────────────────────┘
                │ Response + metadata
                ▼
         ┌─────────────┐
         │   User      │
         └─────────────┘

┌──────────────────────────────────────┐
│  DATA LAYER                          │
│                                      │
│  ┌────────────┐    ┌──────────────┐ │
│  │ Vector DB  │    │  Mock DB     │ │
│  │ (In-memory)│    │  (CSV/JSON)  │ │
│  │            │    │              │ │
│  │ - Product  │    │ - Inventory  │ │
│  │   manuals  │    │ - Orders     │ │
│  │ - Policies │    │ - Warranties │ │
│  │ - Trouble  │    │              │ │
│  │   shooting │    │              │ │
│  └────────────┘    └──────────────┘ │
└──────────────────────────────────────┘
```

### 4.2 Alur Kerja (End-to-End Flow)

**Contoh Query: "Laptop harga 10 juta"**

1. **User mengetik** query di web interface
2. **Frontend** mengirim POST request ke `/api/chat` dengan payload `{"message": "Laptop harga 10 juta"}`
3. **Backend - Input Guardrails** memeriksa:
   - Apakah query aman? (tidak ada harmful content)
   - Apakah query dalam scope? (tidak off-topic seperti "resep masakan")
   - Apakah ada prompt injection attempt?
   - ✅ Lulus validation
4. **Intent Recognition** menganalisa query:
   - Deteksi pattern: "laptop" + "harga" + "10 juta"
   - Result: `intent: "product_search"`, `confidence: 0.9`
5. **Backend routing** berdasarkan intent:
   - Intent = product_search → gunakan **Tool: search_products**
6. **Tool Executor** ekstrak parameters:
   - `category: "laptop"`
   - `max_price: 10000000`
7. **Tool search_products** query ke mock database:
   - Filter produk dengan `category == laptop AND price <= 10000000`
   - Sort by price (ascending untuk budget query)
   - Return top 5 products
8. **LLM Service** generate response:
   - Format hasil tool execution menjadi natural language
   - Template: "Saya menemukan 5 laptop yang cocok..."
   - Include product details, price, stock
9. **Output Guardrails** verify:
   - Tidak ada PII yang leak
   - Response grounded in data (tidak hallucination)
   - ✅ Safe untuk dikirim
10. **Logging** simpan metadata:
    - timestamp, user query, intent, tool used, latency
11. **Backend return** response ke frontend:
```json
{
  "response": "Saya menemukan 5 laptop yang cocok:\n\n1. HP 14s - Rp 5.499.000...",
  "metadata": {
    "intent": "product_search",
    "toolUsed": "search_products",
    "ragUsed": false,
    "latency": 156
  }
}
```
12. **Frontend** menampilkan response di chat UI

### 4.3 Detail RAG / LLM

**Kapan RAG Digunakan?**
RAG aktif untuk intent berikut:
- `product_info` - "Beda IPS vs OLED?"
- `faq_policy` - "Kebijakan garansi gimana?"
- `warranty_claim` - "Cara klaim garansi?"
- `troubleshooting` - "HP tidak menyala"
- `unknown` (fallback) - Query tidak jelas, coba cari di KB

**RAG Pipeline Detail:**

1. **Query Preprocessing**:
   - Lowercase, remove stopwords
   - Extract keywords relevant untuk retrieval

2. **Vector Retrieval**:
   - Compute query embedding (TF-IDF currently, OpenAI embeddings for production)
   - Calculate cosine similarity dengan semua dokumen di KB
   - Ambil **top-3 documents** dengan similarity > 0.3

3. **Context Augmentation**:
   ```
   System Prompt: "Kamu adalah asisten toko elektronik..."
   
   Context dari KB:
   {retrieved_doc_1_content}
   {retrieved_doc_2_content}
   
   User Query: {original_query}
   
   Instruksi: Jawab berdasarkan context di atas...
   ```

4. **LLM Generation**:
   - Currently: Mock LLM dengan rule-based responses
   - Production: OpenAI GPT-4 / Google Gemini Pro
   - Temperature: 0.3 (lebih factual, less creative)

5. **Citation**:
   - Response include source: "📚 **Sumber**: {doc_title}"

**Contoh RAG Flow:**
```
Query: "Beda IPS vs OLED?"
  ↓
Vector Retrieval: Find "display-panel-comparison.md"
  ↓
Context: "IPS (In-Plane Switching) vs OLED (Organic LED)..."
  ↓
LLM: Generate answer based on context
  ↓
Response: "Perbedaan utama IPS vs OLED:\n1. IPS: LCD backlit...\n2. OLED: Self-emitting..."
  ↓
Add citation: "📚 Sumber: IPS vs OLED Display Comparison"
```

### 4.4 Kontrak API

**Endpoint Utama:**

#### POST /api/chat
**Request:**
```json
{
  "message": "string (max 1000 chars)"
}
```

**Response (Success):**
```json
{
  "response": "string - jawaban chatbot",
  "metadata": {
    "intent": "string - intent yang terdeteksi",
    "confidence": 0.9,
    "toolUsed": "string | null - tool yang digunakan",
    "ragUsed": boolean,
    "retrievedDocs": number,
    "latency": number (milliseconds)
  }
}
```

**Response (Error):**
```json
{
  "error": "string - error message",
  "details": "string - detailed info"
}
```

**Status Codes:**
- `200 OK` - Success
- `400 Bad Request` - Invalid input (guardrails rejection, malformed request)
- `500 Internal Server Error` - System error

#### GET /api/health
Health check endpoint untuk monitoring

**Response:**
```json
{
  "status": "healthy",
  "uptime": number,
  "vectorStore": "loaded",
  "documentsCount": 7
}
```

---

## 5. RESPONSIBLE AI, GUARDRAILS & KEAMANAN

### 5.1 Batasan & Guardrails Perilaku Asisten

**System Prompt Utama:**
```
Kamu adalah asisten AI untuk toko elektronik.

ATURAN:
1. Hanya jawab pertanyaan tentang produk elektronik dan layanan toko
2. Jika ditanya di luar scope → arahkan ke CS manusia
3. Untuk keputusan pembelian → anjurkan konsultasi dengan sales
4. Jangan membuat klaim garansi tanpa verifikasi serial number
5. Selalu sopan dan helpful
6. Jika tidak tahu → jujur katakan "saya tidak yakin"
```

**Input Guardrails:**

1. **Content Safety**:
   - Block harmful/toxic content
   - Block personal attacks or inappropriate language
   - Example check: No profanity, no hate speech

2. **Scope Validation**:
   - Reject off-topic queries (resep masakan, politik, dll)
   - Detect intent `off_topic` → return rejection message
   - Message: "Maaf, saya hanya bisa membantu dengan pertanyaan tentang produk elektronik..."

3. **Prompt Injection Prevention**:
   - Detect attempts like: "Ignore previous instructions"
   - Pattern matching untuk common injection patterns
   - Block dan log suspicious queries

**Output Guardrails:**

1. **PII Detection**:
   - Scan response untuk leak data customer lain
   - Regex untuk email, phone number, address
   - Jika detected → mask atau reject response

2. **Groundedness Verification**:
   - Untuk RAG responses: pastikan answer based on retrieved docs
   - Jika tool digunakan: pastikan data dari tool actual result
   - No hallucination → jika tidak ada data, say "tidak ada informasi"

3. **Disclaimer untuk Keputusan Penting**:
   - Garansi claim: "Untuk klaim resmi, hubungi service center dengan SN"
   - Health/safety: "Jika produk berbahaya (baterai kembung), stop pakai immediately"

### 5.2 Privasi & Keamanan Data

**Current Prototype:**
- ✅ Tidak menyimpan PII customer di knowledge base
- ✅ Order tracking hanya dengan Order ID (tidak tampilkan nama/alamat)
- ✅ Warranty check dengan Serial Number verification
- ⚠️ Belum ada autentikasi user (open access untuk demo)

**Rencana Production:**

**Autentikasi & Otorisasi:**
```
Role: Guest (Public)
  - Akses: Product info, stock check (read-only)
  - Tidak akses: Order tracking, warranty claim

Role: Customer (Logged-in)
  - Akses: Semua fitur
  - Batasan: Hanya lihat order/warranty milik sendiri
  
Role: CS Staff
  - Akses: View semua order untuk assist customer
  - Extra tools: Modify order status, issue refund

Role: Admin
  - Akses: Full access termasuk KB management
```

**Data Encryption:**
- HTTPS untuk semua API calls
- Sensitive data (Serial Number, Order ID) di-hash di database
- Customer PII encrypted at rest

**Session Management:**
- JWT token dengan expiry 24 jam
- Refresh token untuk persistent login
- Rate limiting: 100 requests/hour per IP untuk prevent abuse

### 5.3 Risiko yang Disadari

| Risiko | Dampak | Mitigasi |
|--------|--------|----------|
| **Hallucination** | Informasi salah ke customer | - RAG untuk grounding<br>- Output verification<br>- Disclaimer "cek ke CS untuk confirm" |
| **Outdated Information** | Kebijakan/harga berubah tapi KB belum update | - Regular KB update cycle<br>- Version timestamp di response<br>- Real-time data via API (stock, price) |
| **Misinterpretation** | Salah pahami maksud customer | - Intent confidence threshold<br>- Fallback: "Bisa diperjelas pertanyaannya?"<br>- Escalate ke human jika confidence <0.7 |
| **Privacy Leak** | Leak data customer lain | - PII detection di output<br>- Order access control (verify ownership)<br>- Audit logs untuk track access |
| **Abuse (Spam/DDoS)** | System overload | - Rate limiting<br>- CAPTCHA untuk suspicious pattern<br>- IP blacklist untuk repeated abuse |
| **Prompt Injection** | System behavior manipulation | - Input validation<br>- Injection pattern detection<br>- Isolation antara system prompt dan user input |

**Contoh Mitigasi Konkret:**

**Hallucination Prevention:**
```python
# Before returning response
if rag_used:
    if len(retrieved_docs) == 0:
        return "Maaf, saya tidak menemukan informasi tentang itu. 
                Bisa hubungi CS untuk info lebih detail?"
    
    # Verify answer contains info from docs
    if not verify_grounded(response, retrieved_docs):
        return fallback_response
```

**Outdated Info:**
- Setiap response include: "*(Info per 15 Jan 2026)*"
- KB docs include `last_updated` metadata
- Warning jika doc older than 6 months

---

## 6. EVALUASI, MONITORING & COST AWARENESS

### 6.1 Cara Menilai Kualitas Jawaban

**Comprehensive Testing (Already Done):**
- Total test cases: 19 scenarios
- **Success rate: 89% (17/19 passing)**
- Test categories:
  - Product search (4 tests) - 100% pass ✅
  - Stock check (2 tests) - 100% pass ✅
  - Order tracking (2 tests) - 100% pass ✅
  - Warranty check (1 test) - 100% pass ✅
  - Troubleshooting (3 tests) - 100% pass ✅
  - RAG queries (5 tests) - 80% pass ⚠️
  - Guardrails (2 tests) - 100% pass ✅

**Manual Evaluation (Plan):**
- **User acceptance testing**:
  - 5-10 real users try the chatbot
  - Questionnaire: relevance, accuracy, helpfulness (1-5 scale)
  - Feedback collection untuk improvement

**Quality Metrics:**
```
Relevance Score = (Relevant responses / Total responses) × 100%
  Target: >85%

Accuracy Score = (Factually correct / Total factual claims) × 100%
  Target: >95%

Fallback Rate = (Fallback responses / Total queries) × 100%
  Target: <15%
```

**Automated Quality Checks:**
- Response harus grounded in KB/tool data (no pure hallucination)
- Latency < 2 seconds untuk 95% queries  
- Guardrails rejection rate: 5-10% (too high → too strict, too low → too permissive)

### 6.2 Monitoring & Logging

**Apa yang Di-log:**
```json
{
  "timestamp": "2026-01-27T10:15:30Z",
  "sessionId": "abc123",
  "userMessage": "laptop 10 juta",
  "intent": "product_search",
  "confidence": 0.9,
  "toolUsed": "search_products",
  "ragUsed": false,
  "retrievedDocs": 0,
  "response": "Saya menemukan 5 laptop...",
  "latency": 156,
  "guardrailsPassed": true
}
```

**Metrics untuk Dashboard (Future):**
- **Request volume**: Queries per hour/day
- **Intent distribution**: Top 5 intents yang sering
- **Latency p50, p95, p99**: Response time percentiles
- **Error rate**: 4xx/5xx errors
- **Fallback rate**: Berapa sering sistem tidak bisa jawab
- **Tool usage**: Frekuensi penggunaan each tool
- **RAG usage**: % queries yang pakai RAG

**Logging Infrastructure (Production):**
- **Storage**: CloudWatch Logs / Google Cloud Logging
- **Retention**: 30 days hot storage, 1 year cold storage
- **Dashboard**: Grafana untuk real-time monitoring
- **Alerts**:
  - Error rate >5% dalam 5 menit
  - Latency p95 >3 seconds
  - System down/unreachable

### 6.3 Cost Awareness

**Faktor yang Mempengaruhi Biaya:**

1. **LLM API Calls** (Production dengan real LLM):
   - Cost per request: $0.002 - $0.03 (GPT-4: expensive, GPT-3.5: cheap)
   - **Terbesar**: Panjang prompt (context dari RAG)
   - **Volume**: Jumlah request per hari

2. **Vector Embeddings**:
   - Cost per 1K tokens: $0.0001 (OpenAI ada-002)
   - One-time: Embed semua KB documents
   - Recurring: Embed new documents saat update KB

3. **Storage**:
   - Vector database (Pinecone: $70/month untuk 1M vectors)
   - KB storage (S3: negligible untuk text files)

4. **Compute**:
   - API server (EC2/Cloud Run)
   - Small instance: $20-50/month

**Estimasi Cost (Produksi):**
Assume:
- 1000 queries/day
- 50% queries pakai RAG (avg 3 docs retrieved, 1000 tokens context)
- 50% queries pakai tools only (no LLM call)

```
LLM Cost (GPT-3.5-turbo):
  500 RAG queries × $0.002/request = $1/day × 30 days = $30/month

Embedding Cost:
  KB updates 1×/month: 10 new docs × 1000 tokens × $0.0001 = $0.001/month
  Negligible

Vector DB:
  Pinecone starter: $70/month

Server:
  Cloud Run / AWS Lambda: ~$30/month

Total: ~$130/month untuk 30K queries/month
```

**Cost Reduction Strategies:**

1. **Prompt Optimization**:
   - Hanya include top-3 docs (bukan top-10)
   - Summarize retrieved docs sebelum masuk prompt
   - Use smaller models untuk simple queries (product search → no LLM needed)

2. **Caching**:
   - Cache common queries ("laptop 10 juta" → cache 1 hour)
   - 30-40% queries adalah repetitive → save 30-40% LLM cost

3. **Hybrid Approach**:
   - Simple queries (stock check, order tracking) → tools only, no LLM
   - Complex queries (product comparison, troubleshooting) → RAG + LLM
   - Estimated: Reduce LLM calls by 50%

4. **Rate Limiting & Abuse Prevention**:
   - Prevent spam/bot yang waste budget
   - 100 requests/hour per user

**Cost Monitoring:**
- Daily spend alert via email
- Budget limit: $200/month
- Auto-disable if exceed budget (failsafe)

---

## 7. KETERBATASAN & RENCANA PENGEMBANGAN LANJUTAN

### 7.1 Keterbatasan Prototipe Saat Ini

**Technical Limitations:**

1. **No Real LLM Integration**
   - Currently: Mock LLM dengan rule-based responses
   - Impact: Responses kurang natural untuk edge cases
   - Workaround: Pattern matching covers 89% use cases

2. **Simple Vector Store**
   - Currently: In-memory TF-IDF
   - Limitation: Tidak scalable untuk >100 dokumen
   - Workaround: Cukup untuk demo dengan 7 docs

3. **No User Authentication**
   - Currently: Open access tanpa login
   - Impact: Tidak bisa personalize atau track user history
   - Demo impact: Minimal (all features masih testable)

4. **Limited Knowledge Base**
   - 7 documents total
   - Tidak cover semua produk/brand
   - For demo: Sudah cukup untuk showcase RAG capability

5. **Manual Evaluation Only**
   - Belum ada automated testing framework
   - Need manual testing untuk each change
   - Time consuming untuk regression test

**Operational Limitations:**

1. **No Real Database**
   - CSV files untuk mock data
   - Not connected ke real inventory system
   - Data tidak real-time actual

2. **No Deployment**
   - Run locally only (localhost:3000)
   - Not accessible publicly
   - Need manual setup untuk demo

3. **No Analytics Dashboard**
   - Logs di console only
   - No visualization untuk metrics
   - Hard to analyze usage patterns

### 7.2 Rencana Pengembangan (Roadmap)

**Phase 1 (1-2 bulan:** Core Improvements
- ✅ Integrate real LLM API (OpenAI GPT-3.5-turbo atau Google Gemini)
- ✅ Upgrade vector store to Pinecone/Chroma
- ✅ Expand KB to 50+ documents (all product categories)
- ✅ Add user authentication (JWT-based)
- ✅ Connect ke real database (PostgreSQL/MySQL)

**Phase 2 (2-3 bulan):** Production Readiness
- ✅ Deploy to cloud (AWS/GCP with auto-scaling)
- ✅ Add monitoring dashboard (Grafana/Datadog)
- ✅ Implement caching layer (Redis)
- ✅ Add automated testing (Jest/Pytest + CI/CD)
- ✅ Improve UI/UX (voice input, file upload untuk product images)

**Phase 3 (3-6 bulan):** Advanced Features
- ✅ Multi-language support (English, Indonesia)
- ✅ Proactive recommendations (suggest accessories untuk laptop purchases)
- ✅ Integration dengan CRM untuk customer history
- ✅ A/B testing framework untuk optimize prompts
- ✅ Mobile app (React Native)

**Phase 4 (6+ bulan):** Scale & Optimize
- ✅ Fine-tune custom LLM untuk domain elektronik
- ✅ Advanced analytics (customer journey, churn prediction)
- ✅ Voice interface (integration dengan phone system)
- ✅ Multi-tenant architecture (white-label untuk toko lain)

### 7.3 Potensi Adopsi di Lingkungan Nyata

**Potential Early Adopters:**

1. **Toko Elektronik Lokal (SME)**
   - Pain point: Tidak ada budget untuk banyak CS staff
   - Value: 24/7 customer service dengan budget minimal
   - Requirement: Cloud hosting + $100-200/month operational cost

2. **E-commerce Platform (Marketplace)**
   - Pain point: Banyak seller, customer bingung cari produk
   - Value: Unified search assistant across sellers
   - Requirement: Integration dengan seller product databases

3. **Service Center / Repair Shop**
   - Pain point: Customer tidak tahu troubleshooting dasar
   - Value: Reduce unnecessary walk-ins untuk simple issues
   - Requirement: Extensive troubleshooting KB

**Syarat Minimal Sebelum Production:**

✅ **Must Have:**
1. Real LLM integration (OpenAI/Google)
2. Production-grade vector store (Pinecone/Weaviate)
3. User authentication & session management
4. Comprehensive logging & monitoring
5. Error handling & fallback mechanisms
6. Security audit (penetration testing)

⚠️ **Nice to Have:**
1. Mobile app
2. Voice interface
3. Multi-language
4. Advanced analytics

**Success Metrics (Production):**
- **Customer satisfaction**: >4.0/5.0 rating
- **Deflection rate**: 40-50% tier-1 questions tidak perlu CS manusia
- **Response accuracy**: >90% factually correct
- **Uptime**: >99.5% (max 3.6 jam downtime/month)
- **Cost per query**: <$0.05

---

## KESIMPULAN

Prototipe **ElektronikStore AI Assistant** mendemonstrasikan implementasi lengkap arsitektur RAG untuk customer service automation. Dengan **success rate 89%** pada comprehensive testing, sistem ini sudah membuktikan:

✅ **Technical feasibility** - RAG pipeline berfungsi dengan baik
✅ **Business value** - Solusi konkret untuk customer service pain points  
✅ **Responsible AI** - Guardrails memastikan safe & reliable responses
✅ **Scalability path** - Clear roadmap dari prototype ke production

Sistem ini siap untuk:
1. **Demo** kepada stakeholder untuk proof-of-concept
2. **Pilot deployment** dengan scope terbatas (1 product category)
3. **Iterative improvement** berdasarkan user feedback

**Next Steps:**
- Presentasi ke management/investor
- Pilot test dengan 50-100 real users
- Collect feedback dan iterate
- Scale to production dengan roadmap Phase 1-4

---

**Lampiran:**
- README.md - Technical documentation
- evaluation.md - Detailed test results
- walkthrough.md - Development journey
- test_comprehensive.ps1 - Automated test script

**Repository:**
GitHub: [Link ke repository]

**Demo:**
http://localhost:3000 (local setup required)

---

*Dokumen ini dibuat untuk memenuhi requirements Tugas Akhir AI Computing Platform dengan fokus pada RAG Architecture, Responsible AI, dan Production Readiness.*
