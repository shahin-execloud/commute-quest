/* Commute Quest content: skills, topics, questions, Persian words, couplets, proverbs, talking points and puzzles.
   Add your own by following the same shapes. Classical couplets are public domain. */
'use strict';
/* ================= skills + topics ================= */
const SK={
 fa:{n:'Persian',c:'#f0c36a'},poet:{n:'Poetry',c:'#e9a23b'},music:{n:'Music',c:'#f09bb8'},people:{n:'People & news',c:'#9db8e8'},
 sport:{n:'Sport',c:'#e07a5f'},tech:{n:'Tech & AI',c:'#c4a2f0'},arch:{n:'Architect',c:'#8fd0e8'},know:{n:'General knowledge',c:'#7cc4b0'},
 mem:{n:'Memory',c:'#6fb8ff'},calm:{n:'Calm',c:'#a8d672'},social:{n:'Talking points',c:'#f4a261'}
};
const TOP={fa:{n:'Persian',sk:'fa'},poet:{n:'Poetry',sk:'poet'},music:{n:'Music',sk:'music'},people:{n:'People',sk:'people'},sport:{n:'Sport',sk:'sport'},
 tech:{n:'Tech & AI',sk:'tech'},arch:{n:'Architect',sk:'arch'},know:{n:'General knowledge',sk:'know'},week:{n:'News · Nov 2026',sk:'people'},claude:{n:'Fresh pack',sk:'know'}};

/* ================= content ================= */
/* Persian vocabulary: advanced news, work and character words */
const W=[["تحریم","sanctions"],["مذاکره","negotiation"],["تورم","inflation"],["رکود","recession, stagnation"],["چشم‌انداز","outlook, vision"],["راهبرد","strategy"],["رویکرد","approach"],["پایداری","sustainability, resilience"],["شفافیت","transparency"],["پاسخگویی","accountability"],["پیامد","consequence"],["دستاورد","achievement"],["زیرساخت","infrastructure"],["بیانیه","statement, declaration"],["اجلاس","summit"],["قطعنامه","resolution (UN)"],["همه‌پرسی","referendum"],["ائتلاف","coalition"],["آتش‌بس","ceasefire"],["میانجیگری","mediation"],["گمانه‌زنی","speculation"],["سازوکار","mechanism"],["فراگیر","comprehensive, widespread"],["چشمگیر","remarkable, striking"],["بی‌سابقه","unprecedented"],["ناگزیر","inevitable"],["ابهام","ambiguity"],["نوآوری","innovation"],["کارآفرین","entrepreneur"],["پژوهش","research"],["امنیت سایبری","cybersecurity"],["خشکسالی","drought"],["گرمایش زمین","global warming"],["نامزد","candidate"],["سفیر","ambassador"],["اعتصاب","strike (labour)"],["قانون اساسی","constitution"],["سخنگو","spokesperson"],["برآورد","estimate"],["سرمایه‌گذاری","investment"],["نرخ بهره","interest rate"],["بورس","stock exchange"],["سهام","shares, stocks"],["یارانه","subsidy"],["صادرات","exports"],["واردات","imports"],["میراث فرهنگی","cultural heritage"],["دغدغه","concern, preoccupation"],["سرسخت","tough, unyielding"],["فروتنی","humility"],["دلسوزی","compassion"],["سخاوت","generosity"],["کنجکاوی","curiosity"],["شکیبایی","patience"],["تاب‌آوری","resilience"],["خودباوری","self-belief"],["ژرف","profound, deep"],["نهادینه","institutionalised, ingrained"],["چالش","challenge"],["فرصت","opportunity"],["تعامل","interaction, engagement"],["هم‌افزایی","synergy"],["بهره‌وری","productivity"],["فرسودگی شغلی","burnout"],["ذهن‌آگاهی","mindfulness"],["پیشینه","background, track record"],["واکنش","reaction"],["محکوم کردن","to condemn"],["تکذیب کردن","to deny (a report)"],["اصلاحات","reforms"],["نهاد","institution"],["ملاحظات","considerations"],["فرسایشی","attritional, wearing"],["رقابت","competition"],["پیشرفت","progress"],["معماری نرم‌افزار","software architecture"],["مقیاس‌پذیری","scalability"],["پایگاه داده","database"]];

