const passage = document.querySelector(".passage")
const hiddenInput = document.querySelector(".hidden-input")
const WPM = document.getElementById("WPM")
const accuracy = document.getElementById("Accuracy")
const time = document.getElementById("Time")
const personalBest = document.querySelector(".personalBest p")

let passage_text = ""
let currentIndex = 0
let correctCount = 0
let wrongCount = 0
let timerStarted = false
let timeLeft = 60
let timerInterval = null
let bestWPM = 0

async function splitPassage(wordLimit = 150) {
    let extract = ""
    
    while(true) {
        const randomResponse = await fetch("https://en.wikipedia.org/w/api.php?action=query&list=random&rnnamespace=0&rnlimit=1&format=json&origin=*")
        const randomData = await randomResponse.json()
        const title = randomData.query.random[0].title

        const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`)
        const data = await response.json()
        
        extract = data.extract
        if(extract.split(" ").length >= wordLimit) {
            extract = extract.split(" ").slice(0, wordLimit).join(" ")
            break
        }
    }

    passage_text = extract
    passage.innerHTML = passage_text.split("").map(char =>
        `<span>${char}</span>`
    ).join("")
    passage.querySelectorAll("span")[0].classList.add("current")
}

splitPassage()
hiddenInput.focus()

// click passage to focus
passage.addEventListener("click", () => {
    hiddenInput.focus()
})

function updateStats() {
    const wordsTyped = Math.round(correctCount / 5)
    WPM.textContent = wordsTyped
    const totalTyped = correctCount + wrongCount
    const accuracyResult = totalTyped === 0 ? 0 : Math.round((correctCount / totalTyped) * 100)
    accuracy.textContent = accuracyResult + "%"
}


// listen for every keystroke
hiddenInput.addEventListener("input", (e) => {
    // ADD THIS FIRST — before everything else
    if(!e.data) return

    // start timer on first keystroke
    if(timerStarted === false) {
        startTimer()
        timerStarted = true
        document.querySelector(".startTyping").style.display = "none"
        document.getElementById("restartBtn").innerHTML = 'Restart Test <img src="./assets/images/icon-restart.svg">'
    }

    const typedChar = e.data
    const spans = passage.querySelectorAll("span")
    const currentSpan = spans[currentIndex]

    if(typedChar === passage_text[currentIndex]) {
        currentSpan.classList.remove("current")
        currentSpan.classList.add("correct")
        correctCount++
    } else {
        currentSpan.classList.remove("current")
        currentSpan.classList.add("wrong")
        wrongCount++
    }

    currentIndex++

    if(currentIndex < spans.length) {
        spans[currentIndex].classList.add("current")
    }

    updateStats()
})
function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--
        time.textContent = timeLeft

        if(timeLeft === 0) {
            clearInterval(timerInterval)
            showResults()
            document.querySelector(".passage").style.display = "none"
            document.querySelector(".typingEnd").style.display = "block"
        }
    }, 1000)
}

function showResults() {
    const wordsTyped = Math.round(correctCount / 5)
    const totalTyped = correctCount + wrongCount
    const accuracyResult = totalTyped === 0 ? 0 : Math.round((correctCount / totalTyped) * 100)

    document.getElementById("resultWPM").textContent = wordsTyped
    document.getElementById("resultAccuracy").textContent = accuracyResult + "%"
    document.getElementById("resultCharacters").textContent = correctCount + "/" + wrongCount

    // update personal best
    if(wordsTyped > bestWPM) {
        bestWPM = wordsTyped
        personalBest.textContent = "Personal Best: " + bestWPM + " WPM"
    }
}

// restart button
document.querySelector(".restart").addEventListener("click", () => {
    // reset all variables
    currentIndex = 0
    correctCount = 0
    wrongCount = 0
    timeLeft = 60
    timerStarted = false
    clearInterval(timerInterval)

    // reset stats bar
    time.textContent = 60
    WPM.textContent = 0
    accuracy.textContent = "0%"

    // hide results, show passage
    document.querySelector(".typingEnd").style.display = "none"
    document.querySelector(".passage").style.display = "block"

    // reload passage
    splitPassage()
    hiddenInput.focus()

    document.querySelector(".startTyping").style.display = "block"
    document.getElementById("restartBtn").innerHTML = 'Start Test <img src="./assets/images/icon-restart.svg">'
})

document.querySelectorAll("[data-difficulty]").forEach(button => {
    button.addEventListener("click", () => {
        // remove active from all
        document.querySelectorAll("[data-difficulty]").forEach(btn => 
            btn.classList.remove("active")
        )
        // add active to clicked
        button.classList.add("active")

        // set time and word limit based on difficulty
        if(button.dataset.difficulty === "easy") {
            splitPassage(80)
        } else if(button.dataset.difficulty === "medium") {
            splitPassage(150)
        } else if(button.dataset.difficulty === "hard") {
            splitPassage(200)
        }

        // reset everything
        currentIndex = 0
        correctCount = 0
        wrongCount = 0
        timerStarted = false
        clearInterval(timerInterval)
        time.textContent = timeLeft
        WPM.textContent = 0
        accuracy.textContent = "0%"
        document.querySelector(".typingEnd").style.display = "none"
        document.querySelector(".passage").style.display = "block"
        hiddenInput.focus()
    })
})