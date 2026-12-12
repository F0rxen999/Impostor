import { html } from '../vendor/preact-htm.js';
import { Sheet, Btn, dismiss } from './ui.js';
import { WildList } from './settings.js';

export const Help = ({ close }) => html`<${Sheet} title="Jak się gra" close=${close} cls="tall">
  <ol class="how">
    <li><b>Każdy dostaje kartę.</b> Wszyscy widzą to samo hasło. Wszyscy oprócz impostora.</li>
    <li><b>Po kolei rzucacie skojarzenia.</b> Na tyle jasne, żeby swoi ci uwierzyli, i na tyle mętne, żeby impostor nie odgadł hasła. Impostor nigdy nie zaczyna, ale dostaje podpowiedź i emoji.</li>
    <li><b>Dyskutujecie, póki świeci słońce.</b> Kto ściemnia? Kto mówi ogólnikami? Gdy zajdzie, czas na głosowanie.</li>
    <li><b>Głosujecie.</b> Najwięcej głosów wylatuje. Przy remisie nikt. Złapany impostor ma jeszcze jedną szansę: może odgadnąć hasło.</li>
  </ol>
  <h3>Punkty</h3>
  <ul class="points"><li><b>1</b> dla każdego niewinnego za złapanie impostora i drugi za celny głos</li><li><b>3</b> dla impostora, który nie wyleciał</li><li><b>2</b> dla złapanego impostora, który odgadł hasło</li><li><b>4</b> dla Błazna, który dał się wyrzucić</li></ul>
  <h3>Dzikie karty</h3><${WildList} />
  <h3>Gra w pokoju</h3>
  <ul class="points"><li><b>📺</b> Telewizor albo laptop może pokazywać grę wszystkim: przy dołączaniu wybierz „To telewizor albo laptop”.</li><li><b>👑</b> Gdy gospodarz zniknie na dłużej, pokój przejmuje kolejna osoba. Punkty zostają, przerwana runda przepada.</li></ul>
  <div class="actions stick"><${Btn} onClick=${dismiss}>Jasne<//></div>
<//>`;
