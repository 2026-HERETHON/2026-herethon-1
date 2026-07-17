// ---------------------------------------------------------
// My Pin Day — 마이페이지
// 1) "변경하러 가기" 클릭 시 상태 변경 라디오 폼을 펼침/접음
// 2) "계정 삭제" 제출 전 확인창 한 번 더 띄우기...(되돌릴 수 없는 동작이라)
// ---------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.getElementById('statusToggleBtn');
    const statusForm = document.getElementById('statusForm');

    if (toggleBtn && statusForm) {
        toggleBtn.addEventListener('click', () => {
            const isHidden = statusForm.classList.toggle('is-hidden');
            toggleBtn.textContent = isHidden ? '변경하러 가기' : '접기';
        });
    }

    const deleteForm = document.getElementById('deleteAccountForm');
    if (deleteForm) {
        deleteForm.addEventListener('submit', (event) => {
            const confirmed = window.confirm(
                '정말 계정을 삭제하시겠어요?\n기록한 건강 데이터는 서버에서 완전히 삭제되며 복구할 수 없습니다.'
            );
            if (!confirmed) {
                event.preventDefault();
            }
        });
    }
});