/* Proverbs: build the sentence from tiles */
const P=[["قطره قطره جمع گردد وانگهی دریا شود","Drop by drop, a sea is made"],["کار نیکو کردن از پر کردن است","Doing it well comes from doing it often"],["دست بالای دست بسیار است","There is always a hand above yours"],["هر که بامش بیش برفش بیشتر","The bigger the roof, the more snow"],["آب که از سر گذشت چه یک وجب چه صد وجب","Once over your head, an inch or a mile is the same"],["مشک آن است که خود ببوید نه آنکه عطار بگوید","Quality speaks for itself, not the seller"],["از تو حرکت از خدا برکت","You make the move, blessing follows"],["یک دست صدا ندارد","One hand makes no sound"],["جوجه را آخر پاییز می‌شمارند","Count the chicks at the end of autumn"],["کوه به کوه نمی‌رسد آدم به آدم می‌رسد","Mountains never meet, but people do"],["عاقبت جوینده یابنده بود","The seeker finds in the end"],["شتر دیدی ندیدی","You saw the camel? You didn’t (keep a secret)"],["هر چه بکاری همان را درو می‌کنی","You reap what you sow"],["تا تنور گرم است باید نان را چسباند","Bake the bread while the oven is hot"]];

/* Couplets from classical poets (public domain): [poet en, poet fa, first line, second line, gist] */
const C=[
["Saadi","سعدی","بنی آدم اعضای یکدیگرند","که در آفرینش ز یک گوهرند","All people are limbs of one body, made of one essence."],
["Saadi","سعدی","چو عضوی به درد آورد روزگار","دگر عضوها را نماند قرار","When one limb hurts, the others cannot rest."],
["Saadi","سعدی","به جهان خرم از آنم که جهان خرم از اوست","عاشقم بر همه عالم که همه عالم از اوست","I delight in the world because its joy comes from Him."],
["Hafez","حافظ","الا یا ایها الساقی ادر کاسا و ناولها","که عشق آسان نمود اول ولی افتاد مشکل‌ها","Love looked easy at first, then the troubles came. The opening of his Divan."],
["Hafez","حافظ","شب تاریک و بیم موج و گردابی چنین هایل","کجا دانند حال ما سبکباران ساحل‌ها","Those safe on the shore cannot know our night in the storm."],
["Hafez","حافظ","یوسف گم گشته بازآید به کنعان غم مخور","کلبهٔ احزان شود روزی گلستان غم مخور","Lost Joseph will return; the house of sorrow will bloom. Do not grieve."],
["Hafez","حافظ","آسایش دو گیتی تفسیر این دو حرف است","با دوستان مروت با دشمنان مدارا","Peace in both worlds: kindness to friends, tolerance to foes."],
["Hafez","حافظ","دوش دیدم که ملایک در میخانه زدند","گل آدم بسرشتند و به پیمانه زدند","Last night I saw angels knead the clay of Adam."],
["Rumi","مولوی","بشنو این نی چون شکایت می‌کند","از جدایی‌ها حکایت می‌کند","Listen to the reed complain; it tells of separation. Opening of the Masnavi."],
["Rumi","مولوی","هر کسی کو دور ماند از اصل خویش","باز جوید روزگار وصل خویش","Whoever is far from their source longs for reunion."],
["Rumi","مولوی","این جهان کوه است و فعل ما ندا","سوی ما آید نداها را صدا","The world is a mountain: our deeds are calls that echo back."],
["Ferdowsi","فردوسی","توانا بود هر که دانا بود","ز دانش دل پیر برنا بود","Whoever knows is powerful; knowledge keeps an old heart young."],
["Ferdowsi","فردوسی","به نام خداوند جان و خرد","کزین برتر اندیشه برنگذرد","In the name of the Lord of soul and wisdom. First line of the Shahnameh."],
["Ferdowsi","فردوسی","میازار موری که دانه‌کش است","که جان دارد و جان شیرین خوش است","Don’t hurt even the ant carrying grain: it has a life, and life is sweet."],
["Khayyam","خیام","از دی که گذشت هیچ از او یاد مکن","فردا که نیامده‌ست فریاد مکن","Don’t dwell on yesterday or fret about tomorrow."],
["Nezami","نظامی","هر که در این خانه شبی داد کرد","خانهٔ فردای خود آباد کرد","Whoever does justice for one night builds their own tomorrow."],
["Baba Taher","باباطاهر","ز دست دیده و دل هر دو فریاد","که هر چه دیده بیند دل کند یاد","Alas for eye and heart: what the eye sees, the heart remembers."],
["Naser Khosrow","ناصرخسرو","زی تیر نگه کرد و پر خویش بر او دید","گفتا ز که نالیم که از ماست که بر ماست","The eagle sees its own feather on the arrow: our troubles come from ourselves."]];

