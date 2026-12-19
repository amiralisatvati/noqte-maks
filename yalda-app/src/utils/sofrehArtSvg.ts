import type { SofrehItemId } from '../data/yaldaData';

interface SofrehSvgAsset {
  viewBox: string;
  aspect: number; // width / height
  inner: string;
}

const ASSETS: Record<SofrehItemId, SofrehSvgAsset> = {
  watermelon: {
    viewBox: '0 0 140 110',
    aspect: 140 / 110,
    inner: `
      <defs>
        <radialGradient id="wm-plate" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stop-color="#22354D"/>
          <stop offset="72%" stop-color="#132133"/>
          <stop offset="100%" stop-color="#0B1420"/>
        </radialGradient>
        <linearGradient id="wm-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F6E0AC"/>
          <stop offset="50%" stop-color="#C99B50"/>
          <stop offset="100%" stop-color="#7A5622"/>
        </linearGradient>
        <radialGradient id="wm-flesh" cx="48%" cy="38%" r="60%">
          <stop offset="0%" stop-color="#F1586E"/>
          <stop offset="52%" stop-color="#C8223C"/>
          <stop offset="100%" stop-color="#7E1226"/>
        </radialGradient>
        <linearGradient id="wm-rind" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3C7A52"/>
          <stop offset="100%" stop-color="#173824"/>
        </linearGradient>
      </defs>
      <ellipse cx="70" cy="64" rx="60" ry="38" fill="rgba(0,0,0,0.48)"/>
      <ellipse cx="70" cy="58" rx="56" ry="36" fill="url(#wm-plate)" stroke="url(#wm-gold)" stroke-width="2.4"/>
      <ellipse cx="70" cy="58" rx="48" ry="29" fill="none" stroke="#D6AE68" stroke-opacity="0.35" stroke-width="1"/>
      <g transform="rotate(-7 70 53)">
        <path d="M22 60 Q70 2 118 60 Q70 90 22 60Z" fill="url(#wm-rind)" stroke="#0F2618" stroke-width="1.5"/>
        <path d="M28 59 Q70 10 112 59 Q70 81 28 59Z" fill="#D5E0AE"/>
        <path d="M33 58 Q70 17 107 58 Q70 76 33 58Z" fill="url(#wm-flesh)"/>
        <path d="M46 43 Q66 28 89 41" fill="none" stroke="#FFB6BF" stroke-opacity="0.45" stroke-width="2.2" stroke-linecap="round"/>
        <g fill="#260A11">
          <ellipse cx="52" cy="48" rx="2.4" ry="4.4" transform="rotate(14 52 48)"/>
          <ellipse cx="64" cy="39" rx="2.3" ry="4.2"/>
          <ellipse cx="77" cy="41" rx="2.3" ry="4.2" transform="rotate(-10 77 41)"/>
          <ellipse cx="88" cy="50" rx="2.4" ry="4.3" transform="rotate(-22 88 50)"/>
          <ellipse cx="68" cy="56" rx="2.2" ry="3.8"/>
          <ellipse cx="55" cy="59" rx="2" ry="3.5" transform="rotate(12 55 59)"/>
        </g>
        <g fill="#FFF5F6" opacity="0.55">
          <circle cx="51.2" cy="46.6" r="0.8"/>
          <circle cx="63.3" cy="37.6" r="0.8"/>
          <circle cx="76.3" cy="39.6" r="0.8"/>
        </g>
      </g>
      <path d="M72 72 Q98 62 114 70 Q94 86 72 72Z" fill="#9E1B32" stroke="#D898A2" stroke-width="0.6" opacity="0.92"/>
      <circle cx="88" cy="70" r="1.4" fill="#2A0911"/>
      <circle cx="96" cy="72" r="1.4" fill="#2A0911"/>
    `,
  },
  pomegranate: {
    viewBox: '0 0 120 120',
    aspect: 1,
    inner: `
      <defs>
        <radialGradient id="pm-body" cx="38%" cy="34%" r="64%">
          <stop offset="0%" stop-color="#D93D57"/>
          <stop offset="48%" stop-color="#9A1632"/>
          <stop offset="86%" stop-color="#580B1D"/>
          <stop offset="100%" stop-color="#350612"/>
        </radialGradient>
        <radialGradient id="pm-half" cx="46%" cy="46%" r="54%">
          <stop offset="0%" stop-color="#FCE9C4"/>
          <stop offset="68%" stop-color="#E7C99E"/>
          <stop offset="100%" stop-color="#8A1C33"/>
        </radialGradient>
        <linearGradient id="pm-crown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#C89E54"/>
          <stop offset="100%" stop-color="#5A3916"/>
        </linearGradient>
      </defs>
      <ellipse cx="62" cy="84" rx="46" ry="20" fill="rgba(0,0,0,0.5)"/>
      <g>
        <path d="M40 28 L33 13 L45 22 L50 8 L55 22 L67 13 L60 28Z" fill="url(#pm-crown)" stroke="#EED097" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M29 31 C10 42 10 79 34 91 C51 99 67 96 78 86 C89 72 88 42 69 31 C56 26 42 26 29 31Z" fill="url(#pm-body)" stroke="#440714" stroke-width="1.2"/>
        <ellipse cx="36" cy="49" rx="9" ry="15" transform="rotate(-18 36 49)" fill="#FF8C9E" opacity="0.28"/>
        <ellipse cx="33" cy="43" rx="3.2" ry="6" transform="rotate(-18 33 43)" fill="#FFF2F4" opacity="0.45"/>
      </g>
      <g transform="translate(46,44)">
        <circle cx="34" cy="34" r="28" fill="#6F0F24" stroke="#E8AE6E" stroke-width="1.3"/>
        <circle cx="34" cy="34" r="24" fill="url(#pm-half)"/>
        <g fill="#B81938">
          <circle cx="24" cy="24" r="5"/><circle cx="35" cy="20" r="4.6"/><circle cx="45" cy="25" r="4.8"/>
          <circle cx="20" cy="36" r="4.8"/><circle cx="34" cy="33" r="5.2"/><circle cx="46" cy="36" r="4.9"/>
          <circle cx="26" cy="47" r="4.9"/><circle cx="38" cy="46" r="4.8"/>
        </g>
        <g fill="#F86F87" opacity="0.72">
          <circle cx="22.5" cy="22.5" r="1.8"/><circle cx="33.5" cy="18.6" r="1.6"/><circle cx="43.5" cy="23.5" r="1.7"/>
          <circle cx="18.6" cy="34.5" r="1.7"/><circle cx="32.5" cy="31.5" r="1.9"/><circle cx="44.5" cy="34.5" r="1.8"/>
          <circle cx="24.5" cy="45.5" r="1.8"/><circle cx="36.5" cy="44.5" r="1.7"/>
        </g>
        <path d="M34 10 L34 58 M10 34 L58 34 M18 18 L50 50" stroke="#F5E2BD" stroke-opacity="0.7" stroke-width="2"/>
      </g>
      <circle cx="24" cy="92" r="3.4" fill="#C41E3A"/><circle cx="23" cy="91" r="1.1" fill="#FFB8C4"/>
      <circle cx="33" cy="96" r="3.1" fill="#9E152E"/><circle cx="32" cy="95" r="1" fill="#FFA4B4"/>
    `,
  },
  nuts: {
    viewBox: '0 0 130 110',
    aspect: 130 / 110,
    inner: `
      <defs>
        <radialGradient id="nt-bowl" cx="50%" cy="46%" r="54%">
          <stop offset="0%" stop-color="#F7DDA2"/>
          <stop offset="52%" stop-color="#C99648"/>
          <stop offset="86%" stop-color="#7B521D"/>
          <stop offset="100%" stop-color="#4A2E0D"/>
        </radialGradient>
        <radialGradient id="nt-in" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#462815"/>
          <stop offset="100%" stop-color="#1E0E06"/>
        </radialGradient>
      </defs>
      <ellipse cx="65" cy="64" rx="54" ry="38" fill="rgba(0,0,0,0.48)"/>
      <circle cx="65" cy="56" r="46" fill="url(#nt-bowl)" stroke="#F9E7BE" stroke-width="1.6"/>
      <circle cx="65" cy="56" r="39" fill="url(#nt-in)" stroke="#D6AE68" stroke-opacity="0.5" stroke-width="1"/>
      <g>
        <!-- Walnuts -->
        <ellipse cx="48" cy="44" rx="11" ry="9" fill="#9C6335" stroke="#533015" stroke-width="1.1" transform="rotate(-18 48 44)"/>
        <path d="M40 44 Q48 39 56 44 M42 47 Q48 43 54 47" stroke="#E0B17A" stroke-opacity="0.6" stroke-width="1" fill="none"/>
        <ellipse cx="79" cy="65" rx="10.5" ry="8.5" fill="#8D562C" stroke="#4D2B12" stroke-width="1.1" transform="rotate(24 79 65)"/>
        <!-- Pistachios -->
        <ellipse cx="72" cy="39" rx="9" ry="5.8" fill="#E8D8B2" stroke="#8C7B5A" stroke-width="0.9" transform="rotate(20 72 39)"/>
        <ellipse cx="72" cy="39" rx="5.2" ry="3" fill="#7D9E4A" transform="rotate(20 72 39)"/>
        <ellipse cx="46" cy="69" rx="9" ry="5.6" fill="#E8D8B2" stroke="#8C7B5A" stroke-width="0.9" transform="rotate(-28 46 69)"/>
        <ellipse cx="46" cy="69" rx="5" ry="2.8" fill="#7D9E4A" transform="rotate(-28 46 69)"/>
        <ellipse cx="86" cy="48" rx="8.5" ry="5.5" fill="#E8D8B2" stroke="#8C7B5A" stroke-width="0.9" transform="rotate(72 86 48)"/>
        <ellipse cx="86" cy="48" rx="4.6" ry="2.8" fill="#6F903D" transform="rotate(72 86 48)"/>
        <!-- Almonds -->
        <path d="M52 58 Q62 46 72 58 Q62 67 52 58Z" fill="#C48342" stroke="#6E411A" stroke-width="1"/>
        <path d="M59 42 Q66 32 72 44 Q64 50 59 42Z" fill="#B57438" stroke="#6E411A" stroke-width="0.9"/>
        <!-- Golden Raisins / Berries -->
        <circle cx="62" cy="72" r="4.8" fill="#B82B44"/>
        <circle cx="55" cy="33" r="4.2" fill="#D49A3D"/>
        <circle cx="38" cy="57" r="4.3" fill="#9E253D"/>
        <circle cx="71" cy="74" r="3.6" fill="#E4C16E"/>
      </g>
    `,
  },
  candle: {
    viewBox: '0 0 100 120',
    aspect: 100 / 120,
    inner: `
      <defs>
        <radialGradient id="cn-glow" cx="50%" cy="32%" r="50%">
          <stop offset="0%" stop-color="#FFE7A6" stop-opacity="0.92"/>
          <stop offset="32%" stop-color="#F5A63B" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#F5A63B" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="cn-holder" cx="44%" cy="42%" r="56%">
          <stop offset="0%" stop-color="#FBE2AA"/>
          <stop offset="56%" stop-color="#C89340"/>
          <stop offset="100%" stop-color="#6B4817"/>
        </radialGradient>
        <linearGradient id="cn-wax" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#DFC496"/>
          <stop offset="42%" stop-color="#FFF5DE"/>
          <stop offset="100%" stop-color="#BA9763"/>
        </linearGradient>
        <linearGradient id="cn-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#D94B1A"/>
          <stop offset="45%" stop-color="#F8A831"/>
          <stop offset="100%" stop-color="#FFFCE0"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="40" r="46" fill="url(#cn-glow)"/>
      <ellipse cx="52" cy="96" rx="30" ry="13" fill="rgba(0,0,0,0.48)"/>
      <ellipse cx="50" cy="92" rx="28" ry="11.5" fill="url(#cn-holder)" stroke="#F9E7BE" stroke-width="1.2"/>
      <ellipse cx="50" cy="89" rx="18" ry="7" fill="#7D541D" stroke="#F4D38B" stroke-width="1"/>
      <path d="M35 45 L65 45 L64 88 Q50 94 36 88Z" fill="url(#cn-wax)" stroke="#A78350" stroke-width="0.9"/>
      <ellipse cx="50" cy="45" rx="15" ry="5.5" fill="#FFF3D2" stroke="#E0C08B" stroke-width="1"/>
      <path d="M40 48 Q41 62 43 60 Q45 58 45 48" fill="#FFF0CB" opacity="0.88"/>
      <path d="M56 49 Q58 68 60 66 Q61 60 61 48" fill="#F2DEC0" opacity="0.85"/>
      <path d="M50 44 L50 37" stroke="#2D1912" stroke-width="2" stroke-linecap="round"/>
      <path d="M50 11 C61 24 58 36 50 39 C42 36 39 24 50 11Z" fill="url(#cn-flame)"/>
      <path d="M50 22 C54 29 53 35 50 37 C47 35 46 29 50 22Z" fill="#FFFDF0"/>
    `,
  },
  book: {
    viewBox: '0 0 150 110',
    aspect: 150 / 110,
    inner: `
      <defs>
        <linearGradient id="bk-cover" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#8B1D36"/>
          <stop offset="55%" stop-color="#581022"/>
          <stop offset="100%" stop-color="#350814"/>
        </linearGradient>
        <linearGradient id="bk-pageL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#EDE0C7"/>
          <stop offset="88%" stop-color="#FAF2E3"/>
          <stop offset="100%" stop-color="#C8B28D"/>
        </linearGradient>
        <linearGradient id="bk-pageR" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#C8B28D"/>
          <stop offset="12%" stop-color="#FAF2E3"/>
          <stop offset="100%" stop-color="#E7D6B7"/>
        </linearGradient>
      </defs>
      <ellipse cx="76" cy="64" rx="64" ry="38" fill="rgba(0,0,0,0.52)"/>
      <g transform="rotate(6 75 55)">
        <path d="M12 24 L74 30 L138 24 L132 88 L74 96 L18 88Z" fill="url(#bk-cover)" stroke="#D6AE68" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M19 20 Q46 14 74 26 L74 88 Q46 77 19 82Z" fill="url(#bk-pageL)" stroke="#B99C6B" stroke-width="1"/>
        <path d="M131 20 Q104 14 76 26 L76 88 Q104 77 131 82Z" fill="url(#bk-pageR)" stroke="#B99C6B" stroke-width="1"/>
        <line x1="75" y1="26" x2="75" y2="90" stroke="#7A5A2F" stroke-width="2"/>
        <!-- Illuminated gold margins -->
        <path d="M27 28 Q47 23 66 32 L66 77 Q47 69 27 73Z" fill="none" stroke="#C5984C" stroke-width="1.1"/>
        <path d="M123 28 Q103 23 84 32 L84 77 Q103 69 123 73Z" fill="none" stroke="#C5984C" stroke-width="1.1"/>
        <!-- Delicate calligraphy lines -->
        <g stroke="#5A3D29" stroke-width="1.4" stroke-linecap="round" opacity="0.68">
          <path d="M33 38 Q46 34 60 40"/>
          <path d="M33 46 Q46 42 59 48"/>
          <path d="M33 54 Q46 50 60 56"/>
          <path d="M33 62 Q46 58 58 64"/>
          <path d="M90 40 Q104 34 117 38"/>
          <path d="M90 48 Q104 42 117 46"/>
          <path d="M90 56 Q104 50 117 54"/>
          <path d="M92 64 Q104 58 117 62"/>
        </g>
        <!-- Ribbon bookmark -->
        <path d="M75 26 Q86 68 92 98 L86 94 L82 100 Q79 72 75 30Z" fill="#B82E46" stroke="#7A1829" stroke-width="0.6"/>
      </g>
    `,
  },
  sweets: {
    viewBox: '0 0 130 105',
    aspect: 130 / 105,
    inner: `
      <defs>
        <radialGradient id="sw-pl" cx="46%" cy="44%" r="54%">
          <stop offset="0%" stop-color="#FBF7EE"/>
          <stop offset="76%" stop-color="#DFD2BC"/>
          <stop offset="100%" stop-color="#A89677"/>
        </radialGradient>
      </defs>
      <ellipse cx="66" cy="60" rx="54" ry="36" fill="rgba(0,0,0,0.46)"/>
      <ellipse cx="65" cy="54" rx="52" ry="35" fill="url(#sw-pl)" stroke="#C89E54" stroke-width="2.2"/>
      <ellipse cx="65" cy="54" rx="44" ry="27" fill="none" stroke="#9C7A3D" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="3 3"/>
      <!-- Saffron diamond baklava & rose baslogh -->
      <polygon points="48,30 66,42 48,54 30,42" fill="#E3B358" stroke="#9A6B22" stroke-width="1"/>
      <polygon points="48,35 58,42 48,49 38,42" fill="#F2CE7E" opacity="0.65"/>
      <circle cx="48" cy="42" r="3" fill="#6F903D"/>
      <polygon points="82,31 100,43 82,55 64,43" fill="#C97268" stroke="#853D36" stroke-width="1"/>
      <circle cx="82" cy="43" r="4" fill="#F7EAD4"/>
      <polygon points="64,50 82,62 64,74 46,62" fill="#EFE0BE" stroke="#B69B6A" stroke-width="1"/>
      <circle cx="64" cy="62" r="3.4" fill="#D49A3D"/>
      <ellipse cx="38" cy="62" rx="9" ry="7.5" fill="#F5EADB" stroke="#C8B69B" stroke-width="1"/>
      <circle cx="38" cy="62" r="2.2" fill="#6E9042"/>
      <ellipse cx="92" cy="62" rx="9.5" ry="7.5" fill="#DEAF56" stroke="#8C6121" stroke-width="1"/>
      <circle cx="92" cy="62" r="2.1" fill="#A62B3E"/>
    `,
  },
  persimmon: {
    viewBox: '0 0 120 100',
    aspect: 120 / 100,
    inner: `
      <defs>
        <radialGradient id="pr-one" cx="38%" cy="35%" r="60%">
          <stop offset="0%" stop-color="#FFA94A"/>
          <stop offset="52%" stop-color="#E35F17"/>
          <stop offset="100%" stop-color="#8A2D06"/>
        </radialGradient>
        <radialGradient id="pr-two" cx="36%" cy="34%" r="60%">
          <stop offset="0%" stop-color="#FFD169"/>
          <stop offset="55%" stop-color="#E68A1E"/>
          <stop offset="100%" stop-color="#9A4E0B"/>
        </radialGradient>
      </defs>
      <ellipse cx="62" cy="66" rx="48" ry="26" fill="rgba(0,0,0,0.46)"/>
      <g>
        <ellipse cx="46" cy="52" rx="28" ry="25" fill="url(#pr-one)" stroke="#702406" stroke-width="1"/>
        <ellipse cx="36" cy="40" rx="8" ry="5" transform="rotate(-24 36 40)" fill="#FFF2D6" opacity="0.34"/>
        <path d="M46 42 L34 32 L46 37 L58 31 L50 42 L61 48 L47 45 L38 53 L43 44 L31 44Z" fill="#466935" stroke="#2B4220" stroke-width="0.9"/>
        <circle cx="46" cy="42" r="3" fill="#634224"/>
      </g>
      <g>
        <circle cx="84" cy="58" r="22" fill="url(#pr-two)" stroke="#85400B" stroke-width="1"/>
        <circle cx="76" cy="48" r="5" fill="#FFF7DE" opacity="0.32"/>
        <path d="M84 42 Q90 36 96 42 Q89 46 84 42Z" fill="#4E753C"/>
        <circle cx="84" cy="43" r="2.2" fill="#4E351B"/>
      </g>
    `,
  },
  apple: {
    viewBox: '0 0 110 110',
    aspect: 1,
    inner: `
      <defs>
        <radialGradient id="ap-red" cx="35%" cy="32%" r="64%">
          <stop offset="0%" stop-color="#F15A6B"/>
          <stop offset="48%" stop-color="#B01F32"/>
          <stop offset="88%" stop-color="#5C0C18"/>
          <stop offset="100%" stop-color="#3B060F"/>
        </radialGradient>
      </defs>
      <ellipse cx="56" cy="70" rx="38" ry="26" fill="rgba(0,0,0,0.48)"/>
      <circle cx="55" cy="58" r="34" fill="url(#ap-red)" stroke="#480A13" stroke-width="1.2"/>
      <ellipse cx="42" cy="42" rx="9" ry="12" transform="rotate(-22 42 42)" fill="#FFC5CC" opacity="0.32"/>
      <ellipse cx="55" cy="51" rx="9" ry="6" fill="#4B0B14" opacity="0.45"/>
      <path d="M55 50 Q52 34 62 24" stroke="#5A391E" stroke-width="3.6" stroke-linecap="round" fill="none"/>
      <path d="M58 34 C72 22 86 27 83 39 C72 44 61 42 58 34Z" fill="#5D8743" stroke="#2D4A1F" stroke-width="1"/>
      <path d="M60 35 Q71 33 80 37" stroke="#9AC17A" stroke-width="0.9" fill="none" opacity="0.7"/>
    `,
  },
  tea: {
    viewBox: '0 0 110 110',
    aspect: 1,
    inner: `
      <defs>
        <radialGradient id="te-saucer" cx="46%" cy="44%" r="54%">
          <stop offset="0%" stop-color="#F9E3B2"/>
          <stop offset="56%" stop-color="#C99442"/>
          <stop offset="100%" stop-color="#6B4716"/>
        </radialGradient>
        <radialGradient id="te-liq" cx="44%" cy="40%" r="58%">
          <stop offset="0%" stop-color="#E8773A"/>
          <stop offset="52%" stop-color="#9E2A14"/>
          <stop offset="100%" stop-color="#4A0E06"/>
        </radialGradient>
      </defs>
      <ellipse cx="57" cy="65" rx="40" ry="30" fill="rgba(0,0,0,0.48)"/>
      <circle cx="55" cy="56" r="36" fill="url(#te-saucer)" stroke="#FFF0CA" stroke-width="1.4"/>
      <circle cx="55" cy="56" r="28" fill="#5C3B14" opacity="0.35"/>
      <circle cx="55" cy="56" r="22" fill="url(#te-liq)" stroke="#F4ECE0" stroke-width="3.2"/>
      <ellipse cx="47" cy="48" rx="7" ry="3.8" transform="rotate(-32 47 48)" fill="#FFE5CE" opacity="0.52"/>
      <path d="M40 30 Q36 22 42 15" stroke="#F4EFE6" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round" fill="none"/>
      <path d="M56 26 Q53 18 59 11" stroke="#F4EFE6" stroke-opacity="0.38" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    `,
  },
  beet: {
    viewBox: '0 0 130 105',
    aspect: 130 / 105,
    inner: `
      <defs>
        <radialGradient id="bt-bowl" cx="50%" cy="48%" r="52%">
          <stop offset="0%" stop-color="#22364F"/>
          <stop offset="100%" stop-color="#0E1A2B"/>
        </radialGradient>
        <radialGradient id="bt-sl" cx="44%" cy="40%" r="58%">
          <stop offset="0%" stop-color="#D43A6A"/>
          <stop offset="56%" stop-color="#8A1239"/>
          <stop offset="100%" stop-color="#4A061C"/>
        </radialGradient>
        <radialGradient id="bt-pk" cx="42%" cy="40%" r="58%">
          <stop offset="0%" stop-color="#F7B356"/>
          <stop offset="62%" stop-color="#C9651E"/>
          <stop offset="100%" stop-color="#783509"/>
        </radialGradient>
      </defs>
      <ellipse cx="66" cy="60" rx="52" ry="35" fill="rgba(0,0,0,0.46)"/>
      <ellipse cx="65" cy="54" rx="50" ry="33" fill="url(#bt-bowl)" stroke="#D6AE68" stroke-width="2"/>
      <circle cx="48" cy="48" r="19" fill="url(#bt-sl)" stroke="#F08AA8" stroke-width="1"/>
      <circle cx="48" cy="48" r="12" fill="none" stroke="#F59AB5" stroke-opacity="0.4" stroke-width="1.2"/>
      <circle cx="63" cy="60" r="16" fill="url(#bt-sl)" stroke="#E47797" stroke-width="0.9"/>
      <ellipse cx="86" cy="46" rx="18" ry="13" transform="rotate(-14 86 46)" fill="url(#bt-pk)" stroke="#F7CD8E" stroke-width="1"/>
      <path d="M74 44 Q86 38 98 44" stroke="#FFE3B3" stroke-opacity="0.45" stroke-width="1.4" fill="none"/>
    `,
  },
  dates: {
    viewBox: '0 0 130 105',
    aspect: 130 / 105,
    inner: `
      <defs>
        <radialGradient id="dt-pl" cx="48%" cy="46%" r="52%">
          <stop offset="0%" stop-color="#F5DC9F"/>
          <stop offset="64%" stop-color="#B9873B"/>
          <stop offset="100%" stop-color="#6A4717"/>
        </radialGradient>
        <radialGradient id="dt-d" cx="38%" cy="34%" r="60%">
          <stop offset="0%" stop-color="#8A4824"/>
          <stop offset="65%" stop-color="#481E0E"/>
          <stop offset="100%" stop-color="#240D05"/>
        </radialGradient>
        <radialGradient id="dt-fig" cx="40%" cy="36%" r="58%">
          <stop offset="0%" stop-color="#DEC497"/>
          <stop offset="65%" stop-color="#9A7B50"/>
          <stop offset="100%" stop-color="#5E4629"/>
        </radialGradient>
      </defs>
      <ellipse cx="66" cy="60" rx="52" ry="34" fill="rgba(0,0,0,0.48)"/>
      <ellipse cx="65" cy="54" rx="50" ry="32" fill="url(#dt-pl)" stroke="#FFF0CA" stroke-width="1.4"/>
      <ellipse cx="65" cy="54" rx="42" ry="25" fill="#462815" opacity="0.45"/>
      <ellipse cx="46" cy="48" rx="14" ry="8" transform="rotate(-24 46 48)" fill="url(#dt-d)" stroke="#A5643D" stroke-width="0.8"/>
      <ellipse cx="65" cy="41" rx="14" ry="7.8" transform="rotate(14 65 41)" fill="url(#dt-d)" stroke="#A5643D" stroke-width="0.8"/>
      <ellipse cx="56" cy="63" rx="14.5" ry="8" transform="rotate(6 56 63)" fill="url(#dt-d)" stroke="#A5643D" stroke-width="0.8"/>
      <circle cx="85" cy="55" r="13.5" fill="url(#dt-fig)" stroke="#F2DEC0" stroke-width="0.9"/>
      <circle cx="85" cy="55" r="5" fill="#8C3E2B" opacity="0.55"/>
    `,
  },
  mirror: {
    viewBox: '0 0 110 120',
    aspect: 110 / 120,
    inner: `
      <defs>
        <linearGradient id="mr-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FBE7B8"/>
          <stop offset="48%" stop-color="#C99640"/>
          <stop offset="100%" stop-color="#6B4716"/>
        </linearGradient>
        <radialGradient id="mr-glass" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stop-color="#E6F2FF" stop-opacity="0.92"/>
          <stop offset="36%" stop-color="#6B8BAE"/>
          <stop offset="76%" stop-color="#1E3046"/>
          <stop offset="100%" stop-color="#0E1A2A"/>
        </radialGradient>
      </defs>
      <ellipse cx="57" cy="68" rx="38" ry="44" fill="rgba(0,0,0,0.5)"/>
      <path d="M55 12 C62 20 78 24 85 40 C93 58 91 84 79 97 C69 107 41 107 31 97 C19 84 17 58 25 40 C32 24 48 20 55 12Z" fill="url(#mr-frame)" stroke="#FFF2CE" stroke-width="1.4"/>
      <ellipse cx="55" cy="62" rx="26" ry="34" fill="url(#mr-glass)" stroke="#F6DE9F" stroke-width="1.6"/>
      <path d="M38 42 L58 30 M36 56 L68 38" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"/>
      <!-- Warm candle reflection inside mirror -->
      <circle cx="55" cy="70" r="10" fill="#F8B44B" opacity="0.28"/>
      <path d="M55 62 C59 68 58 73 55 75 C52 73 51 68 55 62Z" fill="#FFF3C6" opacity="0.85"/>
    `,
  },
};

export const SOFREH_SVG_META: Record<SofrehItemId, { aspect: number }> = Object.fromEntries(
  (Object.keys(ASSETS) as SofrehItemId[]).map((k) => [k, { aspect: ASSETS[k].aspect }])
) as Record<SofrehItemId, { aspect: number }>;

export function getSofrehSvgString(id: SofrehItemId): string {
  const asset = ASSETS[id];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${asset.viewBox}">${asset.inner}</svg>`;
}

const dataUriCache = new Map<SofrehItemId, string>();

export function getSofrehSvgDataUri(id: SofrehItemId): string {
  const cached = dataUriCache.get(id);
  if (cached) return cached;
  const svg = getSofrehSvgString(id).replace(/\s+/g, ' ').trim();
  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  dataUriCache.set(id, uri);
  return uri;
}
