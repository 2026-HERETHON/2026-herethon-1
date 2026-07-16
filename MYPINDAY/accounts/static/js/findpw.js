document.addEventListener('DOMContentLoaded', () => {
    // 이메일 확인 및 재설정 링크 발송은 Django(PasswordResetView + CustomPasswordResetForm)가
    // 서버에서 처리한댜. 여기서 폼 제출을 막지 않으므로, 폼이 그대로 method="POST"로
    // 제출되고 성공 시 password_reset_done 페이지로 리다이렉트,
    // 미가입 이메일이면 같은 페이지가 {% if form.errors %}와 함께 다시 렌더링되어
    // errorBox가 표시됨...
});