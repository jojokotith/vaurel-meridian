/* ─────────────────────────────────────────────────────────────
   EVERYTHING YOU NEED TO CHANGE IS IN THIS FILE.
   Text has one line per language: {en:'…', uk:'…'}
   ───────────────────────────────────────────────────────────── */
window.SITE={
  brand:'Halfmoon',
  languages:['uk','en'],          // the first one is the default
  currency:{before:'',after:' ₴'}, // for dollars: {before:'$',after:''}

  /* Where booking requests go. Choose one:
     'demo'      shows the finished request, sends nothing
     'whatsapp'  opens WhatsApp with the request written in   (to: phone, digits only)
     'telegram'  opens a Telegram chat with the request       (to: username without @)
     'form'      posts JSON to your own address               (to: https://…)            */
  booking:{mode:'demo',to:''},

  contacts:{phone:'+380 00 000 00 00',instagram:'halfmoon.example'},
  address:{en:'12 Sample Street, Kyiv',uk:'вул. Прикладна, 12, Київ'},
  mapUrl:'https://www.openstreetmap.org/#map=12/50.4501/30.5234',

  // Sunday first. null means closed.
  hours:[null,['10:00','20:00'],['10:00','20:00'],['10:00','20:00'],['10:00','20:00'],['10:00','20:00'],['10:00','18:00']],
  closedDates:[],                 // for example ['2027-01-01']
  slotMinutes:30,
  daysAhead:14,

  polishes:[
    {hex:'#d81e5b',name:{en:'Raspberry',uk:'Малина'}},
    {hex:'#f4502e',name:{en:'Tangerine peel',uk:'Мандаринова шкірка'}},
    {hex:'#ffb3c4',name:{en:'Marshmallow',uk:'Зефір'}},
    {hex:'#7b1026',name:{en:'Black cherry',uk:'Чорна вишня'}},
    {hex:'#1f4fd8',name:{en:'Swimming pool',uk:'Басейн'}},
    {hex:'#0f7a5a',name:{en:'Fir branch',uk:'Гілка ялиці'}},
    {hex:'#c9b2f2',name:{en:'Lilac milk',uk:'Бузкове молоко'}},
    {hex:'#c98a5e',name:{en:'Caramel',uk:'Карамель'}},
    {hex:'#2a1a2e',name:{en:'Midnight',uk:'Північ'}}
  ],
  skins:['#f3d2c4','#e6b9a0','#c09076','#8a6350','#5d4035'],
  start:{polish:0,shape:'almond',finish:'gloss',length:45,skin:1},

  // finishes: a finish from the try-on that needs this service; the booking form offers to add it
  services:[
    {group:{en:'Hands',uk:'Руки'},items:[
      {id:'classic',price:450,min:60,name:{en:'Manicure without polish',uk:'Манікюр без покриття'},about:{en:'Shape, cuticle, oil',uk:'Форма, кутикула, олія'}},
      {id:'gel',price:750,min:90,on:true,name:{en:'Manicure with gel polish',uk:'Манікюр з гель-лаком'},about:{en:'Any single colour from the shelf',uk:'Будь-який один колір з полиці'}},
      {id:'extend',price:1300,min:150,name:{en:'Nail extensions',uk:'Нарощування'},about:{en:'Any shape and length, gel polish included',uk:'Будь-яка форма й довжина, покриття включено'}},
      {id:'remove',price:150,min:30,name:{en:'Removal of old gel',uk:'Зняття старого гелю'},about:{en:'Added to another service',uk:'Додається до іншої послуги'}}
    ]},
    {group:{en:'Feet and design',uk:'Ноги та дизайн'},items:[
      {id:'pedi',price:900,min:90,name:{en:'Pedicure with gel polish',uk:'Педикюр з гель-лаком'},about:{en:'Full foot care',uk:'Повна обробка стопи'}},
      {id:'art',price:200,min:30,finishes:['chrome','cateye','french','halfmoon'],name:{en:'Chrome, cat eye, French or half moon',uk:'Втирка, котяче око, френч або місячний'},about:{en:'On all ten nails',uk:'На всі десять нігтів'}},
      {id:'draw',price:350,min:60,name:{en:'Hand-painted design',uk:'Ручний розпис'},about:{en:'Bring a picture or choose with the artist',uk:'Принесіть приклад або оберіть з майстринею'}},
      {id:'repair',price:80,min:30,name:{en:'Repair of one nail',uk:'Ремонт одного нігтя'},about:{en:'Crack or broken corner',uk:'Тріщина або зламаний кутик'}}
    ]}
  ],

  // image: a file from media/. look: what the hand wears after a press (polish number, finish, shape, length)
  artists:[
    {name:{en:'Lina',uk:'Ліна'},about:{en:'Calm shades and a perfect French',uk:'Спокійні відтінки й рівний френч'},bg:'#f3cfd8',image:'media/artist1.webp',look:[0,'halfmoon','almond',55]},
    {name:{en:'Dara',uk:'Дара'},about:{en:'Long shapes, chrome and cat eye',uk:'Довгі форми, втирка та котяче око'},bg:'#d5cff2',image:'media/artist2.webp',look:[4,'cateye','ballerina',85]},
    {name:{en:'Mira',uk:'Міра'},about:{en:'Loud colour on short nails',uk:'Гучний колір на коротких нігтях'},bg:'#ffd76e',image:'media/artist3.webp',look:[1,'gloss','square',12]}
  ],

  works:[
    {name:{en:'Fir velvet',uk:'Ялинковий оксамит'},image:'media/look1.webp',bg:'#cfe6dc',look:[5,'cateye','ballerina',70]},
    {name:{en:'Marshmallow, matte',uk:'Матовий зефір'},image:'media/look2.webp',bg:'#ffdbe3',look:[2,'matte','square',20]},
    {name:{en:'Caramel mirror',uk:'Карамельне дзеркало'},image:'media/look3.webp',bg:'#ecd8c6',look:[7,'chrome','almond',55]},
    {name:{en:'Midnight points',uk:'Гостра північ'},image:'media/look4.webp',bg:'#cbbfd6',look:[8,'gloss','stiletto',80]},
    {name:{en:'Tangerine moon',uk:'Мандариновий місяць'},image:'media/look5.webp',bg:'#ffd0bf',look:[1,'halfmoon','round',25]},
    {name:{en:'Lilac tips',uk:'Бузковий френч'},image:'media/look6.webp',bg:'#e2d8fa',look:[6,'french','almond',60]},
    {name:{en:'Cherry jam',uk:'Вишневе варення'},image:'media/look7.webp',bg:'#f0c9c9',look:[3,'gloss','round',30]},
    {name:{en:'Pool at night',uk:'Нічний басейн'},image:'media/look8.webp',bg:'#cddafc',look:[4,'cateye','almond',65]},
    {name:{en:'Rose mirror',uk:'Рожеве дзеркало'},image:'media/look9.webp',bg:'#f6d5de',look:[0,'chrome','ballerina',60]},
    {name:{en:'Raspberry at noon',uk:'Малина опівдні'},image:'media/look10.webp',bg:'#ffe39a',look:[0,'gloss','almond',70]}
  ],

  // the gel manicure minute by minute; widths on the page follow the minutes
  visit:[
    {min:10,t:{en:'Choose',uk:'Обираємо'},p:{en:'We open your look from the site and check the colour against the bottle.',uk:'Відкриваємо ваш образ із сайту й звіряємо колір із флаконом.'}},
    {min:25,t:{en:'Shape',uk:'Форма'},p:{en:'File, cuticle, a dry dust-free surface.',uk:'Пилочка, кутикула, суха поверхня без пилу.'}},
    {min:45,t:{en:'Colour',uk:'Колір'},p:{en:'Base, two thin coats and top. Each layer goes under the lamp.',uk:'База, два тонкі шари й топ. Кожен шар сохне під лампою.'}},
    {min:10,t:{en:'Oil',uk:'Олія'},p:{en:'Cuticle oil, a last look in daylight.',uk:'Олія для кутикули й останній погляд при денному світлі.'}}
  ],

  tips:[
    {t:{en:'Oil every evening',uk:'Олія щовечора'},p:{en:'A drop on each cuticle keeps the skin soft and the coating flexible.',uk:'Крапля на кожну кутикулу: шкіра м’яка, покриття еластичне.'}},
    {t:{en:'Gloves for cleaning',uk:'Рукавички для прибирання'},p:{en:'Hot water and household cleaners shorten the life of any polish.',uk:'Гаряча вода й побутова хімія скорочують життя будь-якого покриття.'}},
    {t:{en:'Do not peel gel',uk:'Не знімайте гель самі'},p:{en:'Peeling takes a layer of your own nail with it. Come for a removal.',uk:'Разом із ним відходить шар власного нігтя. Запишіться на зняття.'}},
    {t:{en:'Come back in three weeks',uk:'Повертайтеся за три тижні'},p:{en:'As the nail grows, its balance shifts and long nails break more easily.',uk:'Ніготь відростає, баланс зміщується, і довгі нігті легше ламаються.'}}
  ],

  faq:[
    {q:{en:'Is my time booked once I send the form?',uk:'Час уже мій, коли я надіслала форму?'},a:{en:'Not yet. We check the calendar and confirm the visit by phone or message.',uk:'Ще ні. Ми перевіримо розклад і підтвердимо візит дзвінком або повідомленням.'}},
    {q:{en:'Will the colour match the screen?',uk:'Чи збігатиметься колір з екраном?'},a:{en:'It will be close. Screens differ, so we show you the bottle before we start.',uk:'Буде близько. Екрани різні, тому перед початком покажемо флакон.'}},
    {q:{en:'How do I move or cancel a visit?',uk:'Як перенести чи скасувати візит?'},a:{en:'Call or write to us. The sooner you tell us, the easier it is to find another time.',uk:'Зателефонуйте або напишіть. Що раніше скажете, то легше знайти інший час.'}}
  ],

  text:{
    en:{skip:'Skip to booking',navPrices:'Prices',navTeam:'Artists',navCare:'Aftercare',navVisit:'Find us',book:'Book a visit',heroTitle:'Choose your nails before you sit down',heroText:'Pick a bottle and watch it go on. Then see the same nails on your own hand.',turn:'Drag to turn the hand',mine:'Try it on my hand',mineTitle:'Now on your own hand',mineText:'Take a photo of your hand. The page finds your nails, fits the look to them and matches the light in the picture.',mineSafe:'The photo stays on your device. It is not sent anywhere.',tip1:'Back of the hand up, fingers slightly apart',tip2:'Even light, no hard shadow across the nails',tip3:'All five fingertips in the frame',before:'Before',after:'After',slide:'Move to compare',worksTitle:'Looks to steal',worksText:'Press one and the hand above will put it on.',pause:'Pause the hand',playOn:'Play the hand',visitHead:'Ninety minutes with gel polish',camera:'Open the camera',gallery:'Choose a photo',shoot:'Take the picture',looking:'Looking for your nails…',found:'Done. Tap a nail to adjust it. If one was missed, tap the spot where it should be.',lost:'No nails found on this photo. Take another one closer and in better light, or tap each nail to put the polish there.',size:'Size',turnNail:'Turn',smaller:'Smaller',bigger:'Bigger',left:'Turn left',right:'Turn right',hide:'Hide or show it',all:'All nails',one:'One nail',compare:'Hold to see without polish',save:'Save the picture',another:'Another photo',close:'Close',noCam:'The camera is not available here. Choose a photo instead.',noGl:'This browser cannot draw the nails. Open the page in another browser or on your phone.',badPhoto:'This file did not open. Choose a JPG or PNG photo.',samples:'Pictures of hands on this page are 3D renders.',colour:'Colour',shape:'Shape',finish:'Finish',length:'Length',skin:'Skin tone',bookLook:'Book this look',pricesTitle:'Prices',pricesText:'Tick what you need. The total and the time follow you to the booking form.',bookTitle:'Book a visit',artist:'Artist',any:'Anyone free',day:'Day',time:'Start time',name:'Your name',phone:'Phone',note:'Anything we should know (optional)',summary:'Your visit',look:'Look',services:'Services',total:'Total',takes:'Takes',when:'When',send:'Send request',sendNote:'This is a request. The studio confirms the time with you.',teamTitle:'Who will hold your hand',teamText:'Press a picture to try the signature look.',tryOn:'Try the look by',careTitle:'Make it last',faqTitle:'Good to know',visitTitle:'Find us',mapLink:'Open the map',hours:'Hours',contact:'Contact',closed:'closed',demo:'Demo content: the name, people, prices and address are examples.',errService:'Tick at least one service in the price list.',errTime:'Choose a day and a start time.',errName:'Write your name.',errPhone:'Write a phone number with at least 9 digits.',errSend:'The request was not sent. Check the connection and try again, or call us.',noTimes:'No start time fits these services on this day. Choose another day.',sentTitle:'Request sent',sentText:'We will contact you to confirm the time.',openTitle:'One step left',openText:'Your request is written. Open the chat and press send there.',openBtn:'Open the chat',demoTitle:'This is how a request looks',demoText:'The demo sends nothing. The studio would receive this text:',again:'Make another request',h:'h',m:'min',extra:'Your finish is a separate service.',add:'Add',none:'nothing yet',handAlt:'Preview of a hand with nails',
      shapes:{round:'Round',square:'Square',almond:'Almond',ballerina:'Ballerina',stiletto:'Stiletto'},finishes:{gloss:'Gloss',matte:'Matte',chrome:'Chrome',cateye:'Cat eye',french:'French',halfmoon:'Half moon'}},
    uk:{skip:'Одразу до запису',navPrices:'Ціни',navTeam:'Майстрині',navCare:'Догляд',navVisit:'Адреса',book:'Записатися',heroTitle:'Оберіть нігті ще до візиту',heroText:'Візьміть флакон і подивіться, як лягає лак. А потім приміряйте ці нігті на своїй руці.',turn:'Потягніть, щоб повернути руку',mine:'Приміряти на свою руку',mineTitle:'А тепер на вашій руці',mineText:'Сфотографуйте руку. Сторінка сама знайде нігті, підбере посадку й підлаштує блиск під світло на фото.',mineSafe:'Фото лишається на вашому пристрої й нікуди не надсилається.',tip1:'Рука тильним боком догори, пальці трохи нарізно',tip2:'Рівне світло без різкої тіні на нігтях',tip3:'Усі п’ять пальців у кадрі',before:'До',after:'Після',slide:'Посуньте, щоб порівняти',worksTitle:'Образи, які варто вкрасти',worksText:'Натисніть на образ, і рука вгорі його приміряє.',pause:'Зупинити руку',playOn:'Оживити руку',visitHead:'Дев’яносто хвилин із гель-лаком',camera:'Відкрити камеру',gallery:'Обрати фото',shoot:'Зробити знімок',looking:'Шукаю ваші нігті…',found:'Готово. Торкніться нігтя, щоб поправити його. Якщо якийсь пропущено, торкніться його місця.',lost:'На цьому фото нігтів не знайдено. Зробіть інше фото, ближче й при кращому світлі, або торкніться кожного нігтя, щоб нанести лак.',size:'Розмір',turnNail:'Поворот',smaller:'Менше',bigger:'Більше',left:'Повернути ліворуч',right:'Повернути праворуч',hide:'Сховати або показати',all:'Усі нігті',one:'Один ніготь',compare:'Утримуйте, щоб побачити без лаку',save:'Зберегти фото',another:'Інше фото',close:'Закрити',noCam:'Камера тут недоступна. Оберіть фото.',noGl:'Цей браузер не може намалювати нігті. Відкрийте сторінку в іншому браузері або на телефоні.',badPhoto:'Файл не відкрився. Оберіть фото у форматі JPG або PNG.',samples:'Руки на цій сторінці є 3D-візуалізаціями.',colour:'Колір',shape:'Форма',finish:'Покриття',length:'Довжина',skin:'Тон шкіри',bookLook:'Записатися з цим образом',pricesTitle:'Ціни',pricesText:'Позначте потрібне. Сума й тривалість перейдуть у форму запису.',bookTitle:'Запис на візит',artist:'Майстриня',any:'Хто вільна',day:'День',time:'Початок',name:'Ваше ім’я',phone:'Телефон',note:'Що нам варто знати (необов’язково)',summary:'Ваш візит',look:'Образ',services:'Послуги',total:'Разом',takes:'Тривалість',when:'Коли',send:'Надіслати заявку',sendNote:'Це заявка. Студія підтвердить час особисто.',teamTitle:'Хто триматиме вас за руку',teamText:'Натисніть на зображення, щоб приміряти фірмовий образ.',tryOn:'Приміряти образ:',careTitle:'Щоб трималося довше',faqTitle:'Корисно знати',visitTitle:'Де ми',mapLink:'Відкрити мапу',hours:'Години роботи',contact:'Контакти',closed:'зачинено',demo:'Демонстрація: назва, люди, ціни та адреса вигадані.',errService:'Позначте хоча б одну послугу в цінах.',errTime:'Оберіть день і час.',errName:'Напишіть ім’я.',errPhone:'Вкажіть телефон, щонайменше 9 цифр.',errSend:'Заявку не надіслано. Перевірте зв’язок і спробуйте ще раз або зателефонуйте нам.',noTimes:'Цього дня для обраних послуг немає вільного початку. Оберіть інший день.',sentTitle:'Заявку надіслано',sentText:'Ми зв’яжемося з вами, щоб підтвердити час.',openTitle:'Залишився один крок',openText:'Заявка вже написана. Відкрийте чат і натисніть «Надіслати» там.',openBtn:'Відкрити чат',demoTitle:'Так виглядає заявка',demoText:'Демонстрація нічого не надсилає. Студія отримала б такий текст:',again:'Створити ще одну заявку',h:'год',m:'хв',extra:'Обране покриття є окремою послугою.',add:'Додати',none:'поки нічого',handAlt:'Приклад руки з нігтями',
      shapes:{round:'Кругла',square:'Квадрат',almond:'Мигдаль',ballerina:'Балерина',stiletto:'Стилет'},finishes:{gloss:'Глянець',matte:'Мат',chrome:'Втирка',cateye:'Котяче око',french:'Френч',halfmoon:'Місячний'}}
  }
}
