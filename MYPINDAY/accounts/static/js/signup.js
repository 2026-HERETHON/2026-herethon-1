document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('signupForm');
    const errorBox = document.getElementById('errorBox');
    const errorBoxText = errorBox.querySelector('p');

    const emailInput = document.getElementById('emailInput');
    const idInput = document.getElementById('idInput');
    const pwInput = document.getElementById('pwInput');
    const repwInput = document.getElementById('repwInput');
    const agreeCheckbox = document.getElementById('agreeCheckbox');
    const statusRadios = document.querySelectorAll('input[name="current_status"]');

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
        errorBox.classList.remove('show');

        if (pwInput.value !== repwInput.value) {
            e.preventDefault();
            showError('비밀번호가 일치하지 않습니다.');
            return;
        }

        if (!agreeCheckbox.checked) {
            e.preventDefault();
            showError('개인정보 동의(필수)에 체크해 주세요.');
            return;
        }

        const isStatusSelected = Array.from(statusRadios).some((radio) => radio.checked);
        if (!isStatusSelected) {
            e.preventDefault();
            showError('현재 상태를 선택해 주세요.');
            return;
        }

        // 여기까지 통과하면 preventDefault를 호출하지 않으므로
        // 폼이 그대로 Django 서버(method="POST")로 제출됩니다.
        // 서버 쪽에서 이메일/아이디 중복, current_status 필수값 등을 최종 검증하고,
        // 실패하면 같은 페이지를 {% if form.errors %} 와 함께 다시 렌더링합니다.
    });

    function showError(message) {
        errorBoxText.textContent = message;
        errorBox.style.display = 'block';
        errorBox.classList.add('show');
    }

    // 데모용 검증 로직 자리 - 실제 인증 로직으로 교체 필요
    function checkDuplicate(type, value) {
        return Promise.resolve(false);
    }
});