// Helpers for reading rendered pages in tests.

// What a reader sees: tags dropped, whitespace collapsed.
export function text(html: string) {
	return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1').trim();
}

// What shows on screen before anything is opened: closed parts and anything inside a hidden element are dropped.
export function shown(html: string) {
	const noContent = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
	let out = '';
	let depth = 0; // how many elements deep we are inside a dropped one
	for (const [part, closing, name, attributes = ''] of html.matchAll(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|[^<]+|</g)) {
		const opens = name && !closing && !attributes.endsWith('/') && !noContent.test(name);
		const dropped = name && !closing && (name === 'details' || /\shidden(?=[\s=/]|$)/.test(attributes.replace(/"[^"]*"/g, '""')));
		if (depth === 0 && !dropped) out += part;
		if (opens && (depth > 0 || dropped)) depth++;
		if (closing && depth > 0) depth--;
	}
	return out;
}
