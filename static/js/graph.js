// ---------------------------------------------------------
// My Pin Day — 열감발생횟수 그래프
// ---------------------------------------------------------

const METRICS = {
    hotflash: {
        label: '열감발생횟수',
        categories: ['없음', '1회', '2-3회', '4-5회', '수시로']
    },
    sleep: {
        label: '식은땀 발생으로 잠에서 깬 횟수',
        categories: ['없음', '1회', '2-3회', '4-5회', '수시로']
    },
    mood: {
        label: '질 건조증으로 인한 가려움, 작열감',
        categories: ['없음', '1회', '2-3회', '4-5회', '수시로']
    }
};

const RANGE_LABELS = {
    week: '2026년 7월 11일 - 2026년 7월 18일',
    month: '2026년 7월 1일 - 2026년 7월 31일',
    '6month': '2026년 2월 - 2026년 7월',
    year: '2025년 8월 - 2026년 7월'
};

// ===========================================================
// ⚠️ 백엔드 연동 지점 (BACKEND INTEGRATION POINT)
// -----------------------------------------------------------
// 아래 MOCK_DATA는 화면 확인용 임시 데이터.
// 실제로는 fetchChartData() 함수 안의 내용을 백엔드 API 호출로
// 교체하면 된다. 이 함수만 바꾸면 그래프/렌더링 코드는
// 전혀 손대지 않아도 된다.
//
// 기대하는 반환 형태 (Promise<Object>):
// {
//   dateRangeLabel: "2026년 7월 11일 - 2026년 7월 18일",  // 상단에 표시할 날짜 텍스트
//   labels: ["11일", "12일", ...],                          // x축 라벨
//   values: [1, 3, 2, 0, 2, 2, 1, null]                     // 각 라벨에 대응하는 값
//            // 값은 categories 배열의 인덱스(0 = 최저 단계)
//            // 데이터가 없는 구간은 null
// }
// ===========================================================

// 화면 확인용 목업 데이터 (실제 연동 시 삭제 가능)
const MOCK_DATA = {
    week: {
        dateRangeLabel: '2026년 7월 11일 - 2026년 7월 17일',
        labels: ['11일', '12일', '13일', '14일', '15일', '16일', '17일'],
        hotflash: [1, 3, 2, 0, 2, 2, 1],
        sleep: [2, 1, 3, 4, 2, 3, 3],
        mood: [1, 2, 3, 4, 2, 1, 2]
    },
    month: {
        dateRangeLabel: '2026년 7월 1일 - 2026년 7월 31일',
        labels: ['1주', '2주', '3주', '4주'],
        hotflash: [2, 3, 1, 2],
        sleep: [3, 2, 2, 3],
        mood: [2, 3, 2, 1]
    },
    '6month': {
        dateRangeLabel: '2026년 2월 - 2026년 7월',
        labels: ['2월', '3월', '4월', '5월', '6월', '7월'],
        hotflash: [1, 2, 2, 3, 2, 1],
        sleep: [2, 2, 3, 2, 3, 3],
        mood: [3, 2, 2, 1, 2, 2]
    },
    year: {
        dateRangeLabel: '2025년 8월 - 2026년 7월',
        labels: ['8월', '9월', '10월', '11월', '12월', '1월', '2월', '3월', '4월', '5월', '6월','7월'],
        hotflash: [1, 1, 2, 2, 3, 2, 1, 2, 3, 2, 3, 1],
        sleep: [2, 3, 2, 3, 2, 3, 2, 2, 2, 3, 3, 3],
        mood: [2, 2, 3, 2, 2, 1, 3, 2, 2, 2, 3, 3]
    }
};

/**
 * 그래프에 표시할 데이터를 가져온다.
 * 지금은 목업 데이터를 반환하지만, 실제 서비스에서는 이 함수
 * 내부만 fetch(...) 호출로 바꾸면 된다. 예시:
 *
 * async function fetchChartData(range, metric) {
 *     const res = await fetch(`/api/records?range=${range}&metric=${metric}`);
 *     if (!res.ok) throw new Error('데이터를 불러오지 못했습니다.');
 *     return res.json(); // 위에 명시한 형태({ dateRangeLabel, labels, values })로 반환되어야 함
 * }
 */
async function fetchChartData(range, metric) {
    // TODO: 백엔드 준비되면 아래 목업 대신 실제 API 호출로 교체
    const bucket = MOCK_DATA[range];
    return {
        dateRangeLabel: bucket.dateRangeLabel,
        labels: bucket.labels,
        values: bucket[metric]
    };
}

