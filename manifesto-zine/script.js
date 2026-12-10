
const TOTAL_CARDS = 31;

// Special foldout cards
const FOLD_START = 13;
const FOLD_END = 14;

const data = Array.from({ length: TOTAL_CARDS }, (_, i) => ({
    front: `assets/${i + 1}f.png`,
    back: `assets/${i + 1}b.png`
}));

let current = 0;
let flipped = false;
let fanned = false;
let foldStep = 0;
let animating = false;
let movingCard = -1;

const deck = document.getElementById("deck");


// CREATE REGULAR CARDS

const cards = data.map((item, i) => {

    const card = document.createElement("div");

    card.className = "card";

    card.innerHTML = `
        <div class="card-inner">
            <div class="card-face card-front">
                <img src="${item.front}"
                     alt="Card ${i + 1} front">
            </div>

            <div class="card-face card-back">
                <img src="${item.back}"
                     alt="Card ${i + 1} back">
            </div>
        </div>
    `;

    deck.appendChild(card);

    card.addEventListener("click", () => {

        if (animating) return;

        if (fanned || current !== i) {

            current = i;
            fanned = false;
            flipped = false;

            foldStep = i === FOLD_END ? 2 : 0;

            render();

        } else {

            flipCard();

        }

    });

    return card;

});


// CREATE SPECIAL MAP FOLDOUT

const foldout = document.createElement("div");

foldout.className = "foldout";
foldout.hidden = true;

foldout.innerHTML = `

    <div class="fold-leaf fold-left">

        <div class="fold-face">
            <img src="${data[FOLD_START].back}"
                 alt="Left half of Palm City map">
        </div>

        <div class="fold-face fold-outside">
            <img src="${data[FOLD_START].front}"
                 alt="Make It Your Own">
        </div>

    </div>

    <div class="fold-leaf fold-right">

        <div class="fold-face">
            <img src="${data[FOLD_END].front}"
                 alt="Right half of Palm City map">
        </div>

        <div class="fold-face fold-outside">
            <img src="${data[FOLD_END].back}"
                 alt="Creative Challenge">
        </div>

    </div>

`;

deck.appendChild(foldout);

foldout.addEventListener("click", flipCard);


// CREATE BINDING RING

const ring = document.createElement("div");

ring.className = "ring";

deck.appendChild(ring);


// CHECK IF FOLDOUT IS ACTIVE

function isFoldout() {

    return !fanned &&
        (current === FOLD_START ||
         current === FOLD_END);

}


// FOLDOUT ANIMATION

async function changeFold(step) {

    if (animating) return;

    animating = true;

    const wait = ms =>
        new Promise(resolve => setTimeout(resolve, ms));

    // Reverse the tuck before reopening the map
    if (foldStep === 2 && step === 1) {

        foldout.classList.remove("tucked");

        await wait(700);

    }

    foldStep = step;

    current = step === 2
        ? FOLD_END
        : FOLD_START;

    render();

    await wait(1250);

    // Tuck the map into the left stack after closing
    if (step === 2) {

        foldout.classList.add("tucked");

        await wait(700);

    }

    animating = false;

}

// RENDER ALL CARDS

function render() {

    const special = isFoldout();

    cards.forEach((card, i) => {
let angle;

if (fanned) {

    angle = -40 +
        (i / Math.max(cards.length - 1, 1)) * 120;

} else if (i < current) {

    angle = 85 +
        Math.min(current - i, 10) * 2;

} else {

    angle = -6 +
        Math.min(i - current, 10) * 0.8;

}

card.style.transform = `rotate(${angle}deg)`;


card.style.transition =
    !fanned && i === FOLD_END
        ? "none"
        : "transform 0.65s ease-in-out";


        // Keep previously viewed cards in front

       card.style.zIndex =
    i === movingCard ? 950 :
    i < current ? 600 + i :
    i === current ? 500 :
    400 - i;


        // Hide regular versions of cards 16 and 17
        // while the special foldout is active

       card.style.visibility =
    (
        (special &&
            (i === FOLD_START || i === FOLD_END))
        ||
        (!fanned && current > FOLD_END &&
            i === FOLD_START)
    )
        ? "hidden"
        : "visible";

// Regular reversible flip animation

const inner = card.querySelector(".card-inner");
const frontImage = card.querySelector(".card-front img");

frontImage.src = fanned && i === FOLD_END
    ? data[i].back
    : data[i].front;

const closedFoldout =
    !fanned &&
    i === FOLD_END &&
    current >= FOLD_END;

inner.style.transition = closedFoldout
    ? "none"
    : "";

inner.classList.toggle(
    "flipped",
    !fanned && (
        i < current ||
        closedFoldout ||
        (i === current && flipped && !special)
    )
);

});

// Display the special foldout

foldout.hidden = !special;

    foldout.dataset.step = foldStep;
    if (foldStep !== 2) {
    foldout.classList.remove("tucked");
}


    // Position the foldout relative to the ring

    const pivot = getComputedStyle(
        document.documentElement
    ).getPropertyValue("--pivot").trim() || "15px";

    foldout.style.left =
        `calc(-1 * ${pivot})`;

    foldout.style.top =
        `calc(-1 * ${pivot})`;

    // Closed back sits on the left.
    // Closed front and open map use the right stack.

foldout.style.transform = "translateX(0)";

    // UPDATE BUTTONS AND STATUS

    const status = document.getElementById("status");
    const flipButton = document.getElementById("flip");
    const nextButton = document.getElementById("next");
    const prevButton = document.getElementById("prev");
    const fanButton = document.getElementById("fan");

    nextButton.textContent = "Next →";
    prevButton.textContent = "← Previous";

    if (fanned) {

        status.textContent = "Fan view";

        flipButton.textContent = "Show back";

    } else if (special) {

        if (foldStep === 0) {

            status.textContent = "16 / 33 · Front";

            flipButton.textContent = "Unfold map";

            nextButton.textContent = "Unfold →";

        } else if (foldStep === 1) {

            status.textContent = "16–17 / 33 · Map";

            flipButton.textContent = "Close map";

            nextButton.textContent = "Close →";

            prevButton.textContent = "← Fold back";

        } else {

            status.textContent = "17 / 33 · Back";

            flipButton.textContent = "Unfold map";

            prevButton.textContent = "← Unfold";

        }

    } else {

        status.textContent =
            `${current + 1} / ${cards.length} · ${
                flipped ? "Back" : "Front"
            }`;

        flipButton.textContent =
            flipped ? "Show front" : "Show back";

    }

    fanButton.textContent =
        fanned ? "Stack cards" : "Fan out";
        status.textContent = fanned
    ? ""
    : `${current + 1} / ${cards.length}`;

}


