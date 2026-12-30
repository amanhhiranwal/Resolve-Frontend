import { Fragment, useMemo, useState } from 'react';
import s from './reports.module.css';
import { sortRows } from './filters.js';

// A table that sorts when a heading is pressed. Columns are described once, and the CSV download
// uses the same ones (see downloadCsv):
//   { label, value(row), cell(row), num, csvOnly }    `cell` draws it, if not as plain text
// `detail(row)` is what opens under a row, if anything. Its button sits in the first column.
export default function DataTable({ columns, rows, detail, start }) {
  const [sort, setSort] = useState(null); // { label, down }
  const [open, setOpen] = useState(null);
  const shown = columns.filter((c) => !c.csvOnly);
  const sorted = useMemo(() => {
    const column = sort && columns.find((c) => c.label === sort.label);
    return column ? sortRows(rows, column.value, sort.down) : start ? [...rows].sort(start) : rows;
  }, [rows, sort, columns, start]);
  const press = (label) => setSort(sort?.label === label ? { label, down: !sort.down } : { label, down: false });

  return (
    <div className="rl-scroll">
      <table className="rl-table">
        <thead>
          <tr>
            {shown.map((c) => (
              <th key={c.label} className={c.num ? 'num' : undefined} aria-sort={sort?.label === c.label ? (sort.down ? 'descending' : 'ascending') : undefined}>
                <button type="button" className={s.sort} onClick={() => press(c.label)}>{c.label}<i aria-hidden="true">{sort?.label === c.label ? (sort.down ? '↓' : '↑') : ''}</i></button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <Fragment key={row.id}>
              <tr>
                {shown.map((c, i) => (
                  <td key={c.label} className={c.num ? 'num' : i === 0 ? s.name : undefined}>
                    {c.cell ? c.cell(row) : c.value(row) ?? '–'}
                    {detail && i === 0 && (
                      <button type="button" className={s.link} aria-expanded={open === row.id} aria-label={`History of ${row.name}`} onClick={() => setOpen(open === row.id ? null : row.id)}>{open === row.id ? 'Hide history' : 'History'}</button>
                    )}
                  </td>
                ))}
              </tr>
              {open === row.id && <tr className={s.detail}><td colSpan={shown.length}>{detail(row)}</td></tr>}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
