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

    // 이메일 중복확인 (Django check_email API 호출)
    emailDupCheckBtn.addEventListener('click', () => {
        const email = emailInput.value.trim();
        if (!email) {
            showError('이메일을 입력해 주세요.');
            return;
        }
        checkDuplicate('email', email).then((isDuplicate) => {
            if (isDuplicate) {
                showError('중복된 아이디 또는 이메일입니다.');
            } else {
                alert('사용 가능한 이메일입니다.');
            }
        }).catch(() => {
            showError('중복 확인 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
        });
    });

    // 아이디 중복확인 (Django check_username API 호출)
    idDupCheckBtn.addEventListener('click', () => {
        const username = idInput.value.trim();
        if (!username) {
            showError('아이디를 입력해 주세요.');
            return;
        }
        checkDuplicate('id', username).then((isDuplicate) => {
            if (isDuplicate) {
                showError('중복된 아이디 또는 이메일입니다.');
            } else {
                alert('사용 가능한 아이디입니다.');
            }
        }).catch(() => {
            showError('중복 확인 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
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

    // Django API로 실제 중복 여부를 확인
    // type: 'email' -> /accounts/check-email/?email=...
    // type: 'id'    -> /accounts/check-username/?username=...
    function checkDuplicate(type, value) {
        let url;
        if (type === 'email') {
            url = `/accounts/check-email/?email=${encodeURIComponent(value)}`;
        } else {
            url = `/accounts/check-username/?username=${encodeURIComponent(value)}`;
        }

        return fetch(url, {
            method: 'GET',
            headers: { 'X-Requested-With': 'XMLHttpRequest' },
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error('중복 확인 요청 실패');
                }
                return response.json();
            })
            .then((data) => Boolean(data.is_taken));
    }
});