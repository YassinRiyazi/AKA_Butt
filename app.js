const storageKey = "christmas-show-ballot-v1";
const cards = [...document.querySelectorAll(".suspect")];
const total = cards.length;
const votes = {};
const ballot = document.getElementById("ballot");
const bar = document.getElementById("bar");
const done = document.getElementById("done");
const progress = document.getElementById("progress");
const submit = document.getElementById("submit");

function toast(en, de) {
  const element = Object.assign(document.createElement("div"), {
    className: "card toast"
  });
  showCopy(element, en, de);
  document.body.append(element);
  setTimeout(() => element.remove(), 3500);
}

function showCompletion(scroll = false) {
  ballot.classList.add("hidden");
  bar.classList.add("hidden");
  done.classList.remove("hidden");
  if (scroll) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function isValidSavedBallot(saved) {
  if (!saved || typeof saved !== "object" || !saved.votes || typeof saved.votes !== "object") {
    return false;
  }
  const names = cards.map(card => card.dataset.name);
  return Object.keys(saved.votes).length === total
    && names.every(name => saved.votes[name] === "innocent" || saved.votes[name] === "guilty");
}

function restoreSavedBallot() {
  let savedText;
  try {
    savedText = localStorage.getItem(storageKey);
  } catch (error) {
    console.error("Could not read the saved ballot.", error);
    toast(
      "This browser cannot remember your ballot.",
      "Dieser Browser kann dein Urteil nicht speichern."
    );
    return;
  }

  if (!savedText) {
    return;
  }

  try {
    if (isValidSavedBallot(JSON.parse(savedText))) {
      showCompletion();
      return;
    }
    localStorage.removeItem(storageKey);
    toast(
      "An invalid saved ballot was cleared.",
      "Ein ungültiges gespeichertes Urteil wurde gelöscht."
    );
  } catch (error) {
    console.error("Could not restore the saved ballot.", error);
    try {
      localStorage.removeItem(storageKey);
    } catch (removeError) {
      console.error("Could not clear the invalid saved ballot.", removeError);
    }
    toast(
      "The saved ballot could not be restored.",
      "Das gespeicherte Urteil konnte nicht wiederhergestellt werden."
    );
  }
}

cards.forEach(card => {
  card.querySelectorAll(".choice").forEach(button => {
    button.addEventListener("click", () => {
      card.querySelectorAll(".choice").forEach(choice => choice.classList.remove("on"));
      button.classList.add("on");
      card.classList.add("done");
      votes[card.dataset.name] = button.dataset.v;

      const judged = Object.keys(votes).length;
      showCopy(
        progress,
        judged === total ? "All suspects judged. Feeling lucky? 🎲" : `${judged} / ${total} judged`,
        judged === total ? "Alle beurteilt. Ob du richtig liegst? 🎲" : `${judged} von ${total} beurteilt`
      );
      submit.disabled = judged !== total;
    });
  });
});

submit.addEventListener("click", () => {
  if (Object.keys(votes).length !== total) {
    return;
  }

  let storageFailed = false;
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      votes,
      submittedAt: new Date().toISOString()
    }));
  } catch (error) {
    storageFailed = true;
    console.error("Could not save the ballot in this browser.", error);
  }

  showCompletion(true);
  if (storageFailed) {
    toast(
      "Your verdict is shown, but this browser could not remember it.",
      "Dein Urteil wird angezeigt, aber dieser Browser konnte es nicht speichern."
    );
  }
});

for (let index = 0; index < 26; index += 1) {
  const snowflake = Object.assign(document.createElement("div"), {
    className: "snow",
    textContent: "❄"
  });
  snowflake.style.left = `${Math.random() * 100}vw`;
  snowflake.style.fontSize = `${8 + Math.random() * 14}px`;
  snowflake.style.animationDuration = `${7 + Math.random() * 10}s`;
  snowflake.style.animationDelay = `${-Math.random() * 15}s`;
  document.body.append(snowflake);
}

restoreSavedBallot();
