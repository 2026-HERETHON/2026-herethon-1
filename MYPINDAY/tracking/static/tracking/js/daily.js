// ---------------------------------------------------------
// My Pin Day — 데일리 기록 폼
// 실제 값 선택/저장은 브라우저 기본 <input type="radio"> 폼 제출로 처리됨.
// 이 스크립트는 "data-show-when" 속성이 붙은 필드를 조건에 따라
// 보였다 숨겼다 하는 역할만 한다. (예: 운동 여부가 "예"일 때만 운동 강도 노출)
// ---------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    const conditionalFields = document.querySelectorAll('[data-show-when]');

    function evaluate() {
        conditionalFields.forEach((el) => {
            const [fieldName, expectedValue] = el.dataset.showWhen.split('=');
            const checked = document.querySelector(
                `input[name="${fieldName}"]:checked`
            );
            const currentValue = checked ? checked.value : null;
            el.classList.toggle('is-hidden', currentValue !== expectedValue);
        });
    }

    // 라디오 값이 바뀔 때마다 재평가
    document.querySelectorAll('input[type="radio"]').forEach((input) => {
        input.addEventListener('change', evaluate);
    });

    // 수정 페이지처럼 이미 값이 선택되어 있는 상태로 로드될 수 있으므로
    // 페이지 로드 시 한 번 초기 상태를 반영한다.
    evaluate();
});