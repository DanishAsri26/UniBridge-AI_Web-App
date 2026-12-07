// One-off: generate an 85-page text PDF to test the raised page limit on /api/extract.
import { writeFileSync, statSync } from "node:fs";

const PAGES = 85;
const FONT_OBJ = 3 + 2 * PAGES + 1;
const kids = [];
const pageParts = [];
for (let k = 0; k < PAGES; k++) {
  const pageObj = 3 + 2 * k;
  const contObj = 4 + 2 * k;
  kids.push(`${pageObj} 0 R`);
  // Dense-ish lecture content so the char-cut warning also triggers.
  const txt = `Page ${k + 1} of ${PAGES}. Lecture topic ${Math.floor(k / 5) + 1}: recursive algorithms need a base case, recursion depth matters for stack overflow, and memoisation turns exponential recursion into linear time.`;
  const stream = `BT /F1 12 Tf 72 700 Td (${txt}) Tj ET`;
  pageParts.push({ pageObj, contObj, stream });
}

const out = [];
const offsets = {};
let pos = 0;
const push = (s) => {
  out.push(s);
  pos += Buffer.byteLength(s);
};

push("%PDF-1.4\n");
offsets[1] = pos; push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
offsets[2] = pos; push(`2 0 obj\n<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${PAGES} >>\nendobj\n`);
for (const { pageObj, contObj, stream } of pageParts) {
  offsets[pageObj] = pos;
  push(`${pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${FONT_OBJ} 0 R >> >> /Contents ${contObj} 0 R >>\nendobj\n`);
  offsets[contObj] = pos;
  push(`${contObj} 0 obj\n<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream\nendobj\n`);
}
const fontObj = 3 + 2 * PAGES + 1;
offsets[fontObj] = pos; push(`${fontObj} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`);
const xrefPos = pos;
// Cross-reference table must list every object 0..maxObj; size = maxObj + 1.
const maxObj = fontObj;
let xref = `xref\n0 ${maxObj + 1}\n0000000000 65535 f \n`;
for (let i = 1; i <= maxObj; i++) {
  xref += offsets[i] !== undefined ? String(offsets[i]).padStart(10, "0") + " 00000 n \n" : "0000000000 65535 f \n";
}
push(xref + `trailer\n<< /Size ${fontObj + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

writeFileSync("test-85-pages.pdf", out.join(""), "latin1");
console.log("wrote test-85-pages.pdf, bytes:", statSync("test-85-pages.pdf").size);
