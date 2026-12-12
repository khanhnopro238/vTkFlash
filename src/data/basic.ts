import { makeDeck } from './parse'

/*
 * Bộ giao tiếp tiếng Anh Mỹ (A1–A2), phiên âm Anh-Mỹ.
 * Định dạng mỗi dòng:  từ | phiên âm | loại từ | nghĩa | ví dụ | emoji
 * Mẫu câu (loại "phr", không có phiên âm): ví dụ là câu trả lời mẫu, bắt đầu bằng "—".
 */
export const basicDecks = [
  makeDeck(
    'basic',
    { id: 'basic-greetings', title: 'Chào hỏi & giới thiệu', description: 'Câu chào, hỏi tên, hỏi thăm', icon: 'hand', level: 'A1' },
    `
hello|həˈloʊ|interj|xin chào|Hello! How are you?|👋
hi|haɪ|interj|chào (thân mật)|Hi, I'm Tom.|🙋
good morning|ɡʊd ˈmɔːr.nɪŋ|phr|chào buổi sáng|Good morning, teacher!|🌅
good night|ɡʊd ˈnaɪt|phr|chúc ngủ ngon|Good night, Mom. See you tomorrow.|🌙
goodbye|ɡʊdˈbaɪ|interj|tạm biệt|Goodbye! See you next week.|👋
name|neɪm|n|tên|What's your name?|📛
friend|frend|n|bạn bè|She is my best friend.|🧑‍🤝‍🧑
thank you|ˈθæŋk juː|phr|cảm ơn|Thank you for your help.|🙏
please|pliːz|adv|làm ơn, vui lòng|Can I have some water, please?|🙂
sorry|ˈsɑːr.i|adj|xin lỗi|I'm sorry I'm late.|😔
excuse me|ɪkˈskjuːz miː|phr|xin lỗi (khi làm phiền)|Excuse me, where is the bathroom?|🙋‍♂️
nice to meet you|naɪs tə ˈmiːt juː|phr|rất vui được gặp bạn|Hi, I'm Anna. Nice to meet you.|🤝
What's your name?||phr|Bạn tên là gì?|— My name is Lan.|💬
How are you?||phr|Bạn khoẻ không?|— I'm fine, thanks. And you?|💬
Where are you from?||phr|Bạn đến từ đâu?|— I'm from Vietnam.|🌏
How old are you?||phr|Bạn bao nhiêu tuổi?|— I'm twelve years old.|🎂
See you later!||phr|Hẹn gặp lại sau!|— Bye! See you!|👋
You're welcome.||phr|Không có gì (đáp lại lời cảm ơn).|— Thank you! — You're welcome.|😊
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-family', title: 'Gia đình', description: 'Thành viên trong gia đình', icon: 'users', level: 'A1' },
    `
family|ˈfæm.əl.i|n|gia đình|I have a big family.|👨‍👩‍👧‍👦
mom|mɑːm|n|mẹ|My mom is a teacher.|👩
dad|dæd|n|bố|My dad likes soccer.|👨
parents|ˈper.ənts|n|bố mẹ|My parents live in Hanoi.|👫
brother|ˈbrʌð.ɚ|n|anh trai, em trai|I have one older brother.|👦
sister|ˈsɪs.tɚ|n|chị gái, em gái|My little sister is five.|👧
grandma|ˈɡræn.mɑː|n|bà|My grandma makes great food.|👵
grandpa|ˈɡræn.pɑː|n|ông|My grandpa reads the newspaper every morning.|👴
son|sʌn|n|con trai|They have a son and a daughter.|👦
daughter|ˈdɑː.tɚ|n|con gái|Their daughter is a doctor.|👧
aunt|ænt|n|cô, dì, bác gái|My aunt lives in California.|👩‍🦰
uncle|ˈʌŋ.kəl|n|chú, cậu, bác trai|My uncle has a farm.|👨‍🦱
cousin|ˈkʌz.ən|n|anh chị em họ|I play games with my cousin.|🧒
husband|ˈhʌz.bənd|n|chồng|Her husband is a chef.|🤵
wife|waɪf|n|vợ|His wife works at a bank.|👰
baby|ˈbeɪ.bi|n|em bé|The baby is sleeping.|👶
Do you have any brothers or sisters?||phr|Bạn có anh chị em không?|— Yes, I have one sister.|💬
How many people are there in your family?||phr|Gia đình bạn có mấy người?|— There are four people in my family.|💬
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-routine', title: 'Hoạt động hằng ngày', description: 'Thói quen, giờ giấc, trạng từ tần suất', icon: 'clock', level: 'A1' },
    `
wake up|ˌweɪk ˈʌp|phr|thức dậy|I wake up at 6 a.m.|⏰
get up|ˌɡet ˈʌp|phr|ra khỏi giường|I get up at 6:15.|🛏️
take a shower|ˌteɪk ə ˈʃaʊ.ɚ|phr|tắm (vòi sen)|I take a shower every morning.|🚿
brush my teeth|ˌbrʌʃ maɪ ˈtiːθ|phr|đánh răng|I brush my teeth twice a day.|🪥
get dressed|ˌɡet ˈdrest|phr|mặc quần áo|I get dressed and go downstairs.|👕
have breakfast|ˌhæv ˈbrek.fəst|phr|ăn sáng|We have breakfast at seven.|🍳
go to school|ˌɡoʊ tə ˈskuːl|phr|đi học|I go to school by bike.|🏫
go to work|ˌɡoʊ tə ˈwɝːk|phr|đi làm|My dad goes to work at eight.|💼
have lunch|ˌhæv ˈlʌntʃ|phr|ăn trưa|I have lunch at school.|🍱
do homework|ˌduː ˈhoʊm.wɝːk|phr|làm bài tập về nhà|I do my homework after dinner.|📝
cook dinner|ˌkʊk ˈdɪn.ɚ|phr|nấu bữa tối|My mom cooks dinner at six.|🍲
watch TV|ˌwɑːtʃ ˌtiːˈviː|phr|xem TV|We watch TV in the evening.|📺
go to bed|ˌɡoʊ tə ˈbed|phr|đi ngủ|I go to bed at ten.|😴
always|ˈɑːl.weɪz|adv|luôn luôn|I always eat breakfast.|💯
usually|ˈjuː.ʒu.ə.li|adv|thường thường|I usually walk to school.|🔁
sometimes|ˈsʌm.taɪmz|adv|thỉnh thoảng|I sometimes play games.|🎲
never|ˈnev.ɚ|adv|không bao giờ|I never drink coffee.|🚫
What time do you get up?||phr|Bạn dậy lúc mấy giờ?|— I get up at six thirty.|💬
What do you do after school?||phr|Bạn làm gì sau giờ học?|— I usually play soccer.|💬
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-food', title: 'Đồ ăn & thức uống', description: 'Món ăn, đồ uống, đói, khát', icon: 'utensils', level: 'A1' },
    `
rice|raɪs|n|cơm, gạo|We eat rice every day.|🍚
bread|bred|n|bánh mì|I have bread and eggs for breakfast.|🍞
egg|eɡ|n|quả trứng|Can you cook an egg?|🥚
chicken|ˈtʃɪk.ɪn|n|thịt gà; con gà|I love fried chicken.|🍗
beef|biːf|n|thịt bò|This beef noodle soup is great.|🥩
fish|fɪʃ|n|cá|My mom cooks fish on Fridays.|🐟
noodles|ˈnuː.dəlz|n|mì, bún, phở|I like noodles more than rice.|🍜
vegetables|ˈvedʒ.tə.bəlz|n|rau củ|Eat your vegetables!|🥦
fruit|fruːt|n|trái cây|I eat fruit after lunch.|🍉
apple|ˈæp.əl|n|quả táo|An apple a day keeps the doctor away.|🍎
banana|bəˈnæn.ə|n|quả chuối|Monkeys love bananas.|🍌
water|ˈwɑː.tɚ|n|nước|Can I have a glass of water?|💧
milk|mɪlk|n|sữa|I drink milk before bed.|🥛
juice|dʒuːs|n|nước ép|I'd like an orange juice, please.|🧃
coffee|ˈkɑː.fi|n|cà phê|My dad drinks coffee every morning.|☕
hungry|ˈhʌŋ.ɡri|adj|đói|I'm hungry. Let's eat!|😋
thirsty|ˈθɝː.sti|adj|khát|I'm thirsty. I need some water.|🥤
delicious|dɪˈlɪʃ.əs|adj|ngon|This pizza is delicious!|🤤
What's your favorite food?||phr|Món ăn yêu thích của bạn là gì?|— My favorite food is pizza.|💬
I'm hungry. Let's get something to eat.||phr|Mình đói rồi. Đi ăn gì đi.|— Good idea! How about pho?|💬
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-restaurant', title: 'Nhà hàng & quán cà phê', description: 'Gọi món, thanh toán kiểu Mỹ', icon: 'coffee', level: 'A2' },
    `
menu|ˈmen.juː|n|thực đơn|Can I see the menu, please?|📋
order|ˈɔːr.dɚ|v|gọi món|Are you ready to order?|📝
server|ˈsɝː.vɚ|n|người phục vụ|Our server was very friendly.|🧑‍🍳
check|tʃek|n|hoá đơn (cách nói Mỹ)|Can we get the check, please?|🧾
tip|tɪp|n|tiền boa|In the U.S., people usually leave a 15–20% tip.|💵
to go|tə ˈɡoʊ|phr|mang đi|A large latte to go, please.|🥡
for here|fɚ ˈhɪr|phr|dùng tại chỗ|Is that for here or to go?|🍽️
table|ˈteɪ.bəl|n|cái bàn|A table for two, please.|🪑
straw|strɑː|n|ống hút|Can I have a straw?|🥤
napkin|ˈnæp.kɪn|n|khăn giấy ăn|Could I get some napkins?|🧻
refill|ˈriː.fɪl|n|lần rót thêm (đồ uống)|Free refills on soda!|🔄
dessert|dɪˈzɝːt|n|món tráng miệng|Do you want dessert?|🍰
Can I get a coffee, please?||phr|Cho tôi một ly cà phê.|— Sure. What size?|💬
I'd like a burger and fries.||phr|Tôi muốn một bánh burger và khoai tây chiên.|— Anything to drink?|💬
How much is it?||phr|Bao nhiêu tiền vậy?|— It's $8.50.|💬
Can I pay by card?||phr|Tôi trả bằng thẻ được không?|— Sure, go ahead.|💬
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-shopping', title: 'Mua sắm', description: 'Giá cả, quần áo, thanh toán', icon: 'shopping-bag', level: 'A1' },
    `
buy|baɪ|v|mua|I want to buy a new phone.|🛒
price|praɪs|n|giá|What's the price of this bag?|🏷️
cheap|tʃiːp|adj|rẻ|These shoes are really cheap.|👍
expensive|ɪkˈspen.sɪv|adj|đắt|That watch is too expensive.|💎
size|saɪz|n|cỡ, kích thước|What size do you wear?|📏
store|stɔːr|n|cửa hàng|The store opens at 9 a.m.|🏪
mall|mɑːl|n|trung tâm mua sắm|Let's go to the mall this weekend.|🏬
cash|kæʃ|n|tiền mặt|Do you take cash?|💵
credit card|ˈkred.ɪt ˌkɑːrd|n|thẻ tín dụng|Can I pay with a credit card?|💳
on sale|ɑːn ˈseɪl|phr|đang giảm giá|These jackets are on sale today.|🔖
shirt|ʃɝːt|n|áo sơ mi|I like your blue shirt.|👔
T-shirt|ˈtiː.ʃɝːt|n|áo phông|This T-shirt is ten dollars.|👕
pants|pænts|n|quần dài (cách nói Mỹ)|I need a new pair of pants.|👖
shoes|ʃuːz|n|giày|These shoes are too small.|👟
try on|ˌtraɪ ˈɑːn|phr|mặc thử|Can I try on this dress?|🪞
Can I help you?||phr|Tôi có thể giúp gì cho bạn?|— I'm just looking, thanks.|💬
Do you have this in a bigger size?||phr|Cái này có cỡ lớn hơn không?|— Yes, here you go.|💬
I'll take it.||phr|Tôi lấy cái này.|— Great! Cash or card?|💬
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-hobbies', title: 'Sở thích & thời gian rảnh', description: 'Thể thao, âm nhạc, giải trí', icon: 'gamepad-2', level: 'A2' },
    `
play soccer|ˌpleɪ ˈsɑː.kɚ|phr|đá bóng|We play soccer after school.|⚽
play basketball|ˌpleɪ ˈbæs.kət.bɑːl|phr|chơi bóng rổ|He plays basketball every weekend.|🏀
swim|swɪm|v|bơi|I swim in the summer.|🏊
read books|ˌriːd ˈbʊks|phr|đọc sách|She loves reading books.|📚
listen to music|ˈlɪs.ən tə ˈmjuː.zɪk|phr|nghe nhạc|I listen to music on the bus.|🎧
watch movies|ˌwɑːtʃ ˈmuː.viz|phr|xem phim|We watch movies on Saturday night.|🎬
play video games|ˌpleɪ ˈvɪd.i.oʊ ɡeɪmz|phr|chơi điện tử|My brother plays video games too much.|🎮
draw|drɑː|v|vẽ|I like to draw animals.|✏️
dance|dæns|v|nhảy, múa|She dances very well.|💃
sing|sɪŋ|v|hát|Do you like to sing karaoke?|🎤
travel|ˈtræv.əl|v|du lịch|I want to travel to New York.|✈️
cook|kʊk|v|nấu ăn|My dad likes to cook on Sundays.|👨‍🍳
hang out|ˌhæŋ ˈaʊt|phr|đi chơi (với bạn bè)|Let's hang out this weekend.|🧑‍🤝‍🧑
weekend|ˈwiːk.end|n|cuối tuần|What do you do on the weekend?|📅
favorite|ˈfeɪ.vɚ.ɪt|adj|yêu thích|My favorite sport is basketball.|❤️
What do you do in your free time?||phr|Bạn làm gì lúc rảnh?|— I usually play video games.|💬
Do you like sports?||phr|Bạn có thích thể thao không?|— Yes, I do. I love soccer.|💬
I'm into music.||phr|Mình mê âm nhạc.|— Me too! What kind of music?|💬
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-weather', title: 'Thời tiết & mùa', description: 'Nắng, mưa, nóng, lạnh, bốn mùa', icon: 'sun', level: 'A1' },
    `
weather|ˈweð.ɚ|n|thời tiết|The weather is nice today.|🌤️
sunny|ˈsʌn.i|adj|nắng|It's sunny and warm.|☀️
rainy|ˈreɪ.ni|adj|có mưa|It's rainy, so take an umbrella.|🌧️
cloudy|ˈklaʊ.di|adj|nhiều mây|It's cloudy this morning.|☁️
windy|ˈwɪn.di|adj|có gió|It's very windy today.|💨
snow|snoʊ|n|tuyết|There's a lot of snow in New York in winter.|❄️
hot|hɑːt|adj|nóng|It's so hot in July!|🥵
cold|koʊld|adj|lạnh|It's cold. Wear a jacket.|🥶
warm|wɔːrm|adj|ấm|Spring is warm and nice.|🌡️
cool|kuːl|adj|mát|The evenings are cool in the fall.|🍃
spring|sprɪŋ|n|mùa xuân|Flowers bloom in spring.|🌸
summer|ˈsʌm.ɚ|n|mùa hè|We go to the beach in summer.|🏖️
fall|fɑːl|n|mùa thu (cách nói Mỹ)|The leaves turn red in the fall.|🍂
winter|ˈwɪn.tɚ|n|mùa đông|Winter in Chicago is very cold.|⛄
umbrella|ʌmˈbrel.ə|n|cái ô|Don't forget your umbrella.|☂️
degree|dɪˈɡriː|n|độ (nhiệt độ)|It's 75 degrees Fahrenheit today.|🌡️
How's the weather today?||phr|Hôm nay thời tiết thế nào?|— It's sunny and hot.|💬
What's your favorite season?||phr|Bạn thích mùa nào nhất?|— I like fall. It's cool.|💬
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-places', title: 'Địa điểm trong thành phố', description: 'Trường, bệnh viện, cửa hàng...', icon: 'building-2', level: 'A2' },
    `
school|skuːl|n|trường học|My school is near my house.|🏫
hospital|ˈhɑː.spɪ.təl|n|bệnh viện|The hospital is on Main Street.|🏥
bank|bæŋk|n|ngân hàng|I need to go to the bank.|🏦
supermarket|ˈsuː.pɚˌmɑːr.kɪt|n|siêu thị|We buy food at the supermarket.|🛒
park|pɑːrk|n|công viên|Let's go for a walk in the park.|🌳
post office|ˈpoʊst ˌɑː.fɪs|n|bưu điện|Where is the post office?|🏤
gas station|ˈɡæs ˌsteɪ.ʃən|n|trạm xăng (cách nói Mỹ)|We stopped at a gas station.|⛽
drugstore|ˈdrʌɡ.stɔːr|n|hiệu thuốc (cách nói Mỹ)|You can buy medicine at the drugstore.|💊
movie theater|ˈmuː.vi ˌθiː.ə.tɚ|n|rạp chiếu phim (cách nói Mỹ)|Let's meet at the movie theater.|🎦
library|ˈlaɪ.brer.i|n|thư viện|I study at the library.|📚
restaurant|ˈres.tə.rɑːnt|n|nhà hàng|This restaurant has great pizza.|🍽️
apartment|əˈpɑːrt.mənt|n|căn hộ (cách nói Mỹ)|We live in a small apartment.|🏢
bus stop|ˈbʌs ˌstɑːp|n|trạm xe buýt|The bus stop is across the street.|🚏
airport|ˈer.pɔːrt|n|sân bay|We need to be at the airport by seven.|🛫
Where is the nearest bank?||phr|Ngân hàng gần nhất ở đâu?|— It's on the next corner.|💬
Is there a supermarket near here?||phr|Gần đây có siêu thị không?|— Yes, there's one on Oak Street.|💬
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-directions', title: 'Chỉ đường & phương tiện', description: 'Rẽ trái, rẽ phải, đi bằng gì', icon: 'compass', level: 'A2' },
    `
car|kɑːr|n|ô tô|My dad drives a car to work.|🚗
bus|bʌs|n|xe buýt|I take the bus to school.|🚌
subway|ˈsʌb.weɪ|n|tàu điện ngầm (cách nói Mỹ)|The subway is the fastest way to get around New York.|🚇
train|treɪn|n|tàu hoả|We took the train to Boston.|🚆
taxi|ˈtæk.si|n|taxi|Let's take a taxi.|🚕
bike|baɪk|n|xe đạp|I ride my bike to the park.|🚲
walk|wɑːk|v|đi bộ|I walk to school every day.|🚶
turn left|ˌtɝːn ˈleft|phr|rẽ trái|Turn left at the traffic light.|⬅️
turn right|ˌtɝːn ˈraɪt|phr|rẽ phải|Turn right at the corner.|➡️
go straight|ˌɡoʊ ˈstreɪt|phr|đi thẳng|Go straight for two blocks.|⬆️
block|blɑːk|n|dãy nhà (giữa hai ngã tư)|The bank is two blocks away.|🏘️
corner|ˈkɔːr.nɚ|n|góc phố|The café is on the corner.|📐
next to|ˈnekst tuː|prep|bên cạnh|The bank is next to the post office.|↔️
across from|əˈkrɑːs frʌm|prep|đối diện|The park is across from my school.|🔁
between|bɪˈtwiːn|prep|ở giữa|The store is between the bank and the café.|🔛
How do I get to the station?||phr|Làm sao để tôi đến nhà ga?|— Go straight and turn left.|💬
How do you go to school?||phr|Bạn đi học bằng gì?|— I go by bus.|💬
It's about ten minutes on foot.||phr|Đi bộ mất khoảng mười phút.|— OK, thanks a lot!|💬
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-body', title: 'Cơ thể & sức khoẻ', description: 'Bộ phận cơ thể, ốm, đi khám', icon: 'heart-pulse', level: 'A2' },
    `
head|hed|n|cái đầu|My head hurts.|🙆
eye|aɪ|n|mắt|She has brown eyes.|👁️
ear|ɪr|n|tai|Rabbits have long ears.|👂
nose|noʊz|n|mũi|My nose is running.|👃
mouth|maʊθ|n|miệng|Open your mouth, please.|👄
hand|hænd|n|bàn tay|Wash your hands before you eat.|✋
arm|ɑːrm|n|cánh tay|He broke his arm.|💪
leg|leɡ|n|chân|My legs are tired.|🦵
stomach|ˈstʌm.ək|n|bụng, dạ dày|I have a pain in my stomach.|😖
headache|ˈhed.eɪk|n|đau đầu|I have a headache.|🤕
fever|ˈfiː.vɚ|n|sốt|She has a high fever.|🤒
cold|koʊld|n|cảm lạnh|I have a cold.|🤧
sick|sɪk|adj|ốm, bệnh|I'm sick today, so I can't go to school.|🤢
doctor|ˈdɑːk.tɚ|n|bác sĩ|You should see a doctor.|👩‍⚕️
medicine|ˈmed.ɪ.sən|n|thuốc|Take this medicine twice a day.|💊
What's the matter?||phr|Bạn bị sao vậy?|— I have a stomachache.|💬
I don't feel well.||phr|Tôi thấy không khoẻ.|— You should go home and rest.|💬
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-jobs', title: 'Nghề nghiệp', description: 'Hỏi và nói về công việc', icon: 'briefcase', level: 'A1' },
    `
job|dʒɑːb|n|công việc|I like my job.|💼
teacher|ˈtiː.tʃɚ|n|giáo viên|My mom is an English teacher.|👩‍🏫
nurse|nɝːs|n|y tá|The nurse is very kind.|👩‍⚕️
engineer|ˌen.dʒɪˈnɪr|n|kỹ sư|My brother is a software engineer.|👷
student|ˈstuː.dənt|n|học sinh, sinh viên|I'm a student at Lincoln School.|🧑‍🎓
driver|ˈdraɪ.vɚ|n|tài xế|The bus driver is friendly.|🚌
chef|ʃef|n|đầu bếp|He is a chef in a famous restaurant.|👨‍🍳
farmer|ˈfɑːr.mɚ|n|nông dân|The farmer grows rice and corn.|👨‍🌾
police officer|pəˈliːs ˌɑː.fɪ.sɚ|n|cảnh sát|The police officer helped us.|👮
salesperson|ˈseɪlzˌpɝː.sən|n|nhân viên bán hàng|The salesperson showed me some shoes.|🧑‍💼
office worker|ˈɑː.fɪs ˌwɝː.kɚ|n|nhân viên văn phòng|My dad is an office worker.|🧑‍💻
singer|ˈsɪŋ.ɚ|n|ca sĩ|She wants to be a singer.|🎤
dentist|ˈden.tɪst|n|nha sĩ|I go to the dentist twice a year.|🦷
work|wɝːk|v|làm việc|She works at a hospital.|🏢
What do you do?||phr|Bạn làm nghề gì?|— I'm a teacher.|💬
What do you want to be?||phr|Bạn muốn làm nghề gì?|— I want to be a doctor.|💬
Where do you work?||phr|Bạn làm việc ở đâu?|— I work at a bank.|💬
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-home', title: 'Nhà cửa', description: 'Phòng, đồ đạc trong nhà', icon: 'home', level: 'A1' },
    `
house|haʊs|n|ngôi nhà|They live in a big house.|🏠
living room|ˈlɪv.ɪŋ ˌruːm|n|phòng khách|We watch TV in the living room.|🛋️
bedroom|ˈbed.ruːm|n|phòng ngủ|My bedroom is upstairs.|🛏️
kitchen|ˈkɪtʃ.ən|n|nhà bếp|Mom is cooking in the kitchen.|🍳
bathroom|ˈbæθ.ruːm|n|phòng tắm, nhà vệ sinh|Where's the bathroom?|🛁
bed|bed|n|cái giường|My bed is very comfortable.|🛏️
couch|kaʊtʃ|n|ghế sofa (cách nói Mỹ)|The cat is sleeping on the couch.|🛋️
desk|desk|n|bàn học, bàn làm việc|I do my homework at my desk.|🧑‍💻
chair|tʃer|n|cái ghế|Please sit on the chair.|🪑
door|dɔːr|n|cửa ra vào|Please close the door.|🚪
window|ˈwɪn.doʊ|n|cửa sổ|Open the window, please.|🪟
fridge|frɪdʒ|n|tủ lạnh|The milk is in the fridge.|🧊
lamp|læmp|n|cái đèn|Turn on the lamp.|💡
yard|jɑːrd|n|sân (trước hoặc sau nhà)|The kids are playing in the yard.|🌱
upstairs|ʌpˈsterz|adv|trên lầu|My room is upstairs.|⬆️
Where do you live?||phr|Bạn sống ở đâu?|— I live in Da Nang.|💬
How many rooms are there in your house?||phr|Nhà bạn có mấy phòng?|— There are five rooms.|💬
`,
  ),
  makeDeck(
    'basic',
    { id: 'basic-feelings', title: 'Cảm xúc', description: 'Vui, buồn, mệt, lo lắng...', icon: 'smile', level: 'A2' },
    `
happy|ˈhæp.i|adj|vui vẻ|I'm so happy today!|😄
sad|sæd|adj|buồn|Why are you sad?|😢
tired|taɪrd|adj|mệt|I'm tired after school.|😩
angry|ˈæŋ.ɡri|adj|tức giận|My dad was angry with me.|😠
bored|bɔːrd|adj|chán|I'm bored. Let's play a game.|🥱
excited|ɪkˈsaɪ.tɪd|adj|háo hức|I'm excited about the trip!|🤩
scared|skerd|adj|sợ|I'm scared of dogs.|😨
nervous|ˈnɝː.vəs|adj|hồi hộp|I'm nervous about the test.|😬
worried|ˈwɝː.id|adj|lo lắng|My mom is worried about me.|😟
surprised|sɚˈpraɪzd|adj|ngạc nhiên|I was surprised to see him.|😮
sleepy|ˈsliː.pi|adj|buồn ngủ|I'm sleepy. Good night!|😪
fine|faɪn|adj|ổn, khoẻ|I'm fine, thank you.|🙂
How are you feeling?||phr|Bạn cảm thấy thế nào?|— I feel great!|💬
What's wrong?||phr|Có chuyện gì vậy?|— I lost my phone.|💬
Don't worry.||phr|Đừng lo.|— Thanks, I feel better now.|💬
`,
  ),
]
