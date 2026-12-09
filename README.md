![Impostor](img/og.png)

# Impostor

Wszyscy znają hasło. Jeden tylko udaje. Imprezowa gra w skojarzenia i blefowanie dla 3–12 osób, by Claude.

**Graj: https://f0rxen999.github.io/Impostor/**

## Tryby

- **Online.** Tworzysz pokój, wysyłasz link, czteroliterowy kod albo QR. Każdy gra na swoim telefonie. Skojarzenia mówicie na głos (przy stole, na Discordzie) albo wpisujecie po kolei w grze.
- **Telewizor.** Na dużym ekranie otwórz link do pokoju z dopiskiem `-tv` (np. `…/Impostor/#BKRT-tv`) albo przy dołączaniu wybierz „To telewizor albo laptop”. Ekran nie gra, tylko pokazuje grę wszystkim.
- **Na jednym telefonie.** Telefon krąży, każdy podgląda swoją kartę. Działa też bez internetu, jeśli strona była już raz otwarta.

## Co jest w środku

- Ponad 1000 haseł w 18 kategoriach i własne hasła. Kciuk w dół po rundzie i hasło już nie wypadnie.
- 1–3 impostorów, podpowiedź słowna, emoji albo żadna.
- Gotowe zestawy zasad: Klasyk, Chaos, W ciemno.
- Tryb w ciemno: impostor dostaje podobne hasło (Pizza i Zapiekanka) i nie wie, że to on.
- Mecz do ustalonej liczby punktów albo rund, z podium i tytułami.
- Dzikie karty: Snajper, Błazen, Niemowa, Adwokat, Detektyw, Burmistrz.
- Tajne głosowanie, ostatnia szansa dla złapanego impostora, punkty między rundami.
- Czat, reakcje, powrót na swoje miejsce po zerwaniu połączenia lub odświeżeniu strony.
- Przejęcie pokoju: gdy gospodarz zniknie, grę prowadzi dalej kolejny gracz, a punkty zostają.
- Tryb telewizora: laptop albo telewizor pokazuje kod QR, zegar, głosowanie i podium.
- Wynik meczu jako obrazek do wysłania na grupę.
- Odrzucone hasła są wspólne dla całej ekipy.

## Jak działa online bez serwera

Strona to same statyczne pliki. Grę prowadzi przeglądarka gospodarza (`js/room.js`), a wiadomości przekazują publiczne brokery MQTT przez WebSocket. Gospodarz nasłuchuje na trzech naraz, gracz łączy się przez ten, który odpowie pierwszy.

Każdy gracz ustala z gospodarzem osobny klucz (ECDH + AES-GCM) i dostaje tylko to, co wolno mu widzieć, więc roli nie da się podejrzeć ani w sieci, ani w konsoli przeglądarki. Wyjątek: gospodarz ma w swojej przeglądarce całą grę, więc technicznie mógłby oszukiwać.

Gdy gospodarz zniknie (zablokowany telefon, padnięta bateria), gracze czekają 25 sekund, a potem pokój przejmuje pierwsza osoba w kolejce. Gospodarz między rundami rozsyła graczom „spadek”: punkty, ustawienia i kod nowego pokoju, bez tajnych tokenów, bez własnych haseł i bez niczego z bieżącej rundy. Runda, która trwała, przepada. Gospodarz, który wróci, dołącza do nowego pokoju jako zwykły gracz.

Ograniczenia:

- Publiczne brokery są darmowe i bez gwarancji. Lepiej dodać własny (niżej).
- Po przejęciu pokoju znikają własne hasła poprzedniego gospodarza, bo spadek widzi każdy gracz.

## Własny broker MQTT

Publiczne brokery czasem mają gorszy dzień. Darmowe konto w chmurze daje stabilniejszy pierwszy wybór, a publiczne zostają jako zapas.

1. Załóż darmowy klaster w [HiveMQ Cloud](https://www.hivemq.com/products/mqtt-cloud-broker/) albo [EMQX Serverless](https://www.emqx.com/en/cloud/serverless-mqtt).
2. Dodaj użytkownika tylko dla tej gry (repozytorium jest publiczne, więc hasło będzie widać) i daj mu dostęp wyłącznie do tematów `impostor-2.1/#`.
3. Znajdź adres WebSocket z TLS, zwykle port 8884 (HiveMQ) albo 8084 (EMQX), ścieżka `/mqtt`.
4. Wpisz go na początku listy w `js/config.js`:

```js
export const BROKERS = globalThis.IMPOSTOR_BROKERS ?? [
  { url: 'wss://twoj-klaster.s1.eu.hivemq.cloud:8884/mqtt', username: 'impostor', password: '...' },
  { url: 'wss://broker.emqx.io:8084/mqtt' },
  // …
];
```

Treść gry jest szyfrowana, więc broker i tak widzi tylko zaszyfrowane paczki.

## Dodawanie haseł

Otwórz `js/words.js` i dopisz linię w wybranej kategorii:

```
Hasło | podpowiedź | emoji
```

Podpowiedź i emoji widzi impostor, więc mają naprowadzać, a nie zdradzać. `npm test` wyłapie powtórki i braki.

Do trybu w ciemno hasło potrzebuje bliźniaka: dopisz je do którejś grupy w `js/pairs.js`.

## Rozwijanie

Nie ma budowania: edytujesz pliki i odświeżasz stronę.

```
npm install          # tylko do testów
npm start            # http://localhost:8080
npm test             # zasady, pokój, sieć
npm run test:e2e     # cztery przeglądarki grają całą grę (raz wcześniej: npx playwright install chromium)
BROWSER=webkit npm run test:e2e   # to samo na silniku Safari (npx playwright install webkit)
```

| Plik | Co robi |
| --- | --- |
| `js/engine.js` | zasady: losowanie, role, głosy, punkty |
| `js/room.js` | pokój online po stronie gospodarza |
| `js/net.js`, `js/mqtt.js` | połączenia i szyfrowanie |
| `js/session.js` | łączy pokój z siecią |
| `js/online.js`, `js/solo.js`, `js/home.js` | ekrany |
| `js/art.js`, `js/sky.js` | postacie, logo i krajobraz, rysowane w SVG |
| `js/motion.js`, `js/keyboard.js` | animacje i klawiatura na iPhonie |
| `js/share.js` | wynik meczu jako obrazek |

Testy (jednostkowe, sieciowe i pełna gra w Chromium oraz WebKicie) same się uruchamiają przy każdym pull requeście.

Dodając nowy plik, dopisz go też do listy w `sw.js` (i do `modulepreload` w `index.html`), inaczej nie będzie go w wersji bez internetu.

## Cudze klocki

[Preact](https://preactjs.com) (MIT) z [htm](https://github.com/developit/htm) (Apache-2.0), [uqr](https://github.com/unjs/uqr) (MIT), ikony [Lucide](https://lucide.dev) (ISC), fonty Bricolage Grotesque i Gabarito (OFL 1.1).
