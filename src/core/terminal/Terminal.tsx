export default class Terminal {
    static parse(text: string) {
        // 1. Escape HTML entities first to prevent XSS from raw log text
        const escaped = text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        const colors = {
            30: '#000000', 31: '#cd3131', 32: '#0dbc79', 33: '#e5e510',
            34: '#2472c8', 35: '#bc3fbc', 36: '#11a8cd', 37: '#e5e5e5',
            90: '#666666', 91: '#f14c4c', 92: '#23d18b', 93: '#f5f543',
            94: '#3b8eea', 95: '#d670d6', 96: '#29b8db', 97: '#ffffff'
        };

        let state = { color: null, bg: null, bold: false, italic: false, underline: false };
        let isOpen = false;

        // 2. Match ANSI escape sequences (\u001b[...m or literal \x1b[...m)
        const html = escaped.replace(/\x1b\[([0-9;]*)m/g, (_, codesStr) => {
            const codes = (codesStr || '0').split(';').map(Number);

            for (const code of codes) {
            if (code === 0) {
                state = { color: null, bg: null, bold: false, italic: false, underline: false };
            } else if (code === 1) {
                state.bold = true;
            } else if (code === 3) {
                state.italic = true;
            } else if (code === 4) {
                state.underline = true;
            } else if (code === 22) {
                state.bold = false;
            } else if (code === 23) {
                state.italic = false;
            } else if (code === 24) {
                state.underline = false;
            } else if (colors[code]) {
                state.color = colors[code];
            } else if (code === 39) {
                state.color = null;
            } else if (colors[code - 10]) {
                state.bg = colors[code - 10];
            } else if (code === 49) {
                state.bg = null;
            }
            }

            // Close previous span if one is active
            let out = isOpen ? '</span>' : '';
            isOpen = false;

            // Build inline styles for the new state
            const styles = [];
            if (state.color) styles.push(`color:${state.color}`);
            if (state.bg) styles.push(`background-color:${state.bg}`);
            if (state.bold) styles.push('font-weight:bold');
            if (state.italic) styles.push('font-style:italic');
            if (state.underline) styles.push('text-decoration:underline');

            if (styles.length > 0) {
            out += `<span style="${styles.join(';')}">`;
            isOpen = true;
            }

            return out;
        });

        return isOpen ? html + '</span>' : html;

    }
}