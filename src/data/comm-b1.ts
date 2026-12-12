import { makeDeck } from './parse'

/*
 * Bộ giao tiếp tiếng Anh Mỹ trình độ B1 (Trung cấp thực tế).
 * Định dạng: từ | phiên âm Anh-Mỹ | loại từ | nghĩa | ví dụ | từ tương đồng (nếu có)
 */
export const commB1Decks = [
  makeDeck(
    'basic',
    {
      id: 'comm-b1-work',
      title: 'Công việc & Phỏng vấn (B1)',
      description: 'Trao đổi deadline, họp nhóm, phỏng vấn xin việc tự nhiên kiểu Mỹ',
      icon: 'briefcase',
      level: 'B1',
    },
    `
deadline|ˈded.laɪn|n|hạn chót hoàn thành|Can we push the deadline to Friday afternoon?|due date, cutoff
schedule|ˈskedʒ.uːl|n|lịch trình, kế hoạch|Let me check my schedule and get back to you.|calendar, timetable
resume|ˈrez.ə.meɪ|n|sơ yếu lý lịch (cách nói Mỹ)|Make sure to tailor your resume to each job.|CV
apply for|əˈplaɪ fɔːr|phr v|nộp đơn xin (việc/học bổng)|I applied for a customer support role yesterday.|put in for
interview|ˈɪn.tɚ.vjuː|n|buổi phỏng vấn|My second interview is over Zoom tomorrow.|
experience|ɪkˈspɪr.i.əns|n|kinh nghiệm|Do you have any experience with spreadsheets?|background
strength|streŋθ|n|điểm mạnh|My biggest strength is staying calm under pressure.|strong point
weakness|ˈwiːk.nəs|n|điểm yếu|I'm working on my weakness of saying yes to too many tasks.|flaw
colleague|ˈkɑː.liːɡ|n|đồng nghiệp|I grabbed lunch with a colleague from accounting.|coworker
supervisor|ˈsuː.pɚ.vaɪ.zɚ|n|người quản lý trực tiếp|Ask your supervisor before booking the flight.|manager, boss
full-time|ˌfʊlˈtaɪm|adj|toàn thời gian|She just landed a full-time marketing position.|
part-time|ˌpɑːrtˈtaɪm|adj|bán thời gian|I work part-time at a bookstore on weekends.|
overtime|ˈoʊ.vɚ.taɪm|n|làm thêm giờ|We had to work overtime to finish the launch.|extra hours
remote|rɪˈmoʊt|adj|làm việc từ xa|Our company offers a hybrid or fully remote setup.|work from home
follow up|ˌfɑː.loʊ ˈʌp|phr v|theo dõi tiếp, nhắn hỏi lại|I'll follow up with the client tomorrow morning.|check back in
catch up on|ˌkætʃ ˈʌp ɑːn|phr v|làm bù, cập nhật lại|I need Monday morning to catch up on emails.|
wrap up|ˌræp ˈʌp|phr v|kết thúc gọn, chốt lại|Let's wrap up the meeting five minutes early.|finish up, conclude
in charge of|ɪn ˈtʃɑːrdʒ ʌv|phr|phụ trách, chịu trách nhiệm|Who is in charge of ordering office supplies?|responsible for
Could you walk me through your background?||phr|Bạn có thể tóm tắt quá trình làm việc của mình không?|— Sure! I started in sales three years ago.|
I'll get back to you by the end of the day.||phr|Tôi sẽ phản hồi bạn trước cuối ngày hôm nay.|— Sounds good, thanks!|
`,
    'B1',
  ),
  makeDeck(
    'basic',
    {
      id: 'comm-b1-travel',
      title: 'Du lịch, Sân bay & Khách sạn (B1)',
      description: 'Check-in, trễ chuyến, đặt phòng, hỏi dịch vụ khi đi nước ngoài',
      icon: 'plane',
      level: 'B1',
    },
    `
boarding pass|ˈbɔːr.dɪŋ ˌpæs|n|thẻ lên máy bay|Keep your boarding pass and passport handy.|
carry-on|ˈker.i.ɑːn|n|hành lý xách tay|Does this backpack count as a carry-on?|hand luggage
checked bag|ˈtʃekt bæɡ|n|hành lý ký gửi|I need to drop off one checked bag.|
layover|ˈleɪ.oʊ.vɚ|n|thời gian quá cảnh (cách nói Mỹ)|We have a two-hour layover in Dallas.|stopover
delayed|dɪˈleɪd|adj|bị hoãn, trễ giờ|My flight to Chicago got delayed by an hour.|late, postponed
gate|ɡeɪt|n|cổng ra máy bay|Our boarding gate changed from B4 to C12.|
customs|ˈkʌs.təmz|n|hải quan|It took twenty minutes to get through customs.|
reservation|ˌrez.ɚˈveɪ.ʃən|n|đặt chỗ / đặt phòng trước|I have a reservation under the name Minh.|booking
check in|ˈtʃek ɪn|phr v|làm thủ tục nhận phòng / lên bay|What time can we check in at the hotel?|
check out|ˈtʃek aʊt|phr v|trả phòng|Is late check-out available until 1 p.m.?|
deposit|dɪˈpɑː.zɪt|n|tiền đặt cọc|The hotel holds a $100 security deposit on your card.|
receipt|rɪˈsiːt|n|hoá đơn biên nhận|Could I get an itemized receipt for my company?|bill
shuttle|ˈʃʌt.əl|n|xe trung chuyển (sân bay – khách sạn)|Does the hotel run a free airport shuttle?|
local|ˈloʊ.kəl|adj|địa phương, bản địa|We asked a local for the best taco spot.|
recommend|ˌrek.əˈmend|v|gợi ý, đề xuất|What attractions would you recommend around here?|suggest
itinerary|aɪˈtɪn.ə.rer.i|n|lịch trình chuyến đi|Let's leave one afternoon free in our itinerary.|schedule, plan
currency|ˈkɜːr.ən.si|n|tiền tệ|Where can I exchange currency near the terminal?|
miss a flight|mɪs ə flaɪt|phr|lỡ chuyến bay|Traffic was awful, so I almost missed my flight.|
Is breakfast included in the room rate?||phr|Giá phòng đã bao gồm bữa sáng chưa?|— Yes, it's served from 6:30 to 10 a.m.|
Could you put me on the next available flight?||phr|Bạn xếp tôi sang chuyến bay kế tiếp còn chỗ được không?|— Let me check what seats are open.|
`,
    'B1',
  ),
  makeDeck(
    'basic',
    {
      id: 'comm-b1-smalltalk',
      title: 'Small Talk & Kể chuyện tự nhiên (B1)',
      description: 'Mở đầu trò chuyện, bắt nhịp và phản hồi tự nhiên như người Mỹ',
      icon: 'message-circle',
      level: 'B1',
    },
    `
how's it going|haʊz ɪt ˈɡoʊ.ɪŋ|phr|dạo này sao rồi? (thân mật)|Hey Alex, how's it going this week?|how are things
not bad|nɑːt bæd|phr|cũng ổn, không tệ|Things have been busy, but not bad at all!|pretty good
long time no see|lɔːŋ taɪm noʊ siː|phr|lâu rồi không gặp|Hey! Long time no see — how have you been?|
what have you been up to|wʌt hæv juː bɪn ˈʌp tuː|phr|dạo này bạn làm gì thế?|So, what have you been up to since graduation?|
hectic|ˈhek.tɪk|adj|bận rộn quay cuồng|Work has been super hectic before the holidays.|crazy busy
chill|tʃɪl|adj|thoải mái, thư giãn (khẩu ngữ Mỹ)|We just had a chill weekend at home.|relaxed, laid-back
awesome|ˈɑː.səm|adj|tuyệt vời, xịn|That sounds awesome! Tell me all about it.|amazing, great
no way|noʊ ˈweɪ|phr|thật á?! không thể nào!|No way! You ran into your old teacher in Seattle?|seriously
makes sense|meɪks sens|phr|hợp lý đấy, dễ hiểu thôi|Oh, that makes sense why the train was packed.|I get it
by the way|baɪ ðə weɪ|phr|nhân tiện đây|By the way, did you end up trying that ramen place?|
to be honest|tuː bi ˈɑː.nɪst|phr|thành thật mà nói|To be honest, I'm still getting used to waking up early.|honestly
guess what|ɡes wʌt|phr|đoán xem chuyện gì nè!|Guess what? I passed my driving test on the first try!|
that reminds me|ðæt rɪˈmaɪndz miː|phr|nhắc mới nhớ|Oh, that reminds me — I need to text Sarah back.|
for sure|fɔːr ʃʊr|phr|chắc chắn rồi|Are you coming on Saturday? — Yeah, for sure!|definitely
I hear you|aɪ ˈhɪr juː|phr|tôi hiểu cảm giác của bạn|Commuting an hour each way? Yeah, I hear you.|I feel you
same here|seɪm ˈhɪr|phr|tôi cũng vậy|I really need another coffee. — Same here.|me too
hang in there|hæŋ ɪn ðer|phr|cố lên nhé|Finals week is tough, just hang in there!|stay strong
How was your weekend?||phr|Cuối tuần của bạn thế nào?|— Pretty quiet! I mostly caught up on sleep.|
We should grab coffee sometime!||phr|Hôm nào tụi mình đi cà phê nhé!|— Definitely! Let's text next week.|
`,
    'B1',
  ),
  makeDeck(
    'basic',
    {
      id: 'comm-b1-phrasal',
      title: 'Cụm động từ Mỹ hay dùng (B1)',
      description: 'Những phrasal verbs xuất hiện liên tục trong hội thoại và phim Mỹ',
      icon: 'zap',
      level: 'B1',
    },
    `
figure out|ˈfɪɡ.jɚ aʊt|phr v|tìm ra cách, hiểu ra|Give me a minute to figure out how this app works.|solve, work out
hang out|hæŋ aʊt|phr v|tụ tập, đi chơi thư giãn|Do you want to hang out after class?|chill, spend time
run into|rʌn ˈɪn.tuː|phr v|tình cờ gặp|I ran into my neighbor at Trader Joe's.|bump into
pick up|pɪk ʌp|phr v|đón ai; lấy đồ; học lỏm nhanh|Can you pick me up at 6, or should I take an Uber?|collect, fetch
drop off|drɑːp ɑːf|phr v|thả ai xuống xe; gửi đồ|I'll drop off the package on my way to work.|deliver, leave
look forward to|lʊk ˈfɔːr.wɚd tuː|phr v|mong chờ|I'm really looking forward to our summer trip.|can't wait for
get along with|ɡet əˈlɑːŋ wɪð|phr v|hoà hợp với ai|Luckily, I get along really well with my roommates.|click with
put up with|pʊt ʌp wɪð|phr v|chịu đựng|How do you put up with all that street noise?|tolerate
turn down|tɜːrn daʊn|phr v|vặn nhỏ lại; từ chối|Could you turn down the TV a bit? I'm on a call.|lower, decline
show up|ʃoʊ ʌp|phr v|xuất hiện, có mặt|He didn't show up until half past nine.|arrive, appear
call off|kɔːl ɑːf|phr v|huỷ bỏ (sự kiện/kế hoạch)|They had to call off the picnic because of the storm.|cancel
work out|wɜːrk aʊt|phr v|tập thể dục; diễn ra suôn sẻ|I try to work out three mornings a week.|exercise, turn out well
set up|set ʌp|phr v|thiết lập, sắp xếp|Let's set up a quick call for Tuesday morning.|arrange, organize
fill out|fɪl aʊt|phr v|điền vào (biểu mẫu)|Please fill out this form at the front desk.|complete
check out|tʃek aʊt|phr v|xem thử, ghé thử|You should check out the new bakery on 4th Street.|try, look at
give up|ɡɪv ʌp|phr v|từ bỏ|Don't give up on speaking English — consistency wins.|quit
take off|teɪk ɑːf|phr v|cất cánh; cởi bỏ; nghỉ phép|I'm taking Friday off to visit my parents.|leave, remove
run out of|rʌn aʊt ʌv|phr v|hết sạch (cái gì)|Uh-oh, we just ran out of milk for coffee.|finish, use up
`,
    'B1',
  ),
  makeDeck(
    'basic',
    {
      id: 'comm-b1-opinions',
      title: 'Bày tỏ quan điểm & Từ chối khéo (B1)',
      description: 'Cách nói đồng ý, không đồng ý lịch sự và đề xuất phương án thay thế',
      icon: 'scale',
      level: 'B1',
    },
    `
in my opinion|ɪn maɪ əˈpɪn.jən|phr|theo quan điểm của tôi|In my opinion, practicing ten minutes a day beats cramming.|from my perspective
I totally agree|aɪ ˈtoʊ.təl.i əˈɡriː|phr|tôi hoàn toàn đồng ý|Yeah, I totally agree with your point about sleep.|you're completely right
good point|ɡʊd pɔɪnt|phr|ý hay đấy, nói đúng đấy|That's a really good point — I hadn't thought of that.|fair point
I see what you mean|aɪ siː wʌt juː miːn|phr|tôi hiểu ý bạn (nhưng...)|I see what you mean, though I still prefer small classes.|I get where you're coming from
not necessarily|nɑːt ˌnes.əˈser.əl.i|phr|không hẳn vậy đâu|Is online always cheaper? — Not necessarily.|not always
it depends|ɪt dɪˈpendz|phr|còn tuỳ nữa|Will we go hiking? — It depends on the weather.|
I'd rather|aɪd ˈræð.ɚ|phr|tôi thích ... hơn|I'd rather take the subway than sit in traffic.|I prefer
how about|haʊ əˈbaʊt|phr|hay là ... thì sao?|How about grabbing Thai food tonight?|what about
sounds good to me|saʊndz ɡʊd tuː miː|phr|nghe ổn áp với tôi đấy|Seven o'clock works? — Sounds good to me!|works for me
I'm afraid I can't|aɪm əˈfreɪd aɪ kænt|phr|e là tôi không thể rồi|I'd love to join, but I'm afraid I can't make it tonight.|unfortunately I can't
rain check|ˈreɪn tʃek|n|hẹn dịp khác nhé (cách nói Mỹ)|Can I take a rain check on dinner? I'm super tired.|reschedule
no worries|noʊ ˈwɜːr.iz|phr|không sao đâu, đừng ngại|Sorry I'm five minutes late! — No worries at all.|it's all good
as far as I know|æz fɑːr æz aɪ noʊ|phr|theo như tôi được biết|As far as I know, the museum closes at six.|to my knowledge
personally|ˈpɜːr.sən.əl.i|adv|cá nhân tôi thì|Personally, I learn better by listening to stories.|for me
that works for me|ðæt wɜːrks fɔːr miː|phr|giờ/kế hoạch đó hợp với tôi|Does Thursday at 4 work? — Yeah, that works for me.|
What do you think about working from home?||phr|Bạn nghĩ sao về làm việc tại nhà?|— It saves commute time, though it can feel lonely.|
Mind if we move our lesson to Thursday?||phr|Mình dời buổi học sang thứ Năm được không?|— Not at all, Thursday works great for me!|
`,
    'B1',
  ),
  makeDeck(
    'basic',
    {
      id: 'comm-b1-problems',
      title: 'Xử lý sự cố & Nhờ giúp đỡ (B1)',
      description: 'Hỏi lại khi nghe không rõ, báo lỗi, đổi trả đồ, xử lý tình huống hằng ngày',
      icon: 'life-buoy',
      level: 'B1',
    },
    `
could you repeat that|kʊd juː rɪˈpiːt ðæt|phr|bạn nhắc lại câu đó giúp mình được không?|Sorry, it's noisy in here — could you repeat that?|say that again
slow down|sloʊ daʊn|phr v|nói chậm lại một chút|Could you slow down a little? I'm still learning.|speak more slowly
what does that mean|wʌt dʌz ðæt miːn|phr|từ/câu đó nghĩa là gì vậy?|You said "rain check" — what does that mean?|
broken|ˈbroʊ.kən|adj|bị hỏng, vỡ|The coffee machine in the breakroom is broken again.|out of order
refund|ˈriː.fʌnd|n|hoàn tiền|Can I get a refund if this jacket doesn't fit?|money back
exchange|ɪksˈtʃeɪndʒ|v|đổi sang món/cỡ khác|I'd like to exchange this shirt for a medium.|swap
charge|tʃɑːrdʒ|v|tính tiền; sạc pin|Excuse me, I think I was charged twice on my receipt.|bill
dead battery|ded ˈbæt.ɚ.i|phr|hết sạch pin|My phone has a dead battery — do you have a charger?|out of battery
lost|lɔːst|adj|bị lạc; bị mất|I'm a bit lost — which way is the train station?|
stuck|stʌk|adj|bị kẹt (xe / thang máy / vấn đề)|Sorry, I'm stuck in traffic on the bridge.|trapped, delayed
make a mistake|meɪk ə mɪˈsteɪk|phr|lỡ làm sai, nhầm lẫn|No problem, everyone makes mistakes at first.|slip up
apologize|əˈpɑː.lə.dʒaɪz|v|xin lỗi (lịch sự)|I really apologize for the confusion earlier.|say sorry
double-check|ˌdʌb.əlˈtʃek|v|kiểm tra lại cho chắc|Let me double-check the address before we leave.|verify
handle|ˈhæn.dəl|v|xử lý, giải quyết|Don't stress, I'll handle the phone call.|deal with, take care of
figure something out|ˈfɪɡ.jɚ ˈsʌm.θɪŋ aʊt|phr|cùng tìm cách giải quyết|Let's talk and figure something out together.|sort it out
Would you mind helping me with this?||phr|Bạn giúp tôi việc này một chút được không?|— Not at all! What do you need?|
Sorry, I didn't quite catch that.||phr|Xin lỗi, nãy mình nghe chưa kịp rõ lắm.|— No problem, I said the bus leaves at ten.|
`,
    'B1',
  ),
]
