// Load pages into <main> without a full reload.
// Links are ordinary links, so the site also works without this script.
(() => {
	const main = document.querySelector("main");
	let latest = 0;

	const pageName = url => new URL(url, location.href).pathname.split("/").pop() || "index.html";

	function markCurrent(url) {
		for (const a of document.querySelectorAll("#menu a, #nav a")) {
			if (pageName(a.href) === pageName(url))
				a.setAttribute("aria-current", "page");
			else
				a.removeAttribute("aria-current");
		}
	}

	async function load(url, push) {
		const id = ++latest;
		try {
			const res = await fetch(url);
			if (!res.ok)
				throw new Error(res.status);
			const doc = new DOMParser().parseFromString(await res.text(), "text/html");
			const content = doc.querySelector("main").innerHTML;
			if (id !== latest)
				return; // a newer click won
			if (push)
				history.pushState(null, "", url);
			main.innerHTML = content;
			document.title = doc.title;
			markCurrent(url);
			main.focus({ preventScroll: true });
			scrollTo(0, 0);
		} catch {
			if (id === latest)
				location.assign(url); // fall back to a normal page load
		}
	}

	document.addEventListener("click", e => {
		const a = e.target.closest("a[href]");
		if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
			return;
		if (a.target || a.hasAttribute("download") || a.origin !== location.origin || a.hash || !pageName(a.href).endsWith(".html"))
			return;
		e.preventDefault();
		load(a.href, a.href !== location.href);
	});

	addEventListener("popstate", () => load(location.href, false));
})();
