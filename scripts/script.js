const start = document.getElementById("screen-start")
const numbers_screen = document.getElementById("screen-show")
const game = document.getElementById("screen-game")
const end_screen = document.getElementById("screen-end")

let firstPlayerName = document.getElementById('name1')
let secondPlayerName = document.getElementById('name2')


let startButton = document.getElementById("btn-start")

let secret1 = ""

let secret2 = ""

let showPlayer = 1

let currentPlayer = 1

let playerStarted = 1

let lastChance = false

let showTitle = document.getElementById("show-title")

let showSecret = document.getElementById("show-secret")

let btnNext = document.getElementById("btn-next")

let turnLabel = document.getElementById('turn-label')

let secondsLeft = 120

let timerId = null

let timerEl = document.getElementById('timer')

let scoreEl = document.getElementById('score')

let guessInput = document.getElementById('guess-input')

let btnCheck = document.getElementById('btn-check')

let errorMsg = document.getElementById('error-msg')

const screens = {
    start: start,
    show: numbers_screen,
    game: game,
    end: end_screen,
}

function showScreen(name) {
    Object.values(screens).forEach(screen => {
        screen.classList.add('hidden')
    })

    const target = screens[name]

    if (target !== undefined) {
        target.classList.remove('hidden')
    } else {
        return
    }
}

showScreen('start')

function checkName() {
    let firstName = firstPlayerName.value.trim()
    let secondName = secondPlayerName.value.trim()
    if (firstName !== "" && secondName !== "") {
        startButton.disabled = false
    } else {
        startButton.disabled = true
    }
}

firstPlayerName.addEventListener('input', checkName)
secondPlayerName.addEventListener('input', checkName)
checkName()

function randomizeNumber() {
    let numArr = ['0','1','2','3','4','5','6','7','8','9']
    let temp;
    let j;
    for (let i = numArr.length - 1; i >= 1; i--) {
        j = Math.floor(Math.random() * (i + 1))
        temp = numArr[i]
        numArr[i] = numArr[j]
        numArr[j] = temp
    } return numArr.slice(0, 4).join('')
}

function startGame() {
    secret1 = randomizeNumber()
    secret2 = randomizeNumber()
    showPlayer = 1
    showScreen('show')
    showTitle.textContent = firstPlayerName.value.trim() + ", ваше число"
    showSecret.textContent = secret1
}

startButton.addEventListener('click', startGame)

function handleNext(startPlay) {
    if (showPlayer === 1) {
        showPlayer = 2
        showTitle.textContent = secondPlayerName.value.trim() + ", ваше число"
        showSecret.textContent = secret2
    } else {
        tossLots()
        showScreen('game')
        secondsLeft = 120
        updateTimerDisplay()
        startTimer()
    }
}

btnNext.addEventListener('click', handleNext)

function tossLots(){
    let first = Math.floor(Math.random() * 2) + 1
    currentPlayer = first
    playerStarted = first
    lastChance = false
    if (currentPlayer === 1) {
        turnLabel.textContent = "Ходит " + firstPlayerName.value.trim()
    } else {
        turnLabel.textContent = "Ходит " + secondPlayerName.value.trim()
    }

}

function countBullsCows(secret, guess) {
    let secretArr = secret.split('')
    let guessArr = guess.split('')
    let bulls = 0
    let cows = 0
    let used = [false, false, false, false]

    for (let i = 0; i < 4; i++) {
        if (secretArr[i] === guessArr[i]) {
            bulls++
            used[i] = true
        }
    }
    for (let i = 0; i < 4; i++) {
        if (used[i]) continue
        for (let j = 0; j < 4; j++) {
            if (used[j]) continue
            if (secretArr[j] === guessArr[i]) {
                cows++
                used[j] = true
                break
            }
        }
    }

    return { bulls: bulls, cows: cows }
}

function checkTry(guess) {
    if (!/^\d{4}$/.test(guess)) {
        return { ok: false, message: 'Нужно 4 цифры без букв' }
    }
    if (new Set(guess).size !== 4) {
        return { ok: false, message: 'Цифры не должны повторяться' }
    }
    return { ok: true }
}

function formatTime(sec) {
    let m = Math.floor(sec / 60)
    let s = sec % 60
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0')
}

function updateTimerDisplay() {
    timerEl.textContent = formatTime(secondsLeft)
    scoreEl.textContent = secondsLeft
}

function tick() {
    secondsLeft--
    updateTimerDisplay()
    if (secondsLeft <= 0) {
        stopTimer()
        console.log('ничья')
    }
}

function startTimer() {
    if (timerId !== null) stopTimer()
    timerId = setInterval(tick, 1000)
}

function stopTimer() {
    if (timerId !== null) {
        clearInterval(timerId)
        timerId = null
    }
}

function handleGuess(){
    let guess = guessInput.value.trim()
    let check = checkTry(guess)
    if (!check.ok) {
        errorMsg.textContent = check.message
        return
    }

    let target = currentPlayer === 1 ? secret2 : secret1
    let res = countBullsCows(target, guess)
    errorMsg.textContent = "Быки " + res.bulls + ", Коровы " + res.cows

    if (res.bulls === 4) {
        stopTimer()
        console.log('победа')
        return
    }

    if (currentPlayer === 1) {
        currentPlayer = 2
    } else {
        currentPlayer = 1
    }

    if (currentPlayer === 1) {
        turnLabel.textContent = "Ходит " + firstPlayerName.value.trim()
    } else {
        turnLabel.textContent = "Ходит " + secondPlayerName.value.trim()
    }

    guessInput.value = ''
    guessInput.focus()
}

btnCheck.addEventListener('click', handleGuess)

guessInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        handleGuess()
    }
})