// One-off generator for a 13-page text PDF used to test /api/extract truncation.
import { writeFileSync, statSync } from "node:fs";

const kids = [];
const pageParts = [];
for (let k = 0; k < 13; k++) {
  const pageObj = 3 + 2 * k;
  const contObj = 4 + 2 * k;
  kids.push(`${pageObj} 0 R`);
  const txt = `Page ${k + 1} of test PDF. Recursive functions need a base case.`;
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
offsets[2] = pos; push(`2 0 obj\n<< /Type /Pages /Kids [${kids.join(" ")}] /Count 13 >>\nendobj\n`);
for (const { pageObj, contObj, stream } of pageParts) {
  offsets[pageObj] = pos;
  push(`${pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 17 0 R >> >> /Contents ${contObj} 0 R >>\nendobj\n`);
  offsets[contObj] = pos;
  push(`${contObj} 0 obj\n<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream\nendobj\n`);
}
offsets[17] = pos; push("17 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n");
const xrefPos = pos;
let xref = "xref\n0 18\n0000000000 65535 f \n";
for (let i = 1; i < 17; i++) {
  xref += offsets[i] !== undefined ? String(offsets[i]).padStart(10, "0") + " 00000 n \n" : "0000000000 65535 f \n";
}
push(xref + `trailer\n<< /Size 18 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

writeFileSync("test-sample.pdf", out.join(""), "latin1");
console.log("wrote test-sample.pdf, bytes:", statSync("test-sample.pdf").size);
