/**
 * Vector Store - In-memory vector database with cosine similarity
 */

const fs = require('fs');
const path = require('path');

class VectorStore {
  constructor() {
    this.documents = [];
    this.vectors = [];
    this.idf = {}; // IDF (Inverse Document Frequency) weights
    this.vocabulary = []; // Will be set during initialization
  }
  
  /**
   * Initialize vocabulary (comprehensive term list)
   */
  initializeVocabulary() {
    this.vocabulary = [
      // Product categories
      'laptop', 'notebook', 'pc', 'computer', 'monitor', 'layar', 'smartphone', 'hp', 'handphone',
      'tablet', 'ipad', 'gaming', 'workstation', 'ultrabook', 'macbook', 'chromebook',
      'camera', 'kamera', 'headphone', 'earphone', 'tws', 'speaker', 'mouse', 'keyboard',
      
      // Processor/CPU terms
      'processor', 'cpu', 'intel', 'amd', 'ryzen', 'core', 'i3', 'i5', 'i7', 'i9',
      'gen', 'generasi', 'generation', 'ghz', 'speed', 'kecepatan', 'cores', 'threads',
      'turbo', 'boost', 'overclock', 'performance', 'performa', 'kinerja',
      
      // GPU/Graphics
      'gpu', 'graphics', 'grafis', 'vga', 'nvidia', 'rtx', 'gtx', 'radeon', 'iris',
      'dedicated', 'integrated', 'onboard', 'vram', 'cuda', 'rendering', 'render',
      
      // RAM/Memory terms
      'ram', 'memory', 'memori', 'ddr', 'ddr3', 'ddr4', 'ddr5', 'lpddr', 'lpddr5',
      'dual', 'channel', 'single', 'dimm', 'sodimm', 'slot', 'upgrade', 'tambah',
      'onboard', 'soldered', 'expandable', 'mhz', 'latency', 'timing',
      
      // Storage terms
      'storage', 'penyimpanan', 'ssd', 'hdd', 'nvme', 'sata', 'm2', 'pcie',
      'capacity', 'kapasitas', 'space', 'ruang', 'gigabyte', 'terabyte', 'gb', 'tb',
      'read', 'write', 'reading', 'writing', 'transfer',
      'durability', 'awet', 'endurance', 'tbw', 'lifespan', 'umur',
      
      // Display/Screen terms
      'display', 'layar', 'screen', 'panel', 'lcd', 'oled', 'amoled', 'mini', 'led',
      'ips', 'tn', 'va', 'resolution', 'resolusi', 'fhd', 'qhd', '4k', 'uhd',
      'brightness', 'kecerahan', 'nits', 'refresh', 'rate', 'hz', 'response', 'time',
      'color', 'warna', 'gamut', 'srgb', 'adobe', 'dci', 'accuracy', 'akurasi',
      
      // Battery terms
      'battery', 'baterai', 'batre', 'power', 'daya', 'charging', 'charge', 'charger',
      'adapter', 'watt', 'mah', 'whr', 'life', 'hidup', 'awet', 'tahan',
      'kembung', 'bloated', 'swollen', 'degraded', 'health', 'kesehatan', 'cycle',
      
      // Laptop care/maintenance terms
      'perawatan', 'care', 'maintenance', 'rawat', 'jaga', 'tips', 'cara', 'how',
      'bersihkan', 'cleaning', 'clean', 'bersih', 'kotor', 'dust', 'debu',
      'panas', 'overheat', 'overheating', 'hot', 'suhu', 'temperature', 'thermal',
      'fan', 'kipas', 'cooling', 'pendingin', 'ventilasi', 'airflow', 'udara',
      'paste', 'compound', 'repaste', 'pad', 'heatsink',
      'service', 'servis', 'repair', 'perbaikan', 'rusak', 'broken', 'damage',
      'lama', 'durable', 'longevity',
      
      // Student/Education terms
      'mahasiswa', 'student', 'siswa', 'pelajar', 'kuliah', 'kampus', 'university',
      'college', 'sekolah', 'jurusan', 'major', 'program', 'studi',
      'informatika', 'computer', 'science', 'teknik', 'engineering', 'sipil', 'elektro',
      'desain', 'design', 'dkv', 'grafis', 'arsitektur', 'architecture',
      'ekonomi', 'akuntansi', 'manajemen', 'hukum', 'sastra', 'komunikasi',
      'portable', 'ringan', 'light', 'enteng', 'tipis', 'thin', 'slim',
      'bawa', 'carry', 'dibawa', 'mobile', 'mobility',
      
      // Use case terms
      'game', 'main', 'bermain', 'editing', 'edit', 'video', 'foto', 'photo',
      '3d', 'modeling', 'animasi', 'animation',
      'office', 'kantor', 'kerja', 'work', 'productivity', 'produktivitas',
      'coding', 'programming', 'develop', 'developer', 'programmer',
      'streaming', 'stream', 'multitasking', 'browsing', 'browse',
      
      // Issues/Problems
      'masalah', 'problem', 'issue', 'error', 'damaged',
      'tidak', 'bisa', 'can', 'cannot', 'gak', 'nggak', 'enggak',
      'hang', 'freeze', 'stuck', 'macet', 'lemot', 'lambat', 'slow', 'lag',
      'shutdown', 'mati', 'restart', 'reboot', 'nyala', 'hidup', 'turn',
      'crash', 'bsod', 'blue', 'screen', 'death', 'glitch', 'bug',
      'putus', 'disconnect', 'terputus', 'loss', 'connection', 'koneksi',
      
      // Warranty/Service terms
      'garansi', 'warranty', 'klaim', 'claim', 'serial', 'number',
      'center', 'authorized', 'resmi', 'official', 'invoice', 'nota', 'receipt',
      
      // Shopping/Business terms
      'harga', 'price', 'murah', 'mahal', 'cheap', 'expensive', 'budget', 'uang',
      'beli', 'buy', 'purchase', 'jual', 'sell', 'sale', 'diskon', 'discount', 'promo',
      'stok', 'stock', 'ready', 'tersedia', 'available', 'habis', 'sold',
      'retur', 'return', 'refund', 'tukar', 'exchange', 'kembali', 'balik',
      'kebijakan', 'policy', 'syarat', 'terms', 'ketentuan', 'conditions',
      'pengiriman', 'shipping', 'kirim', 'delivery', 'ongkir', 'gratis', 'free',
      'lacak', 'track', 'tracking', 'resi', 'pesanan', 'order', 'kurir', 'courier',
      
      // Comparison terms
      'beda', 'bedanya', 'perbedaan', 'difference', 'versus', 'atau',
      'compare', 'comparison', 'perbandingan', 'bandingkan', 'mana', 'which',
      'lebih', 'bagus', 'better', 'best', 'terbaik', 'optimal', 'ideal',
      'recommend', 'rekomendasi', 'saran', 'suggest', 'cocok', 'sesuai', 'suitable',
      
      // Action/Question words
      'apa', 'what', 'bagaimana', 'kenapa', 'kapan', 'when',
      'dimana', 'where', 'berapa', 'much', 'many', 'ada',
      'boleh', 'may', 'harus', 'must', 'should', 'perlu', 'need'
    ];
  }
  
