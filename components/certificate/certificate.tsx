import "@fontsource/playball/latin-400.css";
import "@fontsource/playball/latin-ext-400.css";
import { encode } from "uqr";
import type { Messages } from "@/lib/i18n";

type Props = { t: Messages["certificate"]; name: string; course: string; date: string; number: string; duration: string; level: string; address: string };
const navy = "#051a44";
const gold = "#d9a441";
/** Taille du texte pour qu'il tienne sur une ligne. `ratio` : largeur moyenne d'une lettre. */
const fit = (text: string, width: number, max: number, ratio: number) => Math.min(max, width / (text.length * ratio));

/** Certificat : le décor est une image, tous les textes sont dessinés par-dessus et restent nets à l'impression. */
export function Certificate({ t, name, course, date, number, duration, level, address }: Props) {
  const qr = encode(address, { border: 0 });
  const cell = 137 / qr.size;
  const dots = qr.data.flatMap((row, y) => row.map((on, x) => (on ? `M${1320 + x * cell} ${673 + y * cell}h${cell}v${cell}h${-cell}z` : ""))).join("");
  const short = address.replace(/^https:\/\//, "").replace(/\/.*$/, "/certificat");
  // Une formation sans durée connue n'en montre pas.
  const facts = [
    { x: 322, label: t.issued, value: date, icon: "M279 674h24v26h-24zM279 682h24M285 670v8M297 670v8M284 688h3M290 688h3M296 688h3M284 694h3M290 694h3M296 694h3" },
    { x: 595, label: t.id, value: number, icon: "M560 671a11 11 0 1 0 .01 0M555 682l4 4 7-7M553 691l-4 14 7-3 4 5 3-14M567 691l4 14-7-3-4 5" },
    { x: 922, label: t.duration, value: duration, icon: "M893 671a16 16 0 1 0 .01 0M893 678v10l7 4" },
    { x: 1144, label: t.level, value: level, icon: "M1099 703v-7M1107 703v-13M1115 703v-20M1123 703v-29", width: 6 },
  ].filter((fact) => fact.value);
  return (
    <svg viewBox="0 0 1536 1024" className="certificate block h-auto w-full [font-variant-ligatures:none]" fill={navy} textAnchor="middle" fontFamily="var(--font-sans)">
      <image href="/certificat.webp" width="1536" height="1024" />
      <rect x="592" y="154" width="352" height="43" rx="10" />
      <text x="768" y="184" fontSize="25" fontWeight="500" fill="#fff">AYITI DIGITAL Academy</text>
      <text x="771" y="288" fontSize="106" fontWeight="700" fontFamily="var(--font-serif)" textLength="716" lengthAdjust="spacingAndGlyphs">{t.big}</text>
      <path d="M353 317H558M978 317H1183M358 473H1178" stroke={gold} strokeWidth="2.5" />
      <text x="775" y="331" fontSize="36" fontWeight="500" letterSpacing="11">{t.small}</text>
      <text x="768" y="381" fontSize="29" fontWeight="500">{t.awarded}</text>
      <text x="768" y="458" fontSize={fit(name, 740, 84, 0.45)} letterSpacing="1.5" fontFamily="Playball" stroke={navy} strokeWidth="1.4">{name}</text>
      <text x="768" y="516" fontSize="28" fontWeight="500">{t.completed}</text>
      <rect x="347" y="529" width="842" height="60" rx="10" />
      <text x="768" y="572" fontSize={fit(course, 800, 38, 0.56)} fontWeight="600" fill="#fff">{course}</text>
      <text x="768" y="624" fontSize="27" fontWeight="500">{t.requirements}</text>

      <path d="M507 659V725M843 659V725" stroke={navy} strokeWidth="2" />
      {duration && <path d="M1061 659V725" stroke={navy} strokeWidth="2" />}
      {facts.map(({ x, icon, width = 2.6 }) => <path key={x} d={icon} fill="none" stroke={navy} strokeWidth={width} strokeLinejoin="round" />)}
      <g textAnchor="start" fontSize="19">
        {facts.map(({ x, label, value }) => <g key={x}><text x={x} y="684" fontWeight="600">{label}</text><text x={x} y="711" fontWeight="500" fontSize={fit(value, 226, 19, 0.66)}>{value}</text></g>)}
      </g>

      <path d="M244 831H551M981 831H1247" stroke={navy} strokeWidth="2" />
      <text x="400" y="864" fontSize="23" fontWeight="700">Elien Ernston</text>
      <text x="400" y="891" fontSize="19.5">{t.founder}</text>
      <text x="400" y="916" fontSize="19.5">AYITI DIGITAL</text>
      <text x="1114" y="815" fontSize="46" fontFamily="Playball">AD Academy</text>
      <text x="1114" y="864" fontSize="20" fontWeight="700">{t.direction}</text>
      <text x="1114" y="890" fontSize="18.5">AYITI DIGITAL Academy</text>
      <path id="devise" d="M713 852A56 56 0 0 0 821 852" fill="none" />
      <text fontSize="9.4" fontWeight="600"><textPath href="#devise" startOffset="50%">Ansanm pou yon Ayiti dijital.</textPath></text>

      <rect x="1303" y="659" width="171" height="200" rx="10" fill="#fff" stroke={navy} strokeWidth="2.5" />
      <path d={dots} shapeRendering="crispEdges" />
      <rect x="1297" y="818" width="180" height="89" rx="9" />
      <g fill="#fff" fontSize="14" fontWeight="600">
        <text x="1387" y="846">{t.verify1}</text><text x="1387" y="864">{t.verify2}</text>
        <text x="1387" y="888" fontSize={fit(short, 166, 14, 0.55)} fontWeight="500">{short}</text>
      </g>
      <text x="768" y="999" fontSize="25" fontWeight="500" letterSpacing="1" fill="#fff">{t.motto}</text>
    </svg>
  );
}