/* Quiz bank: [question, correct, [wrong x3], explanation] */
const QD={
poet:[
["Which poet wrote the Shahnameh?","Ferdowsi",["Hafez","Nezami","Saadi"],"About 50,000 couplets, written over some thirty years."],
["In which city is Hafez buried?","Shiraz",["Isfahan","Tus","Nishapur"],"His tomb, the Hafezieh, is a garden where people still read his poems aloud."],
["Saadi’s Golestan is written in…","Prose mixed with verse",["Pure rhyming couplets","Free verse","Quatrains only"],"Its graceful prose with short poems became the model of simple Persian."],
["Which city did Rumi settle in?","Konya",["Balkh","Baghdad","Tabriz"],"Born in the Balkh region in 1207, he settled in Konya, in today’s Turkey."],
["In Attar’s Conference of the Birds, how many birds reach the Simorgh?","Thirty",["Seven","Forty","A thousand"],"«Si morgh» means thirty birds: they discover they are the Simorgh."],
["Nezami’s Leyli and Majnun inspired which rock song?","Layla",["Wonderwall","Hotel California","Stairway to Heaven"],"Eric Clapton’s «Layla» (Derek and the Dominos, 1970)."],
["Who made Khayyam famous in English with an 1859 translation?","Edward FitzGerald",["Lord Byron","Matthew Arnold","Robert Browning"],"FitzGerald’s Rubaiyat became a Victorian bestseller."],
["Who is called the father of modern Persian «new poetry»?","Nima Yushij",["Ahmad Shamlou","Forough Farrokhzad","Iraj Mirza"],"He freed Persian verse from fixed line length and rhyme."],
["A four-line Persian poem, as written by Khayyam, is a…","Rubai",["Ghazal","Masnavi","Qasida"],"Rubai (plural rubaiyat) = quatrain."],
["Which poet’s Divan do Iranians open for a «fal» on Yalda night?","Hafez",["Saadi","Rumi","Ferdowsi"],"Taking a fal from Hafez is a Yalda and Nowruz tradition."],
["Shahriar is famous for «Heydar Babaya Salam», written in…","Azerbaijani Turkish",["Kurdish","Arabic","Gilaki"],"One of the best-loved poems in that language."],
["Which woman poet is known for debate poems like «Mast o Hoshyar»?","Parvin E’tesami",["Simin Behbahani","Forough Farrokhzad","Tahereh Saffarzadeh"],"Her debates between objects and people are about justice."]],
music:[
["How many dastgahs are in the traditional Persian radif?","Seven",["Five","Twelve","Nine"],"Seven dastgahs plus five avaz (derived modes)."],
["Which Persian instrument is a hammered dulcimer?","Santur",["Tar","Kamancheh","Ney"],"Played with two light hammers called mezrab."],
["The kamancheh is played with…","A bow",["A plectrum","Two hammers","Bare fingers only"],"A spiked fiddle held upright on the knee."],
["«Setar» literally means…","Three strings",["Six strings","Long neck","Silver strings"],"Ironically, it has four strings today."],
["Mohammad-Reza Shajarian was celebrated as a master of…","Persian classical singing",["Film scoring","Conducting","Piano"],"The great vocalist of Persian classical music; he died in 2020."],
["Which Iranian pop icon returned to the stage in 2000 after 21 years of silence?","Googoosh",["Hayedeh","Ebi","Dariush"],"Her comeback tour began in Toronto in 2000."],
["Which symphony ends with the «Ode to Joy»?","Beethoven’s Ninth",["Mozart’s 41st","Brahms’s First","Dvořák’s Ninth"],"Premiered in Vienna in 1824, when Beethoven was almost totally deaf."],
["Who led the 1959 jazz album «Kind of Blue»?","Miles Davis",["John Coltrane","Dave Brubeck","Charles Mingus"],"Coltrane played on it, but it is Miles Davis’s record: the best-selling jazz album ever."],
["Tempo marking for «very fast»?","Presto",["Adagio","Andante","Largo"],"Largo and adagio are slow; andante is walking pace."],
["How many keys on a standard piano?","88",["76","92","85"],"52 white and 36 black."],
["The last album the Beatles recorded together was…","Abbey Road",["Let It Be","Revolver","Sgt. Pepper"],"Let It Be came out later (1970) but was recorded mostly before Abbey Road (1969)."],
["A perfect fifth has a frequency ratio of…","3:2",["2:1","4:3","5:4"],"2:1 is an octave, 4:3 a fourth, 5:4 a major third."],
["Who scored the film «Interstellar»?","Hans Zimmer",["John Williams","Ennio Morricone","Howard Shore"],"Famous for its church-organ sound."],
["The «K.» in Mozart catalogue numbers stands for…","Köchel",["Konzert","Kapellmeister","Klavier"],"Ludwig von Köchel catalogued Mozart’s works in 1862."],
["A tune you can’t get out of your head is popularly called an…","Earworm",["Echo loop","Hook lock","Mind tune"],"Psychologists call it involuntary musical imagery."]],
people:[
["Who was the first woman to win the Fields Medal (2014)?","Maryam Mirzakhani",["Karen Uhlenbeck","Maryna Viazovska","Emmy Noether"],"Iranian mathematician, Stanford professor, from Tehran."],
["Asghar Farhadi’s first Oscar-winning film was…","A Separation",["The Salesman","About Elly","A Hero"],"He won a second Oscar for The Salesman."],
["Who was the first Iranian to win a Nobel Prize (Peace, 2003)?","Shirin Ebadi",["Narges Mohammadi","Maryam Mirzakhani","Abbas Kiarostami"],"A lawyer and former judge."],
["Anousheh Ansari made history in 2006 as…","The first woman private space explorer",["The first Iranian astronaut on the Moon","Founder of SpaceX","The first woman to command the ISS"],"She flew to the International Space Station."],
["Freddie Mercury was born in Zanzibar with the name…","Farrokh Bulsara",["Fariborz Mehran","Firuz Bahari","Farhad Mehrdad"],"A Parsi family name with Persian roots."],
["Andre Agassi’s father boxed at the Olympics for…","Iran",["Armenia","Greece","Lebanon"],"Emmanuel «Mike» Agassi boxed for Iran in 1948 and 1952."],
["Jensen Huang co-founded which company in 1993?","Nvidia",["AMD","Intel","Qualcomm"],"Its GPUs now power most AI training."],
["Pierre Omidyar, of Iranian parents, founded…","eBay",["PayPal","Craigslist","Etsy"],"Launched as AuctionWeb in 1995."],
["Dara Khosrowshahi, born in Tehran, became Uber’s CEO in 2017 after leading…","Expedia",["Booking.com","Airbnb","Lyft"],"He ran Expedia for twelve years."],
["Zaha Hadid was the first woman to win…","The Pritzker Prize",["The Turner Prize","The Booker Prize","The Stirling Prize"],"Architecture’s top honour, in 2004."],
["Who holds the record for most Ballon d’Or awards?","Lionel Messi",["Cristiano Ronaldo","Michel Platini","Johan Cruyff"],"Eight wins."],
["Taylor Swift’s Eras Tour became…","The highest-grossing tour ever",["The longest tour ever","The first tour on all continents","The first tour streamed live"],"Over $2 billion in ticket sales."],
["Which naturalist, born in 1926, presented «Planet Earth»?","David Attenborough",["Jacques Cousteau","Steve Irwin","Brian Cox"],"His broadcasting career spans more than seven decades."],
["Who became the youngest Nobel laureate, at 17?","Malala Yousafzai",["Greta Thunberg","Emma Watson","Nadia Murad"],"Peace Prize, 2014."],
["Keanu Reeves was born in…","Beirut",["Toronto","Honolulu","Sydney"],"He grew up mainly in Toronto."]],
sport:[
["Ali Daei scored how many goals for Iran, a long-standing world record?","109",["89","120","99"],"Cristiano Ronaldo passed it in 2021."],
["Who broke Ali Daei’s international goals record?","Cristiano Ronaldo",["Lionel Messi","Robert Lewandowski","Harry Kane"],"Against Ireland, September 2021."],
["How many teams played at the 2026 FIFA World Cup?","48",["32","40","36"],"The first with 48 teams, hosted by the USA, Canada and Mexico."],
["Which three countries host the 2030 World Cup?","Spain, Portugal and Morocco",["Uruguay, Argentina and Paraguay","Saudi Arabia, Egypt and Greece","England, Wales and Ireland"],"Three centenary matches will also be played in South America."],
["Where are the 2032 Summer Olympics?","Brisbane",["Doha","Madrid","Istanbul"],"Los Angeles hosts in 2028."],
["Usain Bolt’s 100 m world record is…","9.58 s",["9.63 s","9.69 s","9.72 s"],"Set in Berlin in 2009."],
["Polo is believed to have begun in…","Ancient Persia",["India","Argentina","England"],"Called chowgan; Isfahan’s Naqsh-e Jahan square was a polo ground."],
["The traditional Iranian strength ritual in a «house of strength» is…","Varzesh-e bastani (zurkhaneh)",["Koshti chokhe","Pahlavani boxing","Chowgan"],"Listed by UNESCO in 2010."],
["Hossein Rezazadeh, «the Iranian Hercules», won Olympic gold in…","Weightlifting",["Wrestling","Taekwondo","Judo"],"Gold in Sydney 2000 and Athens 2004."],
["A marathon is how long?","42.195 km",["40 km","42 km","45.1 km"],"The odd distance dates from the 1908 London Olympics."],
["Eliud Kipchoge ran the first sub-2-hour marathon in…","2019",["2016","2021","2014"],"1:59:40 in Vienna; not an official record because of pacers."],
["Which is the oldest tennis tournament?","Wimbledon",["US Open","French Open","Australian Open"],"First held in 1877."],
["The maximum break in snooker is…","147",["155","140","180"],"All 15 reds with blacks, then all the colours."],
["Which two F1 drivers share the record of seven world titles?","Hamilton and Schumacher",["Senna and Prost","Verstappen and Vettel","Fangio and Lauda"],"Michael Schumacher and Lewis Hamilton."],
["In tennis, a score of zero is called…","Love",["Nil","Deuce","Duck"],"Deuce is 40–40."]],
tech:[
["Which 2017 paper introduced the Transformer?","Attention Is All You Need",["Deep Residual Learning","ImageNet Classification","Generative Adversarial Nets"],"From Google researchers; the basis of today’s large language models."],
["RAG stands for…","Retrieval-Augmented Generation",["Random Access Generation","Recursive Agent Graph","Rapid AI Gateway"],"Fetch relevant data and put it in the model’s context."],
["Roughly how much of an English word is one LLM token?","About three quarters",["Exactly one word","One letter","About three words"],"About 100 tokens ≈ 75 words."],
["Which open standard did Anthropic introduce in Nov 2024 for connecting AI to tools?","Model Context Protocol",["OpenAPI","GraphQL","gRPC"],"MCP: a common way for AI apps to reach data and tools."],
["Which tool did Linus Torvalds create in 2005?","Git",["Linux","Mercurial","Docker"],"He started Linux in 1991."],
["Kubernetes was originally created at…","Google",["Microsoft","Red Hat","Amazon"],"Open-sourced in 2014, inspired by Google’s Borg."],
["Moore’s law says transistor counts roughly double every…","Two years",["Six months","Five years","Ten years"],"Gordon Moore, 1965 (revised 1975)."],
["Tim Berners-Lee proposed the World Wide Web at…","CERN",["MIT","Bell Labs","Xerox PARC"],"In 1989."],
["Who wrote what is often called the first computer program?","Ada Lovelace",["Alan Turing","Grace Hopper","Charles Babbage"],"For Babbage’s Analytical Engine, 1843."],
["The basic unit of quantum information is the…","Qubit",["Quark","Q-byte","Quantum bit-pair"],"It can be in a superposition of 0 and 1."],
["When an LLM states something false with confidence, it’s called a…","Hallucination",["Overfit","Drift","Mirage"],"Grounding (e.g. RAG) and evals help reduce it."],
["The first iPhone launched in…","2007",["2005","2009","2010"],"Announced by Steve Jobs in January 2007."]],
arch:[
["CAP theorem: during a network partition you must choose between…","Consistency and availability",["Latency and cost","Partitioning and replication","Durability and speed"],"Eric Brewer’s theorem."],
["PACELC adds: Else (no partition), trade off…","Latency vs consistency",["Cost vs security","Throughput vs durability","Availability vs cost"],"Even without failures, stronger consistency costs latency."],
["The transactional outbox pattern solves…","Dual writes to DB and message broker",["Slow queries","Cache stampedes","Schema migrations"],"Write the event in the same transaction, publish later from the outbox table."],
["In a saga, a failed step is undone by…","Compensating actions",["A two-phase commit","A database rollback across services","Retrying forever"],"Each step has a business-level undo."],
["CQRS separates…","Read and write models",["Code and config","Queues and streams","Clients and servers"],"Command Query Responsibility Segregation."],
["The strangler fig pattern is a way to…","Replace a legacy system gradually",["Throttle traffic","Encrypt data at rest","Shard a database"],"Named by Martin Fowler after a vine that slowly replaces its host tree."],
["Conway’s law says system design mirrors…","The organisation’s communication structure",["The database schema","The cloud provider","The deployment pipeline"],"Hence the «inverse Conway manoeuvre»."],
["A circuit breaker…","Stops calls to a failing dependency for a while",["Limits CPU usage","Splits traffic for A/B tests","Encrypts traffic"],"Fail fast, recover, then half-open to test."],
["The bulkhead pattern…","Isolates resources so one failure can’t sink everything",["Batches database writes","Caches responses at the edge","Compresses messages"],"Named after ship compartments."],
["Consistent hashing is useful because adding a node…","Moves only a small share of keys",["Never moves any keys","Doubles throughput","Removes hot keys"],"About 1/n of keys move instead of nearly all."],
["A Bloom filter can give…","False positives, never false negatives",["False negatives, never false positives","Exact answers","Sorted results"],"Great for «definitely not here» checks."],
["An SLO of 99.9% allows roughly how much downtime in 30 days?","43 minutes",["4 minutes","4 hours","9 hours"],"30 × 24 × 60 × 0.001 ≈ 43.2 minutes: your error budget."],
["The C4 model’s four levels are Context, Containers, Components and…","Code",["Clusters","Cloud","Connectors"],"By Simon Brown."],
["Which is NOT one of the four DORA metrics?","Story points delivered",["Deployment frequency","Lead time for changes","Change failure rate"],"The fourth is time to restore service."],
["Event sourcing stores…","Every change as an event; state is derived",["Only the latest state","Events in a cache","Snapshots only"],"You can rebuild state by replaying the log."],
["A canary release…","Sends a small share of traffic to the new version first",["Runs two full environments","Deploys at night","Deletes old versions"],"Blue/green swaps entire environments."],
["Backpressure means…","Slowing producers when consumers can’t keep up",["Retrying failed requests","Compressing payloads","Rolling back deploys"],"It prevents unbounded queues."],
["Little’s law: L = …","λW",["λ/W","W/λ","λ + W"],"Items in system = arrival rate × time in system."],
["Two-phase commit’s main weakness is…","Blocking if the coordinator fails",["It can’t span two databases","It is eventually consistent","It needs a message broker"],"Participants can hang waiting for a decision."],
["An idempotency key lets clients…","Retry safely without duplicates",["Skip authentication","Cache responses forever","Choose a server"],"Classic for payment APIs."],
["Why watch p99 latency rather than the average?","Averages hide the slow tail users feel",["p99 is cheaper to compute","It always equals the median","Averages are illegal in SLOs"],"At scale, many users hit the tail."]],
know:[
["The English word «paradise» comes from Old Persian for…","A walled garden",["A golden city","Heaven above","A river delta"],"Pairidaeza, via Greek paradeisos."],
["«Checkmate» comes from Persian «shah mat», meaning…","The king is helpless",["The game is over","The queen is taken","Long live the king"],"Chess reached Europe through Persia and the Arab world."],
["Where is the Cyrus Cylinder kept?","The British Museum",["The Louvre","The National Museum of Iran","The Met"],"Made after Cyrus took Babylon in 539 BCE."],
["Which words come from the name and book of al-Khwarizmi?","Algorithm and algebra",["Almanac and alcohol","Zero and cipher","Alchemy and chemistry"],"A Persian mathematician at Baghdad’s House of Wisdom."],
["Nowruz begins at…","The spring equinox",["The winter solstice","The first new moon of spring","1 January"],"Celebrated by some 300 million people."],
["Yalda night celebrates…","The longest night of the year",["The first snow","The harvest moon","The new year"],"The winter solstice: pomegranates, watermelon and Hafez."],
["How many hearts does an octopus have?","Three",["One","Two","Eight"],"Two pump blood to the gills, one to the body."],
["Which is longer on Venus?","A day",["A year","They’re equal","Neither: Venus doesn’t rotate"],"It rotates very slowly, and backwards."],
["Which existed first?","Teaching at Oxford",["The Aztec city of Tenochtitlan","Both at the same time","Neither existed before 1500"],"Oxford teaching by 1096; Tenochtitlan was founded in 1325."],
["Cleopatra lived closer in time to…","The Moon landing",["The building of the Great Pyramid","Both equally","Neither"],"The pyramid was ~2,500 years old in her time."],
["Which is a berry, botanically?","Banana",["Strawberry","Raspberry","Blackberry"],"Strawberries and raspberries are not true berries."],
["The shortest war in history lasted about…","40 minutes",["4 hours","2 days","1 week"],"Anglo-Zanzibar War, 1896."],
["Which appeared on Earth first?","Sharks",["Trees","Dinosaurs","Flowers"],"Sharks are older than trees by tens of millions of years."],
["Scotland’s national animal is the…","Unicorn",["Red deer","Golden eagle","Highland cow"],"A heraldic symbol since the 1300s."],
["What is Iran’s highest peak?","Damavand",["Alvand","Sabalan","Dena"],"About 5,600 m: the highest volcano in Asia."],
["What makes the sky blue?","Rayleigh scattering",["Ocean reflection","Ozone colour","Water vapour"],"Air scatters short blue wavelengths more."],
["Who mapped the «forgetting curve» in 1885?","Hermann Ebbinghaus",["William James","Ivan Pavlov","Sigmund Freud"],"Spaced review flattens it; that’s why this app repeats things."],
["Why does the Eiffel Tower grow in summer?","Thermal expansion of its iron",["Ground swelling","Paint layers","Wind pressure"],"Up to about 15 cm taller."],
["Honey found in ancient Egyptian tombs was…","Still edible",["Turned to stone","Toxic","Turned into wine"],"Low water and high acidity stop bacteria."],
["Words like bazaar, caravan and jasmine reached English from…","Persian",["Hindi","Turkish","Arabic"],"Also pyjama, kiosk, lilac and spinach."]],
week:[
["Which exchange did Anthropic list on in November 2026?","Nasdaq",["NYSE","London Stock Exchange","Euronext"],"Its IPO was reported as heavily oversubscribed. Snapshot as of 30 Nov 2026."],
["The US nationwide ground stop of 13 November 2026 was caused by a failure in…","Air-traffic telecommunications",["Jet fuel supply","Weather radar","Pilot rostering"],"It hit 17 of the FAA’s 22 regional control centres."],
["The November 2026 global Microsoft 365 outage was traced to…","A software defect introduced months earlier",["A cyber-attack","An undersea cable cut","A power cut"],"The bug, introduced in July, surfaced when traffic rose and capacity dropped. A lesson in latent failures."],
["The UN climate conference in November 2026 was…","COP31",["COP29","COP30","COP32"],"Reports said a global electrification push stalled there."],
["Which court ruled in November 2026 that Myanmar committed genocide against the Rohingya?","International Court of Justice",["International Criminal Court","European Court of Human Rights","UN Human Rights Council"],"The UN’s top court, in The Hague."],
["Who heads the International Energy Agency?","Fatih Birol",["Kristalina Georgieva","Amin Nasser","Ngozi Okonjo-Iweala"],"In November 2026 he said the Iran war caused the largest-ever disruption to oil and gas trade."],
["Who did Zelensky appoint at the end of November 2026 to lead Ukraine’s peace-talk delegation?","Rustem Umerov",["Andriy Yermak","Dmytro Kuleba","Denys Shmyhal"],"Reported on 29 November 2026."]]
};

