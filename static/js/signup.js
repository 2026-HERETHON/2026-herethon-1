document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('signupForm');
    const errorBox = document.getElementById('errorBox');
    const errorBoxText = errorBox.querySelector('p');

    const emailInput = document.getElementById('emailInput');
    const idInput = document.getElementById('idInput');
    const pwInput = document.getElementById('pwInput');
    const repwInput = document.getElementById('repwInput');
    const agreeCheckbox = document.getElementById('agreeCheckbox');

    const emailDupCheckBtn = document.getElementById('emailDupCheckBtn');
    const idDupCheckBtn = document.getElementById('idDupCheckBtn');
    const toggleBtns = document.querySelectorAll('.togglePwBtn');

    // 비밀번호 / 비밀번호 확인 보기·숨기기
    toggleBtns.forEach((btn) => {
        const target = btn.closest('.inputWrap').querySelector('input');
        btn.addEventListener('click', () => {
            const isHidden = target.type === 'password';
            target.type = isHidden ? 'text' : 'password';
            btn.classList.toggle('showing', isHidden);
        });
    });

    // 이메일 중복확인 (추후 실제 API로 교체)
    emailDupCheckBtn.addEventListener('click', () => {
        checkDuplicate('email', emailInput.value).then((isDuplicate) => {
            if (isDuplicate) {
                showError('중복된 아이디 또는 이메일입니다.');
            } else {
                alert('사용 가능한 이메일입니다.');
            }
        });
    });

    // 아이디 중복확인 (추후 실제 API로 교체)
    idDupCheckBtn.addEventListener('click', () => {
        checkDuplicate('id', idInput.value).then((isDuplicate) => {
            if (isDuplicate) {
                showError('중복된 아이디 또는 이메일입니다.');
            } else {
                alert('사용 가능한 아이디입니다.');
            }
        });
    });

    // 회원가입 시도
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        errorBox.classList.remove('show');

        if (pwInput.value !== repwInput.value) {
            showError('비밀번호가 일치하지 않습니다.');
            return;
        }

        if (!agreeCheckbox.checked) {
            showError('개인정보 동의(필수)에 체크해 주세요.');
            return;
        }

        // TODO: 실제 회원가입 API 호출로 교체
        registerUser({
            email: emailInput.value,
            id: idInput.value,
            password: pwInput.value,
        }).then((result) => {
            if (!result.ok) {
                showError(result.message || '중복된 아이디 또는 이메일입니다.');
            } else {
                console.log('회원가입 성공');
                // 회원가입 성공 시 처리 (예: 로그인 페이지로 이동)
            }
        });
    });

    function showError(message) {
        errorBoxText.textContent = message;
        errorBox.classList.add('show');
    }

    // 데모용 검증 로직 자리 - 실제 인증 로직으로 교체 필요
    function checkDuplicate(type, value) {
        return Promise.resolve(false);
    }

    function registerUser(data) {
        return Promise.resolve({ ok: true });
    }
});