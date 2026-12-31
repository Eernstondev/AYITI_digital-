// Un texte qui commence par = + - ou @ serait exécuté comme une formule par le tableur.
const cell = (value: string | number) => `"${String(value).replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`;

/** Fichier lisible par Excel et Google Sheets. */
export function csv(name: string, lines: (string | number)[][]) {
  return new Response(`\ufeff${lines.map((line) => line.map(cell).join(";")).join("\r\n")}`, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${name}.csv"`, "cache-control": "no-store" },
  });
}
