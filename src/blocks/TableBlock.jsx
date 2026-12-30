import Fields from './fields/Fields.jsx';
import s from './fields/Fields.module.css';

const OPTIONS = [
  { kind: 'toggle', key: 'header', label: 'First row is a heading' },
  { kind: 'toggle', key: 'rowHeads', label: 'First column is a heading' },
  { kind: 'text', key: 'caption', label: 'Caption' }
];
const MAX_COLUMNS = 8;

export default {
  type: 'table', label: 'Table', icon: 'table',
  variants: [['', 'Lines'], ['filled', 'Filled heading'], ['grid', 'Grid']],
  create: () => ({ header: true, rowHeads: false, caption: '', rows: [['', ''], ['', ''], ['', '']] }),
  Editor: function TableEditor({ block, onChange }) {
    const rows = block.rows?.length ? block.rows : [['', '']];
    const width = rows[0].length;
    const setCell = (r, c, value) => onChange({ rows: rows.map((row, i) => (i === r ? row.with(c, value) : row)) });

    return (
      <>
        <div className={s.table}>
          <table>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c} className={`${r === 0 && block.header !== false ? s.head : ''} ${c === 0 && block.rowHeads ? s.rowHead : ''}`}>
                      <textarea rows={1} aria-label={`Row ${r + 1}, column ${c + 1}`} value={cell} onChange={(e) => setCell(r, c, e.target.value)} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={s.tools}>
          <button type="button" onClick={() => onChange({ rows: [...rows, Array(width).fill('')] })}>Add row</button>
          <button type="button" disabled={width >= MAX_COLUMNS} onClick={() => onChange({ rows: rows.map((row) => [...row, '']) })}>Add column</button>
          <button type="button" disabled={rows.length < 2} onClick={() => onChange({ rows: rows.slice(0, -1) })}>Remove last row</button>
          <button type="button" disabled={width < 2} onClick={() => onChange({ rows: rows.map((row) => row.slice(0, -1)) })}>Remove last column</button>
        </div>
        <Fields fields={OPTIONS} value={{ ...block, header: block.header !== false }} onChange={onChange} />
      </>
    );
  }
};
