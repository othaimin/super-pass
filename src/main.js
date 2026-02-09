const generateBtn = document.getElementById('generate-btn')
const confirmBtn = document.getElementById('confirm-btn')
const strengthBtns = document.querySelectorAll("#strength-btn")
const websiteInput = document.getElementById('website-input')
const emailInput = document.getElementById('email-input')
const sendCodeBtn = document.getElementById('send-code-btn')
const main = document.querySelector('main')
const otpInput = document.querySelectorAll('.otp input')
const loading = document.querySelector('.loading')
const toast = document.querySelector('.toast')

const screensBtns = document.querySelectorAll('[data-screen]')
screensBtns.forEach((e) => {
    const screen = e.getAttribute('data-screen')
    e.addEventListener('click', () => toggle(screen))
})
const toggle = (s) => {
    document.querySelectorAll('main>div').forEach((e) => {
        e.style.display = 'none'
    })
    document.querySelector(`.${s}`).style.display = 'flex'
}

var supa = null
window.addEventListener('load', () => {
    const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzcwNjI0MzU2LCJleHAiOjE5MjgzMDQzNTZ9.KBw21Vvey0GpmwLa34yG3c95NOkOLfP6TxcdGFkPvdY'

    const SUPABASE_URL = "http://localhost:8000"
    supa = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

})
var strength = 'easy'
var password = ""
var screen = 'generator'


const enable = (e) => {
    e.removeAttribute('disabled')
}
const disable = (e) => {
    e.setAttribute('disabled', true)

}



var otp = []

//////////////////// START PASSWORD GENERATOR /////////////////////

const getRandom = (length, str) => {
    let random = ""
    for (i = 0; i < length; i++) {
        random += str.charAt(Math.floor(Math.random() * str.length))
    }

    return random
}
const generate = () => {
    const letters = "AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz"
    const numbers = '0123456789'
    const special = "@%#$&!^_"
    if (strength === 'easy') {
        password = getRandom(10, letters + numbers)
    } else if (strength === 'medium') {
        password = getRandom(14, letters + numbers)
    } else {
        password = getRandom(18, letters + special + numbers)
    }
    const isSaved = saveToDevice()

}
const saveToDevice = () => {
    const save = { password, website: websiteInput.value }
    const saved = localStorage.getItem('passwords')
    if (!saved) {
        localStorage.setItem('passwords', JSON.stringify([save]))
    } else {
        const parsed = JSON.parse(saved).concat(save)
        localStorage.setItem('passwords', JSON.stringify(parsed))
    }
    return true
}

const changeStrength = (s) => {

    strengthBtns.forEach((btn) => {
        btn.classList.remove('active')
    })
    document.querySelector(`[data-strength="${s}"]`).classList.add('active')
    strength = s
}

strengthBtns.forEach((btn) => {
    const s = btn.getAttribute('data-strength')
    btn.addEventListener('click', () => changeStrength(s))

})

websiteInput && websiteInput.addEventListener('keyup', (i) => {
    i.target.value.length > 0 ? enable(generateBtn) : disable(generateBtn)
})
generateBtn && generateBtn.addEventListener('click', generate)

//////////////////// END PASSWORD GENERATOR /////////////////////


toggle('confirm')

//////////////// START SEVE ONLINE ////////////////

emailInput && emailInput.addEventListener('input', (e) => {
    const isEmail = /^[a-zA-Z0-9._]+@[a-zA-Z.-]+\.[a-zA-Z]{2,}$/.test(e.target.value)
    if (isEmail) {
        enable(sendCodeBtn)
    } else {
        disable(sendCodeBtn)
    }
})

const showLoading = (message) => {
    loading.style.display = 'flex'
    loading.children[0].children[1].innerHTML = message

}

sendCodeBtn && sendCodeBtn.addEventListener('click', async () => {
    disable(sendCodeBtn)
    showLoading('Sending OTP...')
    const { data, error } = await supa.auth.signInWithOtp({
        email: emailInput.value
    })
    loading.style.display = 'none'

    if (error) {
        showToast('error', 'Server Error: please try agin!')
        return console.log(error.code)
    }

    sessionStorage.setItem('email', emailInput.value)
    enable(sendCodeBtn)

    toggle('confirm')
    showToast('success', 'Otp code sent seccesfully!')

})
//////////////// END SEVE ONLINE ////////////////



////////////////// START OTP CONFRIMATION ///////////////////////////////////


otpInput && otpInput.forEach((i, ii) => {
    i.addEventListener('focus', (e) => {
        i.value = ''
        confirmBtn.setAttribute('disabled', true)
    })
    i.addEventListener('keyup', (e) => {
        i.value = ''
        if (isNaN(parseInt(e.key)) && e.code !== 'Backspace') {
            return e.preventDefault()
        }

        if (e.code !== 'Backspace') {
            i.value = e.key
            if (i.nextElementSibling) {
                i.nextElementSibling.focus()
            } else {
                i.blur()
            }
            otp[ii] = i.value

        } else {
            otp.splice(ii, 1)
            if (i.previousElementSibling) {
                i.previousElementSibling.focus()
            }

        }
        if (otp.length === 6) {
            confirmBtn.removeAttribute('disabled')
        }
    })
})


const showToast = (type, message) => {
    toast.classList.add(type)
    toast.children[0].innerHTML = message
    toast.style.display = 'flex'
    setTimeout(() => {
        toast.style.display = 'none'
        toast.classList.remove(type)
        toast.children[0].innerHTML = ''

    }, 4000);

}


confirmBtn && confirmBtn.addEventListener('click', async () => {

    showLoading('Sending OTP...')

    const token = otp.toString().replaceAll(",", "")
    const email = sessionStorage.getItem('email')
    const { data, error } = await supa.auth.verifyOtp({ email, token, type: 'email' })

    loading.style.display = 'none'

    if (error) {
        console.log(error)
        return showToast('error', "Envalid OTP")

    }
})

// 477363