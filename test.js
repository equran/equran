const { EQuran } = require('./dist');

async function test() {
    const quran = new EQuran();

    console.log('Testing EQuran NPM Package - All 22 Functions\n');
    console.log('='.repeat(50));

    // ============================================
    // CORE FUNCTIONS (3)
    // ============================================
    console.log('\n[CORE FUNCTIONS]\n');

    // 1. getAllSurat
    console.log('1. getAllSurat()');
    const surahs = await quran.getAllSurat();
    console.log(`   OK - Got ${surahs.length} surahs\n`);

    // 2. getSurat
    console.log('2. getSurat(1)');
    const fatihah = await quran.getSurat(1);
    console.log(`   OK - ${fatihah.namaLatin}: ${fatihah.jumlahAyat} ayat\n`);

    // 3. getTafsir
    console.log('3. getTafsir(1)');
    const tafsir = await quran.getTafsir(1);
    console.log(`   OK - Tafsir ${tafsir.namaLatin}: ${tafsir.tafsir.length} entries\n`);

    // ============================================
    // HELPER FUNCTIONS (6)
    // ============================================
    console.log('[HELPER FUNCTIONS]\n');

    // 4. getAyat
    console.log('4. getAyat(2, 255)');
    const ayatKursi = await quran.getAyat(2, 255);
    console.log(`   OK - Ayat Kursi: ${ayatKursi.teksArab.substring(0, 40)}...\n`);

    // 5. getAyatRange
    console.log('5. getAyatRange(2, 1, 5)');
    const range = await quran.getAyatRange(2, 1, 5);
    console.log(`   OK - Got ${range.ayat.length} ayat (${range.fromAyat}-${range.toAyat})\n`);

    // 6. getSuratByName
    console.log('6. getSuratByName("Yasin")');
    const yasin = await quran.getSuratByName('Yasin');
    console.log(`   OK - Found: ${yasin?.namaLatin} (Surah ${yasin?.nomor})\n`);

    // 7. searchSurat
    console.log('7. searchSurat("sapi")');
    const search = await quran.searchSurat('sapi');
    console.log(`   OK - Found ${search.length} results: ${search.map(s => s.namaLatin).join(', ')}\n`);

    // 8. getMakkiyahSurat
    console.log('8. getMakkiyahSurat()');
    const makkiyah = await quran.getMakkiyahSurat();
    console.log(`   OK - ${makkiyah.length} Makkiyah surahs\n`);

    // 9. getMadaniyahSurat
    console.log('9. getMadaniyahSurat()');
    const madaniyah = await quran.getMadaniyahSurat();
    console.log(`   OK - ${madaniyah.length} Madaniyah surahs\n`);

    // ============================================
    // AUDIO FUNCTIONS (3)
    // ============================================
    console.log('[AUDIO FUNCTIONS]\n');

    // 10. getAudioFull
    console.log('10. getAudioFull(1, "05")');
    const audioFull = await quran.getAudioFull(1, '05');
    console.log(`    OK - ${audioFull}\n`);

    // 11. getAudioAyat
    console.log('11. getAudioAyat(2, 255, "03")');
    const audioAyat = await quran.getAudioAyat(2, 255, '03');
    console.log(`    OK - ${audioAyat}\n`);

    // 12. getQariList
    console.log('12. getQariList()');
    const qariList = quran.getQariList();
    console.log(`    OK - ${qariList.length} qari: ${qariList.map(q => q.name).join(', ')}\n`);

    // ============================================
    // UTILITY FUNCTIONS (5)
    // ============================================
    console.log('[UTILITY FUNCTIONS]\n');

    // 13. getTafsirAyat
    console.log('13. getTafsirAyat(1, 1)');
    const tafsirAyat = await quran.getTafsirAyat(1, 1);
    console.log(`    OK - Tafsir length: ${tafsirAyat.teks.length} chars\n`);

    // 14. getRandomAyat
    console.log('14. getRandomAyat()');
    const random = await quran.getRandomAyat();
    console.log(`    OK - ${random.suratNamaLatin}:${random.ayat.nomorAyat}\n`);

    // 15. getSuratInfo
    console.log('15. getSuratInfo(36)');
    const info = await quran.getSuratInfo(36);
    console.log(`    OK - ${info.namaLatin}: ${info.jumlahAyat} ayat, ${info.tempatTurun}\n`);

    // 16. getNextSurat
    console.log('16. getNextSurat(1)');
    const next = await quran.getNextSurat(1);
    console.log(`    OK - Next: ${next?.namaLatin} (Surah ${next?.nomor})\n`);

    // 17. getPrevSurat
    console.log('17. getPrevSurat(2)');
    const prev = await quran.getPrevSurat(2);
    console.log(`    OK - Prev: ${prev?.namaLatin} (Surah ${prev?.nomor})\n`);

    // ============================================
    // ADVANCED FUNCTIONS (2)
    // ============================================
    console.log('[ADVANCED FUNCTIONS]\n');

    // 18. getSuratWithTafsir
    console.log('18. getSuratWithTafsir(1)');
    const combined = await quran.getSuratWithTafsir(1);
    console.log(`    OK - Surat: ${combined.surat.namaLatin}, Tafsir: ${combined.tafsir.tafsir.length} entries\n`);

    // 19. bulkGetSurat
    console.log('19. bulkGetSurat([1, 36, 114])');
    const bulk = await quran.bulkGetSurat([1, 36, 114]);
    console.log(`    OK - Got ${bulk.length} surahs: ${bulk.map(s => s.namaLatin).join(', ')}\n`);

    // ============================================
    // CACHE MANAGEMENT (3)
    // ============================================
    console.log('[CACHE MANAGEMENT]\n');

    // 20. getCacheStats
    console.log('20. getCacheStats()');
    const stats = quran.getCacheStats();
    console.log(`    OK - Hits: ${stats.hits}, Misses: ${stats.misses}, Size: ${stats.size}, Hit Rate: ${(stats.hitRate * 100).toFixed(1)}%\n`);

    // 21. pruneCache
    console.log('21. pruneCache()');
    const pruned = quran.pruneCache();
    console.log(`    OK - Pruned ${pruned} expired entries\n`);

    // 22. clearCache
    console.log('22. clearCache()');
    quran.clearCache();
    const statsAfter = quran.getCacheStats();
    console.log(`    OK - Cache cleared (size: ${statsAfter.size})\n`);

    // ============================================
    // SUMMARY
    // ============================================
    console.log('='.repeat(50));
    console.log('\nAll 22 functions tested successfully!');
}

test().catch(err => {
    console.error('\nTest failed:', err.message);
    console.error(err.stack);
    process.exit(1);
});