  /**
   * Calculate IDF (Inverse Document Frequency) for all terms
   * IDF = log(total_docs / docs_containing_term)
   */
  calculateIDF() {
    const totalDocs = this.documents.length;
    const docFrequency = {}; // How many docs contain each term
    
    // Initialize
    this.vocabulary.forEach(term => {
      docFrequency[term] = 0;
    });
    
    // Count document frequency for each term
    this.documents.forEach(doc => {
      const words = doc.content.toLowerCase().split(/\W+/).filter(w => w.length > 2);
      const uniqueWords = new Set();
      words.forEach(w => {
        this.vocabulary.forEach(term => {
          if (w.includes(term) || term.includes(w)) {
            uniqueWords.add(term); // Add the vocabulary term if found in the document
          }
        });
      });
      
      uniqueWords.forEach(term => {
        docFrequency[term]++;
      });
    });
    
    // Calculate IDF
    this.vocabulary.forEach(term => {
      const df = docFrequency[term] || 0.5; // Smooth to avoid division by zero
      this.idf[term] = Math.log((totalDocs + 1) / (df + 1)); // Smoothed IDF
    });
    
    console.log(`📊 Calculated IDF for ${Object.keys(this.idf).length} terms`);
  }
  
  /**
   * TF-IDF weighted embedding
   */
  createEmbedding(text) {
    const words = text.toLowerCase().split(/\W+/).filter(w => w.length > 2);
    const termFrequency = {};
    
    // Calculate TF (Term Frequency) in this document
    words.forEach(word => {
      this.vocabulary.forEach(term => {
        if (word.includes(term) || term.includes(word)) {
          termFrequency[term] = (termFrequency[term] || 0) + 1;
        }
      });
    });
    
    // Normalize TF by document length
    const docLength = words.length || 1;
    
    // Create TF-IDF vector
    const vector = this.vocabulary.map(term => {
      const tf = (termFrequency[term] || 0) / docLength; // Normalized TF
      const idf = this.idf[term] || 1; // IDF weight, default to 1 if not found (shouldn't happen if vocabulary is consistent)
      return tf * idf; // TF-IDF
    });
    
    return vector;
  }
  
  /**
   * Calculate cosine similarity between two vectors
   */
  cosineSimilarity(vec1, vec2) {
    if (vec1.length !== vec2.length) return 0;
    
    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;
    
    for (let i = 0; i < vec1.length; i++) {
      dotProduct += vec1[i] * vec2[i];
      norm1 += vec1[i] * vec1[i];
      norm2 += vec2[i] * vec2[i];
    }
    
    if (norm1 === 0 || norm2 === 0) return 0;
    
    return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
  }
  
