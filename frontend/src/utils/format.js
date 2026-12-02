const currency = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 2 });
const dateFmt = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export const formatSalary = (n) => (n === undefined || n === null || n === '' ? '—' : currency.format(Number(n)));
export const formatDate = (d) => (d ? dateFmt.format(new Date(d)) : '—');
// For <input type="date">
export const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
export const fullName = (e) => `${e?.first_name || ''} ${e?.last_name || ''}`.trim();
