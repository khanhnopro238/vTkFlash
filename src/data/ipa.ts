export type IpaGroup = 'short-vowels' | 'long-vowels' | 'diphthongs' | 'consonants'

export interface IpaPhoneme {
  symbol: string
  group: IpaGroup
  name: string
  tipVi: string
  usNote?: string
  examples: { word: string; ipa: string; meaning: string }[]
}

export const IPA_GROUP_LABEL: Record<IpaGroup, string> = {
  'short-vowels': 'Nguyên âm ngắn (Short Vowels)',
  'long-vowels': 'Nguyên âm dài (Long Vowels)',
  diphthongs: 'Nguyên âm đôi (Diphthongs)',
  consonants: 'Phụ âm (Consonants)',
}

export const IPA_PHONEMES: IpaPhoneme[] = [
  // Short vowels (7)
  {
    symbol: 'ɪ',
    group: 'short-vowels',
    name: 'i ngắn',
    tipVi: 'Mở miệng hơi hẹp, thả lỏng môi, đọc nhanh gọn giữa /i/ và /ê/. Khác hẳn âm /iː/ kéo dài.',
    examples: [
      { word: 'ship', ipa: 'ʃɪp', meaning: 'con tàu' },
      { word: 'sit', ipa: 'sɪt', meaning: 'ngồi' },
      { word: 'busy', ipa: 'ˈbɪz.i', meaning: 'bận rộn' },
    ],
  },
  {
    symbol: 'e',
    group: 'short-vowels',
    name: 'e ngắn',
    tipVi: 'Mở miệng vừa phải như âm "e" tiếng Việt nhưng dứt khoát và gọn hơn.',
    examples: [
      { word: 'bed', ipa: 'bed', meaning: 'cái giường' },
      { word: 'head', ipa: 'hed', meaning: 'cái đầu' },
      { word: 'friend', ipa: 'frend', meaning: 'bạn bè' },
    ],
  },
  {
    symbol: 'æ',
    group: 'short-vowels',
    name: 'e bẹt (a-e)',
    tipVi: 'Hạ thấp cằm, kéo khóe miệng sang hai bên rồi bật âm giữa "a" và "e". Âm đặc trưng của tiếng Anh Mỹ.',
    usNote: 'Mỹ phát âm rõ và hơi kéo nhẹ ở từ như cat, fast, ask.',
    examples: [
      { word: 'cat', ipa: 'kæt', meaning: 'con mèo' },
      { word: 'apple', ipa: 'ˈæp.əl', meaning: 'quả táo' },
      { word: 'happy', ipa: 'ˈhæp.i', meaning: 'vui vẻ' },
    ],
  },
  {
    symbol: 'ʌ',
    group: 'short-vowels',
    name: 'ă ngắn (mở nhẹ)',
    tipVi: 'Thả lỏng toàn bộ miệng, bật hơi ngắn từ cổ họng giống âm "ă/â" nhẹ.',
    examples: [
      { word: 'cup', ipa: 'kʌp', meaning: 'cái cốc' },
      { word: 'love', ipa: 'lʌv', meaning: 'yêu thương' },
      { word: 'money', ipa: 'ˈmʌn.i', meaning: 'tiền bạc' },
    ],
  },
  {
    symbol: 'ɒ',
    group: 'short-vowels',
    name: 'o ngắn (Anh-Anh)',
    tipVi: 'Môi hơi tròn, đọc gọn âm "o" ngắn. Trong tiếng Anh Mỹ thường đọc thành /ɑː/ mở to hơn.',
    usNote: 'Mỹ: hot /hɑːt/ thay vì Anh-Anh /hɒt/.',
    examples: [
      { word: 'hot', ipa: 'hɒt', meaning: 'nóng' },
      { word: 'stop', ipa: 'stɒp', meaning: 'dừng lại' },
      { word: 'coffee', ipa: 'ˈkɒf.i', meaning: 'cà phê' },
    ],
  },
  {
    symbol: 'ʊ',
    group: 'short-vowels',
    name: 'u ngắn',
    tipVi: 'Môi hơi chu nhẹ và thả lỏng (không tròn căng), phát âm ngắn giữa "u" và "ư".',
    examples: [
      { word: 'book', ipa: 'bʊk', meaning: 'quyển sách' },
      { word: 'good', ipa: 'ɡʊd', meaning: 'tốt' },
      { word: 'put', ipa: 'pʊt', meaning: 'đặt, để' },
    ],
  },
  {
    symbol: 'ə',
    group: 'short-vowels',
    name: 'âm ơ ngắn (Schwa)',
    tipVi: 'Âm phổ biến nhất tiếng Anh! Miệng hoàn toàn thả lỏng, đọc rất nhẹ, lướt ở các âm tiết không nhấn.',
    examples: [
      { word: 'about', ipa: 'əˈbaʊt', meaning: 'về, khoảng' },
      { word: 'teacher', ipa: 'ˈtiː.tʃər', meaning: 'giáo viên' },
      { word: 'banana', ipa: 'bəˈnæn.ə', meaning: 'quả chuối' },
    ],
  },

  // Long vowels (5)
  {
    symbol: 'iː',
    group: 'long-vowels',
    name: 'i dài',
    tipVi: 'Kéo nhẹ khóe miệng như đang mỉm cười, giữ âm "i" dài và căng.',
    examples: [
      { word: 'sheep', ipa: 'ʃiːp', meaning: 'con cừu' },
      { word: 'see', ipa: 'siː', meaning: 'nhìn thấy' },
      { word: 'speak', ipa: 'spiːk', meaning: 'nói' },
    ],
  },
  {
    symbol: 'ɑː',
    group: 'long-vowels',
    name: 'a dài',
    tipVi: 'Hạ hàm xuống sâu, mở rộng miệng theo chiều dọc, phát âm "a" trầm và dài.',
    usNote: 'Mỹ thường kèm âm /r/ cong lưỡi ở từ như car /kɑːr/.',
    examples: [
      { word: 'car', ipa: 'kɑːr', meaning: 'ô tô' },
      { word: 'father', ipa: 'ˈfɑː.ðər', meaning: 'bố' },
      { word: 'start', ipa: 'stɑːrt', meaning: 'bắt đầu' },
    ],
  },
  {
    symbol: 'ɔː',
    group: 'long-vowels',
    name: 'o dài',
    tipVi: 'Chu môi tròn vừa phải, đẩy nhẹ lưỡi về sau và kéo dài âm "o".',
    examples: [
      { word: 'door', ipa: 'dɔːr', meaning: 'cánh cửa' },
      { word: 'call', ipa: 'kɔːl', meaning: 'gọi điện' },
      { word: 'morning', ipa: 'ˈmɔːr.nɪŋ', meaning: 'buổi sáng' },
    ],
  },
  {
    symbol: 'uː',
    group: 'long-vowels',
    name: 'u dài',
    tipVi: 'Chu môi tròn nhỏ căng về phía trước, đọc âm "u" dài rõ nét.',
    examples: [
      { word: 'food', ipa: 'fuːd', meaning: 'đồ ăn' },
      { word: 'blue', ipa: 'bluː', meaning: 'màu xanh dương' },
      { word: 'school', ipa: 'skuːl', meaning: 'trường học' },
    ],
  },
  {
    symbol: 'ɜː',
    group: 'long-vowels',
    name: 'ơ dài (Mỹ: ɝː)',
    tipVi: 'Không tròn môi, kéo dài âm "ơ". Với tiếng Anh Mỹ, đồng thời uốn nhẹ đầu lưỡi lên (âm r).',
    usNote: 'Mỹ ký hiệu là /ɝː/: work /wɝːk/, learn /lɝːn/.',
    examples: [
      { word: 'work', ipa: 'wɜːrk', meaning: 'làm việc' },
      { word: 'bird', ipa: 'bɜːrd', meaning: 'con chim' },
      { word: 'learn', ipa: 'lɜːrn', meaning: 'học' },
    ],
  },

  // Diphthongs (8)
  {
    symbol: 'eɪ',
    group: 'diphthongs',
    name: 'ây (e → i)',
    tipVi: 'Bắt đầu bằng /e/ rồi lướt nhanh lên /ɪ/, tránh đọc thành "ê" đứng yên như tiếng Việt.',
    examples: [
      { word: 'day', ipa: 'deɪ', meaning: 'ngày' },
      { word: 'make', ipa: 'meɪk', meaning: 'làm, tạo ra' },
      { word: 'rain', ipa: 'reɪn', meaning: 'mưa' },
    ],
  },
  {
    symbol: 'aɪ',
    group: 'diphthongs',
    name: 'ai (a → i)',
    tipVi: 'Mở miệng nói /a/ rõ rồi khép dần lên /ɪ/.',
    examples: [
      { word: 'time', ipa: 'taɪm', meaning: 'thời gian' },
      { word: 'like', ipa: 'laɪk', meaning: 'thích' },
      { word: 'try', ipa: 'traɪ', meaning: 'thử, cố gắng' },
    ],
  },
  {
    symbol: 'ɔɪ',
    group: 'diphthongs',
    name: 'oi (o → i)',
    tipVi: 'Tròn môi bắt đầu từ /ɔː/ rồi lướt lên /ɪ/.',
    examples: [
      { word: 'boy', ipa: 'bɔɪ', meaning: 'cậu bé' },
      { word: 'choice', ipa: 'tʃɔɪs', meaning: 'lựa chọn' },
      { word: 'enjoy', ipa: 'ɪnˈdʒɔɪ', meaning: 'tận hưởng' },
    ],
  },
  {
    symbol: 'oʊ',
    group: 'diphthongs',
    name: 'âu / ơu (Mỹ: oʊ, Anh: əʊ)',
    tipVi: 'Bắt đầu tròn môi vừa và thu nhỏ môi lại ở cuối âm thành /ʊ/, đừng đọc cứng thành "ô".',
    usNote: 'Anh-Anh dùng /əʊ/ (bắt đầu từ /ə/), Anh-Mỹ dùng /oʊ/ rõ hơn.',
    examples: [
      { word: 'go', ipa: 'ɡoʊ', meaning: 'đi' },
      { word: 'home', ipa: 'hoʊm', meaning: 'nhà' },
      { word: 'know', ipa: 'noʊ', meaning: 'biết' },
    ],
  },
  {
    symbol: 'aʊ',
    group: 'diphthongs',
    name: 'ao (a → u)',
    tipVi: 'Mở to miệng ở /a/ rồi chu môi tròn khép lại ở /ʊ/.',
    examples: [
      { word: 'now', ipa: 'naʊ', meaning: 'bây giờ' },
      { word: 'house', ipa: 'haʊs', meaning: 'ngôi nhà' },
      { word: 'around', ipa: 'əˈraʊnd', meaning: 'xung quanh' },
    ],
  },
  {
    symbol: 'ɪə',
    group: 'diphthongs',
    name: 'ia (Anh-Anh: ɪə / Mỹ: ɪr)',
    tipVi: 'Lướt từ /ɪ/ sang /ə/. Trong tiếng Anh Mỹ lướt trực tiếp vào âm /r/ cong lưỡi.',
    usNote: 'Mỹ thường phát âm là /ɪr/: here /hɪr/.',
    examples: [
      { word: 'here', ipa: 'hɪr', meaning: 'ở đây' },
      { word: 'near', ipa: 'nɪr', meaning: 'gần' },
      { word: 'idea', ipa: 'aɪˈdɪə', meaning: 'ý tưởng' },
    ],
  },
  {
    symbol: 'eə',
    group: 'diphthongs',
    name: 'e-ơ (Anh-Anh: eə / Mỹ: er)',
    tipVi: 'Lướt từ /e/ sang /ə/ hoặc vào âm /r/ trong tiếng Anh Mỹ.',
    usNote: 'Mỹ: there /ðer/, care /ker/.',
    examples: [
      { word: 'there', ipa: 'ðer', meaning: 'ở đó' },
      { word: 'care', ipa: 'ker', meaning: 'quan tâm' },
      { word: 'chair', ipa: 'tʃer', meaning: 'cái ghế' },
    ],
  },
  {
    symbol: 'ʊə',
    group: 'diphthongs',
    name: 'u-ơ (Anh-Anh: ʊə / Mỹ: ʊr)',
    tipVi: 'Lướt từ /ʊ/ sang /ə/ (hoặc /ʊr/ trong Anh-Mỹ).',
    examples: [
      { word: 'tour', ipa: 'tʊr', meaning: 'chuyến du lịch' },
      { word: 'sure', ipa: 'ʃʊr', meaning: 'chắc chắn' },
      { word: 'pure', ipa: 'pjʊr', meaning: 'tinh khiết' },
    ],
  },

  // Consonants (24)
  {
    symbol: 'p',
    group: 'consonants',
    name: 'p bật hơi (vô thanh)',
    tipVi: 'Mím chặt hai môi rồi bật mạnh luồng hơi ra (dây thanh quản không rung).',
    examples: [
      { word: 'pen', ipa: 'pen', meaning: 'cây bút' },
      { word: 'happy', ipa: 'ˈhæp.i', meaning: 'vui' },
      { word: 'stop', ipa: 'stɑːp', meaning: 'dừng' },
    ],
  },
  {
    symbol: 'b',
    group: 'consonants',
    name: 'b (hữu thanh)',
    tipVi: 'Mím hai môi tương tự /p/ nhưng bật nhẹ hơn và làm rung dây thanh quản.',
    examples: [
      { word: 'book', ipa: 'bʊk', meaning: 'sách' },
      { word: 'baby', ipa: 'ˈbeɪ.bi', meaning: 'em bé' },
      { word: 'job', ipa: 'dʒɑːb', meaning: 'công việc' },
    ],
  },
  {
    symbol: 't',
    group: 'consonants',
    name: 't bật hơi (vô thanh)',
    tipVi: 'Chạm đầu lưỡi vào nướu trên rồi bật hơi mạnh (không phải âm "t" bẹt tiếng Việt).',
    usNote: 'Ở giữa hai nguyên âm trong tiếng Anh Mỹ, /t/ hay đọc nhẹ thành flap /ɾ/ giống âm "đ" lướt (water).',
    examples: [
      { word: 'time', ipa: 'taɪm', meaning: 'thời gian' },
      { word: 'talk', ipa: 'tɔːk', meaning: 'nói chuyện' },
      { word: 'wait', ipa: 'weɪt', meaning: 'chờ đợi' },
    ],
  },
  {
    symbol: 'd',
    group: 'consonants',
    name: 'd (hữu thanh)',
    tipVi: 'Vị trí lưỡi giống /t/ nhưng rung cổ họng khi bật âm.',
    examples: [
      { word: 'day', ipa: 'deɪ', meaning: 'ngày' },
      { word: 'doctor', ipa: 'ˈdɑːk.tər', meaning: 'bác sĩ' },
      { word: 'read', ipa: 'riːd', meaning: 'đọc' },
    ],
  },
  {
    symbol: 'k',
    group: 'consonants',
    name: 'k bật hơi (vô thanh)',
    tipVi: 'Nâng cuống lưỡi chạm ngạc mềm rồi bật hơi ra.',
    examples: [
      { word: 'key', ipa: 'kiː', meaning: 'chìa khóa' },
      { word: 'coffee', ipa: 'ˈkɑː.fi', meaning: 'cà phê' },
      { word: 'back', ipa: 'bæk', meaning: 'quay lại' },
    ],
  },
  {
    symbol: 'ɡ',
    group: 'consonants',
    name: 'g (hữu thanh)',
    tipVi: 'Vị trí giống /k/ nhưng làm rung cổ họng.',
    examples: [
      { word: 'go', ipa: 'ɡoʊ', meaning: 'đi' },
      { word: 'great', ipa: 'ɡreɪt', meaning: 'tuyệt vời' },
      { word: 'bag', ipa: 'bæɡ', meaning: 'cái túi' },
    ],
  },
  {
    symbol: 'f',
    group: 'consonants',
    name: 'f (vô thanh)',
    tipVi: 'Răng trên chạm nhẹ môi dưới và thổi hơi đều ra ngoài, không rung cổ.',
    examples: [
      { word: 'food', ipa: 'fuːd', meaning: 'đồ ăn' },
      { word: 'phone', ipa: 'foʊn', meaning: 'điện thoại' },
      { word: 'life', ipa: 'laɪf', meaning: 'cuộc sống' },
    ],
  },
  {
    symbol: 'v',
    group: 'consonants',
    name: 'v (hữu thanh)',
    tipVi: 'Răng trên chạm nhẹ môi dưới như /f/, nhưng phải giữ cổ họng rung mạnh.',
    examples: [
      { word: 'very', ipa: 'ˈver.i', meaning: 'rất' },
      { word: 'voice', ipa: 'vɔɪs', meaning: 'giọng nói' },
      { word: 'love', ipa: 'lʌv', meaning: 'yêu' },
    ],
  },
  {
    symbol: 'θ',
    group: 'consonants',
    name: 'th vô thanh (thổi)',
    tipVi: 'Đưa nhẹ đầu lưỡi ra giữa hai hàm răng rồi thổi hơi ra, tuyệt đối không đọc thành "th" hay "s" tiếng Việt.',
    examples: [
      { word: 'think', ipa: 'θɪŋk', meaning: 'suy nghĩ' },
      { word: 'thank', ipa: 'θæŋk', meaning: 'cảm ơn' },
      { word: 'month', ipa: 'mʌnθ', meaning: 'tháng' },
    ],
  },
  {
    symbol: 'ð',
    group: 'consonants',
    name: 'th hữu thanh (rung)',
    tipVi: 'Đưa đầu lưỡi ra giữa hai răng giống /θ/, nhưng làm rung cổ họng khi đẩy hơi.',
    examples: [
      { word: 'this', ipa: 'ðɪs', meaning: 'cái này' },
      { word: 'mother', ipa: 'ˈmʌð.ər', meaning: 'mẹ' },
      { word: 'weather', ipa: 'ˈweð.ər', meaning: 'thời tiết' },
    ],
  },
  {
    symbol: 's',
    group: 'consonants',
    name: 's nhẹ (vô thanh)',
    tipVi: 'Khép hờ răng, đầu lưỡi gần lợi trên, xì hơi mảnh và đều.',
    examples: [
      { word: 'see', ipa: 'siː', meaning: 'nhìn' },
      { word: 'city', ipa: 'ˈsɪt.i', meaning: 'thành phố' },
      { word: 'bus', ipa: 'bʌs', meaning: 'xe buýt' },
    ],
  },
  {
    symbol: 'z',
    group: 'consonants',
    name: 'z rung (hữu thanh)',
    tipVi: 'Khẩu hình giống /s/ nhưng rung cổ họng như tiếng ong kêu "zzz". Rất quan trọng khi đọc số nhiều.',
    examples: [
      { word: 'zoo', ipa: 'zuː', meaning: 'sở thú' },
      { word: 'busy', ipa: 'ˈbɪz.i', meaning: 'bận rộn' },
      { word: 'always', ipa: 'ˈɔːl.weɪz', meaning: 'luôn luôn' },
    ],
  },
  {
    symbol: 'ʃ',
    group: 'consonants',
    name: 'sh (chu môi vô thanh)',
    tipVi: 'Chu môi tròn về phía trước như đang suỵt im lặng ("shhh").',
    examples: [
      { word: 'she', ipa: 'ʃiː', meaning: 'cô ấy' },
      { word: 'shop', ipa: 'ʃɑːp', meaning: 'cửa hàng' },
      { word: 'finish', ipa: 'ˈfɪn.ɪʃ', meaning: 'hoàn thành' },
    ],
  },
  {
    symbol: 'ʒ',
    group: 'consonants',
    name: 'zh (chu môi hữu thanh)',
    tipVi: 'Chu môi như /ʃ/ nhưng làm rung mạnh cổ họng.',
    examples: [
      { word: 'vision', ipa: 'ˈvɪʒ.ən', meaning: 'tầm nhìn' },
      { word: 'usually', ipa: 'ˈjuː.ʒu.ə.li', meaning: 'thường thường' },
      { word: 'decision', ipa: 'dɪˈsɪʒ.ən', meaning: 'quyết định' },
    ],
  },
  {
    symbol: 'tʃ',
    group: 'consonants',
    name: 'ch bật hơi (vô thanh)',
    tipVi: 'Chu môi nhẹ, dồn hơi rồi bật gọn âm "ch". Không rung cổ họng.',
    examples: [
      { word: 'check', ipa: 'tʃek', meaning: 'kiểm tra' },
      { word: 'teacher', ipa: 'ˈtiː.tʃər', meaning: 'giáo viên' },
      { word: 'watch', ipa: 'wɑːtʃ', meaning: 'xem' },
    ],
  },
  {
    symbol: 'dʒ',
    group: 'consonants',
    name: 'j / dʒ (hữu thanh)',
    tipVi: 'Chu môi giống /tʃ/ nhưng bật âm kèm rung dây thanh quản.',
    examples: [
      { word: 'job', ipa: 'dʒɑːb', meaning: 'công việc' },
      { word: 'juice', ipa: 'dʒuːs', meaning: 'nước ép' },
      { word: 'change', ipa: 'tʃeɪndʒ', meaning: 'thay đổi' },
    ],
  },
  {
    symbol: 'h',
    group: 'consonants',
    name: 'h thở hơi (vô thanh)',
    tipVi: 'Mở miệng tự nhiên và thở mạnh một luồng hơi từ cổ họng.',
    examples: [
      { word: 'hello', ipa: 'həˈloʊ', meaning: 'xin chào' },
      { word: 'house', ipa: 'haʊs', meaning: 'nhà' },
      { word: 'help', ipa: 'help', meaning: 'giúp đỡ' },
    ],
  },
  {
    symbol: 'm',
    group: 'consonants',
    name: 'm mũi',
    tipVi: 'Ngậm hai môi lại và đẩy âm rung qua mũi.',
    examples: [
      { word: 'mom', ipa: 'mɑːm', meaning: 'mẹ' },
      { word: 'menu', ipa: 'ˈmen.juː', meaning: 'thực đơn' },
      { word: 'time', ipa: 'taɪm', meaning: 'thời gian' },
    ],
  },
  {
    symbol: 'n',
    group: 'consonants',
    name: 'n mũi',
    tipVi: 'Đặt đầu lưỡi chạm lợi trên và đẩy âm rung qua mũi.',
    examples: [
      { word: 'name', ipa: 'neɪm', meaning: 'tên' },
      { word: 'nice', ipa: 'naɪs', meaning: 'tốt đẹp' },
      { word: 'phone', ipa: 'foʊn', meaning: 'điện thoại' },
    ],
  },
  {
    symbol: 'ŋ',
    group: 'consonants',
    name: 'ng (cuống lưỡi)',
    tipVi: 'Nâng cuống lưỡi chạm ngạc mềm (giống "ng" cuối từ), không bật âm /g/ ở cuối nếu chỉ viết -ng.',
    examples: [
      { word: 'sing', ipa: 'sɪŋ', meaning: 'hát' },
      { word: 'morning', ipa: 'ˈmɔːr.nɪŋ', meaning: 'buổi sáng' },
      { word: 'long', ipa: 'lɔːŋ', meaning: 'dài' },
    ],
  },
  {
    symbol: 'l',
    group: 'consonants',
    name: 'l',
    tipVi: 'Đầu lưỡi chạm lợi trên. Ở cuối từ (call, feel), nhớ giữ đầu lưỡi chạm lợi để tạo âm "l tối" rõ ràng.',
    examples: [
      { word: 'like', ipa: 'laɪk', meaning: 'thích' },
      { word: 'hello', ipa: 'həˈloʊ', meaning: 'xin chào' },
      { word: 'small', ipa: 'smɔːl', meaning: 'nhỏ' },
    ],
  },
  {
    symbol: 'r',
    group: 'consonants',
    name: 'r cong lưỡi',
    tipVi: 'Cuộn nhẹ đầu lưỡi lên (KHÔNG chạm hàm trên, khác âm "r" rung của tiếng Việt) và hơi chu môi.',
    usNote: 'Anh-Mỹ phát âm /r/ ở mọi vị trí kể cả cuối từ (car, water).',
    examples: [
      { word: 'red', ipa: 'red', meaning: 'màu đỏ' },
      { word: 'friend', ipa: 'frend', meaning: 'bạn bè' },
      { word: 'sorry', ipa: 'ˈsɑːr.i', meaning: 'xin lỗi' },
    ],
  },
  {
    symbol: 'w',
    group: 'consonants',
    name: 'w (tròn môi)',
    tipVi: 'Chu môi tròn nhỏ như sắp huýt sáo rồi mở nhanh sang nguyên âm sau.',
    examples: [
      { word: 'water', ipa: 'ˈwɑː.tər', meaning: 'nước' },
      { word: 'week', ipa: 'wiːk', meaning: 'tuần' },
      { word: 'wait', ipa: 'weɪt', meaning: 'chờ' },
    ],
  },
  {
    symbol: 'j',
    group: 'consonants',
    name: 'y / j (lướt)',
    tipVi: 'Nâng giữa lưỡi lên gần vòm miệng giống âm "i" rồi lướt nhanh sang nguyên âm tiếp theo.',
    examples: [
      { word: 'yes', ipa: 'jes', meaning: 'vâng, có' },
      { word: 'you', ipa: 'juː', meaning: 'bạn' },
      { word: 'year', ipa: 'jɪr', meaning: 'năm' },
    ],
  },
]