/* Talking points: [title, fact, conversation hook] */
const F=[
["Paradise is Persian","«Paradise» comes from the Old Persian pairidaeza, a walled garden. Persian gardens shaped the idea of heaven in many languages.","Ask: what’s a word you use every day with a surprising origin?"],
["The spotlight effect","People overestimate how much others notice them. In a 2000 study, students in an embarrassing T-shirt guessed half the room noticed; far fewer did.","Use it: the room is thinking about itself, not you. Say the thing."],
["The Ben Franklin effect","Asking someone for a small favour tends to make them like you more, not less.","Try: ask a colleague for a quick recommendation this week."],
["The pratfall effect","A competent person becomes more likeable after a small, human slip.","Share a small mistake with a laugh; it builds trust."],
["Peak-end rule","We judge experiences mostly by their most intense moment and how they end.","End meetings and evenings on a high note."],
["The IKEA effect","We value things more when we helped build them.","Invite people to shape a plan, not just approve it."],
["Zeigarnik effect","Unfinished tasks stick in memory better than finished ones.","Stop a story at the cliffhanger and let people ask for more."],
["Frequency illusion","Once you notice something new, you suddenly see it everywhere. Your attention changed, not the world.","Ask: what have you started noticing everywhere lately?"],
["Octopus brains","An octopus has three hearts, blue blood, and most of its neurons in its arms.","Ask: if you could have one animal superpower, which?"],
["Oxford vs the Aztecs","Teaching at Oxford existed by 1096, before the Aztec city of Tenochtitlan was founded in 1325.","Great opener for a ‘history is weirder than you think’ chat."],
["Cleopatra and the Moon","Cleopatra lived closer in time to the Moon landing than to the building of the Great Pyramid.","Ask: what historical pair would surprise people?"],
["Polo’s Persian roots","Polo (chowgan) started in ancient Persia. Isfahan’s Naqsh-e Jahan square still has its stone goalposts.","Ask: what sport would you bring back from history?"],
["Freddie’s roots","Freddie Mercury was born Farrokh Bulsara in Zanzibar to a Parsi family with Persian roots.","Ask: which artist’s backstory surprised you?"],
["Algorithms are Persian","«Algorithm» comes from the name of al-Khwarizmi, a Persian mathematician of the 800s. «Algebra» comes from his book.","Perfect for a tech table: every developer uses a Persian’s name daily."],
["Name repetition","Saying someone’s name once early in a conversation helps you remember it and makes them feel noticed.","Try it with the next new person you meet."],
["The 3-second pause","After someone finishes speaking, a short pause before replying often draws out the most interesting part.","Try one deliberate pause in your next conversation."],
["Why the sky is blue","Air scatters short blue light far more than red. At sunset, light crosses more air, so mostly reds survive.","Easy to explain to kids, and adults love it too."],
["Earworms","About 90% of people get a song stuck at least weekly. Chewing gum or a short anagram puzzle can help break the loop.","Ask: what song gets stuck in your head?"],
["Shortest war","The Anglo-Zanzibar War of 1896 lasted roughly 38 to 45 minutes.","A great pub-quiz fact."],
["Honey that lasts","Archaeologists have found honey in Egyptian tombs that was still edible after thousands of years.","Ask: what’s the oldest thing you’ve eaten?"],
["The doorway effect","Walking through a doorway can make you forget what you came for: the brain files memories by ‘event’.","Everyone has done this; great relatable opener."],
["Sleep consolidates","During deep sleep the brain replays the day’s learning. Learning on the evening commute, then sleeping, is a strong pair.","Ask: are you a morning or evening learner?"]];