  /**
   * Add document to vector store
   */
  addDocument(id, content, metadata = {}) {
    const vector = this.createEmbedding(content);
    
    this.documents.push({
      id,
      content,
      metadata,
      vector
    });
  }
  
  /**
   * Search for similar documents
   */
  search(query, topK = 3, threshold = 0.05) {
    console.log(`\n🔍 DEBUG SEARCH - Query: "${query.substring(0, 60)}"`);
    console.log(`📊 Vocabulary size: ${this.vocabulary.length}`);
    console.log(`📚 Total documents: ${this.documents.length}`);
    console.log(`🎯 IDF terms calculated: ${Object.keys(this.idf).length}`);
    
    const queryVector = this.createEmbedding(query);
    console.log(`📐 Query vector sum: ${queryVector.reduce((a,b) => a+b, 0).toFixed(4)}`);
    
    // Check if any document has valid vector
    const hasVectors = this.documents.filter(d => d.vector && d.vector.length > 0).length;
    console.log(`✓ Documents with vectors: ${hasVectors}/${this.documents.length}`);
    
    const results = this.documents.map(doc => ({
      id: doc.id,
      content: doc.content,
      metadata: doc.metadata,
      similarity: this.cosineSimilarity(queryVector, doc.vector)
    }))
    .sort((a, b) => b.similarity - a.similarity);
    
    // DEBUG: Show top 5 scores
    console.log(`📊 Top 5 similarity scores:`);
    results.slice(0, 5).forEach((r, i) => {
      console.log(`  ${i+1}. [${r.similarity.toFixed(4)}] ${r.id}`);
    });
    
    const filtered = results.filter(result => result.similarity >= threshold);
    console.log(`🎯 Threshold: ${threshold}, Passing: ${filtered.length} docs\n`);
    
    return filtered.slice(0, topK);
  }
  
  /**
   * Load documents from knowledge base directory
   */
  async loadKnowledgeBase(knowledgeBasePath) {
    console.log('🔄 Initializing vocabulary...');
    this.initializeVocabulary();
    
    const categories = ['product_manuals', 'policies', 'troubleshooting'];
    
    for (const category of categories) {
      const categoryPath = path.join(knowledgeBasePath, category);
      
      try {
        const files = fs.readdirSync(categoryPath);
        
        for (const file of files) {
          if (file.endsWith('.md')) {
            const filePath = path.join(categoryPath, file);
            const content = fs.readFileSync(filePath, 'utf-8');
            
            // Chunk the document (simple version - split by sections)
            const chunks = this.chunkDocument(content);
            
            chunks.forEach((chunk, index) => {
              const docId = `${category}/${file.replace('.md', '')}#chunk${index}`;
              // Store document WITHOUT vector first (IDF not yet calculated)
              this.documents.push({
                id: docId,
                content: chunk,
                metadata: {
                  category,
                  filename: file,
                  chunkIndex: index
                },
                vector: null // Will be calculated after IDF
              });
            });
            
            console.log(`Loaded ${chunks.length} chunks from ${category}/${file}`);
          }
        }
      } catch (error) {
        console.warn(`Could not load category ${category}:`, error.message);
      }
    }
    
    console.log(`📚 Loaded ${this.documents.length} document chunks`);
    
    // Calculate IDF after all documents are loaded
    console.log('🔄 Calculating TF-IDF weights...');
    this.calculateIDF();
    
    // Now create vectors for all documents with TF-IDF
    this.documents.forEach(doc => {
      doc.vector = this.createEmbedding(doc.content);
    });
    
    console.log(`✅ Vector store initialized with ${this.documents.length} document chunks (TF-IDF weighted)`);
  }
  
  /**
   * Improved document chunking by markdown sections
   */
  chunkDocument(content, maxChunkSize = 500) {
    const chunks = [];
    
    // Split by markdown headers (## or ###)
    const sections = content.split(/(?=^##+ )/gm);
    
    for (const section of sections) {
      const trimmed = section.trim();
      if (!trimmed) continue;
      
      // If section is small enough, add it as is
      if (trimmed.length <= maxChunkSize) {
        chunks.push(trimmed);
      } else {
        // Split large sections by paragraphs
        const paragraphs = trimmed.split(/\n\n+/);
        let currentChunk = '';
        
        for (const para of paragraphs) {
          if ((currentChunk + '\n\n' + para).length > maxChunkSize && currentChunk.length > 0) {
            chunks.push(currentChunk.trim());
            currentChunk = para;
          } else {
            currentChunk += (currentChunk ? '\n\n' : '') + para;
          }
        }
        
        if (currentChunk.trim()) {
          chunks.push(currentChunk.trim());
        }
      }
    }
    
    return chunks.length > 0 ? chunks : [content];
  }
  
  /**
   * Get total number of documents
   */
  getDocumentCount() {
    return this.documents.length;
  }
}

// Create singleton instance
const vectorStore = new VectorStore();

module.exports = vectorStore;