let currentRange = 'week';
let currentMetric = 'hotflash';

const chartArea = document.getElementById('chartArea');
const detailDate = document.getElementById('detailDate');
const metricSelect = document.getElementById('metricSelect');

function buildSVGChart(labels, values, categories) {
    const width = 640;
    const height = 320;
    const padLeft = 16;
    const padRight = 70;
    const padTop = 24;
    const padBottom = 36;

    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const levels = categories.length; // e.g. 5
    const stepX = plotW / (labels.length - 1);

    const yForLevel = (levelIdx) => padTop + plotH - (levelIdx / (levels - 1)) * plotH;
    const xForIndex = (i) => padLeft + i * stepX;

    
    let gridSVG = '';
    for (let lvl = 0; lvl < levels; lvl++) {
        const y = yForLevel(lvl);
        gridSVG += `<line class="chart-grid-line" x1="${padLeft}" y1="${y}" x2="${width - padRight + 20}" y2="${y}"></line>`;
        gridSVG += `<text class="chart-axis-label" x="${width - padRight + 30}" y="${y + 4}">${categories[lvl]}</text>`;
    }

    
    let xLabelsSVG = '';
    labels.forEach((lab, i) => {
        xLabelsSVG += `<text class="chart-x-label" text-anchor="middle" x="${xForIndex(i)}" y="${height - 8}">${lab}</text>`;
    });

    
    let pathSVG = '';
    let currentPath = '';
    let ptsSVG = '';

    values.forEach((v, i) => {
        if (v === null || v === undefined) {
            if (currentPath) {
                pathSVG += `<path class="chart-line" d="${currentPath}"></path>`;
                currentPath = '';
            }
            return;
        }
        const x = xForIndex(i);
        const y = yForLevel(v);
        currentPath += (currentPath ? ' L ' : 'M ') + `${x} ${y}`;
        ptsSVG += `<circle class="chart-point" data-index="${i}" data-value="${v}" cx="${x}" cy="${y}" r="6"></circle>`;
    });
    if (currentPath) {
        pathSVG += `<path class="chart-line" d="${currentPath}"></path>`;
    }

    return `
        <svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
            ${gridSVG}
            ${pathSVG}
            ${ptsSVG}
            ${xLabelsSVG}
        </svg>
    `;
}

async function render() {
    const metric = METRICS[currentMetric];

    chartArea.innerHTML = `<div class="chartState">불러오는 중...</div>`;

    let data;
    try {
        data = await fetchChartData(currentRange, currentMetric);
    } catch (err) {
        chartArea.innerHTML = `<div class="chartState">데이터를 불러오지 못했어요.</div>`;
        return;
    }

    detailDate.textContent = data.dateRangeLabel;

    chartArea.innerHTML = `
        <div class="chartWrap">
            ${buildSVGChart(data.labels, data.values, metric.categories)}
            <div class="chart-tooltip" id="chartTooltip"></div>
        </div>
    `;

    attachPointEvents(data.labels, data.values, metric.categories);
}

function attachPointEvents(labels, values, categories) {
    const tooltip = document.getElementById('chartTooltip');
    const wrap = chartArea.querySelector('.chartWrap');
    const points = chartArea.querySelectorAll('.chart-point');

    points.forEach((pt) => {
        const showTooltip = () => {
            points.forEach((p) => p.classList.remove('active-point'));
            pt.classList.add('active-point');

            const idx = Number(pt.dataset.index);
            const val = Number(pt.dataset.value);
            const cx = Number(pt.getAttribute('cx'));
            const cy = Number(pt.getAttribute('cy'));
            const svg = chartArea.querySelector('svg');
            const svgRect = svg.getBoundingClientRect();
            const scaleX = svgRect.width / svg.viewBox.baseVal.width;
            const scaleY = svgRect.height / svg.viewBox.baseVal.height;

            tooltip.textContent = `${labels[idx]} · ${categories[val]}`;
            tooltip.style.left = `${cx * scaleX}px`;
            tooltip.style.top = `${cy * scaleY}px`;
            tooltip.classList.add('visible');
        };

        pt.addEventListener('mouseenter', showTooltip);
        pt.addEventListener('click', showTooltip);
    });

    wrap.addEventListener('mouseleave', () => {
        points.forEach((p) => p.classList.remove('active-point'));
        tooltip.classList.remove('visible');
    });
}


document.querySelectorAll('.week').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.week').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentRange = btn.dataset.range;
        render();
    });
});


metricSelect.addEventListener('change', (e) => {
    currentMetric = e.target.value;
    render();
});

render();