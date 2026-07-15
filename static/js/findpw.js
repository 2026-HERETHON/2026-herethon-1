document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('findpwForm');
    const errorBox = document.getElementById('errorBox');
    const emailInput = document.getElementById('emailInput');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        errorBox.classList.remove('show');

        // TODO: 실제 이메일 확인 및 재설정 링크 발송 API 호출로 교체
        sendResetLink(emailInput.value).then((isRegistered) => {
            if (!isRegistered) {
                errorBox.classList.add('show');
            } else {
                alert('비밀번호 재설정 링크를 이메일로 보내드렸습니다.');
            }
        });
    });

    // 데모용 검증 로직 자리 - 실제 인증 로직으로 교체 필요
    function sendResetLink(email) {
        return Promise.resolve(false);
    }
});