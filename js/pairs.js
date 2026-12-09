// Grupy podobnych haseł do trybu w ciemno: impostor dostaje inne hasło z tej samej grupy.
// Im bliżej siebie, tym dłużej się nie zorientuje. Jedna linia = jedna grupa, hasła muszą istnieć w words.js.
// Kategoria "Rapowe hity" grupuje się sama po wykonawcy.

const RAW = {
  jedzenie: `
Pizza, Zapiekanka
Kebab, Burger, Hot-dog
Rosół, Pomidorowa, Żurek, Zupka chińska
Sernik, Szarlotka, Tort
Naleśniki, Gofry, Placki ziemniaczane
Frytki, Chipsy, Popcorn
Kiełbasa, Parówka, Boczek
Jogurt, Kefir, Kisiel
Cola, Kawa, Herbata
Truskawki, Arbuz, Brzoskwinia, Ananas
Ketchup, Musztarda
Cebula, Czosnek
Karp, Krewetki, Sushi
Schabowy, Stek
Ser żółty, Oscypek, Masło
Czekolada, Lody, Wata cukrowa
Ryż, Spaghetti, Owsianka`,
  zwierzeta: `
Pies, Wilk, Lis
Kot, Lew
Mysz, Szczur, Chomik
Komar, Osa, Pszczoła
Rekin, Delfin, Wieloryb
Kura, Kaczka, Gołąb
Sowa, Orzeł
Bocian, Flaming, Łabędź
Koń, Osioł, Zebra
Krowa, Owca, Koza
Świnia, Dzik
Niedźwiedź, Panda, Koala
Słoń, Hipopotam
Wąż, Krokodyl, Kameleon
Ślimak, Żółw, Leniwiec
Pająk, Mrówka, Biedronka
Jeż, Kret, Bóbr, Wiewiórka
Ośmiornica, Krab
Papuga, Paw`,
  przedmioty: `
Telefon, Laptop, Pilot
Mikrofalówka, Toster, Czajnik
Pralka, Suszarka, Odkurzacz
Nóż, Nożyczki, Widelec
Młotek, Wiertarka, Drabina
Grabie, Miotła, Taczka
Łóżko, Krzesło, Poduszka
Plecak, Walizka, Portfel
Zegar, Budzik, Dzwonek
Lampa, Latarka
Mydło, Gąbka, Szczoteczka
Głośnik, Słuchawki, Mikrofon
Klawiatura, Drukarka, Kalkulator
Kostka Rubika, Szachownica
Parasol, Okulary
Kubek, Garnek
Ręcznik, Dywan`,
  miejsca: `
Szpital, Apteka, Dentysta
Kino, Teatr, Cyrk
Lotnisko, Dworzec, Metro
Plaża, Basen, Sauna
Szkoła, Przedszkole, Biblioteka
Więzienie, Komisariat, Sąd
Piwnica, Strych, Garaż
Urząd, Poczta, Siedziba ZUS, Biuro
Kościół, Cmentarz
Las, Park, Działka
Siłownia, Stadion, Tor kartingowy
Hotel, Akademik
Bunkier, Jaskinia
Pustynia, Wulkan, Bezludna wyspa
Zamek, Muzeum
Stacja paliw, Warsztat samochodowy`,
  zawody: `
Lekarz, Dentysta, Weterynarz
Policjant, Ochroniarz, Detektyw, Szpieg
Hydraulik, Elektryk, Budowlaniec
Kurier, Listonosz
Taksówkarz, Kierowca autobusu
Pilot, Stewardesa, Astronauta
Youtuber, Influencer, Aktor
Barman, Kelner, Kucharz
Prawnik, Notariusz, Księgowa
Polityk, Prezydent
Magik, Klaun, Wróżka
Rolnik, Ogrodnik, Rybak
Strażak, Ratownik
Fryzjer, Tatuażysta
Nauczyciel, Trener personalny, Psycholog
Górnik, Kominiarz`,
  klasyka: `
Pasterka, Opłatek
Śmigus-dyngus, Andrzejki
Oczepiny, Poprawiny, Wódka weselna
Studniówka, Matura
Pewex, Kartki na mięso, Saturator
Familiada, Koło Fortuny, Jeden z dziesięciu
Bolek i Lolek, Reksio, Krecik
Krupówki, Morskie Oko
Pan Tadeusz, Lalka
Kopernik, Chopin, Mikołaj Rej
Janusz, Grażyna
Majówka, Parawaning, Grzybobranie
Ptasie mleczko, Prince Polo, Krówka
Maluch, Polonez
Meblościanka, Blok z wielkiej płyty, Trzepak`,
  filmy: `
Harry Potter, Władca Pierścieni
Batman, Spider-Man, Avengers
Matrix, Incepcja, Terminator
Gwiezdne wojny, Diuna, Interstellar, Avatar
Shrek, Toy Story, Minionki
Król Lew, Kraina lodu, Aladyn
Kiler, Chłopaki nie płaczą, Vabank
Miś, Seksmisja, Sami swoi
Breaking Bad, Dom z papieru, Peaky Blinders
Stranger Things, Wednesday
Gra o tron, Wiedźmin
Przyjaciele, The Office
Simpsonowie, Rick i Morty
Ranczo, Świat według Kiepskich, Rodzinka.pl, M jak miłość
Szczęki, Park Jurajski
Gladiator, Rocky
James Bond, Indiana Jones, Top Gun`,
  gry: `
Minecraft, Terraria, Roblox
Fortnite, PUBG, Rust
Counter-Strike, Valorant, Call of Duty, Overwatch
Wiedźmin 3, Skyrim, Gothic
Dark Souls, Elden Ring
Tibia, Metin2, World of Warcraft
GTA V, Cyberpunk 2077, Red Dead Redemption
Tekken, Mortal Kombat
Tetris, Candy Crush, Pac-Man
Clash Royale, Brawl Stars, League of Legends
EA Sports FC, Rocket League
The Sims, Animal Crossing, Stardew Valley
Resident Evil, The Last of Us
Doom, Half-Life, Portal
Heroes III, Civilization
Euro Truck Simulator, Farming Simulator, Need for Speed
Saper, Pasjans
Angry Birds, Flappy Bird, Geometry Dash, Subway Surfers
Assassin's Creed, God of War, Tomb Raider`,
  marki: `
Coca-Cola, Pepsi, Tymbark, Kubuś
McDonald's, KFC, Starbucks
Biedronka, Lidl, Żabka, Dino
BMW, Audi, Mercedes, Toyota, Tesla
Nike, Adidas, Crocs
Apple, Samsung, Nokia
PlayStation, Xbox, Steam
Allegro, OLX, Amazon
Netflix, YouTube, Twitch
Facebook, TikTok, Tinder, Discord
Uber, Bolt
IKEA, Castorama
Gucci, Louis Vuitton, Rolex
Zalando, Sinsay, CCC
Google, Microsoft
Wedel, Nutella`,
  geografia: `
Warszawa, Kraków, Wrocław, Gdańsk
Łódź, Radom
Paryż, Londyn, Rzym
Nowy Jork, Las Vegas, Dubaj
Japonia, Chiny, Korea Południowa
Wietnam, Tajlandia, Indie
Włochy, Hiszpania, Grecja, Portugalia, Chorwacja
Norwegia, Szwecja, Finlandia, Islandia
Niemcy, Holandia, Szwajcaria
Czechy, Węgry, Ukraina
Brazylia, Argentyna, Meksyk, Peru
Tatry, Bieszczady, Mazury
Egipt, Turcja
Sahara, Antarktyda
Australia, Nowa Zelandia, Madagaskar
Kanada, Alaska, Teksas
Trójkąt Bermudzki, Atlantyda`,
  hobby: `
Piłka nożna, Siatkówka, Koszykówka
Tenis, Ping-pong, Padel
Snowboard, Skoki narciarskie
Surfing, Nurkowanie, Kajaki
Szachy, Poker, Planszówki
Bilard, Kręgle, Rzutki
Bieganie, Rower, Crossfit
Hulajnoga, Deskorolka
Wędkarstwo, Grzybobranie, Ogrodnictwo
Karaoke, Śpiewanie pod prysznicem, Taniec
Puzzle, Origami, Malowanie po numerach, Robienie na drutach
Wspinaczka, Skok ze spadochronem
Golf, Curling
Morsowanie, Joga`,
  sportowcy: `
Leo Messi, Cristiano Ronaldo, Neymar
Kylian Mbappé, Erling Haaland, Lamine Yamal
Adam Małysz, Kamil Stoch
Iga Świątek, Agnieszka Radwańska, Serena Williams
Hubert Hurkacz, Novak Djokovic, Roger Federer, Rafael Nadal
Michael Jordan, LeBron James, Stephen Curry
Marcin Gortat, Jeremy Sochan
Robert Kubica, Max Verstappen, Lewis Hamilton, Michael Schumacher
Mike Tyson, Muhammad Ali, Andrzej Gołota
Conor McGregor, Khabib Nurmagomedov, Jan Błachowicz
Diego Maradona, Pelé, Zinédine Zidane
Wojciech Szczęsny, Jerzy Dudek, Jan Tomaszewski
Arkadiusz Milik, Piotr Zieliński, Kamil Grosicki, Jakub Błaszczykowski
Bartosz Kurek, Wilfredo Leon`,
  internet: `
Friz, Budda, Łatwogang
Wersow, Lexy, Fagata
Krzysztof Stanowski, Sylwester Wardęga, Gargamel
Gimper, Rafonix, Nitrozyniak
Klocuch, Testoviron, Kruszwil
Niekryty Krytyk, Mietczyński
Wykop, JBZD, Kwejk, Demotywatory
Nasza Klasa, Gadu-Gadu
Marcin Najman, Wojtek Gola, Marta Linkiewicz
Pasta, Fanatyk wędkarstwa
Nosacz sundajski, Janusz z OLX, Chłop na Vinted
Grupa na Facebooku, Komentarz na Pudelku`,
  raperzy: `
Taco Hemingway, Quebonafide, Mata
Bedoes, White 2115, Kizo
Sobel, Smolasty, Gibbs
Young Leosia, bambi
Paktofonika, Kaliber 44, Molesta Ewenement, Hemp Gru
Fokus, Rahim, Magik
Peja, Paluch, DonGURALesko
Liroy, Borixon
Sokół, Pezet, Włodi
Białas, Solar
Oki, Żabson, Otsochodzi
Szpaku, Kukon, Kartky`,
  slang: `
Rizz, Aura, Slay
Cringe, Przypał
Sztos, Masno, Git, Essa
Dzban, Bambik, Boomer, Dziaders
Friendzone, Ghosting, Situationship, Simp
Red flag, Green flag
Delulu, Odklejka, Brainrot
Doge, Harambe, Stonks, Rickroll
Labubu, Dubajska czekolada, Matcha
Sigma, NPC
XD, Kisnąć
Glow up, Side quest`,
  hardcore: `
Nostalgia, Melancholia
Ironia, Sarkazm, Hipokryzja
Karma, Przeznaczenie, Wolna wola
Altruizm, Empatia, Sumienie
Utopia, Anarchia, Demokracja
Nihilizm, Stoicyzm, Hedonizm
Surrealizm, Abstrakcja, Awangarda
Intuicja, Dedukcja
Blockchain, NFT, Sztuczna inteligencja
Metafora, Eufemizm
Déjà vu, Efekt Mandeli
Chaos, Entropia
Dylemat, Kompromis, Paradoks
Euforia, Satysfakcja
Plagiat, Cenzura
Prawo Murphy'ego, Brzytwa Ockhama, Efekt motyla
Teoria spiskowa, Gaslighting, Placebo`,
  po22: `
Tequila, Wódka, Shot, Jägerbomb
Beer pong, Butelka, Nigdy przenigdy, Rozbierany poker
Striptiz, Burdel, OnlyFans
Wieczór kawalerski, Wieczór panieński
Afterparty, Klub nocny
Tinder, Randka w ciemno, Walentynki
Były, Przyjaciel z bonusem
Kac, Spacer wstydu, Izba wytrzeźwień
Malinka, Pocałunek
Prezerwatywa, Viagra
Kajdanki, Bielizna
Jacuzzi, Plaża nudystów`,
};

export const PAIRS = Object.fromEntries(Object.entries(RAW).map(([id, text]) => [id, text.trim().split('\n').map((l) => l.split(',').map((w) => w.trim()))]));