/* Estimation: [question, answer, unit, explanation, skill] */
const E=[
["How tall is Mount Damavand?",5610,"m","About 5,610 m: the highest volcano in Asia.","know"],
["Straight-line distance from London to Tehran?",4400,"km","Roughly 4,400 km as the crow flies.","know"],
["How many bones in the adult human body?",206,"bones","Babies are born with about 300; many fuse.","know"],
["How many seconds in a day?",86400,"s","24 × 60 × 60.","know"],
["Population of Iran?",90000000,"people","Around 90 million.","know"],
["How many member states does the UN have?",193,"states","Plus two observer states.","know"],
["Earth’s circumference at the equator?",40075,"km","About 40,000 km.","know"],
["Speed of sound in air at 20 °C?",343,"m/s","About 1,235 km/h.","know"],
["Downtime allowed per year at 99.99% availability?",52.6,"minutes","525,600 minutes × 0.0001 ≈ 52.6 minutes.","arch"],
["10 million requests per day is about how many per second on average?",116,"req/s","10,000,000 / 86,400 ≈ 116. Plan for peaks of 3–10× that.","arch"],
["How many couplets are in the Shahnameh, roughly?",50000,"couplets","About 50,000.","poet"],
["Length of the River Thames?",346,"km","About 346 km from the Cotswolds to the North Sea.","know"],
["How many words does a typical adult English speaker know?",30000,"words","Estimates range around 20,000–35,000.","know"],
["Read 1 GB sequentially from a modern SSD: how many milliseconds?",500,"ms","At ~2 GB/s, about half a second. RAM is ~10× faster.","arch"]];

/* Anagrams: [word, clue, skill] */
const AN=[["CACHE","Fast copy of data kept close to where it’s used","arch"],["QUEUE","First in, first out","arch"],["SHARD","A horizontal slice of a database","arch"],["REPLICA","A copy of the data on another node","arch"],["LATENCY","Time taken for one request","arch"],["SCHEMA","The structure of your data","arch"],["TOKEN","A chunk of text an LLM reads","tech"],["VECTOR","An embedding is one of these","tech"],["CANARY","Release to a few users first","arch"],["BACKOFF","Wait longer between each retry","arch"],["PROXY","Sits between client and server","arch"],["MUTEX","Only one thread at a time","tech"],["GATEWAY","Single entry point for APIs","arch"],["TENANT","One customer in a SaaS system","arch"],["AGENT","An LLM that picks its own next step","tech"],["KAFKA","A distributed event log, named after a writer","arch"]];