// FLIP CURRENT CARD

function flipCard() {

    if (animating) return;

    fanned = false;

    if (isFoldout()) {

        if (foldStep === 0) {

            changeFold(1);

        } else if (foldStep === 1) {

            changeFold(2);

        } else {

            changeFold(1);

        }

    } else {

        flipped = !flipped;

        render();

    }

}


// NEXT CARD

function nextCard() {

    if (animating) return;

    fanned = false;

    if (isFoldout()) {

        if (foldStep === 0) {
            changeFold(1);
            return;
        }

        if (foldStep === 1) {
            changeFold(2);
            return;
        }

        if (foldStep === 2) {
    current = FOLD_END + 1;
    flipped = false;
    foldStep = 0;
    render();
    return;
}

    }

  movingCard = current;

current = (current + 1) % cards.length;

flipped = false;
foldStep = 0;

animating = true;

render();

setTimeout(() => {
    movingCard = -1;
    animating = false;
    render();
}, 700);

}


// PREVIOUS CARD
function previousCard() {

    if (animating) return;

    fanned = false;

    if (isFoldout()) {

        if (foldStep === 2) {
            changeFold(1);
            return;
        }

        if (foldStep === 1) {
            changeFold(0);
            return;
        }

    }

   current =
    (current + cards.length - 1) % cards.length;

flipped = false;

foldStep = current === FOLD_END ? 2 : 0;

movingCard = current;
animating = true;

render();

setTimeout(() => {
    movingCard = -1;
    animating = false;
    render();
}, 700);

}


// BUTTON CONTROLS

document.getElementById("flip").onclick = flipCard;

document.getElementById("next").onclick = nextCard;

document.getElementById("prev").onclick = previousCard;

document.getElementById("fan").onclick = () => {

    if (animating) return;

    fanned = !fanned;
    flipped = false;

    render();

};


// KEYBOARD CONTROLS

document.addEventListener("keydown", (event) => {

    if (event.target.tagName === "BUTTON") return;

    if (event.key === "ArrowRight") {

        nextCard();

    }

    if (event.key === "ArrowLeft") {

        previousCard();

    }

    if (event.code === "Space") {

        event.preventDefault();

        flipCard();

    }

});


// INITIAL DISPLAY

render();
// INTERACTIVE BACKGROUND ROTATION

const stage = document.querySelector(".stage");

let deckRotation = 0;
let dragging = false;
let previousAngle = 0;

function getPointerAngle(event) {

    const rect = deck.getBoundingClientRect();

    return Math.atan2(
        event.clientY - rect.top,
        event.clientX - rect.left
    ) * 180 / Math.PI;

}

stage.addEventListener("pointerdown", (event) => {

    // Only rotate when dragging the background
    if (event.target.closest(".card, .foldout, button")) {
        return;
    }

    dragging = true;

    previousAngle = getPointerAngle(event);

    stage.classList.add("dragging");

    stage.setPointerCapture(event.pointerId);

});

stage.addEventListener("pointermove", (event) => {

    if (!dragging) return;

    const angle = getPointerAngle(event);

    let difference = angle - previousAngle;

    if (difference > 180) difference -= 360;
    if (difference < -180) difference += 360;

    deckRotation += difference;

    deck.style.transform =
        `rotate(${deckRotation}deg)`;

    previousAngle = angle;

});

function stopDragging() {

    dragging = false;

    stage.classList.remove("dragging");

}

stage.addEventListener("pointerup", stopDragging);

stage.addEventListener("pointercancel", stopDragging);

stage.addEventListener("lostpointercapture", stopDragging);


// Double-click background to reset rotation

stage.addEventListener("dblclick", (event) => {

    if (event.target.closest(".card, .foldout, button")) {
        return;
    }

    deckRotation = 0;

    deck.style.transform = "rotate(0deg)";

});
// RESET MANIFESTO

document.getElementById("reset").onclick = () => {

    if (animating) return;

    current = 0;
    flipped = false;
    fanned = false;
    foldStep = 0;
    movingCard = -1;

    deckRotation = 0;
    deck.style.transform = "rotate(0deg)";

    foldout.classList.remove("tucked");

    render();

};