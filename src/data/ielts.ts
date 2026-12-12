import { makeDeck } from './parse'

/*
 * Bộ từ IELTS (B2 → C1), phiên âm Anh-Anh.
 * Định dạng mỗi dòng:  từ | phiên âm | loại từ | nghĩa | ví dụ | đồng nghĩa (cách nhau dấu phẩy)
 * Muốn thêm từ: thêm dòng mới vào bộ phù hợp, hoặc dùng trang "Thêm từ" trên web.
 */
export const ieltsDecks = [
  makeDeck(
    'ielts',
    { id: 'ielts-verbs', title: 'Động từ học thuật', description: 'Động từ hay gặp trong Reading và Writing', icon: 'brain', level: 'B2' },
    `
analyse|ˈæn.əl.aɪz|v|phân tích|Researchers analysed data from over 2,000 patients.|examine, study, investigate
assess|əˈses|v|đánh giá|It is difficult to assess the long-term impact of the policy.|evaluate, judge, measure
attribute|əˈtrɪb.juːt|v|cho là do, quy cho|The fall in sales was attributed to the economic crisis.|ascribe, credit, put down to
constitute|ˈkɒn.stɪ.tʃuːt|v|cấu thành, chiếm|Women constitute nearly half of the workforce.|make up, form, account for
derive|dɪˈraɪv|v|bắt nguồn từ, thu được từ|Many English words are derived from Latin.|originate, come from, obtain
emerge|ɪˈmɜːdʒ|v|nổi lên, xuất hiện|New evidence has emerged that supports this theory.|appear, arise, come to light
enhance|ɪnˈhɑːns|v|nâng cao, cải thiện|Regular exercise can enhance memory and concentration.|improve, boost, strengthen
establish|ɪˈstæb.lɪʃ|v|thành lập; xác lập|The university was established in 1850.|found, set up, create
evaluate|ɪˈvæl.ju.eɪt|v|đánh giá, thẩm định|Teachers need to evaluate each student's progress.|assess, appraise, review
facilitate|fəˈsɪl.ɪ.teɪt|v|tạo điều kiện, làm cho dễ dàng|The internet facilitates communication across borders.|enable, assist, make easier
implement|ˈɪm.plɪ.ment|v|thực hiện, triển khai|The government plans to implement stricter laws.|carry out, execute, put into practice
indicate|ˈɪn.dɪ.keɪt|v|chỉ ra, cho thấy|Studies indicate that sleep improves learning.|show, suggest, reveal
interpret|ɪnˈtɜː.prɪt|v|diễn giải, hiểu (theo cách)|The results can be interpreted in different ways.|explain, understand, read
maintain|meɪnˈteɪn|v|duy trì; khẳng định|It is important to maintain a healthy diet.|keep, preserve, sustain
obtain|əbˈteɪn|v|đạt được, có được|Students must obtain permission before leaving.|get, acquire, gain
perceive|pəˈsiːv|v|nhận thức, coi là|Mistakes are often perceived as failures.|see, view, regard
acquire|əˈkwaɪə|v|thu được, tiếp thu|Children acquire language skills very quickly.|gain, obtain, pick up
restrict|rɪˈstrɪkt|v|hạn chế, giới hạn|The city restricts the number of cars in the centre.|limit, control, constrain
sustain|səˈsteɪn|v|duy trì, giữ vững|The economy cannot sustain this rate of growth.|maintain, support, keep up
undergo|ˌʌn.dəˈɡəʊ|v|trải qua|The city has undergone major changes in recent years.|experience, go through, be subjected to
`,
  ),
  makeDeck(
    'ielts',
    { id: 'ielts-academic', title: 'Từ học thuật cốt lõi', description: 'Danh từ và tính từ học thuật dùng ở mọi chủ đề', icon: 'book-open', level: 'B2' },
    `
approach|əˈprəʊtʃ|n|cách tiếp cận, phương pháp|We need a new approach to tackling obesity.|method, strategy, way
aspect|ˈæs.pekt|n|khía cạnh|Cost is an important aspect of the decision.|feature, element, side
concept|ˈkɒn.sept|n|khái niệm|The concept of time varies across cultures.|idea, notion, principle
consequence|ˈkɒn.sɪ.kwəns|n|hậu quả, kết quả|Climate change has serious consequences for farming.|result, effect, outcome
criterion|kraɪˈtɪə.ri.ən|n|tiêu chí (số nhiều: criteria)|Price is the main criterion for most buyers.|standard, measure, benchmark
factor|ˈfæk.tə|n|yếu tố|Stress is a major factor in heart disease.|element, cause, influence
framework|ˈfreɪm.wɜːk|n|khuôn khổ, cơ cấu|The law provides a framework for protecting workers.|structure, system, foundation
hypothesis|haɪˈpɒθ.ə.sɪs|n|giả thuyết|The experiment was designed to test this hypothesis.|theory, assumption, proposition
phenomenon|fəˈnɒm.ɪ.nən|n|hiện tượng|Global warming is a worldwide phenomenon.|occurrence, event, development
perspective|pəˈspek.tɪv|n|quan điểm, góc nhìn|Travel gives you a different perspective on life.|viewpoint, point of view, outlook
significant|sɪɡˈnɪf.ɪ.kənt|adj|đáng kể, quan trọng|There has been a significant increase in prices.|considerable, substantial, important
substantial|səbˈstæn.ʃəl|adj|lớn, đáng kể|The project received substantial funding.|large, considerable, significant
adequate|ˈæd.ə.kwət|adj|đầy đủ, thoả đáng|Many schools lack adequate facilities.|sufficient, enough, satisfactory
crucial|ˈkruː.ʃəl|adj|cốt yếu, mang tính quyết định|Early diagnosis is crucial for successful treatment.|vital, essential, critical
inevitable|ɪˈnev.ɪ.tə.bəl|adj|không thể tránh khỏi|Some job losses are inevitable as technology advances.|unavoidable, certain, bound to happen
consistent|kənˈsɪs.tənt|adj|nhất quán, đều đặn|Her results have been consistent throughout the year.|steady, regular, uniform
diverse|daɪˈvɜːs|adj|đa dạng|London has a culturally diverse population.|varied, wide-ranging, mixed
fundamental|ˌfʌn.dəˈmen.təl|adj|cơ bản, căn bản|Education is a fundamental human right.|basic, essential, core
relevant|ˈrel.ə.vənt|adj|liên quan, thích hợp|Only include information that is relevant to the question.|related, applicable, pertinent
potential|pəˈten.ʃəl|adj|tiềm năng, có thể xảy ra|The new drug has potential benefits for cancer patients.|possible, likely, prospective
`,
  ),
  makeDeck(
    'ielts',
    { id: 'ielts-linking', title: 'Từ nối & trạng từ', description: 'Nhận ra mạch lập luận trong Reading, viết mạch lạc trong Writing', icon: 'link', level: 'B2' },
    `
consequently|ˈkɒn.sɪ.kwənt.li|adv|do đó, vì vậy|He missed the bus and consequently arrived late.|as a result, therefore, thus
furthermore|ˌfɜː.ðəˈmɔː|adv|hơn nữa|The plan is expensive. Furthermore, it is unpopular.|moreover, in addition, besides
nevertheless|ˌnev.ə.ðəˈles|adv|tuy nhiên, dù vậy|The task was difficult; nevertheless, they finished on time.|however, nonetheless, even so
whereas|weəˈræz|conj|trong khi (đối lập)|Some people prefer cities, whereas others prefer the countryside.|while, but, in contrast
thereby|ˌðeəˈbaɪ|adv|nhờ đó, bằng cách đó|Factories cut emissions, thereby improving air quality.|thus, as a result, in this way
hence|hens|adv|vì thế, do đó|The material is light and strong, hence its popularity.|therefore, thus, for this reason
albeit|ɔːlˈbiː.ɪt|conj|mặc dù|The economy is growing, albeit slowly.|although, though, even if
notably|ˈnəʊ.tə.bli|adv|đáng chú ý là, đặc biệt|Several countries, notably Japan, have ageing populations.|particularly, especially, in particular
predominantly|prɪˈdɒm.ɪ.nənt.li|adv|chủ yếu|The workforce is predominantly female.|mainly, mostly, largely
approximately|əˈprɒk.sɪ.mət.li|adv|xấp xỉ, khoảng|Approximately 40% of students live on campus.|about, around, roughly
considerably|kənˈsɪd.ər.ə.bli|adv|đáng kể|House prices have risen considerably.|significantly, substantially, greatly
gradually|ˈɡrædʒ.u.ə.li|adv|dần dần|The situation gradually improved.|slowly, steadily, little by little
merely|ˈmɪə.li|adv|chỉ, đơn thuần|This is merely a suggestion, not a rule.|only, just, simply
virtually|ˈvɜː.tʃu.ə.li|adv|hầu như, gần như|Virtually every home has a mobile phone.|almost, nearly, practically
ultimately|ˈʌl.tɪ.mət.li|adv|cuối cùng, rốt cuộc|Ultimately, the decision is yours.|finally, eventually, in the end
conversely|ˈkɒn.vɜːs.li|adv|ngược lại|Some foods raise blood pressure; conversely, others lower it.|on the other hand, in contrast, inversely
likewise|ˈlaɪk.waɪz|adv|tương tự, cũng vậy|Children need routine. Likewise, adults benefit from structure.|similarly, in the same way, equally
despite|dɪˈspaɪt|prep|mặc dù, bất chấp|Despite the rain, the event was a success.|in spite of, regardless of, notwithstanding
in terms of|ɪn ˈtɜːmz əv|phr|về mặt, xét về|In terms of cost, the second option is better.|regarding, with regard to, concerning
due to|ˈdʒuː tuː|phr|do, bởi vì|The flight was cancelled due to bad weather.|because of, owing to, as a result of
`,
  ),
  makeDeck(
    'ielts',
    { id: 'ielts-environment', title: 'Môi trường', description: 'Chủ đề xuất hiện rất thường xuyên ở cả 4 kỹ năng', icon: 'globe', level: 'B2' },
    `
emission|iˈmɪʃ.ən|n|khí thải, sự phát thải|Cars are a major source of carbon emissions.|discharge, release, output
deforestation|diːˌfɒr.ɪˈsteɪ.ʃən|n|nạn phá rừng|Deforestation threatens many animal species.|logging, forest clearance, tree felling
biodiversity|ˌbaɪ.əʊ.daɪˈvɜː.sə.ti|n|đa dạng sinh học|Coral reefs have extremely high biodiversity.|variety of life, species diversity, biological diversity
renewable|rɪˈnjuː.ə.bəl|adj|có thể tái tạo|Solar and wind are renewable sources of energy.|sustainable, clean, green
sustainable|səˈsteɪ.nə.bəl|adj|bền vững|We need more sustainable ways of producing food.|eco-friendly, viable, long-lasting
contaminate|kənˈtæm.ɪ.neɪt|v|làm ô nhiễm|Chemicals from factories contaminated the river.|pollute, poison, taint
deplete|dɪˈpliːt|v|làm cạn kiệt|Overfishing has depleted fish stocks.|use up, exhaust, drain
habitat|ˈhæb.ɪ.tæt|n|môi trường sống|Pandas are losing their natural habitat.|environment, home, territory
extinction|ɪkˈstɪŋk.ʃən|n|sự tuyệt chủng|Tigers are in danger of extinction.|dying out, disappearance, annihilation
conservation|ˌkɒn.səˈveɪ.ʃən|n|sự bảo tồn|Wildlife conservation is a global priority.|protection, preservation, safeguarding
ecosystem|ˈiː.kəʊˌsɪs.təm|n|hệ sinh thái|Plastic waste damages marine ecosystems.|environment, habitat, ecology
drought|draʊt|n|hạn hán|The drought destroyed most of the crops.|dry spell, water shortage, aridity
landfill|ˈlænd.fɪl|n|bãi chôn lấp rác|Most household waste ends up in landfill.|rubbish dump, waste site, tip
fossil fuel|ˈfɒs.əl ˌfjuː.əl|n|nhiên liệu hoá thạch|Burning fossil fuels releases greenhouse gases.|coal, oil, natural gas
mitigate|ˈmɪt.ɪ.ɡeɪt|v|giảm nhẹ|Planting trees can help mitigate climate change.|reduce, alleviate, lessen
degradation|ˌdeɡ.rəˈdeɪ.ʃən|n|sự suy thoái|Soil degradation reduces farm productivity.|deterioration, decline, damage
endangered|ɪnˈdeɪn.dʒəd|adj|có nguy cơ tuyệt chủng|The snow leopard is an endangered species.|threatened, at risk, vulnerable
toxic|ˈtɒk.sɪk|adj|độc hại|Toxic waste must be disposed of safely.|poisonous, harmful, hazardous
preserve|prɪˈzɜːv|v|bảo tồn, giữ gìn|We must preserve forests for future generations.|protect, conserve, maintain
pollutant|pəˈluː.tənt|n|chất gây ô nhiễm|Air pollutants can cause breathing problems.|contaminant, toxin, impurity
`,
  ),
  makeDeck(
    'ielts',
    { id: 'ielts-education', title: 'Giáo dục', description: 'Trường học, đại học, phương pháp học', icon: 'graduation-cap', level: 'B2' },
    `
curriculum|kəˈrɪk.jə.ləm|n|chương trình giảng dạy|Coding is now part of the national curriculum.|syllabus, course of study, programme
tuition|tʃuˈɪʃ.ən|n|học phí; sự giảng dạy|University tuition fees have risen sharply.|fees, teaching, instruction
literacy|ˈlɪt.ər.ə.si|n|khả năng đọc viết|Adult literacy rates have improved in rural areas.|reading ability, education, learning
compulsory|kəmˈpʌl.sər.i|adj|bắt buộc|Education is compulsory until the age of 16.|mandatory, obligatory, required
vocational|vəʊˈkeɪ.ʃən.əl|adj|thuộc dạy nghề|Vocational courses prepare students for specific jobs.|practical, job-related, technical
discipline|ˈdɪs.ə.plɪn|n|kỷ luật; ngành học|Strict discipline is common in traditional schools.|control, order, self-control
enrol|ɪnˈrəʊl|v|đăng ký, ghi danh|She enrolled in an evening course in marketing.|register, sign up, join
scholarship|ˈskɒl.ə.ʃɪp|n|học bổng|He won a full scholarship to study abroad.|grant, bursary, award
tertiary|ˈtɜː.ʃər.i|adj|thuộc bậc đại học, cao đẳng|More young people are entering tertiary education.|higher, university-level, post-secondary
plagiarism|ˈpleɪ.dʒər.ɪ.zəm|n|đạo văn|Plagiarism is treated as a serious offence.|copying, cheating, theft of ideas
mentor|ˈmen.tɔː|n|người hướng dẫn, cố vấn|Every new employee is assigned a mentor.|adviser, guide, coach
aptitude|ˈæp.tɪ.tʃuːd|n|năng khiếu|She showed an early aptitude for mathematics.|talent, ability, gift
rote learning|ˌrəʊt ˈlɜː.nɪŋ|n|học vẹt|Rote learning does not encourage critical thinking.|memorisation, repetition, learning by heart
extracurricular|ˌek.strə.kəˈrɪk.jə.lə|adj|ngoại khoá|Extracurricular activities help students build confidence.|after-school, outside class, non-academic
attain|əˈteɪn|v|đạt được|Only 10% of students attained the highest grade.|achieve, reach, accomplish
academic performance|ˌæk.əˈdem.ɪk pəˈfɔː.məns|n|kết quả học tập|Lack of sleep can affect academic performance.|grades, results, achievement
critical thinking|ˌkrɪt.ɪ.kəl ˈθɪŋ.kɪŋ|n|tư duy phản biện|Universities should teach critical thinking.|analytical skills, reasoning, judgement
distance learning|ˌdɪs.təns ˈlɜː.nɪŋ|n|học từ xa|Distance learning became popular during the pandemic.|online learning, e-learning, remote study
graduate|ˈɡrædʒ.u.eɪt|v|tốt nghiệp|She graduated from Oxford with a degree in law.|complete a degree, finish studies, qualify
assessment|əˈses.mənt|n|sự đánh giá, bài kiểm tra|Continuous assessment is fairer than final exams.|evaluation, test, appraisal
`,
  ),
  makeDeck(
    'ielts',
    { id: 'ielts-tech', title: 'Công nghệ & truyền thông', description: 'Công nghệ, mạng xã hội, báo chí', icon: 'cpu', level: 'B2' },
    `
innovation|ˌɪn.əˈveɪ.ʃən|n|sự đổi mới, cải tiến|Technological innovation drives economic growth.|invention, advance, breakthrough
breakthrough|ˈbreɪk.θruː|n|bước đột phá|Scientists have made a breakthrough in cancer research.|discovery, advance, development
automation|ˌɔː.təˈmeɪ.ʃən|n|sự tự động hoá|Automation could replace millions of factory jobs.|mechanisation, computerisation, robotics
obsolete|ˈɒb.səl.iːt|adj|lỗi thời|Smartphones have made many devices obsolete.|outdated, out of date, old-fashioned
cutting-edge|ˌkʌt.ɪŋ ˈedʒ|adj|tiên tiến nhất|The lab uses cutting-edge equipment.|advanced, state-of-the-art, latest
surveillance|səˈveɪ.ləns|n|sự giám sát|CCTV surveillance has increased in city centres.|monitoring, observation, watch
privacy|ˈprɪv.ə.si|n|quyền riêng tư|Social media raises serious concerns about privacy.|confidentiality, secrecy, personal space
addictive|əˈdɪk.tɪv|adj|gây nghiện|Many video games are designed to be addictive.|habit-forming, compulsive, compelling
broadcast|ˈbrɔːd.kɑːst|v|phát sóng|The match was broadcast live on television.|air, transmit, show
censorship|ˈsen.sə.ʃɪp|n|sự kiểm duyệt|Internet censorship limits freedom of expression.|restriction, suppression, control
misinformation|ˌmɪs.ɪn.fəˈmeɪ.ʃən|n|thông tin sai lệch|Misinformation spreads quickly online.|false information, fake news, disinformation
algorithm|ˈæl.ɡə.rɪ.ðəm|n|thuật toán|Social media algorithms decide what we see.|formula, procedure, set of rules
virtual|ˈvɜː.tʃu.əl|adj|ảo|Students can take a virtual tour of the museum.|online, digital, simulated
compatible|kəmˈpæt.ə.bəl|adj|tương thích|This software is not compatible with older computers.|suitable, consistent, well-matched
transmit|trænzˈmɪt|v|truyền, phát|Data is transmitted via satellite.|send, transfer, broadcast
interactive|ˌɪn.təˈræk.tɪv|adj|tương tác|Interactive lessons keep students engaged.|participatory, hands-on, two-way
device|dɪˈvaɪs|n|thiết bị|Children spend hours on electronic devices.|gadget, machine, appliance
user-friendly|ˌjuː.zəˈfrend.li|adj|dễ sử dụng|The app has a simple, user-friendly design.|easy to use, accessible, intuitive
sophisticated|səˈfɪs.tɪ.keɪ.tɪd|adj|tinh vi, phức tạp|Modern cars contain sophisticated computer systems.|advanced, complex, refined
artificial intelligence|ˌɑː.tɪ.fɪʃ.əl ɪnˈtel.ɪ.dʒəns|n|trí tuệ nhân tạo|Artificial intelligence is changing the way we work.|AI, machine intelligence, smart technology
`,
  ),
  makeDeck(
    'ielts',
    { id: 'ielts-health', title: 'Sức khoẻ', description: 'Bệnh tật, lối sống, y tế', icon: 'heart-pulse', level: 'B2' },
    `
obesity|əʊˈbiː.sə.ti|n|béo phì|Childhood obesity is a growing problem.|being overweight, excess weight, corpulence
sedentary|ˈsed.ən.tər.i|adj|ít vận động|A sedentary lifestyle increases the risk of disease.|inactive, desk-bound, physically inactive
nutrition|njuːˈtrɪʃ.ən|n|dinh dưỡng|Good nutrition is essential for growing children.|nourishment, diet, food
chronic|ˈkrɒn.ɪk|adj|mãn tính, kinh niên|Diabetes is a chronic disease.|long-term, persistent, ongoing
epidemic|ˌep.ɪˈdem.ɪk|n|dịch bệnh|The country is facing a flu epidemic.|outbreak, plague, pandemic
immune system|ɪˈmjuːn ˌsɪs.təm|n|hệ miễn dịch|Vitamin C helps support the immune system.|body's defences, immunity, resistance
diagnosis|ˌdaɪ.əɡˈnəʊ.sɪs|n|sự chẩn đoán|Early diagnosis saves lives.|identification, detection, assessment
symptom|ˈsɪmp.təm|n|triệu chứng|Common symptoms include fever and a dry cough.|sign, indication, manifestation
therapy|ˈθer.ə.pi|n|liệu pháp, trị liệu|Music therapy can reduce anxiety.|treatment, remedy, cure
prevention|prɪˈven.ʃən|n|sự phòng ngừa|Prevention is better than cure.|avoidance, protection, deterrence
well-being|ˌwelˈbiː.ɪŋ|n|sức khoẻ, sự hạnh phúc|Exercise improves both physical and mental well-being.|health, happiness, welfare
life expectancy|ˈlaɪf ɪkˌspek.tən.si|n|tuổi thọ trung bình|Life expectancy in Japan is among the highest in the world.|lifespan, longevity, average lifespan
vaccinate|ˈvæk.sɪ.neɪt|v|tiêm phòng|All children should be vaccinated against measles.|immunise, inoculate, protect
hygiene|ˈhaɪ.dʒiːn|n|vệ sinh|Poor hygiene can spread disease.|cleanliness, sanitation, sterility
malnutrition|ˌmæl.njuːˈtrɪʃ.ən|n|suy dinh dưỡng|Malnutrition affects millions of children worldwide.|undernourishment, hunger, poor diet
deteriorate|dɪˈtɪə.ri.ə.reɪt|v|xấu đi, suy giảm|His health deteriorated rapidly.|worsen, decline, degenerate
contagious|kənˈteɪ.dʒəs|adj|dễ lây lan|Measles is highly contagious.|infectious, catching, transmissible
prescription|prɪˈskrɪp.ʃən|n|đơn thuốc|This medicine is only available on prescription.|medication order, doctor's order, script
mental health|ˌmen.təl ˈhelθ|n|sức khoẻ tinh thần|Social media can harm teenagers' mental health.|psychological health, emotional well-being, state of mind
balanced diet|ˌbæl.ənst ˈdaɪ.ət|n|chế độ ăn cân bằng|A balanced diet includes plenty of fruit and vegetables.|healthy diet, nutritious food, proper nutrition
`,
  ),
  makeDeck(
    'ielts',
    { id: 'ielts-work', title: 'Công việc & kinh tế', description: 'Việc làm, doanh nghiệp, tiền tệ', icon: 'briefcase', level: 'B2' },
    `
recruit|rɪˈkruːt|v|tuyển dụng|The company plans to recruit 50 new staff.|hire, employ, take on
redundancy|rɪˈdʌn.dən.si|n|sự cắt giảm nhân sự|Hundreds of workers face redundancy.|dismissal, job loss, lay-off
unemployment|ˌʌn.ɪmˈplɔɪ.mənt|n|nạn thất nghiệp|Youth unemployment remains high.|joblessness, being out of work, lack of jobs
productivity|ˌprɒd.ʌkˈtɪv.ə.ti|n|năng suất|Flexible hours can increase productivity.|efficiency, output, performance
incentive|ɪnˈsen.tɪv|n|sự khuyến khích, động lực|Bonuses are an incentive for staff to work harder.|motivation, reward, encouragement
revenue|ˈrev.ən.juː|n|doanh thu|Tourism generates huge revenue for the country.|income, earnings, takings
inflation|ɪnˈfleɪ.ʃən|n|lạm phát|Inflation has reduced people's spending power.|rising prices, price increases, cost of living
recession|rɪˈseʃ.ən|n|suy thoái kinh tế|Many businesses closed during the recession.|economic decline, downturn, slump
invest|ɪnˈvest|v|đầu tư|The government should invest more in public transport.|put money into, fund, finance
commute|kəˈmjuːt|v|đi lại (giữa nhà và nơi làm)|Many people commute over an hour to work.|travel to work, journey, shuttle
workforce|ˈwɜːk.fɔːs|n|lực lượng lao động|The workforce is getting older.|employees, staff, labour force
entrepreneur|ˌɒn.trə.prəˈnɜː|n|doanh nhân khởi nghiệp|Young entrepreneurs are starting tech companies.|business owner, founder, businessperson
profitable|ˈprɒf.ɪ.tə.bəl|adj|có lãi|Online shopping has become very profitable.|lucrative, money-making, commercially successful
competitive|kəmˈpet.ɪ.tɪv|adj|cạnh tranh|The job market is extremely competitive.|cut-throat, aggressive, challenging
wage|weɪdʒ|n|tiền lương (theo giờ, tuần)|Many workers earn less than the minimum wage.|salary, pay, earnings
retire|rɪˈtaɪə|v|nghỉ hưu|Most people retire at 65.|stop working, leave work, give up work
promotion|prəˈməʊ.ʃən|n|sự thăng chức; sự quảng bá|She got a promotion after two years.|advancement, upgrade, elevation
outsource|ˈaʊt.sɔːs|v|thuê ngoài|Many firms outsource customer service overseas.|subcontract, contract out, farm out
consumer|kənˈsjuː.mə|n|người tiêu dùng|Consumers are demanding greener products.|customer, buyer, shopper
job satisfaction|ˈdʒɒb ˌsæt.ɪsˈfæk.ʃən|n|sự hài lòng trong công việc|Job satisfaction matters more than salary for many people.|contentment at work, fulfilment, happiness at work
`,
  ),
  makeDeck(
    'ielts',
    { id: 'ielts-society', title: 'Xã hội & chính phủ', description: 'Đô thị, luật pháp, tội phạm, dân số', icon: 'landmark', level: 'C1' },
    `
urbanisation|ˌɜː.bən.aɪˈzeɪ.ʃən|n|đô thị hoá|Rapid urbanisation has put pressure on housing.|urban growth, city expansion, urban development
infrastructure|ˈɪn.frəˌstrʌk.tʃə|n|cơ sở hạ tầng|The country needs to improve its road infrastructure.|facilities, public works, foundation
poverty|ˈpɒv.ə.ti|n|sự nghèo đói|Millions of people still live in poverty.|hardship, deprivation, need
inequality|ˌɪn.ɪˈkwɒl.ə.ti|n|sự bất bình đẳng|Income inequality has widened in recent decades.|disparity, imbalance, unfairness
welfare|ˈwel.feə|n|phúc lợi|The government spends billions on social welfare.|benefits, social security, assistance
legislation|ˌledʒ.ɪˈsleɪ.ʃən|n|pháp luật, luật lệ|New legislation bans smoking in public places.|law, regulations, rules
regulate|ˈreɡ.jə.leɪt|v|điều chỉnh, quản lý|The government should regulate the use of AI.|control, manage, monitor
funding|ˈfʌn.dɪŋ|n|nguồn vốn, tài trợ|Schools need more government funding.|financing, investment, financial support
authority|ɔːˈθɒr.ə.ti|n|chính quyền; quyền lực|Local authorities are responsible for waste collection.|government, administration, power
migrate|maɪˈɡreɪt|v|di cư|Many young people migrate to cities to find work.|move, relocate, emigrate
overpopulation|ˌəʊ.vəˌpɒp.jəˈleɪ.ʃən|n|sự quá tải dân số|Overpopulation puts pressure on natural resources.|overcrowding, population explosion, congestion
prosperity|prɒsˈper.ə.ti|n|sự thịnh vượng|Trade has brought prosperity to the region.|wealth, affluence, success
discrimination|dɪˌskrɪm.ɪˈneɪ.ʃən|n|sự phân biệt đối xử|Discrimination at work is illegal.|prejudice, bias, unfair treatment
integrate|ˈɪn.tɪ.ɡreɪt|v|hoà nhập, tích hợp|Immigrants need support to integrate into society.|incorporate, include, assimilate
deter|dɪˈtɜː|v|ngăn chặn, răn đe|Heavy fines may deter people from speeding.|discourage, prevent, put off
offender|əˈfen.də|n|người phạm tội|Young offenders should be educated, not just punished.|criminal, lawbreaker, wrongdoer
rehabilitation|ˌriː.həˌbɪl.ɪˈteɪ.ʃən|n|sự cải tạo, phục hồi|Prisons should focus on rehabilitation.|reform, recovery, reintegration
traffic congestion|ˈtræf.ɪk kənˌdʒes.tʃən|n|ùn tắc giao thông|Traffic congestion costs cities billions each year.|traffic jams, gridlock, heavy traffic
public transport|ˌpʌb.lɪk ˈtræn.spɔːt|n|giao thông công cộng|Investing in public transport reduces pollution.|mass transit, buses and trains, public transit
ageing population|ˌeɪ.dʒɪŋ ˌpɒp.jəˈleɪ.ʃən|n|dân số già hoá|An ageing population puts pressure on healthcare.|older population, elderly population, demographic ageing
`,
  ),
  makeDeck(
    'ielts',
    { id: 'ielts-science', title: 'Khoa học & nghiên cứu', description: 'Ngôn ngữ của các bài Reading học thuật', icon: 'microscope', level: 'C1' },
    `
conduct|kənˈdʌkt|v|tiến hành|Scientists conducted a survey of 1,000 adults.|carry out, perform, do
findings|ˈfaɪn.dɪŋz|n|kết quả nghiên cứu|The findings were published in a medical journal.|results, conclusions, discoveries
correlation|ˌkɒr.əˈleɪ.ʃən|n|sự tương quan|There is a strong correlation between smoking and cancer.|link, connection, relationship
variable|ˈveə.ri.ə.bəl|n|biến số|Age and income were the main variables in the study.|factor, element, parameter
evidence|ˈev.ɪ.dəns|n|bằng chứng|There is little evidence to support this claim.|proof, data, confirmation
observe|əbˈzɜːv|v|quan sát|Researchers observed the animals for six months.|watch, monitor, examine
verify|ˈver.ɪ.faɪ|v|xác minh, kiểm chứng|The results have not yet been verified.|confirm, check, prove
replicate|ˈrep.lɪ.keɪt|v|lặp lại (thí nghiệm)|Other scientists failed to replicate the experiment.|repeat, reproduce, duplicate
prototype|ˈprəʊ.tə.taɪp|n|nguyên mẫu|Engineers have built a prototype of the new engine.|model, sample, first version
specimen|ˈspes.ə.mɪn|n|mẫu vật|The museum has over 10,000 insect specimens.|sample, example, instance
sample|ˈsɑːm.pəl|n|mẫu (khảo sát)|The study used a sample of 500 students.|selection, cross section, group
investigate|ɪnˈves.tɪ.ɡeɪt|v|điều tra, nghiên cứu|Police are investigating the cause of the fire.|examine, explore, look into
theory|ˈθɪə.ri|n|lý thuyết, học thuyết|Darwin's theory of evolution changed biology.|hypothesis, idea, explanation
accurate|ˈæk.jə.rət|adj|chính xác|Accurate measurements are essential in science.|precise, exact, correct
controversial|ˌkɒn.trəˈvɜː.ʃəl|adj|gây tranh cãi|Animal testing remains a controversial issue.|debatable, disputed, contentious
underlying|ˌʌn.dəˈlaɪ.ɪŋ|adj|cơ bản, tiềm ẩn|We need to understand the underlying causes of the problem.|fundamental, basic, root
exceed|ɪkˈsiːd|v|vượt quá|Demand for water now exceeds supply.|surpass, go beyond, outnumber
reveal|rɪˈviːl|v|tiết lộ, cho thấy|The survey revealed that most people sleep too little.|show, disclose, uncover
complex|ˈkɒm.pleks|adj|phức tạp|The brain is an extremely complex organ.|complicated, intricate, sophisticated
methodology|ˌmeθ.əˈdɒl.ə.dʒi|n|phương pháp luận|The researchers explained their methodology in detail.|method, approach, procedure
`,
  ),
  makeDeck(
    'ielts',
    { id: 'ielts-spelling', title: 'Listening: từ hay sai chính tả', description: 'Luyện bằng "Nghe & viết", sai chính tả là mất điểm', icon: 'headphones', level: 'B2' },
    `
accommodation|əˌkɒm.əˈdeɪ.ʃən|n|chỗ ở|The price includes flights and accommodation.|housing, lodging, place to stay
environment|ɪnˈvaɪ.rən.mənt|n|môi trường|We should do more to protect the environment.|surroundings, nature, ecosystem
government|ˈɡʌv.ən.mənt|n|chính phủ|The government announced new tax rules.|administration, authorities, state
necessary|ˈnes.ə.sər.i|adj|cần thiết|Is it necessary to book in advance?|essential, required, needed
February|ˈfeb.ru.ər.i|n|tháng Hai|The course starts on the 3rd of February.|
Wednesday|ˈwenz.deɪ|n|thứ Tư|The library is closed on Wednesday afternoons.|
library|ˈlaɪ.brər.i|n|thư viện|You can borrow up to six books from the library.|
questionnaire|ˌkwes.tʃəˈneə|n|bảng câu hỏi|Please complete the questionnaire before you leave.|survey, form, poll
receipt|rɪˈsiːt|n|biên lai, hoá đơn|Keep your receipt in case you need a refund.|proof of purchase, bill, sales slip
schedule|ˈʃedʒ.uːl|n|lịch trình|The bus schedule changes in winter.|timetable, plan, programme
colleague|ˈkɒl.iːɡ|n|đồng nghiệp|She discussed the idea with her colleagues.|co-worker, associate, workmate
committee|kəˈmɪt.i|n|uỷ ban|The committee meets once a month.|board, council, panel
guarantee|ˌɡær.ənˈtiː|n|sự bảo hành, sự bảo đảm|The camera comes with a two-year guarantee.|warranty, promise, assurance
maintenance|ˈmeɪn.tən.əns|n|sự bảo trì|The pool is closed for maintenance.|upkeep, repair, servicing
recommend|ˌrek.əˈmend|v|giới thiệu, khuyên|I recommend booking a table early.|suggest, advise, propose
separate|ˈsep.ər.ət|adj|riêng biệt|Each room has a separate bathroom.|individual, distinct, independent
opportunity|ˌɒp.əˈtʃuː.nə.ti|n|cơ hội|The job is a great opportunity to travel.|chance, opening, possibility
convenient|kənˈviː.ni.ənt|adj|thuận tiện|Is Monday morning convenient for you?|suitable, handy, accessible
equipment|ɪˈkwɪp.mənt|n|thiết bị|All equipment is provided by the gym.|gear, apparatus, tools
definitely|ˈdef.ɪ.nət.li|adv|chắc chắn|I will definitely come to the meeting.|certainly, surely, without doubt
temperature|ˈtem.prə.tʃə|n|nhiệt độ|The temperature dropped to minus five.|
restaurant|ˈres.tər.ɒnt|n|nhà hàng|The hotel has a restaurant on the top floor.|eatery, diner, café
occasionally|əˈkeɪ.ʒən.əl.i|adv|thỉnh thoảng|I occasionally work from home.|sometimes, now and then, from time to time
neighbourhood|ˈneɪ.bə.hʊd|n|khu phố|It's a quiet neighbourhood with good schools.|area, district, community
`,
  ),
  makeDeck(
    'ielts',
    { id: 'ielts-trends', title: 'Mô tả xu hướng & số liệu', description: 'Writing Task 1, cũng hay gặp ở Listening', icon: 'trending-up', level: 'B2' },
    `
fluctuate|ˈflʌk.tʃu.eɪt|v|dao động|Oil prices fluctuated throughout the year.|vary, rise and fall, go up and down
plummet|ˈplʌm.ɪt|v|giảm mạnh, lao dốc|Sales plummeted by 40% in 2020.|plunge, drop sharply, collapse
soar|sɔː|v|tăng vọt|House prices soared in the 2000s.|rocket, surge, rise rapidly
surge|sɜːdʒ|n|sự tăng đột biến|There was a surge in demand for online shopping.|rise, increase, upsurge
decline|dɪˈklaɪn|v|giảm, suy giảm|The number of smokers has declined steadily.|decrease, fall, drop
peak|piːk|v|đạt đỉnh|Visitor numbers peaked in August.|reach a high, top out, hit a maximum
plateau|ˈplæt.əʊ|v|chững lại, đi ngang|After rising quickly, sales plateaued.|level off, stabilise, flatten out
steady|ˈsted.i|adj|đều đặn, ổn định|There has been a steady rise in population.|gradual, consistent, constant
sharp|ʃɑːp|adj|đột ngột, mạnh|The graph shows a sharp fall in exports.|sudden, dramatic, steep
slight|slaɪt|adj|nhẹ, không đáng kể|There was a slight increase in March.|small, minor, marginal
dramatic|drəˈmæt.ɪk|adj|đột ngột, mạnh mẽ|The 1990s saw a dramatic growth in internet use.|significant, sharp, striking
proportion|prəˈpɔː.ʃən|n|tỷ lệ|A large proportion of students work part-time.|percentage, share, ratio
majority|məˈdʒɒr.ə.ti|n|phần lớn, đa số|The majority of people prefer to shop online.|most, bulk, greater part
minority|maɪˈnɒr.ə.ti|n|thiểu số|Only a minority of workers cycle to work.|small number, few, smaller part
respectively|rɪˈspek.tɪv.li|adv|lần lượt, tương ứng|Men and women spent $50 and $70 respectively.|in that order, correspondingly, separately
account for|əˈkaʊnt fɔː|phr|chiếm (tỷ lệ)|Coal accounts for 30% of energy production.|make up, constitute, represent
remain stable|rɪˌmeɪn ˈsteɪ.bəl|phr|giữ ổn định|The unemployment rate remained stable at 5%.|stay constant, level off, stay the same
double|ˈdʌb.əl|v|tăng gấp đôi|The number of cars doubled between 1990 and 2010.|increase twofold, multiply by two, grow by 100%
a quarter|ə ˈkwɔː.tə|phr|một phần tư (25%)|Around a quarter of the budget was spent on education.|25%, one in four, one-fourth
overall|ˌəʊ.vəˈrɔːl|adv|nhìn chung|Overall, energy consumption increased over the period.|in general, on the whole, generally
`,
  ),
]
