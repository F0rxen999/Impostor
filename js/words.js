// Baza haseł. Jedna linia = jedno hasło w formacie:  Hasło | podpowiedź | emoji
//
// Podpowiedź i emoji widzi tylko impostor, więc mają naprowadzać, a nie zdradzać.
// Pizza z emoji 🍕 to żadna zabawa; pizza z emoji 📦 już tak.
//
// `icon` to nazwa ikony z js/icons.js. `off: true` = kategoria domyślnie odznaczona.

const RAW = [
  {
    id: 'jedzenie', name: 'Jedzenie', icon: 'pizza', words: `
Pizza | Dostawa | 📦
Sushi | Pałeczki | 🥢
Kebab | Budka | 🌙
Rosół | Niedzielny obiad | 👵
Schabowy | Panierka | 🔨
Lody | Upał | ☀️
Pierogi | Wigilia | 🎄
Bigos | Kapusta | 🫕
Pączek | Lukier | 📅
Spaghetti | Sos | 🇮🇹
Burger | Bułka | 🐄
Frytki | Fast food | 🧂
Jajecznica | Śniadanie | 🐔
Kanapka | Drugie śniadanie | 🎒
Pomidorowa | Zupa | 🔴
Żurek | Wielkanoc | 🐣
Czekolada | Kakao | 💝
Tort | Świeczki | 🎉
Popcorn | Kino | 🎬
Ogórek kiszony | Słoik | 🫙
Chipsy | Chrupanie | 🛋️
Parówka | Wędlina | ❓
Ser żółty | Dziury | 🐭
Chleb | Piekarnia | 🌾
Masło | Smarowanie | 🔪
Banan | Żółte | 🐒
Cola | Bąbelki | 🧊
Herbata | Torebka | 🇬🇧
Kawa | Kofeina | 😴
Ryż | Azja | 🇨🇳
Sernik | Ciasto | ⚔️
Szarlotka | Cynamon | 🍏
Placki ziemniaczane | Ziemniaki | 🥔
Naleśniki | Dżem | 🤹
Gofry | Bita śmietana | 🌊
Zapiekanka | Pieczarki | 🥖
Owsianka | Płatki | 🏃
Jogurt | Nabiał | 🥄
Kefir | Fermentowane | 🤕
Kiełbasa | Ognisko | 🔥
Boczek | Wieprzowina | 🐖
Stek | Wołowina | 🤠
Karp | Wanna | 🛁
Krewetki | Owoce morza | 🌊
Sałatka jarzynowa | Majonez | 🎄
Cebula | Łzy | 😭
Czosnek | Przyprawa | 🧛
Truskawki | Czerwony owoc | 👒
Arbuz | Lato | 🏖️
Cytryna | Kwaśne | 😖
Brzoskwinia | Owoc z pestką | 😏
Ananas | Tropiki | 🏝️
Awokado | Zielone | 🥑
Miód | Pszczoły | 🐻
Ketchup | Pomidory | 👕
Musztarda | Do kiełbasy | 🌭
Oscypek | Góry | ⛰️
Kisiel | Deser | 🧒
Zupka chińska | Student | 🎓
Wata cukrowa | Wesołe miasteczko | 🎡
Guma do żucia | Pod ławką | 🫧
Hot-dog | Stacja | ⛽
Gołąbki | Zawijanie | 🌯
Kotlet mielony | Stołówka | 🏫
Barszcz czerwony | Uszka | 🎄
Krokiety | Panierka | 🥖
Kopytka | Sos | 🐴
Pyzy | Kluski | ⚪
Racuchy | Jabłka | 👵
Kaszanka | Grill | ⚫
Golonka | Piwo | 🍺
Flaki | Zupa | 🐄
Zupa ogórkowa | Kwaśne | 🥒
Chłodnik | Lato | 💗
Grochówka | Wojsko | 🪖
Mizeria | Śmietana | 🥗
Kluski śląskie | Dziurka | 🕳️
Śledź | Wódka | 🐟
Tatar | Surowe | 🥚
Pasztet | Kanapka | 🍞
Smalec | Skwarki | 🐷
Paluszki | Słone | 🥨
Precel | Supeł | 🪢
Bajgiel | Dziura | 🍩
Croissant | Francja | 🥐
Lasagne | Warstwy | 📚
Ravioli | Nadzienie | 🇮🇹
Tacos | Meksyk | 🌮
Burrito | Tortilla | 🌯
Nachos | Ser | 🎬
Pad thai | Orzeszki | 🥜
Ramen | Bulion | 🍜
Curry | Ostre | 🌶️
Falafel | Ciecierzyca | 🧆
Hummus | Pasta | 🥙
Kimchi | Kapusta | 🇰🇷
Gyros | Grecja | 🥙
Kurczak z rożna | Rożno | 🔄
Nuggetsy | Kurczak | 📦
Skrzydełka | Ostry sos | 🍗
Rogal świętomarciński | Listopad | 🐴
Makowiec | Święta | ⚫
Piernik | Toruń | ❤️
Faworki | Tłusty czwartek | 🎀
Babka | Wielkanoc | 🐣
Drożdżówka | Piekarnia | 🌀
Eklerka | Krem | ⚡
Tiramisu | Kawa | 🇮🇹
Brownie | Czekolada | 🟫
Muffinka | Papilotka | 🧁
Budyń | Mleko | 🍮
Galaretka | Trzęsie się | 🫨
Kukurydza | Kolby | 🌽
Ziemniaki | Obiad | 🥔
Marchewka | Królik | 🐰
Brokuł | Drzewko | 🌳
Grzyby | Las | 🧺
Ogórek | Zielone | 🥒
Pomarańcza | Witamina C | 🍊
Jabłko | Sad | 🍎
Winogrona | Kiść | 🍇
Wiśnie | Pestki | 🍒
Kokos | Palma | 🌴
Mango | Tropiki | 🌴
Orzechy | Wiewiórka | 🐿️
Pistacje | Zielone | 🥜
Lemoniada | Lato | 🍋
Kompot | Babcia | 🫙
Sok pomarańczowy | Śniadanie | 🧃
Woda gazowana | Bąbelki | 💧
Mleko | Krowa | 🥛
Kakao | Kubek | ☕
Energetyk | Puszka | ⚡
Majonez | Sałatka | 🥚
Sól | Przyprawa | 🧂
Cukier | Słodkie | 🍬
Pieprz | Kichanie | 🤧` },

  {
    id: 'zwierzeta', name: 'Zwierzęta', icon: 'paw', words: `
Pies | Smycz | 🦴
Kot | Kuweta | 📦
Żyrafa | Szyja | 🌳
Kura | Jajka | 🥚
Świnia | Błoto | 🥓
Pszczoła | Królowa | 🌻
Komar | Bzyczenie | 🩸
Mysz | Pułapka | 🧀
Wąż | Jad | 🍎
Słoń | Afryka | 🥜
Rekin | Ocean | 🏄
Pingwin | Lód | 🧊
Małpa | Banany | 🍌
Krowa | Łaty | 🥛
Koń | Podkowa | 🏇
Złota rybka | Akwarium | 🫧
Pająk | Sieć | 🕸️
Wilk | Wataha | 🌕
Niedźwiedź | Zimowy sen | 🍯
Delfin | Morze | 🏊
Motyl | Skrzydła | 🌸
Żaba | Staw | 👑
Lis | Chytrość | 🍇
Sowa | Noc | 🌙
Biedronka | Kropki | 🛒
Ślimak | Dom na plecach | 🏠
Jeż | Kolce | 🍂
Chomik | Klatka | 🎡
Papuga | Powtarzanie | 🏴‍☠️
Zebra | Paski | 🚸
Lew | Grzywa | 👑
Wiewiórka | Zapasy | 🌰
Krokodyl | Gad | 👜
Hipopotam | Rzeka | 🛁
Wielbłąd | Garb | 🏜️
Panda | Bambus | 🎋
Koala | Eukaliptus | 🌿
Leniwiec | Powolny | 🐌
Bóbr | Tama | 🪵
Szop pracz | Śmietnik | 🗑️
Nietoperz | Do góry nogami | 🧛
Dzik | Osiedle | 🌰
Jeleń | Poroże | 🎄
Zając | Uszy | 🥕
Szczur | Kanały | 👨‍🍳
Gołąb | Parapet | 🚗
Łabędź | Jezioro | 🩰
Kaczka | Gumowa | 🛁
Orzeł | Godło | 🪙
Bocian | Dostawa | 👶
Flaming | Różowy | 🍹
Paw | Ogon | 🪭
Żółw | Skorupa | 🍕
Kameleon | Ukrywanie | 🎨
Dinozaur | Meteoryt | ☄️
Wieloryb | Ogromny | 🌊
Ośmiornica | Macki | 8️⃣
Krab | Bokiem | 🏖️
Mrówka | Owad | 🧺
Osa | Żądło | 🥤
Owca | Wełna | 🧶
Koza | Broda | 🏔️
Osioł | Upór | 🧅
Kret | Kopiec | ⛳
Tygrys | Paski | 🐅
Gepard | Szybki | 💨
Lampart | Cętki | 🌳
Ryś | Pędzelki | 👂
Goryl | Klatka piersiowa | 🦍
Szympans | Banany | 🍌
Kangur | Torba | 🦘
Struś | Głowa w piasku | 🏜️
Nosorożec | Róg | 🛡️
Bawół | Stado | 🐃
Łoś | Łopaty | 🌲
Sarna | Łąka | 🌿
Borsuk | Nora | 🕳️
Kuna | Samochód | 🚗
Fretka | Długa | 🧦
Świnka morska | Klatka | 🥕
Królik | Uszy | 🥕
Kanarek | Śpiew | 🎶
Wróbel | Okruszki | 🍞
Kruk | Czarny | ⚫
Sroka | Błyskotki | 💍
Dzięcioł | Stukanie | 🌳
Kukułka | Zegar | 🕰️
Jaskółka | Wiosna | 🌸
Mewa | Frytki | 🍟
Pelikan | Dziób | 🪣
Koliber | Malutki | 🌺
Indyk | Święto | 🇺🇸
Kogut | Budzik | ⏰
Gęś | Pierze | 🪶
Kaczka dziwaczka | Wierszyk | 📖
Foka | Klaskanie | 👏
Mors | Wąsy | 🧊
Niedźwiedź polarny | Biały | ❄️
Wydra | Rzeka | 🌊
Meduza | Parzy | 🌊
Rozgwiazda | Ramiona | ⭐
Konik morski | Ojciec | 🌊
Płaszczka | Płaska | 🏖️
Piranie | Zęby | 🦷
Węgorz | Śliski | 🐍
Szczupak | Wędka | 🎣
Jaszczurka | Ogon | 🪨
Gekon | Ściana | 🧱
Anakonda | Dusi | 🌿
Kobra | Flet | 🪈
Skorpion | Kolec | 🏜️
Kleszcz | Trawa | 🌾
Pchła | Swędzi | 🐕
Wesz | Szkoła | 💇
Karaluch | Przetrwa | ☢️
Mucha | Brzęczy | 🗞️
Konik polny | Skacze | 🌾
Świetlik | Świeci | ✨
Trzmiel | Puchaty | 🌸
Chrabąszcz | Maj | 🌳
Dżdżownica | Deszcz | 🌧️
Pancernik | Kulka | ⚪
Mrówkojad | Język | 👅
Lemur | Madagaskar | 🌴
Surykatka | Warta | 👀
Hiena | Śmiech | 😂
Kapibara | Spokój | 🧘
Alpaka | Wełna | 🧶
Lama | Pluje | 💦
Jak | Tybet | 🏔️` },

  {
    id: 'przedmioty', name: 'Przedmioty', icon: 'lamp', words: `
Telefon | Ekran | 🔋
Lustro | Odbicie | 👸
Zegar | Czas | 🐦
Portfel | Kieszeń | 💸
Pilot | Telewizor | 📺
Parasol | Deszcz | 🌧️
Laptop | Praca zdalna | 💼
Lodówka | Kuchnia | 🌙
Długopis | Pisanie | ✍️
Papier toaletowy | Pandemia | 🧻
Klucze | Drzwi | 🚪
Okulary | Wzrok | 🤓
Plecak | Szkoła | 🏔️
Krzesło | Siedzenie | 👕
Widelec | Sztućce | 🍝
Szczoteczka | Dwa razy dziennie | 🦷
Gąbka | Zmywanie | 🍍
Słuchawki | Muzyka | 🎵
Łóżko | Sen | 💤
Dywan | Podłoga | 🧞
Lampa | Światło | 🧞
Ręcznik | Wycieranie | 🏖️
Mydło | Mycie rąk | 🫧
Skarpetki | Zaginiona para | 🩴
Kubek | Ucho | ☕
Nożyczki | Cięcie | 💇
Kalkulator | Liczenie | 🔢
Głośnik | Głośno | 🔊
Karta płatnicza | Zbliżenie | 💳
Zapalniczka | Ogień | 🔥
Miotła | Wiedźma | 🧙
Odkurzacz | Sprzątanie | 🙀
Pralka | Wirowanie | 🧦
Żelazko | Gorące | 👔
Suszarka | Włosy | 💇‍♀️
Mikrofalówka | Podgrzewanie | ⏲️
Czajnik | Gwizd | ♨️
Toster | Wyskakuje | 🍞
Garnek | Pokrywka | 👨‍🍳
Nóż | Ostre | 🔪
Wiertarka | Remont | 😡
Młotek | Gwóźdź | 🔨
Drabina | Wysoko | 🐈‍⬛
Gaśnica | Pożar | 🚒
Latarka | Ciemność | 🏕️
Drukarka | Nie działa | 🤬
Klawiatura | Okruszki | ⌨️
Mikrofon | Karaoke | 🎤
Gitara | Struny | 🏕️
Poduszka | Zimna strona | 🪶
Budzik | Drzemka | ⏰
Walizka | Kółka | ✈️
Choinka | Igły | 🎁
Grabie | Liście | 🍂
Taczka | Budowa | 🧱
Wentylator | Upał | 🌀
Kostka Rubika | Kolory | 🟥
Szachownica | Król | ♟️
Namiot | Biwak | 🏕️
Dzwonek | Przerwa | 🔔
Telewizor | Salon | 📺
Konsola | Pad | 🎮
Powerbank | Bateria | 🔋
Ładowarka | Kabel | 🔌
Przedłużacz | Gniazdka | 🔌
Pendrive | Pliki | 💾
Router | Wi-Fi | 📶
Smartwatch | Nadgarstek | ⌚
Aparat | Zdjęcia | 📸
Tablet | Ekran | 📱
Kamera | Nagranie | 🎥
Ołówek | Gumka | ✏️
Linijka | Centymetry | 📏
Zszywacz | Biuro | 📎
Spinacz | Papier | 🖇️
Taśma klejąca | Paczka | 📦
Kredki | Kolory | 🌈
Zeszyt | Kratka | 📓
Kalendarz | Daty | 📅
Koperta | List | ✉️
Szuflada | Biurko | 🗄️
Szafa | Ubrania | 👗
Wieszak | Kurtka | 🧥
Kanapa | Salon | 🛋️
Fotel | Bujany | 🪑
Stół | Obiad | 🍽️
Firanka | Okno | 🪟
Kołdra | Ciepło | 🛏️
Materac | Dmuchany | 💨
Wanna | Piana | 🛁
Prysznic | Woda | 🚿
Sedes | Deska | 🚽
Zmywarka | Naczynia | 🍽️
Patelnia | Smażenie | 🍳
Łyżka | Zupa | 🥄
Talerz | Obiad | 🍽️
Durszlak | Dziurki | 🍝
Tarka | Ser | 🧀
Otwieracz | Kapsel | 🍺
Termos | Ciepła herbata | ☕
Bidon | Rower | 🚲
Lunchbox | Szkoła | 🍱
Śrubokręt | Śrubki | 🔩
Piła | Drewno | 🪵
Kombinerki | Drut | 🔧
Taśma miernicza | Metry | 📐
Łopata | Ogród | 🌱
Wąż ogrodowy | Podlewanie | 💧
Kosiarka | Trawnik | 🌿
Grill | Kiełbaski | 🔥
Leżak | Plaża | ☀️
Hamak | Drzewa | 🌳
Sanki | Zima | ❄️
Hulajnoga elektryczna | Wypożyczalnia | 🛴
Kask | Głowa | ⛑️
Rękawiczki | Zima | 🧤
Szalik | Szyja | 🧣
Czapka | Głowa | 🧢
Pasek | Spodnie | 👖
Krawat | Garnitur | 👔
Zegarek | Godzina | ⌚
Pierścionek | Zaręczyny | 💍
Perfumy | Zapach | 🌸
Szminka | Usta | 💄
Grzebień | Włosy | 💇
Maszynka do golenia | Broda | 🪒
Plaster | Skaleczenie | 🩹
Termometr | Gorączka | 🤒
Strzykawka | Igła | 💉
Świeczka | Płomień | 🕯️
Zapałki | Pudełko | 🔥
Klocki | Budowanie | 🧱
Pluszak | Przytulanie | 🧸
Piłka | Kopanie | ⚽` },

  {
    id: 'miejsca', name: 'Miejsca', icon: 'pin', words: `
Więzienie | Kraty | ⛓️
Szpital | Lekarze | 🩺
Kościół | Msza | 🔔
Lotnisko | Samoloty | 🧳
Plaża | Parawan | 🩴
Las | Drzewa | 🍄
Siłownia | Ciężary | 💪
Kino | Film | 🍿
Szkoła | Dzwonek | ✏️
Cmentarz | Znicze | 🕯️
Zoo | Wybieg | 🎟️
Apteka | Recepta | 🐍
Biblioteka | Książki | 🤫
Basen | Czepek | 🩱
Stacja paliw | Hot-dog | 🚗
Poczta | Awizo | 📨
Sąd | Młotek | ⚖️
Teatr | Kurtyna | 🎭
Kasyno | Hazard | 🎲
Cyrk | Namiot | 🤡
Sauna | Gorąco | 🥵
Fryzjer | Włosy | ✂️
Stadion | Szalik | 📣
Muzeum | Nie dotykać | 🗿
Piekarnia | Bułki | 🌅
Biuro | Praca | 📎
Hotel | Śniadanie | 🛎️
Dworzec | Peron | 🚂
Park | Ławka | 🦆
Plac zabaw | Piaskownica | 🤕
Winda | Piętra | 🔼
Piwnica | Słoiki | 🔦
Strych | Kurz | 📦
Balkon | Mieszkanie | 🪴
Garaż | Samochód | 🎸
Bunkier | Beton | 🪖
Metro | Tłok | 🚇
Jaskinia | Echo | 🦇
Pustynia | Piasek | 🐪
Wulkan | Erupcja | 💥
Bezludna wyspa | Jedna rzecz | 🥥
Latarnia morska | Morze | ⛵
Zamek | Fosa | 👻
Laboratorium | Fartuch | 🧪
Warsztat samochodowy | Będzie drogo | 🔧
Ikea | Meble | 🛋️
Urząd | Numerek | 🗂️
Przedszkole | Leżakowanie | 🧸
Działka | Grill | 🥒
Wesele | Koperta | 💃
Siedziba ZUS | Składka | 🧾
Dentysta | Zęby | 🦷
Stok narciarski | Wyciąg | ⛷️
Stacja kosmiczna | Nieważkość | 🧑‍🚀
Tor kartingowy | Kask | 🏁
Escape room | Zagadki | 🗝️
Akademik | Wspólna kuchnia | 🍜
Komisariat | Zeznania | 🍩
Supermarket | Koszyk | 🛒
Galeria handlowa | Sklepy | 🛍️
Bazar | Targowanie | 🥕
Restauracja | Menu | 🍽️
Kawiarnia | Latte | ☕
Bar mleczny | Tanio | 🥛
Pub | Piwo | 🍺
Klub | Muzyka | 🪩
Kręgielnia | Kule | 🎳
Aquapark | Zjeżdżalnia | 💦
Wesołe miasteczko | Karuzela | 🎡
Lodowisko | Łyżwy | ⛸️
Kemping | Przyczepa | 🏕️
Schronisko górskie | Szlak | 🥾
Molo | Spacer | 🌊
Port | Statki | ⚓
Wyspa | Woda | 🏝️
Dżungla | Liany | 🌴
Bagno | Błoto | 🐸
Łąka | Kwiaty | 🌼
Pole kukurydzy | Labirynt | 🌽
Gospodarstwo | Zwierzęta | 🚜
Stajnia | Siano | 🐴
Ul | Miód | 🐝
Akwarium | Szyba | 🐠
Planetarium | Gwiazdy | 🌌
Obserwatorium | Teleskop | 🔭
Ratusz | Burmistrz | 🏛️
Sejm | Posłowie | 🏛️
Ambasada | Wiza | 🛂
Bank | Kredyt | 🏦
Lombard | Zastaw | 💍
Pralnia | Pranie | 🧺
Myjnia | Piana | 🚗
Parking | Miejsce | 🅿️
Autostrada | Bramki | 🛣️
Rondo | Kółko | 🔄
Most | Rzeka | 🌉
Tunel | Ciemno | 🚇
Przystanek | Autobus | 🚏
Pociąg | Wagon | 🚆
Samolot | Okno | ✈️
Statek wycieczkowy | Morze | 🚢
Łazienka | Lustro | 🪞
Kuchnia | Gotowanie | 🍳
Sypialnia | Łóżko | 🛏️
Korytarz | Drzwi | 🚪
Toaleta | Kolejka | 🚻
Przebieralnia | Zasłonka | 👕
Gabinet lekarski | Recepta | 🩺
Porodówka | Dziecko | 👶
Salon tatuażu | Igła | 🖋️
Salon gier | Automaty | 🕹️
Studio nagrań | Mikrofon | 🎙️
Wybieg dla psów | Patyk | 🐕
Ogród botaniczny | Rośliny | 🌿
Sklep zoologiczny | Karma | 🐹
Kwiaciarnia | Bukiet | 💐
Księgarnia | Półki | 📚
Antykwariat | Stare | 📜
Sklep z pamiątkami | Magnes | 🧲
Czytelnia | Cisza | 🤫
Pokój nauczycielski | Kawa | ☕
Szatnia | Wieszaki | 🧥
Boisko | Bramki | ⚽` },

  {
    id: 'zawody', name: 'Zawody', icon: 'briefcase', words: `
Lekarz | Szpital | 🩺
Nauczyciel | Wakacje | 🍎
Strażak | Pożar | 🐈
Policjant | Mandat | 🍩
Kucharz | Kuchnia | 🔥
Fryzjer | Plotki | 💈
Hydraulik | Rury | 🍄
Elektryk | Prąd | ⚡
Kierowca autobusu | Przystanek | 🎫
Pilot | Chmury | 🧑‍✈️
Programista | Komputer | 🐛
Youtuber | Subskrypcja | 🔔
Influencer | Współpraca | 🤳
Ksiądz | Kolęda | ⛪
Prawnik | Paragraf | 👔
Sędzia piłkarski | Gwizdek | 🟨
Kurier | Nie zastałem | 📦
Listonosz | Listy | 🐕
Dentysta | Znieczulenie | 🪥
Weterynarz | Pacjent gryzie | 🐾
Rolnik | Traktor | 🚜
Górnik | Barbórka | ⛏️
Taksówkarz | Kurs | 🚖
Barman | Shaker | 🍸
Kelner | Napiwek | 🍽️
Aktor | Czerwony dywan | 🎭
DJ | Impreza | 🎛️
Fotograf | Uśmiech | 📸
Astronauta | Kombinezon | 🌕
Detektyw | Lupa | 🕵️
Magik | Rękaw | 🐇
Klaun | Balony | 🎈
Ochroniarz | Nie wejdziesz | 🕶️
Budowlaniec | Kask | 🧱
Architekt | Makieta | 📐
Psycholog | Kozetka | 🛋️
Notariusz | Pieczątka | 🖋️
Księgowa | Rozliczenie | 🧮
Polityk | Obietnice | 🗳️
Prezydent | Kadencja | 🏛️
Trener personalny | Jeszcze jedno | 🏋️
Ratownik | Wieża | 🛟
Rybak | Sieci | 🎣
Stewardesa | Wyjście awaryjne | ✈️
Tatuażysta | Na zawsze | 🐉
Krawcowa | Igła | 🧵
Zegarmistrz | Mechanizm | 🔍
Ogrodnik | Sekator | 🌹
Kominiarz | Dach | 🍀
Kanar | Bilety do kontroli | 🚋
Wróżka | Przyszłość | 🔮
Szpieg | Fałszywe imię | 🕶️
Pielęgniarka | Zastrzyk | 💉
Chirurg | Skalpel | 🔪
Farmaceuta | Recepta | 💊
Okulista | Litery | 👁️
Fizjoterapeuta | Masaż | 💆
Kosmetyczka | Paznokcie | 💅
Kasjer | Paragon | 🧾
Sprzedawca | Lada | 🛒
Magazynier | Wózek widłowy | 📦
Piekarz | Wcześnie rano | 🥖
Cukiernik | Krem | 🎂
Rzeźnik | Mięso | 🔪
Mechanik | Klucz | 🔧
Spawacz | Iskry | ⚡
Stolarz | Drewno | 🪚
Murarz | Cegły | 🧱
Malarz pokojowy | Wałek | 🖌️
Dekarz | Wysokość | 🏠
Ślusarz | Zamek | 🔐
Szewc | Buty | 👞
Kierowca TIR-a | Trasa | 🚛
Maszynista | Tory | 🚂
Kapitan statku | Ster | ⚓
Marynarz | Morze | 🌊
Żołnierz | Mundur | 🪖
Komandos | Akcja | 🎯
Pilot myśliwca | Prędkość | ✈️
Kosmonauta | Rakieta | 🚀
Naukowiec | Doświadczenie | 🔬
Archeolog | Wykopaliska | 🦴
Bibliotekarz | Cisza | 📚
Dziennikarz | Artykuł | 📰
Prezenter pogody | Mapa | 🌦️
Pisarz | Książka | ✍️
Tłumacz | Języki | 🌍
Malarz | Płótno | 🎨
Rzeźbiarz | Kamień | 🗿
Muzyk | Koncert | 🎸
Dyrygent | Batuta | 🎼
Tancerz | Scena | 💃
Komik | Żarty | 🎤
Model | Wybieg | 📸
Streamer | Czat | 🎮
Grafik | Komputer | 🖥️
Księgowy | Faktury | 🧮
Bankier | Pieniądze | 💰
Agent nieruchomości | Mieszkanie | 🏠
Komornik | Zajęcie | 📋
Rektor | Uczelnia | 🎓
Dyrektor szkoły | Gabinet | 🏫
Przedszkolanka | Dzieci | 🧸
Niania | Opieka | 👶
Sprzątaczka | Mop | 🧹
Śmieciarz | Kontener | 🗑️
Leśniczy | Las | 🌲
Pszczelarz | Ule | 🐝
Treser | Zwierzęta | 🐕
Kaskader | Upadki | 💥
Sommelier | Wino | 🍷
Barista | Kawa | ☕
Sushi master | Ryba | 🍣
Szef kuchni | Czapka | 👨‍🍳
Zakonnica | Habit | 🙏` },

  {
    id: 'klasyka', name: 'Polska klasyka', icon: 'flag', words: `
Paczkomat | Kod | 📱
Syrenka | Warszawa | 🗡️
Maluch | Mały samochód | 🚗
Meblościanka | Kryształy | 🏺
Działka u babci | Porzeczki | 🌿
Trzepak | Podwórko | 🤸
Blok z wielkiej płyty | Ściany mają uszy | 🏢
Kapcie u gości | Przedpokój | 🥿
Pasterka | Północ | ⭐
Opłatek | Życzenia | 🤝
Śmigus-dyngus | Wiadro | 💦
Andrzejki | Wosk | 🔑
Disco polo | Remiza | 🎹
Oczepiny | Wesele | 👰
Wódka weselna | Gorzko! | 🥂
Poprawiny | Drugi dzień | 🤕
Studniówka | Polonez | 👗
Matura | Maj | 🌳
Kartki na mięso | PRL | 🥩
Pewex | Dolary | 💵
Saturator | Syrop | 🥛
Teleexpress | 17:00 | 📺
Familiada | Suchar | 🎤
Koło Fortuny | Samogłoska | 🎡
Jeden z dziesięciu | Pulpit | 🔟
Bolek i Lolek | Bracia | 🌍
Reksio | Buda | 🐶
Krecik | Sąsiedzi | 🕳️
Pan Kleks | Akademia | 🎩
Smok wawelski | Kraków | 🐑
Krupówki | Biały miś | 📸
Morskie Oko | Asfalt | 🐴
Sopot | Molo | 🎶
Pałac Kultury | Wieżowiec | 🏙️
Grzybobranie | Sekretne miejsce | 🧺
Majówka | Karkówka | 📆
Parawaning | Szósta rano | 🏖️
Januszex | Pod stołem | 🧾
Janusz | Wąsy | 🩴
Grażyna | Trwała | 🛍️
Reklamówka z reklamówkami | Szafka | 🛒
Żubr | Puszcza | 🍺
Kopernik | Zatrzymał | ☀️
Chopin | Żelazowa Wola | 🎹
Mikołaj Rej | Nie gęsi | 🦢
Pan Tadeusz | Inwokacja | 🌾
Lalka | Wokulski | 🧸
Bitwa pod Grunwaldem | Dwa miecze | 1️⃣
Skoki narciarskie | Bułka z bananem | 🦅
Polonez | Parami | 🚙
Kabaret | Opole | 🤣
Ptasie mleczko | Słodycze | 🐦
Prince Polo | Wafelek | 🍫
Krówka | Ciągnie się | 🍬
Wigilia | Dwanaście potraw | 🎄
Pusty talerz | Gość | 🍽️
Karp w wannie | Łazienka | 🛁
Sianko pod obrusem | Stół | 🌾
Kolędnicy | Śpiew | ⭐
Mikołajki | Prezent | 🎁
Święconka | Koszyczek | 🧺
Pisanki | Malowanie | 🥚
Palma wielkanocna | Niedziela | 🌿
Topienie Marzanny | Wiosna | 🌊
Tłusty czwartek | Kalorie | 🍩
Wszystkich Świętych | Znicze | 🕯️
Dożynki | Wieniec | 🌾
Noc Kupały | Wianki | 🌸
Komunia | Rower | 🚲
Bierzmowanie | Imię | ✝️
Imieniny | Kwiaty | 💐
Kolonie | Lato | 🏕️
Zielona szkoła | Wycieczka | 🚌
Sanatorium | Kuracja | 💆
Ciechocinek | Tężnie | 🌊
Wakacje nad morzem | Parawan | 🏖️
Rodzinny grill | Kiełbasa | 🔥
Niedzielny obiad | Babcia | 🍗
Kompot z suszu | Święta | 🫙
Słoiki od mamy | Paczka | 🫙
Kanapa w folii | Ochrona | 🛋️
Dywan na ścianie | Ozdoba | 🧶
Kryształy w kredensie | Szkło | 💎
Firanki | Okna | 🪟
Kolejka w PRL | Czekanie | ⏳
Pocztówka z wakacji | Wakacje | 📮
Telefon na kartę | Doładowanie | 📱
Kaseta magnetofonowa | Ołówek | 📼
Walkman | Słuchawki | 🎧
Pegasus | Kartridż | 🕹️
Polsat | Kanał | 📺
Wiadomości o 19:30 | Dziennik | 📰
Ranczo Wilkowyje | Ławeczka | 🍺
Dobranocka | Wieczór | 🌙
Pan Samochodzik | Przygoda | 🚗
Akademia Pana Kleksa | Kleksy | 🖋️
Czterej pancerni i pies | Czołg | 🐕
Stawka większa niż życie | Szpieg | 🕵️
Kapitan Bomba | Kosmos | 🚀
Kaczor Donald | Kaczka | 🦆
Oranżada | Bąbelki | 🫧
Lody Bambino | Patyk | 🍦
Mleko w proszku | Puszka | 🥛
Chleb ze smalcem | Skwarki | 🍞
Zapiekanka z Placu Nowego | Kraków | 🥖
Rogalik z budki | Dworzec | 🥐
Barszcz z krokietem | Stołówka | 🍵
Kotlet w panierce | Obiad | 🍖
Wąsy | Tata | 👨
Skarpety do sandałów | Lato | 🩴
Dres | Bazar | 👟
Kibic na ławce | Mecz | ⚽
Bocian na kominie | Gniazdo | 🪺
Polska złota jesień | Liście | 🍂` },

  {
    id: 'filmy', name: 'Filmy i seriale', icon: 'film', words: `
Shrek | Cebula | 🫏
Titanic | Statek | 🎻
Harry Potter | Blizna | 🚂
Matrix | Pigułka | 🕶️
Batman | Nietoperz | 🌃
Joker | Uśmiech | 🃏
Spider-Man | Pajęczyna | 🕸️
Król Lew | Afryka | 🌅
Kevin sam w domu | Pułapki | 🎄
Wiedźmin | Płotka | 🛁
James Bond | Wstrząśnięte | 🍸
Minionki | Banan | 🥽
Gwiezdne wojny | Kosmos | 🌌
Władca Pierścieni | Śródziemie | 🌋
Avengers | Superbohaterowie | 🫰
Piraci z Karaibów | Rum | 🧭
Szybcy i wściekli | Rodzina | 🏁
Barbie | Róż | 👠
Oppenheimer | Bomba | 💥
Stranger Things | Lampki | 🧇
Wednesday | Taniec | 🖤
Squid Game | Czerwone, zielone | 🔺
Breaking Bad | Kamper | ⚗️
Gra o tron | Nadchodzi zima | 🪑
Kiler | Pomyłka | 🚕
Chłopaki nie płaczą | Bunkrów nie ma | 🎻
Dzień świra | Nerwica | 🗑️
Miś | Słomiany | 🧸
Seksmisja | Hibernacja | 🧊
Vabank | Sejf | 🎺
Sami swoi | Płot | 🐈
Dom z papieru | Maska | 🖨️
Rick i Morty | Portal | 🥒
Ojciec chrzestny | Mafia | 🐴
Incepcja | Sny | 😴
Interstellar | Czarna dziura | 🌽
Wilk z Wall Street | Giełda | 📈
Forrest Gump | Ławka | 🦐
Gladiator | Arena | 👎
Avatar | Niebiescy | 🌳
Ranczo | Ławeczka | 🍷
Świat według Kiepskich | Kibel | 📺
Diuna | Przyprawa | 🪱
Top Gun | Okulary | 🏍️
Indiana Jones | Kapelusz | 🐍
Rocky | Boks | 🥩
Terminator | Wrócę | 🦾
Szczęki | Rekin | 🏖️
Park Jurajski | Dinozaury | 🦟
Powrót do przyszłości | 88 mil | ⚡
Toy Story | Zabawki | 🚀
Kraina lodu | Siostry | ⛄
Aladyn | Życzenia | 🐒
Simpsonowie | Żółci | 🍩
Przyjaciele | Kawiarnia | 🛋️
The Office | Zszywacz | 📄
Peaky Blinders | Żyletka | 🚬
Czarnobyl | Reaktor | 🏭
Black Mirror | Niepokój | 📱
1670 | Adamczycha | 🌾
Znachor | Trepanacja | 🩺
M jak miłość | Kartony | 👵
Hydrozagadka | As | 🦸
Rodzinka.pl | Kuchnia | 👨‍👩‍👦‍👦
Pulp Fiction | Taniec | 💃
Skazani na Shawshank | Ucieczka | 🔨
Zielona mila | Cela | ⛓️
Podziemny krąg | Zasady | 🥊
Siedem | Grzechy | 🕵️
Milczenie owiec | Doktor | 🦋
Obcy | Statek | 👽
E.T. | Rower | 🚲
Duchy | Garncarstwo | 🏺
Pogromcy duchów | Odkurzacz | 👻
Mamma Mia | Wyspa | 🎤
Grease | Fryzura | 🚗
Dirty Dancing | Podnoszenie | 💃
Pretty Woman | Zakupy | 👠
Notting Hill | Księgarnia | 📚
To właśnie miłość | Święta | 💌
Diabeł ubiera się u Prady | Moda | 👠
Wredne dziewczyny | Różowe | 💅
Kac Vegas | Tygrys | 🐅
American Pie | Szarlotka | 🥧
Uciekające kurczaki | Ucieczka | 🐔
Epoka lodowcowa | Żołądź | 🥜
Kung Fu Panda | Kluski | 🥟
Gdzie jest Nemo | Ocean | 🐠
Potwory i spółka | Drzwi | 🚪
Iniemamocni | Supermoce | 🦸
Auta | Wyścig | 🏎️
Ratatuj | Kuchnia | 🐀
W głowie się nie mieści | Emocje | 😢
Coco | Gitara | 💀
Zaplątani | Wieża | 🏰
Mała syrenka | Morze | 🐚
Piękna i Bestia | Róża | 🌹
Kopciuszek | But | 👠
Królewna Śnieżka | Jabłko | 🍎
Wall-E | Śmieci | 🤖
Up | Balony | 🎈
Mad Max | Pustynia | 🚗
John Wick | Pies | 🐶
Mission: Impossible | Agent | 🕶️
Kill Bill | Zemsta | ⚔️
Deadpool | Gadanie | 🗡️
Iron Man | Zbroja | 🤖
Kapitan Ameryka | Tarcza | 🛡️
Thor | Młot | ⚡
Czarna Pantera | Wakanda | 🐆
Superman | Peleryna | 🦸
Transformers | Roboty | 🚗
Ogniem i mieczem | Kozacy | ⚔️
Potop | Szwedzi | 🌊
Krzyżacy | Rycerze | ⚔️
Psy | Policja | 🚓
Ferdydurke | Szkoła | 🎓
Kogel-mogel | Wieś | 🥚
Nie lubię poniedziałku | Tydzień | 📅
Rejs | Statek | 🚢
Ucho prezesa | Gabinet | 🏛️
Wielka woda | Powódź | 🌧️
Klan | Rodzina | 👪
Na Wspólnej | Kamienica | 🏘️
Lombard. Życie pod zastaw | Sklep | 💍
The Mandalorian | Hełm | 🪖` },

  {
    id: 'gry', name: 'Gry wideo', icon: 'gamepad', words: `
Minecraft | Kopanie | 🧱
GTA V | Pięć gwiazdek | 🚓
Fortnite | Autobus | 🕺
League of Legends | Toksyczność | 🧙
Counter-Strike | Skrzynki | 💣
EA Sports FC | Wyrzucony pad | ⚽
Wiedźmin 3 | Gwint | ⚔️
Cyberpunk 2077 | Premiera | 🌃
The Sims | Drabinka | 🏊
Among Us | Wentylacja | 🚀
Roblox | Kieszonkowe | 🧒
Valorant | Agenci | 🎯
Call of Duty | Lobby | 🪖
Super Mario | Księżniczka | 🍄
Pokémon | Złap je wszystkie | ⚡
Assassin's Creed | Siano | 🦅
God of War | Synu | 🪓
Red Dead Redemption | Koń | 🤠
Tibia | Lina | 🧀
Metin2 | Kowal | 🗡️
Brawl Stars | Trzy minuty | 📱
Need for Speed | Nitro | 🏁
Tomb Raider | Grobowiec | 🏹
Resident Evil | Zielone zioło | 🧟
Dark Souls | Ognisko | ☠️
Elden Ring | Drzewo | 💍
Rocket League | Samochody | 🥅
Overwatch | Ładunek | 🦍
World of Warcraft | Gildia | 🐼
Subway Surfers | Tory | 🛹
Clash Royale | Eliksir | 👑
Candy Crush | Ciotka | 🍬
Tetris | Długi klocek | 🟦
Pac-Man | Labirynt | 👻
The Legend of Zelda | Dzbanki | 🗡️
Baldur's Gate 3 | Kostka | 🎲
Dziedzictwo Hogwartu | Tiara | 🧹
Diablo | Klikanie | 😈
Gothic | Magiczna bariera | ⛏️
Heroes III | Jeszcze jedna tura | 🏰
Fallout | Kapsle | ☢️
Skyrim | Kolano | 🐉
Civilization | Gandhi | 🌍
Stardew Valley | Odziedziczone | 🥕
Terraria | 2D | 🌳
Rust | Kamień | 🪨
PUBG | Patelnia | 🪂
Portal | Ciasto | 🟠
Half-Life | Łom | 3️⃣
Doom | Piekło | 🔥
Animal Crossing | Długi | 🦝
The Last of Us | Grzyb | 🎸
Tekken | Windą w dół | 🥋
Mortal Kombat | Dokończ go | 🩸
Worms | Owca | 💥
Angry Birds | Proca | 🐷
Flappy Bird | Rury | 🤬
Saper | Flaga | 💣
Pasjans | Biuro | 🃏
Geometry Dash | Kolce | 🔺
Euro Truck Simulator | Spokój | 🚛
Farming Simulator | Pole | 🚜
Hollow Knight | Robaczek | 🐛
Celeste | Góra | 🏔️
Cuphead | Filiżanka | ☕
Undertale | Szkielet | 💀
Minecraft Dungeons | Lochy | ⛏️
Lethal Company | Złom | 🚀
Phasmophobia | Duchy | 👻
Dead by Daylight | Hak | 🪝
Fall Guys | Fasolki | 🫘
Mario Kart | Skorupa | 🐢
Super Smash Bros. | Arena | 💥
Sonic | Pierścienie | 💍
Crash Bandicoot | Skrzynki | 📦
Spyro | Smok | 🐉
Rayman | Bez rąk | 🙌
Street Fighter | Hadouken | 👊
Gran Turismo | Wyścigi | 🏎️
Forza Horizon | Festiwal | 🚗
Gears of War | Piła | 🪚
Halo | Hełm | 🪖
Mass Effect | Kosmos | 🌌
Starfield | Gwiazdy | 🌠
Battlefield | Czołgi | 🪖
Apex Legends | Legendy | 🎯
Dota 2 | Wieże | 🗼
StarCraft | Kosmici | 👾
Age of Empires | Epoki | 🏰
Settlers | Osadnicy | 🪵
Cities: Skylines | Miasto | 🏙️
SimCity | Burmistrz | 🏙️
RollerCoaster Tycoon | Kolejka | 🎢
Plants vs. Zombies | Ogród | 🌻
Hitman | Łysy | 🧑‍🦲
Far Cry | Wyspa | 🏝️
Watch Dogs | Hakowanie | 💻
Mafia | Lata 30. | 🎩
Max Payne | Zwolnione tempo | 🔫
Dying Light | Parkour | 🧟
Frostpunk | Mróz | ❄️
This War of Mine | Przetrwanie | 🏚️
Kroniki Myrtany | Mod | 🗡️
Hearthstone | Karty | 🃏
FIFA Ultimate Team | Paczki | 📦
NBA 2K | Kosz | 🏀
Tony Hawk's Pro Skater | Deskorolka | 🛹
Just Dance | Taniec | 💃
Guitar Hero | Gitara | 🎸
Wii Sports | Kontroler | 🎳
Duck Hunt | Pies | 🦆
Space Invaders | Najeźdźcy | 👾
Snake | Nokia | 🐍
Sudoku | Cyfry | 🔢
Kółko i krzyżyk | Kratki | ❌
Chińczyk | Pionki | 🎲
Monopoly | Ulice | 🎩
Uno | Kolory | 🃏
Jenga | Wieża | 🧱
Twister | Kropki | 🔴
Kalambury | Pokazywanie | 🤹
Wisielec | Literki | 🪢
Statki | Plansza | 🚢
Grzybobranie (planszówka) | Koszyk | 🍄
Pokémon GO | Spacer | 📍
Clash of Clans | Wioska | 🏰
Slither.io | Węże | 🐍
Agar.io | Kropki | ⚪
Kurnik | Strona | 🐔
Gartic Phone | Rysowanie | ✏️` },

  {
    id: 'marki', name: 'Marki', icon: 'tag', words: `
Apple | Ogryzek | 💸
Nike | Po prostu to zrób | ✔️
Adidas | Trzy | 🧎
BMW | Kierunkowskaz | 🔑
McDonald's | Zepsuta maszyna | 🤡
Coca-Cola | Święta | 🎅
Samsung | Korea | 🌌
IKEA | Klopsiki | 🔩
Mercedes | Gwiazda | 🚕
Audi | Cztery | ⭕
Gucci | Pasek | 🐍
Tesla | Elektryczny | 🔌
Amazon | Dżungla | 📦
Netflix | Hasło od kolegi | 🍿
YouTube | Pomiń | 🔔
Facebook | Ciocia | 👍
TikTok | Przewijanie | 🕺
PlayStation | Krzyżyk | 🔵
Xbox | Zielony | 🎮
LEGO | Klocki | 🦶
Biedronka | Dyskont | 🧸
Lidl | Czwartek | 🥐
Żabka | Niedziela | 🌭
Pepsi | To drugie | 🔵
Louis Vuitton | Podróbka | 👜
Rolex | Nadgarstek | 👑
KFC | Kurczak | 🪣
Starbucks | Źle napisane imię | 🧜‍♀️
Red Bull | Skrzydła | 🏎️
Orlen | Paliwo | 🌭
CCC | Buty | 👟
Allegro | Licytacja | 🛍️
OLX | Aktualne? | 🤝
Google | Pytanie | 🔎
Microsoft | Aktualizacja | 🪟
Spotify | Podsumowanie roku | 🎧
Uber | Pięć gwiazdek | 📍
Bolt | Hulajnoga | ⚡
Tinder | W prawo | 🔥
Discord | Serwer | 🎙️
Twitch | Czat | 💜
Steam | Wyprzedaż | 🎮
Zalando | Zwrot | 👠
InPost | Wykluwa się | 🟡
Sinsay | Pięć toreb | 👗
Rossmann | 1+1 | 💄
Dino | Wieś | 🦖
Castorama | Remont | 🪚
Media Expert | Elektronika | 📺
Wedel | Czekolada | 🍫
Tymbark | Kapsel | 🍏
Winiary | Kłótnia o majonez | 🥚
Kubuś | Marchewka | 🧸
Crocs | Dziury | 🩴
Dyson | Odkurzacz | 💨
Duolingo | Groźby | 🦉
Nokia | Niezniszczalna | 🐍
Toyota | Nie psuje się | 🚗
Ryanair | Tanie loty | 🧳
Nutella | Łyżka | 🌰
Puma | Kot | 👟
Reebok | Trampki | 👟
New Balance | Literka | 👟
Vans | Deskorolka | 🛹
Converse | Gwiazda | ⭐
The North Face | Kurtka | 🏔️
Zara | Sieciówka | 👗
H&M | Sieciówka | 👕
Reserved | Polska | 👕
Primark | Tanio | 🛍️
Shein | Paczka | 📦
Temu | Chiny | 📦
AliExpress | Czekanie | 🐢
eBay | Licytacja | 🔨
Vinted | Używane | 👚
Pepco | Tanio | 🧺
Action | Drobiazgi | 🛒
Auchan | Hipermarket | 🛒
Kaufland | Sklep | 🛒
Carrefour | Sklep | 🛒
Leroy Merlin | Remont | 🔨
Empik | Książki | 📚
Burger King | Korona | 👑
Subway | Kanapka | 🥖
Pizza Hut | Daszek | 🏠
Domino's | Pizza | 🍕
Costa Coffee | Kubek | ☕
Haribo | Żelki | 🐻
Milka | Fioletowe | 🐄
Kinder | Niespodzianka | 🥚
M&M's | Kolorowe | 🔴
Oreo | Ciastko | 🥛
Lay's | Chipsy | 🥔
Pringles | Tuba | 🥫
Monster | Puszka | 🟢
Fanta | Pomarańcza | 🍊
Sprite | Cytryna | 🍋
Heineken | Zielone | 🍺
Lech | Piwo | 🍺
Żywiec | Górale | 🍺
Lipton | Torebka | 🫖
Nescafé | Rozpuszczalna | ☕
Danone | Jogurt | 🥛
Mlekovita | Nabiał | 🥛
Ferrari | Czerwone | 🐎
Lamborghini | Byk | 🐂
Porsche | Sportowe | 🏎️
Volkswagen | Ludowy | 🚗
Fiat | Włochy | 🇮🇹
Škoda | Czechy | 🚗
Opel | Błyskawica | ⚡
Honda | Japonia | 🏍️
Harley-Davidson | Motocykl | 🏍️
Canon | Aparat | 📸
Sony | Japonia | 🎮
Nintendo | Japonia | 🍄
Huawei | Chiny | 📱
Xiaomi | Telefon | 📱
Intel | Procesor | 💻
Nvidia | Karta graficzna | 🎮
Instagram | Zdjęcia | 📸
Snapchat | Duch | 👻
WhatsApp | Wiadomości | 💬
Messenger | Czat | 💬
X | Ptak | 🐦
ChatGPT | Sztuczna inteligencja | 🤖
Wikipedia | Encyklopedia | 📖
PKP | Pociąg | 🚆
LOT | Przewoźnik | ✈️
Pyszne.pl | Jedzenie | 🛵
Glovo | Żółte | 🛵
Revolut | Karta | 💳
BLIK | Kod | 🔢` },

  {
    id: 'geografia', name: 'Geografia', icon: 'globe', words: `
Warszawa | Stolica | 🧜‍♀️
Kraków | Obwarzanek | 🐉
Wrocław | Krasnale | 🌉
Gdańsk | Neptun | ⚓
Łódź | Włókno | 🧵
Radom | Lotnisko | 🫢
Paryż | Wieża | 🗼
Londyn | Deszcz | 💂
Nowy Jork | Taksówki | 🗽
Rzym | Skutery | 🛵
Wenecja | Gondola | 🎭
Egipt | Piramidy | 🐈
Japonia | Sakura | 🚅
Włochy | Gesty | 🤌
Niemcy | Autostrada | 🥨
Chiny | Mur | 🐲
Australia | Wszystko cię zabije | 🕷️
Brazylia | Karnawał | 💃
Tatry | Klapki na szlaku | 🐐
Bałtyk | Zimno | 🩵
Wisła | Skocznia | 🌊
Sahara | Wydma | 🐪
Mount Everest | Kolejka | 🥶
Antarktyda | Pustka | 🐧
Kanada | Przepraszam | 🍁
Meksyk | Siesta | 🌵
Hiszpania | Sjesta | 💃
Grecja | Bogowie | 🏺
Turcja | Przeszczep włosów | 🎈
Indie | Krowy | 🐅
Dubaj | Klimatyzacja | 🏗️
Amazonka | Piranie | 🦜
Mazury | Szanty | ⛵
Bieszczady | Rzucić wszystko | 🐺
Hawaje | Wieniec | 🏄
Islandia | Gejzer | 🐴
Norwegia | Fiordy | 🐟
Ukraina | Czarnoziem | 🌻
Czechy | Śmieszny język | 🍺
Szwecja | Meble | 🫎
Finlandia | Sauna | 🎅
Holandia | Rowery | 🌷
Szwajcaria | Neutralność | 🧀
Węgry | Dwa bratanki | 🌶️
Chorwacja | Trasa z noclegiem | 🏖️
Portugalia | Dorsz | 🐓
Argentyna | Tango | 🥩
Peru | Machu Picchu | 🦙
Wietnam | Skutery | 🍜
Tajlandia | Masaż | 🐘
Korea Południowa | Seriale | 🎤
Nowa Zelandia | Plan filmowy | 🥝
Madagaskar | Wyginam śmiało ciało | 🦓
Alaska | Złoto | 🐻
Teksas | Ranczo | 🤠
Las Vegas | Ślub | 🎰
Czarnobyl | Promieniowanie | ☢️
Trójkąt Bermudzki | Zaginięcia | 🛩️
Atlantyda | Mit | 🫧
Watykan | Papież | 🔑
Poznań | Koziołki | 🐐
Szczecin | Port | ⚓
Lublin | Wschód | 🌅
Białystok | Podlasie | 🌲
Katowice | Śląsk | ⛏️
Toruń | Pierniki | 🍪
Zakopane | Góralski | 🎿
Hel | Półwysep | 🐟
Częstochowa | Pielgrzymka | 🙏
Wieliczka | Sól | 🧂
Malbork | Zamek | 🏰
Berlin | Mur | 🧱
Praga | Most | 🌉
Wiedeń | Walc | 🎻
Budapeszt | Termy | ♨️
Amsterdam | Rowery | 🚲
Barcelona | Gaudí | 🏛️
Madryt | Stolica | 🇪🇸
Lizbona | Tramwaj | 🚋
Ateny | Antyk | 🏛️
Stambuł | Bazar | 🕌
Moskwa | Plac | ❄️
Pekin | Mur | 🧱
Tokio | Neony | 🗼
Seul | K-pop | 🎤
Bangkok | Tuk-tuk | 🛺
Bali | Rajska wyspa | 🌺
Malediwy | Domki na wodzie | 🏝️
Kenia | Safari | 🦒
Republika Południowej Afryki | Przylądek | 🦁
Maroko | Kasba | 🐪
Tunezja | All inclusive | 🏖️
Kuba | Cygara | 🚬
Jamajka | Reggae | 🎶
Kolumbia | Kawa | ☕
Chile | Długi kraj | 🌶️
Kalifornia | Słońce | 🌴
Floryda | Aligatory | 🐊
Hollywood | Gwiazdy | ⭐
Miami | Plaża | 🌴
Chicago | Wiatr | 🌬️
San Francisco | Most | 🌉
Wielka Brytania | Wyspa | 🫖
Irlandia | Zielona | ☘️
Szkocja | Kilt | 🎶
Belgia | Gofry | 🧇
Dania | Klocki | 🧱
Austria | Alpy | 🏔️
Słowacja | Sąsiad | 🏔️
Litwa | Sąsiad | 🏰
Rumunia | Drakula | 🧛
Bułgaria | Złote Piaski | 🏖️
Cypr | Wyspa | ☀️
Malta | Wyspa | ⛵
Sycylia | Wyspa | 🍋
Alpy | Narty | ⛷️
Himalaje | Szczyty | 🏔️
Nil | Rzeka | 🐊
Missisipi | Parowiec | 🚢
Morze Śródziemne | Wakacje | 🌊
Morze Martwe | Unoszenie | 🧂
Wodospad Niagara | Beczka | 💦
Wielki Kanion | Przepaść | 🏜️
Grenlandia | Lód | 🧊
Syberia | Mróz | ❄️
Biegun północny | Mikołaj | 🎅
Księżyc | Lądowanie | 🌕` },

  {
    id: 'hobby', name: 'Sport i hobby', icon: 'bike', words: `
Piłka nożna | Spalony | 🧦
Siatkówka | Blok | 🏖️
Koszykówka | Wzrost | 👟
Tenis | Zero to miłość | 🍓
Boks | Lina | 🔔
Żużel | Bez hamulców | 🏍️
Skoki narciarskie | Wiatr | 🦅
Szachy | Wieża | ⏱️
Bieganie | Wszyscy muszą wiedzieć | 👟
Joga | Mata | 🐕
Crossfit | Opony | 🤮
Wędkarstwo | Ryby | 🪱
Grzybobranie | Koszyk | 🌲
Golf | Dołek | 🧢
Curling | Szczotka | 🧹
Snowboard | Na siedząco | 🏔️
Surfing | Fala | 🦈
Nurkowanie | Butla | 🐠
Wspinaczka | Kreda | 🧗
Skok ze spadochronem | Podpisz tutaj | ☁️
Kręgle | Pożyczone buty | 🎳
Bilard | Czarna na koniec | 🎱
Rzutki | Pub | 🍺
Ping-pong | Piwnica | 🏓
Padel | Nowa moda | 🎾
Hulajnoga | Kostki | 🛴
Deskorolka | Murek | 🤕
Taniec | Deptanie | 👞
Śpiewanie pod prysznicem | Akustyka | 🚿
Malowanie po numerach | Cierpliwość | 🔢
Robienie na drutach | Babcia | 🧶
Origami | Zgięcie | 🦢
Puzzle | Brakuje jednego | 🧩
Planszówki | Instrukcja | 🎲
Poker | Kamienna twarz | 😐
Karaoke | Odwaga | 🍻
Majsterkowanie | Zostały śrubki | 🪛
Ogrodnictwo | Ślimaki | 🌱
Pieczenie chleba | Zakwas | 🫙
Fotografia | Złota godzina | 🌇
Podcasty | Dwóch facetów | 🎙️
Morsowanie | Styczeń | 🧊
Geocaching | Skarb | 📍
Kolekcjonowanie znaczków | Lupa | ✉️
Cosplay | Peruka | 🦸
Paintball | Siniaki | 🎨
Kajaki | Wywrotka | 🛶
Rower | Kolarz na jezdni | 🦵
Kibicowanie | Ekspert z kanapy | 📣
Leżenie na kanapie | Dyscyplina | 🛋️
Piłka ręczna | Bramka | 🤾
Hokej | Krążek | 🏒
Rugby | Jajo | 🏉
Futbol amerykański | Kask | 🏈
Baseball | Kij | ⚾
Badminton | Lotka | 🏸
Szermierka | Maska | 🤺
Judo | Kimono | 🥋
Karate | Pas | 🥋
MMA | Klatka | 🥊
Zapasy | Mata | 🤼
Podnoszenie ciężarów | Sztanga | 🏋️
Kulturystyka | Mięśnie | 💪
Pływanie | Basen | 🏊
Łyżwiarstwo figurowe | Piruet | ⛸️
Narciarstwo | Stok | ⛷️
Biathlon | Karabin | 🎯
Saneczkarstwo | Tor | 🛷
Kolarstwo | Peleton | 🚴
Formuła 1 | Bolid | 🏎️
Rajdy | Pilot | 🚗
Motocross | Błoto | 🏍️
Jeździectwo | Siodło | 🐎
Łucznictwo | Tarcza | 🏹
Strzelectwo | Cel | 🎯
Gimnastyka | Kółka | 🤸
Lekkoatletyka | Bieżnia | 🏃
Maraton | 42 km | 🏅
Triathlon | Trzy | 🏊
Nordic walking | Kijki | 🥢
Spacer z psem | Smycz | 🐕
Wędrówki górskie | Szlak | 🥾
Żeglarstwo | Żagiel | ⛵
Windsurfing | Deska | 🏄
Kitesurfing | Latawiec | 🪁
Rafting | Ponton | 🛶
Bungee | Lina | 🪢
Parkour | Skoki | 🧱
Trampolina | Odbijanie | 🤸
Rolki | Kółka | 🛼
Skateboarding | Triki | 🛹
Gotowanie | Przepis | 👩‍🍳
Szydełkowanie | Włóczka | 🧶
Szycie | Maszyna | 🧵
Rysowanie | Szkicownik | ✏️
Kaligrafia | Pióro | 🖋️
Ceramika | Glina | 🏺
Modelarstwo | Klej | ✈️
Gra na pianinie | Klawisze | 🎹
Gra na perkusji | Pałeczki | 🥁
Czytanie | Książka | 📖
Gry komputerowe | Pad | 🎮
Sudoku w gazecie | Długopis | 📰
Krzyżówki | Hasło | ✏️
Astronomia | Teleskop | 🔭
Ornitologia | Lornetka | 🐦
Akwarystyka | Rybki | 🐠
Sauna i lodowata woda | Kontrast | 🧖
Medytacja | Oddech | 🧘
Pilates | Mata | 🧘
Zumba | Taniec | 💃
Spinning | Rowerek | 🚴` },

  {
    id: 'sportowcy', name: 'Sportowcy', icon: 'trophy', words: `
Robert Lewandowski | Dziewiątka | ⏱️
Leo Messi | Niski | 🐐
Cristiano Ronaldo | Siuuu | 🥤
Adam Małysz | Bułka z bananem | 🦅
Kamil Stoch | Telemark | 🪽
Iga Świątek | Czapka | 🧱
Mariusz Pudzianowski | Tanio skóry nie sprzeda | 💪
Jan Błachowicz | Cieszyńska siła | 🦵
Mike Tyson | Ucho | 🐯
Michael Jordan | Buty | 👟
Robert Kubica | Kanada 2008 | 🏎️
Bartosz Zmarzlik | Gorzów | 🏍️
Usain Bolt | Jamajka | ⚡
Michael Phelps | Osiem złotych | 🏊
Michael Schumacher | Czerwony bolid | 🏁
Wojciech Szczęsny | Emerytura | 🧤
Marcin Gortat | Polski Młot | 🏀
Jakub Błaszczykowski | Kapitan | 🎗️
Hubert Hurkacz | As serwisowy | 🎾
Jeremy Sochan | Kolor włosów | 🎨
Neymar | Turlanie | 🤸
Kylian Mbappé | Prędkość | 🐢
Erling Haaland | Robot | 🧘
Novak Djokovic | Serb | 🥖
LeBron James | Król | 👑
Stephen Curry | Z daleka | 3️⃣
Conor McGregor | Pewność siebie | 🥃
Khabib Nurmagomedov | Papacha | 🐻
Zinédine Zidane | Z główki | 👨‍🦲
Diego Maradona | Ręka Boga | ✋
Pelé | Santos | 🤴
Agnieszka Radwańska | Przysiad | 🪄
Andrzej Gołota | Szatnia | 🚪
Bartosz Kurek | Atak | 🏐
Wilfredo Leon | Kuba | 💥
Joanna Jędrzejczyk | Mistrzyni | 🥊
Arkadiusz Milik | Słupek | 🥅
Piotr Zieliński | Neapol | 🎯
Kamil Grosicki | Turbo | 🎰
Max Verstappen | Byki | 🦁
Lewis Hamilton | Siedem tytułów | 🐕
Roger Federer | Elegancja | 🐄
Rafael Nadal | Mączka | 🧱
Serena Williams | Siostra | 👭
Tiger Woods | Zielono | ⛳
Muhammad Ali | Motyl | 🐝
Nikola Jokić | Konie | 🐎
Anita Włodarczyk | Młot | 🔨
Piotr Lisek | Tyczka | 🦊
Rafał Majka | Pod górę | ⛰️
Jerzy Dudek | Stambuł | 🕺
Zbigniew Boniek | Prezes | 🌙
Jan Tomaszewski | Wembley | 🧤
Justyna Kowalczyk | Bieg | 🎿
Otylia Jędrzejczak | Motylek | 🦋
Lamine Yamal | Nastolatek | 📚
Kamil Glik | Obrońca | 🛡️
Łukasz Piszczek | Dortmund | 🟡
Grzegorz Krychowiak | Pomocnik | 💇
Jan Bednarek | Obrońca | 🧱
Nicola Zalewski | Wahadło | 🇮🇹
Kacper Kozłowski | Młody talent | ⚽
Wojciech Fibak | Tenis | 🎾
Magda Linette | Rakieta | 🎾
Mateusz Ponitka | Kosz | 🏀
Michał Kubiak | Kapitan | 🏐
Mariusz Wlazły | Atak | 🏐
Kamil Semeniuk | Przyjęcie | 🏐
Natalia Partyka | Paletka | 🏓
Paweł Fajdek | Młot | 🔨
Piotr Małachowski | Dysk | 🥏
Tomasz Majewski | Kula | ⚪
Renata Mauer | Strzelanie | 🎯
Robert Korzeniowski | Chód | 🚶
Irena Szewińska | Bieżnia | 🏃
Natalia Kaczmarek | Sprint | 🏃
Ewa Swoboda | Start | 💨
Maja Włoszczowska | Rower | 🚴
Michał Kwiatkowski | Tęczowa koszulka | 🌈
Dawid Kubacki | Skocznia | 🎿
Piotr Żyła | Śmiech | 😂
Sven Hannawald | Niemcy | 🎿
Tomasz Adamek | Pięści | 🥊
Dariusz Michalczewski | Tygrys | 🐯
Mamed Chalidow | Klatka | 🥋
Artur Szpilka | Waga ciężka | 🥊
Ronaldinho | Uśmiech | 😁
Zlatan Ibrahimović | Ego | 🦁
Luis Suárez | Gryzienie | 🦷
Mohamed Salah | Liverpool | 🇪🇬
Kevin De Bruyne | Podania | 🇧🇪
Luka Modrić | Chorwacja | 🇭🇷
Harry Kane | Anglia | 🏴
Jude Bellingham | Madryt | ⚪
Vinícius Júnior | Brazylia | 💃
Thierry Henry | Arsenal | 🇫🇷
David Beckham | Rzuty wolne | 🎯
Andrés Iniesta | Barcelona | 🇪🇸
Gianluigi Buffon | Bramkarz | 🧤
Manuel Neuer | Bramkarz | 🧤
Kobe Bryant | Lakers | 🏀
Shaquille O'Neal | Wielki | 🏀
Victor Wembanyama | Wysoki | 🦒
Simone Biles | Gimnastyka | 🤸
Eliud Kipchoge | Maraton | 🏃
Ayrton Senna | Brazylia | 🏎️
Valentino Rossi | Motocykl | 🏍️
Fernando Alonso | Hiszpania | 🏎️
Magnus Carlsen | Szachy | ♟️
Jon Jones | UFC | 🥋
Floyd Mayweather | Pieniądze | 💸
Oleksandr Usyk | Ukraina | 🥊
Jakub Kiwior | Arsenal | 🛡️` },

  {
    id: 'internet', name: 'Polski internet', icon: 'wifi', words: `
Friz | Ekipa | 🍦
Wersow | Teledysk | 🦉
Sylwester Wardęga | Las | 🕷️
Krzysztof Stanowski | Zero | 🎙️
Fagata | Konflikt | 💅
Książulo | Kebab | 🐴
Budda | Loteria | 🎫
Łatwogang | Wyzwanie | 🚴
Marcin Najman | Częstochowa | 🥊
Marta Linkiewicz | Freak fight | 🥋
Xayoo | Stream | ♟️
Gimper | Komentarz | 💬
Tromba | Vlog | 🎺
Mini Majk | Centymetry | 📏
Young Multi | Reakcja | 😲
Blowek | Minecraft | 🎥
Genzie | Dom | 🏠
Patec | Podróże | 🗺️
Lexy | Vlogi | 💄
Czarek Czaruje | Iluzja | 🪄
Nitrozyniak | Z nerwów | 🚗
Rafonix | Stara szkoła | 🎮
Wojtek Gola | Ring | 🎤
Dziki Trener | Zdrowy rozsądek | 🍎
Kamerzysta | Wyzwania | 💰
Kruszwil | Prestiż | 🤵
Krzysztof Gonciarz | Japonia | 🗾
Mietczyński | Lektury | 📚
Klocuch | Recenzja | 🕹️
Testoviron | Ameryka | ⌚
Janusz Korwin-Mikke | Muszka | 🦋
Rezi | Motor | 🏍️
Gargamel | Śledztwo | 🔍
Niekryty Krytyk | Okulary | 👓
Cyber Marian | Peruka | 👴
Janusz z OLX | Ostatnia cena | 📦
Abstrachuje | Skecz | 🎭
Kacper Blonsky | Szaleństwo | 🤯
Pani z dziekanatu | Nieczynne | 🕐
Pasta | Kopiuj, wklej | 🎣
Fanatyk wędkarstwa | Mój stary | 🐟
Nosacz sundajski | Nos | 🐒
Papież Polak | Kremówka | 🕘
Grupa na Facebooku | Admin | 😤
Komentarz na Pudelku | Anonim | 🐩
Wykop | Mirek | ⛏️
JBZD | Memy | 🐸
Kwejk | Gimnazjum | 🕰️
Nasza Klasa | Śledzik | 🎓
Gadu-Gadu | Słoneczko | 🌞
Demotywatory | Czarna ramka | 🖼️
Chłop na Vinted | Ile za skarpety | 🧦
Bagi | Gry | 🎮
Kasix | Stream | 🎮
Kafar | Freak fight | 🥊
Boxdel | Wąsy | 🥊
Major Suchodolski | Patostream | 📹
Natan Marcoń | Pieniądze | 💸
Jasiu Kubańczyk | Podróże | 🇨🇺
Rybson | Gry | 🎮
Izak | Komentarz | 🎙️
Pago | Stream | 🎮
Ewron | Gry | 🎮
Maffashion | Moda | 👗
Jessica Mercedes | Moda | 👠
Julia Kostera | Rap | 🎤
Lil Masti | Nagrania | 📱
Ziemniak z Lidla | Wideo | 🥔
Mordo | Słowo | 🤝
Polska gurom | Mem | 🇵🇱
Typowy Seba | Dres | 👟
Karyna | Paznokcie | 💅
Madka | Bombelek | 👶
Wujek z Facebooka | Udostępnienia | 📤
Łańcuszek szczęścia | Wyślij dalej | 📩
Zrzutka | Pieniądze | 💸
Patostreamer | Na żywo | 🔴
Freak fight | Gala | 🥊
Fame MMA | Klatka | 🥊
Prime MMA | Gala | 🥊
Hotshot | Wideo | 🔥
Q&A | Pytania | ❓
Unboxing | Paczka | 📦
Haul | Zakupy | 🛍️
Mukbang | Jedzenie | 🍜
ASMR | Szepty | 👂
Reaction | Oglądanie | 😮
Hejter | Komentarz | 😡
Troll | Prowokacja | 🧌
Clickbait | Miniaturka | 😱
Influencer na Bali | Wakacje | 🌴
Lajk | Serduszko | ❤️
Hasztag | Krzyżyk | #️⃣
MrBeast | Wyzwania | 💵
Pashabiceps | Strzelanka | 🎯
Rolka | Przewijanie | 📱
Stories | 24 godziny | ⏳
Algorytm | Dla ciebie | 🎯
Fake news | Nieprawda | 📰
Deepfake | Twarz | 🎭
Captcha | Sygnalizacja świetlna | 🚦
Live na TikToku | Prezenty | 🎁
Ban | Moderator | 🔨
Spam | Skrzynka | 📧
Lag | Ping | 🐢` },

  {
    id: 'raperzy', name: 'Polscy raperzy', icon: 'mic', words: `
Taco Hemingway | Wąs | 🌮
Quebonafide | Egzotyka | 🗺️
Mata | Liceum | 🎓
Bedoes | Bydgoszcz | 🏥
Oki | Jeżyk | ⚽
Kizo | Gdańsk | 🏰
Żabson | Ziomalski | 🐸
Kukon | Ogrody | 🌹
Szpaku | Morąg | 🐦
Pezet | Płomień | 🔥
Sokół | Narrator | 🦅
Paluch | Poznań | 🤙
Malik Montana | Import | 📦
White 2115 | Rockstar | ⚪
Sobel | Świdnica | 🪻
Young Leosia | DJ-ka | 🥃
bambi | BFF | 🦌
Otsochodzi | Tarcho | ❓
Gibbs | Producent | 🎛️
Chivas | Krzyk | 🥃
Kaz Bałagane | Stolica | 🌆
ReTo | Klapki | 🩴
Guzior | Evil Things | 👿
Sarius | Antihype | 🚫
Paktofonika | Katowice | 😇
Liroy | Kielce | 🔪
Tede | Warszawski luz | 📺
O.S.T.R. | Łódź | 🎻
Peja | Jeżyce | 🏚️
Popek | Monster | 👹
Kabe | Francuski | 🥐
Smolasty | Śpiewa | 👀
Mr. Polska | Holandia | 🌷
Belmondo | Młody G | 🛁
Jan-rapowanie | Kraków | 🥨
KęKę | Radom | 💪
Białas | SB Maffija | 🐝
Solar | Wytwórnia | ☀️
Wac Toja | Kapitan | ⚓
Kinny Zimmer | Luz | 🏠
Fukaj | Szczecin | 🚤
Zeamsone | Piątka | ⏱️
Słoń | Horrorcore | 🐘
GrubSon | Na szczycie | 🏔️
Fokus | Śląsk | 🎯
Rahim | Kinematografia | 🤝
Magik | Legenda | 🎩
Hemp Gru | Mokotów | 🌿
Molesta Ewenement | Skandal | 📼
Borixon | Kielce | 🕶️
Włodi | Klasyk | 🌫️
Wilku WDZ | Wataha | 🐺
DonGURALesko | Poznań | ⛰️
Miuosh | Orkiestra | 🏭
Schafter | Angielski | 🍽️
PlanBe | Plan | 🅱️
Kartky | Melancholia | 🌒
Kaliber 44 | Psychorap | 🌀
Eldo | Warszawa | 🏙️
Łona | Szczecin | ⚓
Ten Typ Mes | Wytwórnia | 🍸
VNM | Elbląg | 🎤
Bisz | Bydgoszcz | 🖋️
Pih | Białystok | 🌲
Hades | HiFi Banda | 🔥
Vienio | Molesta | 🎙️
Fisz | Brat | 👬
Abradab | Katowice | 🎤
Joka | Katowice | 🎤
Rasmentalism | Duet | 👥
Pro8l3m | Duet | 🕶️
Dwa Sławy | Radom | 🤡
Louis Villain | Moda | 👜
Young Igi | Młody | 🧢
Szczyl | Młody | 🧢
Tymek | Śpiew | 🎶
Tau | Wiara | ✝️
Zeus | Łódź | ⚡
Sobota | Szczecin | 📅
Chada | Ulica | 🧱
Ero | JWP | 🎤
WWO | Warszawa | 🎤
Kubi Producent | Bity | 🎛️
Sir Mich | Bity | 🎛️
Pokahontaz | Duet | 👥
Wdowa | Kobieta | 👩
Kali | Ulica | 🧱
Bonus RPK | Warszawa | 🧱
Slums Attack | Poznań | 🏚️
Firma | Kraków | 🏢
Grammatik | Warszawa | 📖
Trzeci Wymiar | Trio | 👥
Flexxip | Duet | 👥
SB Maffija | Wytwórnia | 🏷️
Asfalt Records | Wytwórnia | 🏷️
Prosto | Wytwórnia | 🏷️
QueQuality | Wytwórnia | 🏷️
Step Records | Wytwórnia | 🏷️
Hot16Challenge | Akcja charytatywna | 💉
Hip Hop Kemp | Festiwal | ⛺
Popkillery | Nagroda | 🏆
Bitwa freestyle | Improwizacja | 🎤` },

  {
    id: 'raphity', name: 'Rapowe hity', icon: 'disc', words: `
Szklanki | Young Leosia | 🧊
Jungle Girl | Young Leosia | 🌴
Hulanki | Young Leosia | 🪩
Baila Ella | Young Leosia | 💃
Kiss cam | Mata | 🏀
Patointeligencja | Mata | 🏫
Patoreakcja | Mata | 📰
Schodki | Mata | 🌊
Papuga | Mata | 🦜
Szafir | Mata | 💎
100 dni do matury | Mata | 🎓
Lloret de Mar | Mata | 🏖️
La la la | Mata | 🎶
Disney | Kizo | 🏰
Taxi | Kizo | 🚖
Hero | Kizo | 🦸
Kierownik | Kizo | 👔
Polskie tango | Taco Hemingway | 🗳️
Następna stacja | Taco Hemingway | 🚇
Deszcz na betonie | Taco Hemingway | 🌧️
6 zer | Taco Hemingway | 💰
Fiji | Taco Hemingway | 💧
Tamagotchi | Taconafide | 👾
Art-B | Taconafide | 💸
Candy | Quebonafide | 🍬
Bubbletea | Quebonafide | 🧋
Jesień | Quebonafide | 🍂
California | White 2115 | 🌅
Morgan | White 2115 | 🥃
Rio | White 2115 | ⛱️
BFF | bambi | 👯‍♀️
IRL | bambi | 📱
Malibu Barbie | Club2020 | 🍹
Piękny świat | Gibbs | 🌍
Język ciała | Tymek | 👅
Impreza | Sobel | 🎉
Bandyta | Sobel | 🥷
Fiołkowe pole | Sobel | 🪻
Księżniczki | Żabson | 👑
Puerto Bounce | Żabson | 🏝️
Dwutakt | Alberto | 🏀
Ona by tak chciała | Ronnie Ferrari | 🔥
Pijemy za lepszy czas | Smolasty | 🍻
Duże oczy | Smolasty | 👀
Jakie to uczucie | Oki | ❤️
Gustaw | Bedoes | 👦
Eldorado | Bedoes | 🏆
Chłopaki nie płaczą | Bedoes | 😢
Jestem Bogiem | Paktofonika | 😇
Scyzoryk | Liroy | 🔪
Na szczycie | GrubSon | 🏔️
Plus i minus | Kaliber 44 | ➕
Głucha noc | Peja | 🌃
Kochana Polsko | O.S.T.R. | 💌
Marmur | Album | 🏛️
Café Belga | Album | ☕
Pocztówka z WWA | Lato | 📮
Jarmark | Album | 🎪
Europa | Album | 🇪🇺
Trójkąt warszawski | Kryminał | 🔺
Umowa o dzieło | Praca | 📄
Wosk | Album | 🕯️
1-800-OŚWIECENIE | Telefon | ☎️
Soma 0,5 mg | Duet | 💊
Ezoteryka | Album | 🔮
Romantic Psycho | Album | 🔪
Egzotyka | Podróże | 🌴
Młody Matczak | Album | 👦
Rewolucja romantyczna | Album | 🌹
Opowieści z Doliny Smoków | Bajka | 🐉
Chwile ulotne | Klasyk | ⏳
Kinematografia | Album | 🎞️
Priorytety | Klasyk | 📋
Na mocy paktu | Klasyk | 🤝
Reprezentuję biedę | Klasyk | 🏚️
Na legalu? | Album | ⚖️
Tabasko | Ostre | 🌶️
Skandal | Klasyk | 📰
Wiedziałem, że tak będzie | Klasyk | 🔮
Alboom | Lata 90. | 📼
Bafangoo | Lata 90. | 📼
Księga Tajemnicza | Klasyk | 📕
Masz i pomyśl | Klasyk | 🤔
Teraz pieniądz w cenie | Kasa | 💵
Noc i dzień | Klasyk | 🌗
Ukryty w mieście krzyk | Miasto | 🏙️
Muzyka klasyczna | Album | 🎻
Muzyka poważna | Album | 🎻
Takie rzeczy | Album | 📦
Nowe rzeczy | Album | 📦
Leci nowy Future | Raper z USA | 🇺🇸
Tatuaż | Skóra | 🖋️` },

  {
    id: 'slang', name: 'Slang i memy', icon: 'smile', words: `
Rizz | Podryw | 😏
Sigma | Samotnik | 🐺
Skibidi | Toaleta | 🚽
Delulu | Urojenia | 🦄
Aura | Punkty | ✨
Odklejka | Rzeczywistość | 🪐
Essa | Wygrana | 🏆
Sztos | Zachwyt | 🤩
Cringe | Ciarki | 😬
Przypał | Nauczyciel | 🚨
XD | Śmiech | 💬
Baza | Zgoda | 🏛️
Atencjusz | Uwaga | 📢
Zgon | Impreza | 💀
Bambik | Początkujący | 🔰
Dzban | Obelga | 🏺
Masno | Ocena | 🧈
Kisnąć | Śmiech | 🥒
Naura | Pożegnanie | 👋
Git | W porządku | 👌
NPC | Tłum | 🤖
POV | Perspektywa | 🎥
Slay | Królowa | 💅
Side quest | Zadanie | 🗺️
Touch grass | Wyjdź z domu | 🌱
Brainrot | Przewijanie | 🧠
Red flag | Ostrzeżenie | 🚩
Green flag | Dobry znak | 🟢
Friendzone | Przyjaźń | 💔
Ghosting | Cisza | 👻
Situationship | To skomplikowane | 🤷
Simp | Prezenty | 🥺
Boomer | Pokolenie | 📰
FOMO | Strach | 📱
Glow up | Przemiana | 🦋
Spoiler | Zakończenie | 🤐
Dziaders | Za moich czasów | 🧓
Adulting | Rachunki | 📉
Doge | Pies | 🪙
Rickroll | Link | 🕺
Harambe | Goryl | 🕊️
Stonks | Wykres | 📈
Dubajska czekolada | Pistacja | 🏙️
Labubu | Breloczek | 🧸
Matcha | Trawa | 🍵
67 | Liczba | 🫴
Śpiulkolot | Spanie | 🛏️
Januszowanie | Oszczędność | 🩴
Yapping | Gadanie | 🗣️
Cooked | Przegrana | 🍳
Mewing | Szczęka | 🤫
Looksmaxxing | Wygląd | 🪞
Ohio | Dziwne | 🌽
Fanum tax | Jedzenie | 🍟
Sus | Podejrzane | 🤨
Lowkey | Trochę | 🤏
Bussin | Pyszne | 😋
No cap | Prawda | 🧢
Vibe | Klimat | ✨
Chill | Luz | 😎
Hype | Ekscytacja | 🚀
Flex | Popis | 💪
Drip | Styl | 💧
Main character | Bohater | 🎬
Ick | Obrzydzenie | 🤢
Mid | Średnie | 😐
Ratio | Komentarze | 📊
Copium | Wypieranie | 😮‍💨
Sheesh | Zachwyt | 😮
Bruh | Załamanie | 🤦
Tea | Plotki | ☕
Stan | Fan | 🙋
Karen | Kierownik | 💇‍♀️
OK boomer | Pokolenie | 👴
Gigachad | Szczęka | 🗿
Wojak | Rysunek | 😐
Pepe | Zielony | 🐸
Trollface | Uśmiech | 😏
This is fine | Pożar | 🔥
GG | Koniec gry | 🎮
AFK | Nieobecny | 💤
Noob | Początkujący | 🔰
Ziomal | Kumpel | 🤝
Spoko | W porządku | 👌
Siema | Powitanie | 👋
Beka | Śmiech | 😂
Kozak | Odwaga | 😎
Ogarniać | Rozumieć | 🧠
Melanż | Impreza | 🎉
Kminić | Rozumieć | 🤔
Hajs | Pieniądze | 💸
Fura | Samochód | 🚗
Chata | Dom | 🏠
Kima | Sen | 💤
Lans | Popis | 😎
Ale urwał | Wideo | 🎥
Mordeczko | Kumpel | 🤝
Czilera | Luz | 🛋️` },

  {
    id: 'hardcore', name: 'Hardcore', icon: 'brain', words: `
Inflacja | Drożyzna | 🎈
Synestezja | Zmysły | 🎨
Paradoks | Sprzeczność | 🥚
Altruizm | Pomoc | 🩸
Nostalgia | Wspomnienie | 📼
Karma | Powrót | 🪃
Ego | Ja | 👑
Metafora | Porównanie | 📖
Ironia | Na odwrót | 😏
Déjà vu | Powtórka | 🐈‍⬛
Placebo | Wiara | 💊
Stereotyp | Szufladka | 🗄️
Abstrakcja | Nieuchwytne | 🖼️
Chaos | Porządek | 🌪️
Utopia | Ideał | 🏝️
Nihilizm | Nic | 🕳️
Prokrastynacja | Jutro | 🧹
Empatia | Cudze buty | 👞
Euforia | Szczyt | 🎆
Introwertyk | Bateria | 🔋
Hipokryzja | Podwójne standardy | 🎭
Melancholia | Jesień | 🌧️
Sarkazm | Brawo | 👏
Charyzma | Tłum | 🧲
Dedukcja | Wniosek | 🔍
Intuicja | Przeczucie | 🔮
Hedonizm | Przyjemność | 🍇
Stoicyzm | Spokój | 🗿
Plagiat | Kopia | 📝
Cenzura | Czarny pasek | ⬛
Eufemizm | Łagodniej | 🧸
Surrealizm | Sen | 🫠
Awangarda | Z przodu | 🚀
Anarchia | Władza | Ⓐ
Biurokracja | Formularz | 🖇️
Demokracja | Większość | 🗳️
Grawitacja | Jabłko | 🪂
Nieskończoność | Ósemka | 🔄
Entropia | Bałagan | ♨️
Teoria spiskowa | Folia | 🛸
Efekt Mandeli | Fałszywa pamięć | 🧠
Efekt motyla | Drobiazg | 🌪️
Kot Schrödingera | Pudełko | ☢️
Brzytwa Ockhama | Prostota | 🪒
Prawo Murphy'ego | Pech | 🍞
Sztuczna inteligencja | Halucynacje | 🤖
Blockchain | Łańcuch | 🪙
NFT | Małpa | 🖱️
Gaslighting | Wydaje ci się | 🕯️
Sumienie | Głos | 😇
Wolna wola | Wybór | 🛤️
Przeznaczenie | Gwiazdy | ⭐
Alibi | Gdzie byłeś? | 🕰️
Dylemat | Dwie drogi | 🚋
Kompromis | Nikt nie jest zadowolony | 🤝
Satysfakcja | Skreślone | ✅
Ambicja | Cel | 🎯
Zazdrość | Uczucie | 💚
Duma | Uczucie | 🦚
Wstyd | Uczucie | 🙈
Samotność | Uczucie | 🏝️
Wdzięczność | Uczucie | 🙏
Tęsknota | Uczucie | 💭
Ciekawość | Pytania | 🧐
Nuda | Czekanie | 🥱
Odwaga | Cecha | 🦁
Zaufanie | Relacja | 🤝
Lojalność | Relacja | 🐕
Przebaczenie | Relacja | 🕊️
Sprawiedliwość | Wartość | ⚖️
Wolność | Wartość | 🕊️
Równość | Wartość | 🟰
Tradycja | Przeszłość | 🏺
Postęp | Przyszłość | 🚀
Rewolucja | Zmiana | ✊
Ewolucja | Zmiana | 🐒
Kapitalizm | Ustrój | 💰
Komunizm | Ustrój | ☭
Monarchia | Ustrój | 👑
Dyktatura | Ustrój | 🪖
Propaganda | Media | 📢
Populizm | Polityka | 🗳️
Globalizacja | Świat | 🌍
Konsumpcjonizm | Zakupy | 🛍️
Minimalizm | Mniej | ⬜
Perfekcjonizm | Cecha | 📐
Narcyzm | Cecha | 🪞
Paranoja | Strach | 👁️
Hipnoza | Zegarek | 🕰️
Telepatia | Umysł | 🧠
Reinkarnacja | Życie | 🔄
Pamięć | Umysł | 🧠
Wyobraźnia | Umysł | 🌈
Mądrość | Wiek | 🦉
Szczęście | Uczucie | 🍀
Pech | Los | 🐈‍⬛
Przypadek | Los | 🎲
Ryzyko | Decyzja | 🎲
Inwestycja | Pieniądze | 📈
Recesja | Gospodarka | 📉
Podatek | Państwo | 🧾
Kryzys wieku średniego | Czterdziestka | 🏍️
Syndrom oszusta | Psychologia | 🎭
Paradoks Fermiego | Kosmos | 👽
Dylemat wagonika | Filozofia | 🚋
Teoria względności | Fizyka | ⏱️
Czarna dziura | Kosmos | 🕳️
Wielki Wybuch | Kosmos | 💥
Ciemna materia | Kosmos | 🌑
Fotosynteza | Biologia | 🌿
DNA | Biologia | 🧬
Mechanika kwantowa | Fizyka | ⚛️
Symbioza | Biologia | 🤝
Mimikra | Biologia | 🦎` },

  {
    id: 'po22', name: 'Po 22:00', icon: 'moon', off: true, words: `
Kac | Poranek | 💧
Tequila | Sól | 🍋
Wódka | Lodówka | 🥒
Jägerbomb | Dwa w jednym | 💣
Beer pong | Kubeczki | 🏓
Afterparty | Kuchnia | 🌅
Klub nocny | Pieczątka | 🪩
Bramkarz | Nie dzisiaj | 🕶️
Striptiz | Rura | 💵
Burdel | Latarnia | 🔴
OnlyFans | Subskrypcja | 🦶
Tinder | Ryba w rękach | 🔥
Były | Trzecia w nocy | 📱
Przyjaciel z bonusem | Bez zobowiązań | 🎁
Randka w ciemno | Ucieczka | 🪟
Prezerwatywa | Data ważności | 🎈
Kajdanki | Kluczyk | 🗝️
Bielizna | Koronka | 🧺
Malinka | Golf | 🧣
Wieczór kawalerski | Zakład | 🤵
Wieczór panieński | Szarfa | 👰
Rozbierany poker | Skarpetki | 🃏
Butelka | Kółko | 💋
Nigdy przenigdy | Palce | 🍻
Nagie zdjęcie | Zły odbiorca | 📸
Spacer wstydu | Wczorajsze ubranie | 🌄
Jacuzzi | Bąbelki | 🥂
Pocałunek | Jemioła | 🌧️
Trójkąt | Geometria | 📐
Viagra | Niebieska | 💊
Shot | Na raz | 🥃
Izba wytrzeźwień | Rachunek | 🛏️
Fajka wodna | Węgielek | 💨
Plaża nudystów | Brak kieszeni | 🩴
Walentynki | Rezerwacja | 💔
Kłótnia kochanków | Pogodzenie | 🚪
Mojito | Mięta | 🌿
Margarita | Sól | 🧂
Whisky | Lód | 🧊
Bimber | Wieś | 🫙
Nalewka | Dziadek | 🍒
Flaszka | Stół | 🍾
Popitka | Sok | 🧃
Zakąska | Ogórek | 🥒
Domówka | Sąsiedzi | 🏠
Cisza nocna | Sąsiedzi | 🚓
Pijany SMS | Rano | 📱
Telefon do byłej | Błąd | ☎️
Urwany film | Rano | 🎞️
Kac moralny | Wstyd | 🙈
Kebab o trzeciej | Noc | 🌙
Taksówka o świcie | Rachunek | 🚕
Selekcja | Wejście | 🚪
Loża VIP | Butelka | 🍾
Body shot | Sól | 🧂
Speed dating | Zegar | ⏱️
Flirt | Spojrzenie | 😉
Pierwsza randka | Stres | 🌹
Ex na Instagramie | Stalking | 👀
Prawda czy wyzwanie | Gra | 🎲
Siedem minut w niebie | Szafa | 🚪
Twerk | Taniec | 🍑
Taniec na rurze | Sport | 💃
Sex shop | Sklep | 🛍️
Test ciążowy | Kreski | ⏳
Noc poślubna | Wesele | 💍
Miesiąc miodowy | Podróż | 🍯
Romans | Sekret | 🤫
Zdrada | Sekret | 💔
Ciche dni | Kłótnia | 🤐
Tatuaż z imieniem byłej | Żal | 🖋️
Pocałunek pod jemiołą | Święta | 🌿` },
];

function parse(text) {
  return text.trim().split('\n').map((line) => {
    const [w, h, e] = line.split('|').map((s) => s.trim());
    return { w, h, e };
  });
}

export const CATEGORIES = RAW.map((c) => ({ ...c, off: !!c.off, words: parse(c.words) }));
export const DEFAULT_CATEGORIES = CATEGORIES.filter((c) => !c.off).map((c) => c.id);

/** Własne hasła wpisane przez gracza: jedno na linię, opcjonalnie "hasło - podpowiedź". */
export function parseCustom(text) {
  const seen = new Set();
  const out = [];
  for (const line of String(text || '').split('\n')) {
    const [w, ...rest] = line.split(/\s+[-–—|]\s+/);
    const word = w.trim().slice(0, 40);
    const key = word.toLocaleLowerCase('pl');
    if (!word || seen.has(key)) continue;
    seen.add(key);
    out.push({ w: word, h: rest.join(' - ').trim().slice(0, 40), e: '' });
    if (out.length >= 300) break;
  }
  return out;
}
