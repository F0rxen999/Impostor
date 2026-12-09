// Serwery pośredniczące (MQTT przez WebSocket). Gospodarz nasłuchuje na wszystkich naraz,
// gracz wybiera ten, który odpowie pierwszy, więc awaria jednego nie psuje gry.
// Widzą tylko zaszyfrowane paczki. Możesz tu wpisać własny broker:
//   { url: 'wss://twoj-broker:8084/mqtt', username: '...', password: '...' }
// (repozytorium jest publiczne, więc użyj konta tylko do tej gry).
export const BROKERS = globalThis.IMPOSTOR_BROKERS ?? [
  { url: 'wss://broker.emqx.io:8084/mqtt' },
  { url: 'wss://broker.hivemq.com:8884/mqtt' },
  { url: 'wss://test.mosquitto.org:8081/mqtt' },
];

// Zmień przy niekompatybilnej zmianie protokołu: stare i nowe wersje nie będą się mieszać.
export const PROTOCOL = 'impostor-lisek-2';
