const byId = (id) => document.getElementById(id);
const games = [...document.querySelectorAll(".game")];
const links = [...document.querySelectorAll(".rows a")];
const stage = byId("stage");
const LARGEST_SAVE = 200000;
let frame = null;

function saved(name) {
	try {
		return localStorage.getItem("saved:" + name) || "{}";
	} catch {
		return "{}";
	}
}

function save(name, kept) {
	const text = JSON.stringify(kept);
	try {
		if (text.length <= LARGEST_SAVE) localStorage.setItem("saved:" + name, text);
	} catch {
		console.warn("This browser keeps no scores for " + name);
	}
}

function leave() {
	frame?.remove();
	frame = null;
	stage.hidden = true;
}

function play(game) {
	leave();
	frame = document.createElement("iframe");
	frame.title = game.querySelector("h2").textContent;
	frame.dataset.game = game.id;
	frame.name = saved(game.id);
	frame.setAttribute("sandbox", "allow-scripts");
	frame.allow = "autoplay; fullscreen; gamepad";
	frame.src = "games/" + game.id + ".html";
	frame.addEventListener("load", (event) => event.target.focus());
	byId("playing").textContent = frame.title;
	byId("leave").href = "#" + game.id;
	stage.append(frame);
	stage.hidden = false;
}

function show() {
	const [name, act] = decodeURIComponent(location.hash.slice(1)).split("/");
	const chosen = games.find((game) => game.id === name) || games[0];
	if (!chosen) return;
	for (const game of games) game.hidden = game !== chosen;
	for (const link of links) {
		if (link.hash === "#" + chosen.id) link.setAttribute("aria-current", "page");
		else link.removeAttribute("aria-current");
	}
	document.title = chosen.querySelector("h2").textContent + " | Open Prompt Games";
	if (act === "play") play(chosen);
	else leave();
	document.querySelector("main").scrollTop = 0;
}

function find() {
	const wanted = byId("find").value.trim().toLowerCase();
	for (const link of links) link.parentElement.hidden = !link.textContent.toLowerCase().includes(wanted);
	for (const group of document.querySelectorAll(".rows section")) group.hidden = !group.querySelector("li:not([hidden])");
	byId("nothing").hidden = links.some((link) => !link.parentElement.hidden);
}

addEventListener("message", (event) => {
	if (frame && event.source === frame.contentWindow && event.data?.kept) save(frame.dataset.game, event.data.kept);
});
addEventListener("hashchange", show);
byId("find").addEventListener("input", find);
byId("whole").addEventListener("click", () => frame?.requestFullscreen().then(() => frame.focus()));
show();
