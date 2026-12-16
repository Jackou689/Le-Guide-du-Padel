(function () {
  "use strict";

  const STORAGE_KEY = "lgp.score.v21";
  const PAIRS = ["A", "B"];
  const GAME_LABELS = ["0", "15", "30", "40"];
  const RULES = {
    avantage: "À égalité, il faut remporter deux points de suite pour gagner le jeu.",
    or: "À la première égalité, le point suivant décide du jeu.",
    star: "Après deux avantages perdus, la troisième égalité déclenche le Star Point. Le vainqueur de ce point gagne le jeu."
  };

  function validFormat(format) {
    return typeof format === "string" && Object.prototype.hasOwnProperty.call(RULES, format);
  }

  function initialScore() {
    return { points: [0, 0], games: [0, 0], sets: [0, 0], completedSets: [], winner: null };
  }

  function isTieBreak(score) {
    return score.games[0] === 6 && score.games[1] === 6;
  }

  function isDecisivePoint(format, points) {
    if (points[0] !== points[1]) return false;
    return (format === "or" && points[0] === 3) || (format === "star" && points[0] === 5);
  }

  function advance(score, format, pair) {
    const opponent = 1 - pair;
    const tieBreak = isTieBreak(score);
    const decisive = !tieBreak && isDecisivePoint(format, score.points);
    score.points[pair] += 1;

    const minimum = tieBreak ? 7 : 4;
    const lead = score.points[pair] - score.points[opponent];
    if (!decisive && (score.points[pair] < minimum || lead < 2)) return;

    const lastPoints = score.points;
    score.points = [0, 0];
    score.games[pair] += 1;
    if (!tieBreak && (score.games[pair] < 6 || score.games[pair] - score.games[opponent] < 2)) return;

    score.completedSets.push({ games: score.games, tieBreak: tieBreak ? lastPoints : null });
    score.games = [0, 0];
    score.sets[pair] += 1;
    if (score.sets[pair] === 2) score.winner = pair;
  }

  class Match {
    constructor(format = "avantage") {
      if (!validFormat(format)) throw new RangeError("Règle de jeu inconnue");
      this.format = format;
      this.log = [];
      this.score = initialScore();
    }

    add(pair) {
      if ((pair !== 0 && pair !== 1) || this.score.winner !== null) return false;
      advance(this.score, this.format, pair);
      this.log.push(pair);
      return true;
    }

    undo() {
      if (this.log.length === 0) return false;
      this.log.pop();
      this.score = initialScore();
      for (const pair of this.log) advance(this.score, this.format, pair);
      return true;
    }

    serialize() {
      return JSON.stringify({ format: this.format, points: this.log });
    }

    static restore(raw) {
      let record;
      try {
        record = JSON.parse(raw);
      } catch {
        return null;
      }
      if (!record || !validFormat(record.format) || !Array.isArray(record.points)) return null;

      const match = new Match(record.format);
      for (const pair of record.points) {
        if (!match.add(pair)) return null;
      }
      return match;
    }
  }

  function gameLabels(score) {
    if (score.winner !== null) return score.sets.map(String);
    if (isTieBreak(score)) return score.points.map(String);
    const [a, b] = score.points;
    if (Math.min(a, b) >= 3 && a !== b) return a > b ? ["AV", "40"] : ["40", "AV"];
    return score.points.map((points) => GAME_LABELS[Math.min(3, points)]);
  }

  function phaseText(score) {
    if (score.winner !== null) return "Victoire de la paire " + PAIRS[score.winner];
    const set = "Set " + (score.completedSets.length + 1);
    if (isTieBreak(score)) return set + " · Tie-break";
    return set + " · Jeu " + (score.games[0] + score.games[1] + 1);
  }

  function scoreLine(points) {
    return points.join("–");
  }

  function historyText(score) {
    return score.completedSets.map((set, index) => {
      const tieBreak = set.tieBreak ? " (tie-break " + scoreLine(set.tieBreak) + ")" : "";
      return "Set " + (index + 1) + " : " + scoreLine(set.games) + tieBreak;
    }).join(" · ");
  }

  function captionText(match) {
    const { score, format } = match;
    if (score.winner !== null) return "";
    if (isTieBreak(score)) return "Premier à sept points, avec deux points d’écart.";
    if (isDecisivePoint(format, score.points)) {
      return format === "or" ? "Point en or. Le point suivant décide du jeu." : "Star Point. Le point suivant décide du jeu.";
    }
    const [a, b] = score.points;
    if (Math.min(a, b) >= 3) {
      if (a === b) {
        if (format === "star") return a === 3 ? "Première égalité." : "Deuxième égalité.";
        return "Égalité.";
      }
      return "Avantage à la paire " + PAIRS[a > b ? 0 : 1] + ".";
    }
    if (a === 0 && b === 0 && match.log.length) {
      const pair = PAIRS[match.log[match.log.length - 1]];
      if (score.games[0] + score.games[1] === 0) return "Set remporté par la paire " + pair + ".";
      return "Jeu remporté par la paire " + pair + ".";
    }
    return "";
  }

  function countText(count, singular, plural) {
    return count + " " + (count > 1 ? plural : singular);
  }

  function servicePosition(match, firstPair) {
    const { score, format } = match;
    if (score.winner !== null) return null;
    const set = score.completedSets.length;
    const total = (values) => values[0] + values[1];
    const games = total(score.games);
    const points = total(score.points);
    const tieBreak = isTieBreak(score);
    // A tie-break counts as one game for the next set's opening pair.
    const playedGames = score.completedSets.reduce((sum, result) => sum + total(result.games), 0);
    const setPair = (firstPair + playedGames) % 2;
    const turn = games + (tieBreak ? Math.floor((points + 1) / 2) : 0);
    const pair = (setPair + turn) % 2;
    const changeEnds = tieBreak && points > 0
      ? points % 6 === 0
      : points === 0 && (games % 2 === 1 || (games === 0 && set > 0 && total(score.completedSets[set - 1].games) % 2 === 1));

    return {
      set, setPair, pair, partner: Math.floor(turn / 2) % 2,
      side: points % 2,
      choice: !tieBreak && isDecisivePoint(format, score.points),
      changeEnds,
    };
  }

  function serviceText(position, settings, chosenSide) {
    const { pair, partner, side, choice } = position;
    const other = 1 - pair;
    const server = PAIRS[pair] + (1 + (settings[pair].first ^ partner));
    if (choice && chosenSide === "") {
      return server + " sert. La paire " + PAIRS[other] + " choisit le côté de relance.";
    }
    const serviceSide = choice ? Number(chosenSide) : side;
    const receiver = PAIRS[other] + (1 + (settings[other].right ^ serviceSide));
    return server + " sert à " + (serviceSide === 0 ? "droite" : "gauche") + ". " + receiver + " relance.";
  }

  function mountRotation(root) {
    if (!root) return null;
    const parts = {};
    for (const element of root.querySelectorAll("[data-rotation]")) parts[element.dataset.rotation] = element;
    const settings = new Map();
    const fields = PAIRS.map((pair) => ({ first: parts["first-" + pair], right: parts["right-" + pair] }));
    let firstPair = null;
    let current;
    let position;
    let editing = false;
    let choosingPair = false;

    function render(match) {
      if (current && (current.match !== match || current.points !== match.log.length)) {
        parts.side.value = "";
      }
      const set = match.score.completedSets.length;
      if (current && current.set !== set) {
        editing = false;
        if (set < current.set) {
          for (const index of settings.keys()) {
            if (index > set) settings.delete(index);
          }
        }
      }
      current = { match, points: match.log.length, set };
      position = servicePosition(match, firstPair ?? 0);
      const entry = position && settings.get(position.set);
      const configuring = position && (!entry || editing);
      if (configuring) {
        choosingPair = firstPair === null || position.set === 0;
        parts.starter.hidden = !choosingPair;
        parts.opener.disabled = !choosingPair;
        if (!entry && parts.form.dataset.set !== String(position.set)) {
          parts.form.dataset.set = String(position.set);
          parts.opener.value = "";
          for (const pair of fields) pair.first.value = pair.right.value = "";
        }
        parts.context.hidden = choosingPair;
        parts.context.textContent = choosingPair ? ""
          : "La paire " + PAIRS[position.setPair] + " ouvre le set " + (position.set + 1) + ".";
      }
      parts.form.hidden = !configuring;
      parts.edit.hidden = !entry || editing;
      parts.cancel.hidden = !entry;
      parts.decisive.hidden = !entry || editing || !position.choice;
      const message = !position ? "Match terminé."
        : [position.changeEnds ? "Changez de bout de terrain." : "",
          entry && !editing ? serviceText(position, entry, parts.side.value)
            : "Renseignez les repères du set " + (position.set + 1) + " pour afficher le prochain service."].filter(Boolean).join(" ");
      if (parts.status.textContent !== message) parts.status.textContent = message;
    }

    parts.form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!position || (!editing && settings.has(position.set))) return;
      if (choosingPair) {
        firstPair = Number(parts.opener.value) ^ servicePosition(current.match, 0).setPair;
      }
      settings.set(position.set, fields.map(({ first, right }) => ({
        first: Number(first.value), right: Number(right.value),
      })));
      editing = false;
      render(current.match);
      parts.edit.focus();
    });
    parts.edit.addEventListener("click", () => {
      const entry = settings.get(position.set);
      fields.forEach((pair, index) => {
        pair.first.value = String(entry[index].first);
        pair.right.value = String(entry[index].right);
      });
      parts.opener.value = String(position.setPair);
      editing = true;
      render(current.match);
      (choosingPair ? parts.opener : fields[0].first).focus();
    });
    parts.cancel.addEventListener("click", () => {
      editing = false;
      render(current.match);
      parts.edit.focus();
    });
    parts.side.addEventListener("change", () => render(current.match));

    return {
      render,
      reset() {
        settings.clear();
        firstPair = null;
        editing = false;
        current = null;
        delete parts.form.dataset.set;
        parts.side.value = "";
      },
    };
  }

  function mount(root, view) {
    const parts = {};
    for (const element of root.querySelectorAll("[data-score]")) parts[element.dataset.score] = element;
    const addButtons = [parts["add-a"], parts["add-b"]];
    const rotation = mountRotation(root.querySelector?.("[data-score-rotation]"));
    let match = new Match();
    let storage;
    let confirming = false;
    let restored = false;
    const storageUnavailable = "Le score reste affiché tant que cette page est ouverte. Le navigateur empêche sa sauvegarde.";

    try {
      storage = view.sessionStorage;
      const raw = storage.getItem(STORAGE_KEY);
      if (raw !== null) {
        const previous = Match.restore(raw);
        if (previous) {
          match = previous;
          restored = match.log.length > 0;
        } else {
          storage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      storage = null;
      parts.storage.textContent = storageUnavailable;
    }

    function save() {
      if (!storage) return;
      try {
        if (match.log.length) storage.setItem(STORAGE_KEY, match.serialize());
        else storage.removeItem(STORAGE_KEY);
      } catch {
        parts.storage.textContent = storageUnavailable;
      }
    }

    function render(notice) {
      rotation?.render(match);
      const { score } = match;
      const finished = score.winner !== null;
      const started = match.log.length > 0;
      const labels = gameLabels(score);
      const phase = phaseText(score);
      const caption = captionText(match);
      const history = historyText(score);
      parts.format.value = match.format;
      parts.format.disabled = started;
      parts.rule.textContent = RULES[match.format];
      parts.phase.textContent = phase;
      parts.caption.textContent = caption;
      parts.caption.hidden = !caption;
      parts.history.textContent = history;
      parts.history.hidden = !history;
      parts.confirm.hidden = !confirming;
      parts.reset.setAttribute("aria-expanded", String(confirming));
      parts.reset.disabled = !started || confirming;
      parts.undo.disabled = !started || confirming;

      for (let pair = 0; pair < 2; pair += 1) {
        const suffix = pair === 0 ? "-a" : "-b";
        parts["value" + suffix].textContent = labels[pair];
        addButtons[pair].disabled = finished || confirming;
        if (finished) {
          const games = score.completedSets[score.completedSets.length - 1].games[pair];
          parts["unit" + suffix].textContent = score.sets[pair] > 1 ? "sets gagnés" : "set gagné";
          parts["detail" + suffix].textContent = countText(games, "jeu", "jeux") + " au dernier set";
        } else {
          parts["unit" + suffix].textContent = isTieBreak(score) ? (score.points[pair] > 1 ? "points" : "point") : "score du jeu";
          parts["detail" + suffix].textContent = countText(score.games[pair], "jeu", "jeux") + " · " + countText(score.sets[pair], "set", "sets");
        }
      }

      if (notice) {
        const spokenLabels = labels.map((label) => label === "AV" ? "avantage" : label);
        const result = finished ? history : "Score A puis B : " + spokenLabels.join(" à ") + ". Jeux : " + score.games.join(" à ") + ".";
        parts.status.textContent = [notice, phase + ".", result, caption].filter(Boolean).join(" ");
      }
    }

    // Le score est déjà enregistré et affiché. Seule sa valeur est animée.
    function signalPoint(pair, undo) {
      const value = parts[pair === 0 ? "value-a" : "value-b"];
      if (!value.animate || !view.matchMedia?.("(prefers-reduced-motion: no-preference)").matches) return;
      value.animate([
        { transform: "scale(1)", color: "#fff" },
        { transform: undo ? "scale(.91)" : "scale(1.13)", color: "#d1f35d", offset: .36 },
        { transform: "scale(1)", color: "#fff" }
      ], { duration: undo ? 175 : 235, easing: "ease-out" });
    }

    parts.format.addEventListener("change", () => {
      if (match.log.length === 0 && validFormat(parts.format.value)) match = new Match(parts.format.value);
      render("Règle sélectionnée. " + RULES[match.format]);
    });
    addButtons.forEach((button, pair) => {
      button.addEventListener("click", () => {
        if (confirming || !match.add(pair)) return;
        const moveFocusOnWin = match.score.winner !== null && root.ownerDocument.activeElement === button;
        save();
        render("Point pour la paire " + PAIRS[pair] + ".");
        if (moveFocusOnWin) parts.undo.focus();
        signalPoint(pair, false);
      });
    });
    parts.undo.addEventListener("click", () => {
      const removed = match.log[match.log.length - 1];
      if (confirming || !match.undo()) return;
      save();
      render("Dernier point annulé.");
      if (match.log.length === 0) addButtons[0].focus();
      signalPoint(removed, true);
    });
    parts.reset.addEventListener("click", () => {
      if (!match.log.length) return;
      confirming = true;
      render();
      parts.cancel.focus();
    });

    function cancelReset() {
      confirming = false;
      render();
      parts.reset.focus();
    }

    parts.cancel.addEventListener("click", cancelReset);
    parts.confirm.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      cancelReset();
    });
    parts.clear.addEventListener("click", () => {
      if (!confirming) return;
      match = new Match(match.format);
      rotation?.reset();
      confirming = false;
      save();
      render("Nouveau match.");
      parts.format.focus();
    });
    parts.fallback.hidden = true;
    parts.panel.hidden = false;
    render(restored ? "Match repris." : "");
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { Match, servicePosition, serviceText, gameLabels, isTieBreak, captionText, phaseText, historyText, mount, STORAGE_KEY };
  }
  if (typeof document !== "undefined") {
    function start() {
      const root = document.getElementById("compteur");
      if (root) mount(root, window);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
  }
})();
