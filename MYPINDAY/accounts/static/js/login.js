document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    const toggleBtn = document.querySelector('.togglePwBtn');
    const pwInput = document.getElementById('pwInput');

    // 비밀번호 보기/숨기기
    toggleBtn.addEventListener('click', () => {
        const isHidden = pwInput.type === 'password';
        pwInput.type = isHidden ? 'text' : 'password';
        toggleBtn.classList.toggle('showing', isHidden);
    });

    // 로그인 자체는 서버(Django AuthenticationForm)에서 검증....
    // 여기서는 preventDefault를 호출하지 않으므로,
    // 폼이 그대로 method="POST"로 Django에 제출되고
    // 성공하면 리다이렉트, 실패하면 같은 페이지가
    // {% if form.errors %}와 함께 다시 렌더링되어 errorBox가 표시딤
});