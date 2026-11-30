
// Show Registration Form
function showRegister() {
    document.getElementById('registerBox').hidden = false;
}

// Student Registration
async function registerUser(event) {
    event.preventDefault();

    const message = document.getElementById('loginMessage');

    const name = document.getElementById('regName').value.trim();
    const userId = document.getElementById('regId').value.trim();
    const password = document.getElementById('regPassword').value;

    message.style.color = 'black';
    message.textContent = 'Registering...';

    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name,
                userId,
                password
            })
        });

        const result = await response.json();

        message.style.color = response.ok ? 'green' : 'red';
        message.textContent = result.message;

        if (response.ok) {
            document.querySelector('#registerBox form').reset();
            document.getElementById('studentId').value = userId;
            document.getElementById('studentPassword').focus();
        }

    } catch (error) {
        message.style.color = 'red';
        message.textContent = 'Cannot connect to server.';
        console.error(error);
    }
}

// Student and Staff Login
async function loginUser(event, userType) {
    event.preventDefault();

    let id, password;

    if (userType === 'student') {
        id = document.getElementById('studentId').value.trim();
        password = document.getElementById('studentPassword').value;
    } else {
        id = document.getElementById('staffId').value.trim();
        password = document.getElementById('staffPassword').value;
    }

    const message = document.getElementById('loginMessage');

    message.style.color = 'black';
    message.textContent = 'Checking login details...';

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: id,
                password: password,
                role: userType
            })
        });

        const result = await response.json();

        if (response.ok && result.success) {

            message.style.color = 'green';
            message.textContent = 'Welcome ' + result.name + '!';

            setTimeout(() => {
                window.location.href = '/';
            }, 1000);

        } else {
            message.style.color = 'red';
            message.textContent = result.message;
        }

    } catch (error) {
        message.style.color = 'red';
        message.textContent = 'Cannot connect to server.';
        console.error(error);
    }
}

// Home Page Image Slideshow
document.addEventListener('DOMContentLoaded', function () {

    const slides = document.querySelectorAll('.hero-slides .slide');

    if (slides.length > 0) {

        let currentSlide = 0;

        setInterval(function () {

            slides[currentSlide].classList.remove('active');

            currentSlide = (currentSlide + 1) % slides.length;

            slides[currentSlide].classList.add('active');

        }, 4000);
    }
});
