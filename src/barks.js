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
    drunk: Respect me? No? Well then. | Ты меня уважаешь? Нет? Ну вот.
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
    worker: On the liver! | По печени!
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
    woman: I pay the lads from the Centre. Talk to them. | Я ребятам из Центра плачу. С ними говорите.`,
  funeral: `
    gia: It’s your funeral. I’ll ring them. | Твои похороны, дорогой. Позвоню.
    changer: As you like. I’ll make a call. | Как хотите. Позвоню.
    clerk: All right. I’ll ring them. I wasn’t here. | Хорошо. Позвоню. Меня тут не было.
    man: You’re brave. Or stupid. | Ты смелый. Или глупый.
    woman: Oh, what are you doing? All right. I’ll ring. | Ой, что ты делаешь? Ладно. Позвоню.`,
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
    gia: Later, my friend. | Потом, дорогой.`,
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
    zina: What is it, Kostya? | Чего тебе, Костя?`,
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
    gia: My friend, why such eyes? | Дорогой, зачем такие глаза?`,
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
    gia: And what do I get, apart from the pleasure? | А мне что, кроме удовольствия?`,
  nope: `
    lyuda: Is this a joke? Go home to your mum. | Шутишь? Иди к маме.
    woman: Don’t make me laugh. | Не смеши.
    sveta: Does your mum know you’re out? | А мама знает, что ты гуляешь?
    clerk: No. I don’t think so. No. | Нет. Не думаю. Нет.
    genka: I’ve seen this film. He gets hit at the end. | Я это кино видел. Его в конце бьют.
    slava: Come back when you’re shaving. | Приходи, когда бриться начнёшь.
    worker: You and whose army? | Ты и чья армия?
    man: My cousin’s bigger than you. | У меня брат больше тебя.
    changer: Next! | Следующий!
    gia: Eat something first. You’ve got no strength in your voice. | Сначала покушай. Голоса нет совсем.`,
  allright: `
    lyuda: All right, all right. How much? | Ладно, ладно. Сколько?
    woman: Every month, then. But if my windows go, I’m ringing you. | Ладно, раз в месяц. Но если окна побьют, я тебе звоню.
    sveta: All right. But you carry the buckets. | Ладно. Но вёдра носишь ты.
    clerk: Everybody pays somebody. Better you than them. | Все кому-то платят. Лучше вам, чем им.
    genka: Deal! Can I say I know you? | Идёт! А можно говорить, что я тебя знаю?
    slava: Fine. Just keep the others off me. | Ладно. Только остальных убери.
    worker: Fine. Once a month. | Ладно. Раз в месяц.
    man: You talk well. All right. | Складно говоришь. Ладно.
    changer: It’ll go down as cleaning. | Проведём как уборку.
    gia: All right, my friend. But you eat here. | Хорошо, дорогой. Но кушаешь у меня.`,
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
    gia: Take it. I had a better opinion of you. | Возьми. Я о тебе лучше думал.`,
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
    gia: People! He’s gone mad! | Люди! Он с ума сошёл!`,
  // ── The rounds ──
  paidup: `
    zina: Nothing till next month. You know that. | До первого ничего. Сам знаешь.
    lyuda: I’ve paid you this month. | Я в этом месяце платила.
    woman: I’ve paid. | Я уже платила.
    sveta: You’ve had it. Have a carnation. | Уже отдала. Возьми гвоздику.
    clerk: We’re settled for this month. | В этом месяце мы в расчёте.
    genka: You’ve had it! I wrote it down! | Уже отдал! Я записал!
    slava: All quiet. Cup of tea? | Всё тихо. Чайку?
    worker: I’ve paid. | Платил уже.
    man: Next month. | В следующем месяце.
    changer: Nothing outstanding. | Задолженности нет.
    gia: I paid, my friend. Now you eat. | Я заплатил, дорогой. Теперь ты кушай.`,
  glad: `
    zina: There you are, love. Mind how you go. | Вот, держи, родной. Осторожней там.
    lyuda: All there. Thanks for keeping an eye out. | Всё тут. Спасибо, что приглядываешь.
    woman: Quiet month. Thank God. | Тихий месяц. Слава богу.
    sveta: Here. And say hello to your mum. | Вот. И маме привет.
    clerk: It’s all there. Thank you, really. | Всё на месте. Спасибо, правда.
    genka: Here! Come on Friday, there’s a new one! | Держи! В пятницу приходи, новинка будет!
    slava: Here. Your left tyre’s low. | Держи. Левое колесо подкачай.
    worker: Here you are. Come and have a steam. | На. Заходи попариться.
    man: Here. No complaints. | Держи. Претензий нет.
    changer: As agreed. In dollars, if you like. | Как договаривались. Могу в долларах.
    gia: Take it, dear man. And take a skewer. | Бери, дорогой. И палочку возьми.`,
  grudge: `
    zina: Here. It’s been a thin month. | Вот. Худой месяц был.
    lyuda: It’s all there. Count it. | Всё тут. Считай.
    woman: Same again next month, I suppose. | И через месяц опять, да?
    sveta: Here. | Вот.
    clerk: Here. | Вот.
    genka: That’s the popcorn money. | Это на попкорн было.
    slava: Here. There goes my new jack. | На. Плакал мой домкрат.
    worker: Here. | На.
    man: Take it. | Бери.
    changer: Sign here. No, don’t. | Распишитесь. Нет, не надо.
    gia: Here. Business is slow. | Вот. Дела так себе.`,
  hate: `
    lyuda: Take it and choke on it. | Забирай и подавись.
    woman: My kids are eating pasta so you can have this. | Мои дети макароны едят, чтоб ты это забрал.
    sveta: Lyokha would be ashamed of you. | Лёхе было бы за тебя стыдно.
    clerk: I hope it’s worth it to you. | Надеюсь, оно того стоит.
    genka: I used to think you were the good one. | Я думал, ты за хороших.
    slava: I hope your brakes go. | Чтоб у тебя тормоза отказали.
    worker: One day somebody’ll come for you. | И за тобой однажды придут.
    man: Enjoy it while you can. | Радуйся, пока можешь.
    changer: Every month I like you less. | С каждым месяцем вы мне нравитесь меньше.
    gia: Take it. I’ve got no skewer for you today. | Бери. Палочки для тебя сегодня нет.`,
  bought: `
    zina: Next! | Следующий!
    zina: No change. Take a chewing gum. | Сдачи нет. Возьми жвачку.
    lyuda: Prices go up tomorrow. You’ve been warned. | Завтра подорожает. Я предупредила.
    woman: Anything else? | Ещё что-нибудь?
    clerk: Mind the step. | Осторожно, ступенька.
    gia: Good health, dear man! | На здоровье, дорогой!`,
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
    gia: God gives. You help a little. | Бог даёт. Ты немножко помогаешь.`,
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
    gia: Badly. I say it to your face. | Плохо. В лицо говорю.`,
  dropped: `
    lyuda: Really? Well. Thank you. | Правда? Ну. Спасибо.
    woman: Really? Thank you. | Правда? Спасибо.
    sveta: Well. There you are after all. | Ну вот. Всё-таки ты это ты.
    clerk: I don’t know what to say. | Я не знаю, что сказать.
    genka: Seriously? You’re all right! | Серьёзно? Нормальный ты!
    slava: Really? Bring the car in, I’ll do the brakes. | Правда? Пригоняй машину, тормоза сделаю.
    worker: Well. Thanks. | Ну. Спасибо.
    man: Fair. | По-честному.
    changer: That’s a very unusual rate. Thank you. | Очень необычный процент. Спасибо.
    gia: Sit down. Now I’ll feed you. | Садись. Вот теперь накормлю.`,
  ipayyou: `
    zina: What are you doing? I pay you! | Ты что делаешь? Я ж тебе плачу!
    lyuda: What are you doing? I pay you! | Ты что творишь? Я тебе плачу!
    woman: But I pay you! | Но я же вам плачу!
    clerk: What are you doing? I pay you! | Что вы делаете? Я вам плачу!
    man: Are you mad? You’re my roof! | Сдурел? Ты же моя крыша!`,
  mywindow: `
    zina: My window! Kostya! | Моё окно! Костя!
    lyuda: My window! What have I done to you? | Моё окно! Что я вам сделала?
    woman: The window! | Окно!
    clerk: That’s imported glass! | Это импортное стекло!
    man: You’ll pay for that! | Ты за это заплатишь!`,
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
    gia: A lion! Sit down, lion, eat! | Лев! Садись, лев, кушай!`,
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
