import React from 'react';
import { Table, TableHead, TableRow, TableHeader, TableBody, TableCell } from '@carbon/react';

/* Carbon DataTable for spec / comparison tables (round-3: a real Carbon table,
   NOT a transparent one). The .spec-table wrapper adds theme-tinted glass cells +
   inner-line-thicker-than-outer + day/night legibility (see index.scss). */
export default function SpecTable({ headers, rows, ariaLabel = 'Specifications', caption }) {
  return (
    <div className="spec-table">
      <Table aria-label={ariaLabel} useZebraStyles={false} size="lg">
        <TableHead>
          <TableRow>{headers.map((h, i) => <TableHeader key={i} id={'h' + i}>{h}</TableHeader>)}</TableRow>
        </TableHead>
        <TableBody>
          {rows.map((r, ri) => (
            <TableRow key={ri}>
              {r.map((c, ci) => (
                <TableCell key={ci} className={ci === 0 ? 'spec-rowhead' : ''}>{c}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {caption && <p className="spec-cap">{caption}</p>}
    </div>
  );
}
