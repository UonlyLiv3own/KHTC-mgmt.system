'use strict';
const icons={
 home:'M3 10l9-7 9 7v11h-6v-7H9v7H3Z',
 dashboard:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 docs:'M3 5h7l2 3h9v12H3zM3 11h18',
 queue:'M4 4h16v16H4zM8 9h8M8 14h4',
 tasks:'M8 4H4v17h16V4h-4M8 2h8v5H8zM8 14l3 3 5-6',
 calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 15h1m5 0h1',
 recurring:'M4 12a8 8 0 0 1 14-5l2 2V4m0 5h-5M20 12a8 8 0 0 1-14 5l-2-2v5m0-5h5',
 reviews:'M21 12a9 9 0 1 1-9-9h2M8 11l4 4 9-11',
 reports:'M4 3v17h17M9 16v-5m5 5V5m5 11V8',
 notifications:'M5 10a7 7 0 0 1 14 0v5l2 3H3l2-3zM10 21h4',
 audit:'M3 10a9 9 0 1 1 1 7M3 5v6h5M12 7v6l4 2',
 admin:'M4 6h7m4 0h5M4 18h3m4 0h9M11 4h4v4h-4zM7 16h4v4H7z',
 account:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0z'
};
function navIcon(key){
 return `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
}
