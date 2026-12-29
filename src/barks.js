// What people say in passing. Each group has lines for particular voices, and whoever's speaking gets one of theirs.
import { read, voiceOf, WHO } from './who.js';
const B = {
  // ── People walking by ──
  mutter: `
    babushka: Two hundred for bread! | Двести рублей за хлеб!
    babushka: You could leave your door open once. | Раньше двери не запирали.
    babushka: We won’t see that money again. | Не видать нам этих денег.
    babushka: Mind the ice. | Осторожно, скользко.
    babushka: Is that queue for anything? | А это за чем очередь?
    woman: Sugar’s run out again. | Опять сахара нет.
    woman: They’ve cut the hot water off. | Горячую воду отключили.
    woman: My Sasha’s in computers now. | Мой Саша теперь по компьютерам.
    woman: At least there’s sausage now. | Зато колбаса появилась.
    man: Not been paid since autumn. | С осени не платят.
    man: It’ll sort itself out by spring. | К весне наладится.
    man: Seen the dollar this morning? | Доллар сегодня видел?
    man: Everything’s for sale. | Всё продаётся.
    worker: And who can afford sausage? | А колбаса эта кому по карману?
    worker: They’ve paid us in saucepans again. | Опять кастрюлями выдали.
    clerk: A doctor of sciences, and I’m selling socks. | Доктор наук, а торгую носками.
    clerk: There’s no form for that. | На это нет бланка.
    girl: So I said to him, have you even got a car? | А я ему говорю: а машина у тебя есть?
    girl: I’m going to Moscow. In the summer. | Я в Москву поеду. Летом.
    lad: Got a light? | Огонька не будет?
    lad: What are you looking at? | Чего смотришь?
    drunk: Do you respect me? No? Well then. | Ты меня уважаешь? Нет? Ну вот.
    drunk: Which way’s the river? I live by the river. | Где река? Я у реки живу.`,
  panic: `
    babushka: Oh God, oh God. | Ой, господи, господи!
    babushka: Not again. | Опять!
    woman: Militsiya! | Милиция!
    woman: Help! | Помогите!
    man: I saw nothing! | Я ничего не видел!
    man: Run! | Бежим!
    lad: Leg it! | Валим!
    girl: Mum! | Мама!
    worker: Get down! | Ложись!
    clerk: I’ve got a family! | У меня семья!`,
  mycar: `
    man: My car! That’s my car! | Моя машина! Это моя машина!
    man: I waited nine years for that! | Я за ней девять лет в очереди стоял!
    worker: I’ve got the children’s skis in there! | Там детские лыжи!
    clerk: Take it. Take it! Don’t hit me. | Берите. Берите! Только не бейте.
    woman: Where am I going to put the potatoes? | А картошку я куда дену?`,
  halt: `
    militsiya: Stand still! Hands! | Стоять! Руки!
    militsiya: Stop! Militsiya! | Стой! Милиция!
    militsiya: You! Papers! | Эй, ты! Документы!`,
  notme: `
    man: Me? No. You’ve got the wrong man. | Я? Нет. Обознался.
    worker: Do I look like it? | Я что, похож?
    clerk: I’ve no idea what you’re talking about. | Понятия не имею, о чём вы.
    drunk: I’m not me either. | Я и сам не я.`,
  whosthere: `
    rival: Who’s there? | Кто там?
    lad: Did you hear something? | Слышал?
    worker: Is that you, Petya? | Петь, ты, что ли?
    militsiya: Anybody there? | Есть кто?`,
  cheer: `
    man: Get him! | Мочи его!
    lad: Come on! | Давай!
    worker: Go for the liver! | По печени!
    clerk: Gentlemen, please! No, go on! | Господа! А впрочем, продолжайте!`,
  // ── Your lads, and you ──
  herethey: `
    sanya: Here they are. Don’t stop for anybody. | Вот и они. Ни для кого не тормози.
    tolik: There’s a car. It doesn’t like us. | Там машина. Мы ей не нравимся.`,
  oneless: `
    sanya: One less. | Минус один.
    sanya: That one’s finished. | Этот готов.`,
  waithere: `
    lyokha: We’ll wait here. | Мы тут подождём.
    tolik: I’ll stand here. | Я тут постою.
    sanya: Holding. | Держу.
    shurup: I’ll mind the car. | Я машину постерегу.`,
  coming: `
    lyokha: Coming! | Идём!
    tolik: Walking. | Иду.
    sanya: Moving. | Выдвигаюсь.
    shurup: Wait for me! | Меня подождите!`,
  notthatone: 'me: Not that one. | Только не эту.', notpaid: 'me: I’d better pay for it first. | Сначала заплатить надо.', enough: 'me: I think that’s enough. | По-моему, хватит.',
  // ── Asking somebody who their roof is ──
  taken: `
    gia: I’ve already got a roof, my friend. The Centre. | У меня уже есть крыша, дорогой. Центр.
    changer: I pay the Centre. Take it up with them. | Я Центру плачу. С ними и решайте.
    clerk: You’re late. The Centre’s been. | Опоздали. Центр уже был.
    man: You know whose place this is? | Ты знаешь, чьё это?
    woman: I pay the lads from the Centre. Talk to them. | Я ребятам из Центра плачу. С ними говорите.
    rimma: I’ve got one, love. They sit at table six. | Есть уже, милый. За шестым столиком сидит.
    raisa: The Centre comes on Sundays. You’re not the Centre. | По воскресеньям Центр приходит. Ты не Центр.
    edik: This is Viktor Palych’s casino. I only wear the bow tie. | Это казино Виктора Палыча. Я только бабочку ношу.`,
  funeral: `
    gia: It’s your funeral. I’ll ring them. | Твои похороны, дорогой. Позвоню.
    changer: As you like. I’ll make a call. | Как хотите. Позвоню.
    clerk: All right. I’ll ring them. I wasn’t here. | Хорошо. Позвоню. Меня тут не было.
    man: You’re brave. Or stupid. | Ты смелый. Или глупый.
    woman: Oh, what are you doing? All right. I’ll ring. | Ой, что ты делаешь? Ладно. Позвоню.
    rimma: Oh, dear. All right. I’ll ring them. Have you eaten? | Ой, горе. Ладно. Позвоню. Ты поел хоть?
    raisa: I’ll pass it on. Do up your coat. | Передам. Пальто застегни.
    edik: I’ll make the call. Would you like to place a bet on it? | Я позвоню. Ставку сделать не хотите?`,
  cooloff: `
    lyuda: I said no. Give it a rest. | Я же сказала, нет. Отстань.
    woman: I said no. | Я сказала, нет.
    sveta: Still no. | Всё ещё нет.
    clerk: I said no. Please stop asking. | Я же сказал, нет. Не просите.
    genka: No! Didn’t I say no? | Нет! Я же сказал нет?
    slava: Give it a rest, son. | Отдохни, сынок.
    worker: I said no. | Сказал же, нет.
    man: No. | Нет.
    zina: Not now, Kostya. | Не сейчас, Костя.
    gia: Later, my friend. | Потом, дорогой.
    nina: You’ve asked me that. The answer’s on the same page. | Вы уже спрашивали. Ответ на той же странице.
    semyonych: Go and cool off. | Иди остынь.`,
  yes: `
    lyuda: Yes? Buying something? | Да? Брать будете?
    woman: What do you want? | Что вы хотели?
    sveta: Roses or carnations? | Розы, гвоздики?
    clerk: We’re busy. What is it? | Мы заняты. Что у вас?
    genka: The next show’s at nine. | Следующий сеанс в девять.
    slava: What’s broken? | Чего сломал?
    worker: Steam’s not up yet. | Пар ещё не готов.
    man: Well? | Ну?
    changer: Buying or selling? | Покупаем, продаём?
    gia: Come in, sit, eat! | Заходи, садись, кушай!
    zina: What is it, Kostya? | Чего тебе, Костя?
    nina: Good evening. Mind the book. | Добрый вечер. Осторожно, книга.
    rimma: Sit down, love. Soup? | Садись, милый. Супчику?
    raisa: Buying, or just walking about? | Покупаем или гуляем?
    semyonych: The steam’s good today. | Пар сегодня хороший.
    edik: Good evening. Your luck’s in. It’s always in. | Добрый вечер. Вам сегодня везёт. Всем везёт.`,
  whatlook: `
    lyuda: What are you looking at me like that for? | Ты чего на меня так смотришь?
    woman: Why are you standing so close? | Вы чего так близко встали?
    sveta: I’ve got scissors, you know. | У меня, между прочим, ножницы.
    clerk: Is something wrong? | Что-то не так?
    genka: Why have you gone quiet? | А чего ты замолчал?
    slava: I’ve got a spanner. | У меня ключ в руке.
    worker: Don’t you lean on me. | Ты на меня не дави.
    man: You’re making a mistake. | Ошибаешься, парень.
    changer: There’s a camera. It doesn’t work, but there’s a camera. | Тут камера. Не работает, но камера.
    gia: My friend, what’s that look for? | Дорогой, зачем такие глаза?
    nina: You’re standing in my light. | Вы мне свет загораживаете.
    semyonych: I’ve got a poker here. It’s hot. | У меня тут кочерга. Горячая.`,
  whatfor: `
    lyuda: And what do I get for that? | И что мне за это?
    woman: And what’s that supposed to buy me? | А мне с этого что?
    sveta: And what do you actually do? | А что ты делать-то будешь?
    clerk: And is there a receipt? | А квитанция будет?
    genka: Do you get in free? | А ты в кино бесплатно хочешь?
    slava: And who’ll keep them off you? | А тебя кто охранять будет?
    worker: And if somebody comes? | А если придёт кто?
    man: And what are you good for? | А на что ты годишься?
    changer: What’s the rate? | А какой процент?
    gia: And what do I get, apart from the pleasure? | А мне что, кроме удовольствия?
    nina: And what exactly would you be keeping out? The rain? | И от чего вы меня закроете? От дождя?
    semyonych: And who’ll chop the wood? | А дрова кто колоть будет?`,
  nope: `
    lyuda: Is this a joke? Go home to your mum. | Шутишь? Иди к маме.
    woman: Don’t make me laugh. | Не смеши.
    sveta: Does your mum know you’re out? | А мама знает, что ты гуляешь?
    clerk: No. I don’t think so. No. | Нет. Не думаю. Нет.
    genka: I’ve seen this film. He gets hit at the end. | Я это кино видел. Его в конце бьют.
    slava: Come back when you’re shaving. | Приходи, когда бриться начнёшь.
    worker: You and whose army? | Ты один, что ли, пришёл?
    man: My cousin’s bigger than you. | У меня брат больше тебя.
    changer: Next! | Следующий!
    gia: Eat something first. You’ve got no strength in your voice. | Сначала покушай. Голоса нет совсем.
    nina: No. And it’s ‘lay’, not ‘lie’. | Нет. И не «ложить», а «класть».
    semyonych: I’ve steamed bigger ones than you. | Я и не таких парил.`,
  allright: `
    lyuda: All right, all right. How much? | Ладно, ладно. Сколько?
    woman: Every morning, then. But if my windows go, I’m ringing you. | Ладно, каждое утро. Но если окна побьют, я тебе звоню.
    sveta: All right. But you carry the buckets. | Ладно. Но вёдра носишь ты.
    clerk: Everybody pays somebody. Better you than them. | Все кому-то платят. Лучше вам, чем им.
    genka: Deal! Can I say I know you? | Идёт! А можно говорить, что я тебя знаю?
    slava: Fine. Just keep the others off me. | Ладно. Только остальных убери.
    worker: Fine. Every morning. | Ладно. Каждое утро.
    man: You talk well. All right. | Складно говоришь. Ладно.
    changer: It’ll go down as cleaning. | Проведём как уборку.
    gia: All right, my friend. But you eat here. | Хорошо, дорогой. Но кушаешь у меня.
    nina: Very well. But no smoking near the paraffin. | Хорошо. Но у керосина не курить.
    semyonych: All right. Boots off. | Ладно. Сапоги сними.`,
  takeit: `
    lyuda: Here. Take it. Just go. | На. Забирай. Только уйди.
    woman: Please don’t break anything. | Только не ломайте ничего.
    sveta: Take it. Lyokha said you were different. | Бери. А Лёха говорил, ты другой.
    clerk: Take it. My hands are shaking. | Берите. У меня руки трясутся.
    genka: Take it! Take the tapes as well! | Бери! И кассеты бери!
    slava: Take it. I’ve got children. | Забирай. У меня дети.
    worker: Take it and get out. | Бери и вали.
    man: You’ll be sorry. | Ты пожалеешь.
    changer: Count it. No, don’t. Just go. | Пересчитайте. Нет, не надо. Уходите.
    gia: Take it. I had a better opinion of you. | Возьми. Я о тебе лучше думал.
    nina: Take it. I’ve read about people like you. | Берите. Я про таких читала.
    semyonych: Take it. You’ll sweat it out one day. | Бери. Выйдет ещё с потом.`,
  help: `
    lyuda: Militsiya! Somebody! Militsiya! | Милиция! Кто-нибудь! Милиция!
    woman: Help! He’s threatening me! | Помогите! Он мне угрожает!
    sveta: Help! | Помогите!
    clerk: I’ve got nothing! I’ve got nothing! Help! | У меня ничего нет! Ничего нет! Помогите!
    genka: Help! It’s like in the films! | Помогите! Как в кино!
    slava: Lads! Over here! | Мужики! Сюда!
    worker: Militsiya! | Милиция!
    man: Guards! | Охрана!
    changer: The alarm! Where’s the alarm? | Кнопка! Где кнопка?
    gia: People! He’s gone mad! | Люди! Он с ума сошёл!
    nina: Help! There’s a man shouting in the reading room! | Помогите! Тут человек кричит!
    semyonych: Lads! Buckets! | Мужики! Вёдра!`,
  // ── The rounds ──
  paidup: `
    zina: Nothing till the morning. You know that. | До утра ничего. Сам знаешь.
    lyuda: I’ve paid you today. | Я сегодня уже платила.
    woman: I’ve paid. | Я уже платила.
    sveta: You’ve had it. Have a carnation. | Уже отдала. Возьми гвоздику.
    clerk: We’re settled for today. | На сегодня мы в расчёте.
    genka: You’ve had it! I wrote it down! | Уже отдал! Я записал!
    slava: All quiet. Cup of tea? | Всё тихо. Чайку?
    worker: I’ve paid. | Платил уже.
    man: Tomorrow. | Завтра.
    changer: Nothing outstanding. | Задолженности нет.
    gia: I paid, my friend. Now you eat. | Я заплатил, дорогой. Теперь ты кушай.
    nina: You’ve had it. It’s written down. | Уже отдала. У меня записано.
    rimma: I’ve paid, love. Have some soup. | Я платила, милый. Супчику поешь.
    raisa: We’re square till tomorrow. | До завтра в расчёте.
    semyonych: We’re quits. Have a kvass. | В расчёте. Кваску выпей.
    edik: The house has already paid. That’s rare. | Заведение уже заплатило. Редкий случай.`,
  glad: `
    zina: There you are, love. Mind how you go. | Вот, держи, родной. Осторожней там.
    lyuda: All there. Thanks for keeping an eye out. | Всё тут. Спасибо, что приглядываешь.
    woman: Quiet night. Thank God. | Тихая ночь. Слава богу.
    sveta: Here. And say hello to your mum. | Вот. И маме привет.
    clerk: It’s all there. Thank you, really. | Всё на месте. Спасибо, правда.
    genka: Here! Come on Friday, there’s a new one! | Держи! В пятницу приходи, новинка будет!
    slava: Here. Your left tyre’s low. | Держи. Левое колесо подкачай.
    worker: Here you are. Come and have a steam. | На. Заходи попариться.
    man: Here. No complaints. | Держи. Претензий нет.
    changer: As agreed. In dollars, if you like. | Как договаривались. Могу в долларах.
    gia: Take it, dear man. And take a skewer. | Бери, дорогой. И палочку возьми.
    nina: Here you are. And I’ve got a book for you. It’s got a detective in it. | Вот. И книжка вам. Там сыщик.
    rimma: There you are, love. There were people in on Saturday. People! | Держи, милый. В субботу люди были. Люди!
    raisa: From all forty of us. There’s a jar of cucumbers in there as well. | От всех сорока. Там ещё банка огурцов.
    semyonych: Here. And come on Friday, your back’s like a plank. | Держи. И в пятницу приходи, спина как доска.
    edik: With the compliments of the house. | От заведения, с уважением.`,
  grudge: `
    zina: Here. It’s been a thin day. | Вот. Слабый день был.
    lyuda: It’s all there. Count it. | Всё тут. Считай.
    woman: Same again tomorrow, I suppose. | И завтра опять, да?
    sveta: Here. | Вот.
    clerk: Here. | Вот.
    genka: That’s the popcorn money. | Это на попкорн было.
    slava: Here. There goes my new jack. | На. Плакал мой домкрат.
    worker: Here. | На.
    man: Take it. | Бери.
    changer: Sign here. No, don’t. | Распишитесь. Нет, не надо.
    gia: Here. Business is slow. | Вот. Дела так себе.
    nina: Here. I’ve marked the place. | Вот. Я закладку положила.
    rimma: Here. It’s been a week of tea and no cake. | Вот. Неделя: чай есть, пирожных нет.
    raisa: Here. The potatoes froze. | На. Картошка помёрзла.
    semyonych: Here. Wood’s gone up. | На. Дрова подорожали.
    edik: Here you are. They won, for once. | Прошу. В кои-то веки они выиграли.`,
  hate: `
    lyuda: Take it and choke on it. | Забирай и подавись.
    woman: My kids are eating pasta so you can have this. | Мои дети макароны едят, чтоб ты это забрал.
    sveta: Lyokha would be ashamed of you. | Лёхе было бы за тебя стыдно.
    clerk: I hope it’s worth it to you. | Надеюсь, оно того стоит.
    genka: I used to think you were the good one. | Я думал, ты за хороших.
    slava: I hope your brakes go. | Чтоб у тебя тормоза отказали.
    worker: One day somebody’ll come for you. | И за тобой однажды придут.
    man: Enjoy it while you can. | Радуйся, пока можешь.
    changer: Every day I like you less. | С каждым днём вы мне нравитесь меньше.
    gia: Take it. I’ve got no skewer for you today. | Бери. Палочки для тебя сегодня нет.
    nina: I had you down for a different sort of book. | Я думала, вы из другой книги.
    rimma: Your father would’ve paid for his own lunch. | Твой отец за обед сам платил.
    raisa: Take it. All forty of us are looking at you. | Бери. Все сорок на тебя смотрят.
    semyonych: Take it. You won’t wash that off here. | Бери. Такое у меня не отмоешь.
    edik: The house always wins. Until you come in. | Заведение всегда выигрывает. Пока вы не зайдёте.`,
  // After the bench press
  lifted: `
    tolik: That’ll do. Put it back. | Хватит. Ставь на место.
    tolik: Good. Tomorrow you won’t be able to lift your arms. | Хорошо. Завтра рук не поднимешь.`,
  liftedsome: `
    tolik: It’s a start. Eat more. | Для начала сойдёт. Ешь больше.
    tolik: Not bad. Now do it without the face. | Неплохо. Теперь то же самое, но без лица.`,
  liftedair: `
    tolik: The bar weighs more than that on its own. | Гриф сам по себе тяжелее.
    tolik: We’ll call it a warm-up. | Будем считать, что размялся.`,
  bought: `
    zina: Next! | Следующий!
    zina: No change. Take a chewing gum. | Сдачи нет. Возьми жвачку.
    lyuda: Prices go up tomorrow. You’ve been warned. | Завтра подорожает. Я предупредила.
    woman: Anything else? | Ещё что-нибудь?
    clerk: Mind the step. | Осторожно, ступенька.
    gia: Good health, dear man! | На здоровье, дорогой!
    nina: Would you like a bag? It’s a library bag. | Пакет нужен? Он библиотечный.
    rimma: Eat it while it’s hot. | Ешь, пока горячее.`,
  howgood: `
    zina: Can’t complain. Well, I could. | Не жалуюсь. А могла бы.
    lyuda: Nobody’s bothered me since you came. | С тех пор как ты пришёл, никто не трогает.
    woman: My lad got into the institute! | Мой в институт поступил!
    sveta: They’re buying roses again. That’s a good sign. | Розы опять берут. Хороший знак.
    clerk: Quiet. I’d forgotten what that sounds like. | Тихо. Я уж и забыл, как это.
    genka: Full house every night! | Каждый вечер аншлаг!
    slava: They keep breaking, I keep mending. | Они ломают, я чиню.
    worker: Hot water, dry wood. What else is there? | Вода горячая, дрова сухие. Чего ещё?
    man: Good. You can go. | Нормально. Иди.
    changer: The dollar’s up. I’m up. | Доллар растёт. И я расту.
    gia: God gives. You help a little. | Бог даёт. Ты немножко помогаешь.
    nina: I’ve finished Dumas. All of him. | Дюма дочитала. Всего.
    rimma: There’s a queue on Saturdays. I’d forgotten what a queue looks like from this side. | По субботам очередь. Я уж забыла, как она с этой стороны выглядит.
    raisa: Nobody shouts now. Only about the prices. | Никто не орёт. Только из-за цен.
    semyonych: The stove draws, the birch is soaking. What more do you want? | Печь тянет, веник мокнет. Чего ещё?
    edik: The bank’s ahead. The customers are happy. It can’t last. | Банк в плюсе. Клиенты довольны. Так не бывает.`,
  howbad: `
    lyuda: How do you think? | А как ты думаешь?
    woman: I’ve had better years. | Бывали годы и получше.
    sveta: Are you going to buy something? | Покупать будешь?
    clerk: We manage. In spite of you. | Справляемся. Несмотря на вас.
    genka: Nobody comes. They’re scared of you. | Никто не ходит. Тебя боятся.
    slava: I’m thinking of moving to the country. | В деревню думаю уехать.
    worker: Terrible. | Плохо.
    man: Guess. | Угадай.
    changer: After you’ve been? Emptier. | После вас? Пусто.
    gia: Badly. I say it to your face. | Плохо. В лицо говорю.
    nina: It’s a long book, and I don’t like the hero. | Книга длинная, и герой мне не нравится.
    rimma: It’s empty again, love. Ask yourself why. | Опять пусто, милый. Сам подумай почему.
    raisa: The same as under the last lot. | Как при тех.
    semyonych: There’s a draught. It comes in when you do. | Сквозит. Как ты заходишь, так и сквозит.
    edik: People are putting their coats on before they lose. | Люди пальто надевают, ещё не проиграв.`,
  dropped: `
    lyuda: Really? Well. Thank you. | Правда? Ну. Спасибо.
    woman: Really? Thank you. | Правда? Спасибо.
    sveta: Well. There you are after all. | Ну вот. Всё-таки ты — это ты.
    clerk: I don’t know what to say. | Я не знаю, что сказать.
    genka: Seriously? You’re all right! | Серьёзно? Нормальный ты!
    slava: Really? Bring the car in, I’ll do the brakes. | Правда? Пригоняй машину, тормоза сделаю.
    worker: Well. Thanks. | Ну. Спасибо.
    man: Fair. | По-честному.
    changer: That’s a very unusual rate. Thank you. | Очень необычный процент. Спасибо.
    gia: Sit down. Now I’ll feed you. | Садись. Вот теперь накормлю.
    nina: Well. That’s a plot twist. | Однако. Вот это поворот.
    rimma: Sit down. Cutlets. No arguments. | Садись. Котлеты. Без разговоров.
    raisa: I’ll tell the rows. They won’t believe me. | Рядам скажу. Не поверят.
    semyonych: That’s clean of you. | По-чистому.
    edik: You do know that isn’t how it’s done? Thank you. | Вы же знаете, что так не делают? Спасибо.`,
  ipayyou: `
    zina: What are you doing? I pay you! | Ты что делаешь? Я ж тебе плачу!
    lyuda: What are you doing? I pay you! | Ты что творишь? Я тебе плачу!
    woman: But I pay you! | Но я же вам плачу!
    clerk: What are you doing? I pay you! | Что вы делаете? Я вам плачу!
    man: Are you mad? You’re my roof! | Сдурел? Ты же моя крыша!
    nina: I beg your pardon! I pay you! | Позвольте! Я вам плачу!
    rimma: What are you doing, love? I feed you! | Ты что, милый? Я же тебя кормлю!
    raisa: Are you mad? We pay you! | Сдурел? Мы ж тебе платим!
    semyonych: Hey! I’m on your side of the door! | Эй! Я ж с твоей стороны двери!
    edik: Sir! You’re the management! | Господин! Вы же тут начальство!`,
  mywindow: `
    zina: My window! Kostya! | Моё окно! Костя!
    lyuda: My window! What have I done to you? | Моё окно! Что я вам сделала?
    woman: The window! | Окно!
    clerk: That’s imported glass! | Это импортное стекло!
    man: You’ll pay for that! | Ты за это заплатишь!
    nina: That’s where I read! | Я там читаю!
    rimma: My windows! There’s a wedding on Saturday! | Мои окна! В субботу свадьба!
    edik: That was from Italy! | Это из Италии!`,
  safe: `
    zina: Oh, Kostya. My hands are still shaking. | Ой, Костя. До сих пор руки трясутся.
    lyuda: That’s what I pay you for. | Вот за это и плачу.
    woman: Thank you. I’ll put the kettle on. | Спасибо. Чайник поставлю.
    sveta: They stood on the tulips. | Они тюльпаны потоптали.
    clerk: Thank you. I was under the counter. | Спасибо. Я под прилавком был.
    genka: That was better than the film! | Это круче, чем в кино!
    slava: Thanks. They’ve left a crowbar. | Спасибо. Они монтировку забыли.
    worker: Not bad. | Неплохо.
    man: That’s what I pay for. | За это и плачу.
    changer: Excellent. I’ll deduct the window. | Отлично. Окно вычту.
    gia: A lion! Sit down, lion, eat! | Лев! Садись, лев, кушай!
    nina: Thank you. I’d got to a very good bit. | Спасибо. Я как раз на интересном месте.
    rimma: Thank God. Sit down, I’ll feed you. | Слава богу. Садись, накормлю.
    raisa: That’s the way. The fish row saw all of it, this time. | Вот так. Рыбный ряд на этот раз всё видел.
    semyonych: Good. Now wash your hands. | Молодец. А теперь руки помой.
    edik: Very good. I’ll put it down as a floor show. | Прекрасно. Запишу как шоу-программу.`,
  closed: `
    woman: We’re closed. | Закрыто.
    man: We’re closed. | Закрыто.`,
  ours: `
    rival: This one’s ours now. | Теперь это наше.
    rival: You’re the roof? You’re leaking. | Ты крыша? Течёшь.
    lad: Walk on, mate. | Иди, иди отсюда.`,
  tookit: `
    rival: Take it, then. It’s cursed anyway. | Ну и забирай. Место проклятое.
    rival: We’ll remember this. | Мы это запомним.`,
  bluff: `
    rival: He’s bluffing. | Блефует.
    rival: Listen to him! Get him! | Слыхали? Вали его!`,
  itsours: 'rival: This place is ours. It’s been ours since you were in school. | Это место наше. Оно наше было, когда ты ещё в школу ходил.',
  // ── When you put your own money in ──
  partner: `
    zina: A fridge! Kostya, I’ve got a fridge! Listen to it! | Холодильник! Костя, у меня холодильник! Послушай, как гудит!
    lyuda: Two ovens. I’ll have to get up twice as early. Thank you. | Две печки. Вставать вдвое раньше придётся. Спасибо.
    nina: A lamp. You’ve no idea. A proper lamp. | Лампа. Вы не представляете. Нормальная лампа.
    sveta: They won’t freeze any more. Lyokha always said they shouldn’t. | Теперь не замёрзнут. Лёха всегда говорил, что нельзя.
    genka: Kostya, I love you! As a partner! | Костян, я тебя люблю! Как компаньона!
    gia: Now it can rain! Let it rain! | Теперь пусть дождь! Пусть льёт!
    slava: I’ve wanted one of these since nineteen seventy-four. | Я о таком с семьдесят четвёртого года мечтал.
    rimma: Look at it steam! What does this handle do? | Смотри, как пыхтит! А эта ручка зачем?
    raisa: A roof. A real one. You do know that’s funny? | Крыша. Настоящая. Ты понимаешь, что это смешно?
    changer: You’re putting money in? To an exchange? Nobody’s ever done it that way round. | Вы деньги вкладываете? В обменник? Обычно наоборот.
    semyonych: A new stove. I’ll call her Katya. | Новая печь. Катей назову.
    edik: An investment. How very European. | Инвестиция. Как это по-европейски.`,
  papersir: `
    clerk: Have you got a licence for that expression? | А на такое лицо у вас лицензия есть?
    clerk: Everything’s in order. It’s only that the order costs money. | Всё в порядке. Просто порядок стоит денег.`,
  fined: `
    clerk: That’ll be double, then. | Тогда вдвойне.
    clerk: I’ll have to write that down. | Придётся записать.`,
  goodday: `
    clerk: I must have got the wrong address. | Видимо, я адресом ошибся.
    clerk: Everything’s in order! Remarkable order! | Всё в порядке! В удивительном порядке!`,
  // ── Lifts ──
  fast: `
    woman: You drive like a taxi! No, that’s good. | Как такси! Нет, это хорошо.
    man: I’m early. I’ve never been early. | Я рано. Я никогда не приезжал рано.
    clerk: Exemplary. | Образцово.
    girl: Wow. Can you do it again? | Ух ты. А ещё раз можно?
    babushka: God give you health. And brakes. | Дай бог здоровья. И тормозов.`,
  slow: `
    woman: Thank you. Keep the change, there isn’t any. | Спасибо. Сдачи не надо, её и нет.
    man: I could have walked. | Пешком бы быстрее.
    clerk: We appear to have arrived. | Кажется, мы приехали.
    girl: I’ve got older in here. | Я тут состарилась.
    babushka: Slowly, but alive. | Медленно, зато живая.`,
  ...Object.fromEntries([['station', 'The station', 'Вокзал'], ['market', 'The market', 'На рынок'], ['hospital', 'The hospital', 'В больницу'], ['gum', 'The department store', 'В универмаг'], ['cafe', 'Café Swallow, in the park', '«Ласточка», в парке'], ['works', 'The factory gates', 'К проходной'], ['square', 'Lenin Square', 'На площадь Ленина'], ['flat', 'Old Town, the east side', 'Старый город, восточная сторона'], ['restaurant', 'The Ural', 'В «Урал»']].map(([k, en, ru]) => ['to_' + k, ['woman', 'man', 'clerk', 'girl', 'babushka'].map((w) => `${w}: ${en}, and I’m late. | ${ru}, и я опаздываю.`).join('\n')])),
  // ── The militsiya, the mason ──
  paperwork: 'captain: Do you know how much paper you’ve made me fill in? | Ты знаешь, сколько бумаги я из-за тебя исписал?', ornot: 'captain: We can write this down, or we can not write it down. | Можем записать. А можем и не записывать.', mindhow: 'captain: Mind how you go, citizen. | Поаккуратней, гражданин.', getout: 'captain: Get out of here. My tea’s going cold. | Иди отсюда. Чай стынет.', takedown: 'captain: Take him down. | Уведите.',
  toosoon: `
    mason: The hospital says he’s sitting up and asking for soup. I’ve done the date and everything. | Из больницы говорят, сидит, суп просит. А я уж и дату выбил.
    mason: What do you mean, he’s not dead? Who’s paying for the granite? | Как это не умер? А кто за гранит платит?
    mason: He’s alive? Again? I’ll leave the last number blank. | Живой? Опять? Последнюю цифру пустой оставлю.`,
  // ── At the table ──
  table1: `
    lyokha: To meeting like this. | За встречу.
    tolik: To meeting like this. | За встречу.
    sanya: To meeting like this. | За встречу.
    shurup: To meeting like this. | За встречу.
    man: To meeting like this. | За встречу.`,
  table2: `
    lyokha: To the ones who are waiting for us at home. | За тех, кто нас ждёт.
    tolik: To the ones who are waiting for us at home. | За тех, кто нас ждёт.
    sanya: To the ones who are waiting for us at home. | За тех, кто нас ждёт.
    shurup: To the ones who are waiting for us at home. | За тех, кто нас ждёт.
    man: To the ones who are waiting for us at home. | За тех, кто нас ждёт.`,
  table3: `
    lyokha: And to us, while there’s still an us. | И за нас, пока мы есть.
    tolik: And to us, while there’s still an us. | И за нас, пока мы есть.
    sanya: And to us. | И за нас.
    man: And to us. | И за нас.`,
  table4: `
    lyokha: Whose hat’s this? | А это чья шапка?
    tolik: Whose hat’s this? | Чья это шапка?
    sanya: Whose hat’s this? | Это чья шапка?
    shurup: Whose hat’s this? | Это чья шапка? Не моя?
    man: Whose hat’s this? | Чья шапка-то?`,
};
export const BARKS = Object.fromEntries(Object.entries(B).map(([k, s]) => [k, read(s)]));
// Something this person could say, and whose recording it is
export const lineFor = (n, group) => { const l = BARKS[group]; if (!l) return null; const v = voiceOf(n), mine = l.filter((q) => q.who === v), sex = n?.o?.female || WHO[v]?.sex === 'f' ? 'f' : 'm', alike = l.filter((q) => WHO[q.who].sex === sex), from = mine.length ? mine : alike.length ? alike : l; return from[Math.floor(Math.random() * from.length)]; };
