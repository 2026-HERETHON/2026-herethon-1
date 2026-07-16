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
        errorBox.classList.remove('show');

        // 클라이언트에서 먼저 일치 여부만 확인 (불필요한 서버 왕복 방지)
        if (pwInput.value !== repwInput.value) {
            e.preventDefault();
            errorBox.classList.add('show');
            return;
        }

        // 여기까지 통과하면 preventDefault를 호출하지 않으므로
        // 폼이 그대로 Django(PasswordResetConfirmView + SetPasswordForm)로 제출됨.
        // 서버 쪽에서 비밀번호 정책(길이, 숫자 전용 여부 등)을 최종 검증하고,
        // 실패하면 같은 페이지가 {% if form.errors %}와 함께 다시 렌더링.
    });
});