document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('repwForm');
    const errorBox = document.getElementById('errorBox');
    const errorBoxTexts = errorBox.querySelectorAll('p');

    const emailInput = document.getElementById('emailInput');
    const pwInput = document.getElementById('pwInput');
    const repwInput = document.getElementById('repwInput');
    const verifyBtn = document.getElementById('verifyBtn');
    const toggleBtns = document.querySelectorAll('.togglePwBtn');

    // 새 비밀번호 / 새 비밀번호 확인 보기·숨기기
    toggleBtns.forEach((btn) => {
        const target = btn.closest('.inputWrap').querySelector('input');
        btn.addEventListener('click', () => {
            const isHidden = target.type === 'password';
            target.type = isHidden ? 'text' : 'password';
            btn.classList.toggle('showing', isHidden);
        });
    });

    // 이메일 인증 (추후 실제 API로 교체)
    verifyBtn.addEventListener('click', () => {
        errorBox.classList.remove('show');

        verifyEmail(emailInput.value).then((isRegistered) => {
            if (!isRegistered) {
                showError('가입되지 않은 이메일입니다.', '입력한 정보를 다시 확인해 주세요.');
            } else {
                alert('인증 메일이 발송되었습니다.');
            }
        });
    });

    // 비밀번호 재설정 시도
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        errorBox.classList.remove('show');

        if (pwInput.value !== repwInput.value) {
            showError('비밀번호가 일치하지 않습니다.', '입력한 정보를 다시 확인해 주세요.');
            return;
        }

        // TODO: 실제 비밀번호 재설정 API 호출로 교체
        resetPassword(emailInput.value, pwInput.value).then((result) => {
            if (!result.ok) {
                showError(result.message || '가입되지 않은 이메일입니다.', '입력한 정보를 다시 확인해 주세요.');
            } else {
                console.log('비밀번호 재설정 성공');
                // 재설정 성공 시 처리 (예: 로그인 페이지로 이동)
            }
        });
    });

    function showError(line1, line2) {
        errorBoxTexts[0].textContent = line1;
        if (errorBoxTexts[1]) {
            errorBoxTexts[1].textContent = line2 || '';
        }
        errorBox.classList.add('show');
    }

    // 데모용 검증 로직 자리 - 실제 인증 로직으로 교체 필요
    function verifyEmail(email) {
        return Promise.resolve(false);
    }

    function resetPassword(email, password) {
        return Promise.resolve({ ok: true });
    }
});