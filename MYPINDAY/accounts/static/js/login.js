document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    const errorBox = document.getElementById('errorBox');
    const emailInput = document.getElementById('emailInput');
    const pwInput = document.getElementById('pwInput');
    const toggleBtn = document.querySelector('.togglePwBtn');
    const dupCheckBtn = document.querySelector('.dupCheckBtn');

    // 비밀번호 보기/숨기기...
    toggleBtn.addEventListener('click', () => {
        const isHidden = pwInput.type === 'password';
        pwInput.type = isHidden ? 'text' : 'password';
        toggleBtn.classList.toggle('showing', isHidden);
    });

    // 이메일 중복확인 (추후 실제 API로 교체)
    dupCheckBtn.addEventListener('click', () => {
        alert('이메일 중복 확인 기능은 추후 연결 예정입니다.');
    });

    // 로그인 시도
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        errorBox.classList.remove('show');

        // TODO: 실제 로그인 API 호출로 교체
        checkLogin(emailInput.value, pwInput.value)
            .then((isValid) => {
                if (!isValid) {
                    errorBox.classList.add('show');
                } else {
                    // 로그인 성공 시 처리 (예: 페이지 이동)
                    console.log('로그인 성공');
                }
            });
    });

    // 데모용 검증 로직 자리 - 실제 인증 로직으로 교체 필요
    function checkLogin(email, password) {
        return Promise.resolve(false);
    }
});