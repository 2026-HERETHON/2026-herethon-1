document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('repwForm');
    const errorBox = document.getElementById('errorBox');
    const pwInput = document.getElementById('pwInput');
    const repwInput = document.getElementById('repwInput');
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

    // 비밀번호 변경 시도
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        errorBox.classList.remove('show');

        if (pwInput.value !== repwInput.value) {
            errorBox.classList.add('show');
            return;
        }

        // TODO: 실제 비밀번호 변경 API 호출로 교체
        changePassword(pwInput.value).then((result) => {
            if (!result.ok) {
                errorBox.classList.add('show');
            } else {
                console.log('비밀번호 변경 성공');
                // 변경 성공 시 처리 (예: 로그인 페이지로 이동)
            }
        });
    });

    // 데모용 검증 로직 자리 - 실제 인증 로직으로 교체 필요
    function changePassword(newPassword) {
        return Promise.resolve({ ok: true });
    }
});